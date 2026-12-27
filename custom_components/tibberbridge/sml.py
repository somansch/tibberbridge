"""Reads a meter's SML telegram, as the Pulse IR passes it on.

SML (Smart Message Language) is what German electricity meters send out of
their optical port: a start sequence, a few messages, an end sequence with a
checksum. The readings sit in one of the messages as a list of entries,
each named by an OBIS code and carrying a unit, a scaler and a value.

Only what the live sensors need is taken out; the rest of the telegram is
walked over, not interpreted.
"""

from __future__ import annotations

from typing import Any

START = b"\x1b\x1b\x1b\x1b\x01\x01\x01\x01"
END = b"\x1b\x1b\x1b\x1b\x1a"

# SML's unit codes (DLMS): the ones the readings below come in.
UNIT_WH = 30

# OBIS value group C.D.E -> the sensor it feeds.
OBIS_KEYS: dict[tuple[int, int, int], str] = {
    (1, 8, 0): "last_meter_consumption",
    (1, 8, 1): "last_meter_consumption_t1",
    (1, 8, 2): "last_meter_consumption_t2",
    (1, 8, 3): "last_meter_consumption_t3",
    (1, 8, 4): "last_meter_consumption_t4",
    (2, 8, 0): "last_meter_production",
    (2, 8, 1): "last_meter_production_t1",
    (2, 8, 2): "last_meter_production_t2",
    (2, 8, 3): "last_meter_production_t3",
    (2, 8, 4): "last_meter_production_t4",
    (16, 7, 0): "power",
    (36, 7, 0): "power_l1",
    (56, 7, 0): "power_l2",
    (76, 7, 0): "power_l3",
    (32, 7, 0): "voltage_phase1",
    (52, 7, 0): "voltage_phase2",
    (72, 7, 0): "voltage_phase3",
    (31, 7, 0): "current_l1",
    (51, 7, 0): "current_l2",
    (71, 7, 0): "current_l3",
    (14, 7, 0): "frequency",
    # Phase angles: the voltages of L2 and L3 against L1, then each
    # phase's current against its voltage.
    (81, 7, 1): "phase_angle_voltage_l2",
    (81, 7, 2): "phase_angle_voltage_l3",
    (81, 7, 4): "phase_angle_current_l1",
    (81, 7, 15): "phase_angle_current_l2",
    (81, 7, 26): "phase_angle_current_l3",
}

ENERGY_KEYS = frozenset(key for key in OBIS_KEYS.values() if key.startswith("last_meter"))


class SmlError(ValueError):
    """Not a telegram that can be read."""


def crc16_x25(data: bytes) -> int:
    crc = 0xFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            crc = (crc >> 1) ^ 0x8408 if crc & 1 else crc >> 1
    return crc ^ 0xFFFF


def checksum_ok(telegram: bytes) -> bool:
    """Whether the telegram's last two bytes are the checksum of all the
    bytes before them. A telegram that lost a byte on its way must not move
    a meter reading."""
    if len(telegram) < len(START) + 8:
        return False
    crc = crc16_x25(telegram[:-2])
    return telegram[-2:] == bytes((crc & 0xFF, crc >> 8))


def _element(data: bytes, pos: int, depth: int = 0) -> tuple[Any, int]:
    """One element at pos: (value, position after it). Octet strings come
    back as bytes, integers as int, lists as list, an empty optional and
    the end-of-message mark as None."""
    if pos >= len(data):
        raise SmlError("telegram ends inside an element")
    first = data[pos]
    if first == 0x00:
        return None, pos + 1
    kind = (first >> 4) & 0x07
    length = first & 0x0F
    header = 1
    # A set top bit: the length goes on in the next byte's low nibble.
    while data[pos + header - 1] & 0x80:
        if pos + header >= len(data):
            raise SmlError("telegram ends inside a length")
        length = (length << 4) | (data[pos + header] & 0x0F)
        header += 1
    if kind == 7:
        if depth > 12:
            raise SmlError("lists nested too deep")
        items = []
        pos += header
        for _ in range(length):
            item, pos = _element(data, pos, depth + 1)
            items.append(item)
        return items, pos
    size = length - header
    if size < 0 or pos + length > len(data):
        raise SmlError("element runs past the telegram")
    raw = data[pos + header : pos + length]
    if kind == 5:
        return int.from_bytes(raw, "big", signed=True), pos + length
    if kind == 6:
        return int.from_bytes(raw, "big", signed=False), pos + length
    if kind == 4:
        return bool(raw and raw[0]), pos + length
    return raw, pos + length


def _entries(node: Any):
    """Every list in the tree that has the shape of a reading: seven
    fields, the first a six-byte OBIS code. The list the readings sit in
    has that shape too, so the search goes on inside a match."""
    if not isinstance(node, list):
        return
    if (
        len(node) == 7
        and isinstance(node[0], (bytes, bytearray))
        and len(node[0]) == 6
    ):
        yield node
    for child in node:
        yield from _entries(child)


def parse(telegram: bytes) -> dict[str, float]:
    """The readings of one telegram, by sensor key. Energy comes back in
    kWh, everything else in the unit the meter gives it in (W, V, A, Hz).
    Raises SmlError when the telegram is damaged."""
    start = telegram.find(START)
    if start < 0:
        raise SmlError("no start sequence")
    end = telegram.find(END, start + len(START))
    if end < 0:
        raise SmlError("no end sequence")
    whole = telegram[start : end + len(END) + 3]
    if not checksum_ok(whole):
        raise SmlError("checksum does not match")
    body = telegram[start + len(START) : end]
    readings: dict[str, float] = {}
    pos = 0
    while pos < len(body):
        message, pos = _element(body, pos)
        for entry in _entries(message):
            code, _, _, unit, scaler, value, _ = entry
            key = OBIS_KEYS.get((code[2], code[3], code[4]))
            if key is None or code[5] != 0xFF:
                continue
            if isinstance(value, bool) or not isinstance(value, int):
                continue
            scaled = value * 10 ** (scaler if isinstance(scaler, int) else 0)
            if key in ENERGY_KEYS:
                if unit == UNIT_WH:
                    scaled /= 1000
                readings[key] = round(scaled, 6)
            else:
                readings[key] = round(scaled, 4)
    return readings
