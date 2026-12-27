"""Constants for Tibber Bridge."""

DOMAIN = "tibberbridge"

# Sent with the entry id and its coordinator once an entry is loaded: the
# card's subscription moves over to the new coordinator after a reload.
SIGNAL_ENTRY_LOADED = f"{DOMAIN}_entry_loaded"

CONF_OFFLINE_AFTER = "offline_after"
# An API token made on the bridge's "API tokens" page (firmware 2064 on),
# used in place of the web server's username and password.
CONF_TOKEN = "token"
# Kept in the entry's data, not set by anyone: the Pulses the bridge had
# when it last answered - see TibberBridgeCoordinator.use_last_known.
CONF_NODES = "nodes"

DEFAULT_USERNAME = "admin"
DEFAULT_SCAN_INTERVAL = 60
MIN_SCAN_INTERVAL = 10
MAX_SCAN_INTERVAL = 3600
# A Pulse that has not delivered a packet for this long counts as
# disconnected. It reports every few seconds on a working link.
DEFAULT_OFFLINE_AFTER = 120
# The meter's readings over the live channel: off until somebody asks for
# them, and then each entity writes a new value at most this often - the
# meter sends one every few seconds. 0 writes every telegram.
CONF_LIVE = "live"
CONF_LIVE_INTERVAL = "live_interval"
DEFAULT_LIVE_INTERVAL = 10
MIN_LIVE_INTERVAL = 0
MAX_LIVE_INTERVAL = 3600
MIN_OFFLINE_AFTER = 30
MAX_OFFLINE_AFTER = 3600

# The Status sensor's battery thresholds, in percent of the straight line
# from 2.5 V to 3.5 V: 40 % is 2.9 V, 20 % is 2.7 V. The lithium cells
# Tibber recommends hold their voltage for most of their life and fall off
# near the end, so the warning comes early enough to change them in time,
# and the critical one well above the 2.5 V the Pulse CT's spec names as
# its lowest.
CONF_BATTERY_WARN = "battery_warn"
CONF_BATTERY_CRITICAL = "battery_critical"
DEFAULT_BATTERY_WARN = 40
DEFAULT_BATTERY_CRITICAL = 20
MIN_BATTERY_WARN, MAX_BATTERY_WARN = 5, 80
MIN_BATTERY_CRITICAL, MAX_BATTERY_CRITICAL = 1, 50

# Where the card turns a link yellow and red, in dBm: the bridge's Wi-Fi,
# and the 868 MHz radio link to a Pulse, which carries much further at the
# same figure. Wi-Fi: below -70 dBm an IoT device's link is fair at best,
# below -80 dBm it is unreliable. Radio: the 868 MHz receivers of this
# class hear down to about -105 to -110 dBm - yet a link measured over
# hours at -87 to -97 dBm already lost reports on their way to Tibber, so
# it is called weak from -85 dBm and critical from -90 dBm.
# Key, default, smallest, largest.
SIGNAL_THRESHOLDS = (
    ("wifi_weak", -70, -100, -40),
    ("wifi_critical", -80, -100, -40),
    ("radio_weak", -85, -120, -50),
    ("radio_critical", -90, -120, -50),
)

# The radio thresholds' defaults up to v1.2.2. An entry from then that still
# holds them - written by the options dialog or a number entity, which store
# every figure - is moved to today's when it is migrated.
OLD_RADIO_DEFAULTS = {"radio_weak": -90, "radio_critical": -100}

# What the Status sensor can say, in the order it is checked: a bridge that
# does not answer makes every other question moot.
STATUS_OK = "ok"
STATUS_BRIDGE_OFFLINE = "bridge_offline"
# The bridge answers, and refuses the token or the username and password.
STATUS_AUTH_FAILED = "auth_failed"
STATUS_CLOUD_OFFLINE = "cloud_offline"
STATUS_PULSE_DISCONNECTED = "pulse_disconnected"
STATUS_NO_METER_DATA = "no_meter_data"
STATUS_BATTERY_CRITICAL = "battery_critical"
STATUS_BATTERY_LOW = "battery_low"
STATUS_WIFI_CRITICAL = "wifi_critical"
STATUS_WIFI_WEAK = "wifi_weak"
STATUS_RADIO_CRITICAL = "radio_critical"
STATUS_RADIO_WEAK = "radio_weak"
# The polls answer, the live channel gives nothing: its sensors stand still.
STATUS_LIVE_DOWN = "live_channel_down"
STATUS_UPDATING = "updating"
STATUS_OPTIONS = [
    STATUS_OK,
    STATUS_BRIDGE_OFFLINE,
    STATUS_AUTH_FAILED,
    STATUS_CLOUD_OFFLINE,
    STATUS_PULSE_DISCONNECTED,
    STATUS_NO_METER_DATA,
    STATUS_BATTERY_CRITICAL,
    STATUS_WIFI_CRITICAL,
    STATUS_RADIO_CRITICAL,
    STATUS_LIVE_DOWN,
    STATUS_BATTERY_LOW,
    STATUS_WIFI_WEAK,
    STATUS_RADIO_WEAK,
    STATUS_UPDATING,
]

# A figure that has fallen below a threshold counts as above it again only
# once it is this far above: a signal at the threshold itself would
# otherwise change the Status with every poll - 53 times "Radio signal
# weak" for a minute and a half each, in one week of one installation.
SIGNAL_HYSTERESIS = 3
BATTERY_HYSTERESIS = 2

# What the bridge says in a Pulse's ota_distribute_status when no update is
# on its way to it: "up2date", or "inactive_node" for a Pulse it has not
# heard from for a while - seen on 2026-11-07 for a minute at a time while
# the radio signal was weak, with the firmware version unchanged.
NODE_OTA_IDLE = ("up2date", "inactive_node")

# Each weak or low threshold with the critical one it has to stay above.
THRESHOLD_PAIRS = (
    (CONF_BATTERY_WARN, CONF_BATTERY_CRITICAL),
    ("wifi_weak", "wifi_critical"),
    ("radio_weak", "radio_critical"),
)


def thresholds_in_order(options) -> bool:
    """Whether every weak or low threshold lies above its critical one.
    The other way round the weak state could never occur: whatever is
    below it is below the critical one too."""
    defaults = {
        CONF_BATTERY_WARN: DEFAULT_BATTERY_WARN,
        CONF_BATTERY_CRITICAL: DEFAULT_BATTERY_CRITICAL,
        **{key: default for key, default, *_ in SIGNAL_THRESHOLDS},
    }
    return all(
        options.get(weak, defaults[weak]) > options.get(critical, defaults[critical])
        for weak, critical in THRESHOLD_PAIRS
    )


REQUEST_TIMEOUT = 10

MANUFACTURER = "Tibber"
MODEL_BRIDGE = "Tibber Bridge"
# The bridge names a node by its firmware target; the product name is
# what the user holds in their hand.
NODE_MODELS = {
    "tibber-pulse-ir-node-efr32": "Tibber Pulse IR",
}

# Two AA cells in the Pulse IR. What their voltage says of the charge
# depends on what they are made of, so the percentage follows a curve per
# kind: (volts, percent) points from full to empty, straight lines between.
# An estimate, not a gauge.
#  - unset: nobody has said what the cells are. A straight line from
#    3.5 V down to 2.5 V, which is what the integration always showed -
#    a curve of its own only comes with a kind that was chosen.
#  - lithium (1.5 V Li-FeS2): flat near 3.5 V for most of its life, then
#    down within weeks. Fitted to months of readings of one Pulse over two
#    sets of cells (marq24/ha-tibber-pulse-local issue 149).
#  - alkaline: a straight line; the same source saw a set go from 2.8 V
#    down to 1.8 V before it was changed.
#  - nimh: rechargeable cells, 1.2 V each; taken over from that
#    integration, where no readings are given for it.
CONF_BATTERY_TYPE = "battery_type"
BATTERY_UNSET = "unset"
BATTERY_LITHIUM = "lithium"
BATTERY_ALKALINE = "alkaline"
BATTERY_NIMH = "nimh"
DEFAULT_BATTERY_TYPE = BATTERY_UNSET
BATTERY_CURVES: dict[str, tuple[tuple[float, int], ...]] = {
    BATTERY_UNSET: ((3.5, 100), (2.5, 0)),
    BATTERY_LITHIUM: ((3.496, 100), (3.4, 20), (3.28, 8), (3.16, 0)),
    BATTERY_ALKALINE: ((3.2, 100), (2.4, 0)),
    BATTERY_NIMH: ((2.7, 100), (2.5, 80), (2.35, 20), (2.1, 0)),
}
