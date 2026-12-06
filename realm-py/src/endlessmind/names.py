"""Player names, the same as shared/names.js: what people see instead of a player ID.

A player may choose any name; until they do, their name comes from their ID. Names are not unique and
prove nothing: records and trust rest on the ID.
"""

from __future__ import annotations

import hashlib
import re
import unicodedata
from urllib.parse import urlsplit

from .keys import from_base32, is_id
from .words_en import WORDS

# The same words, in the same order, as shared/names.js (tests/test_cross.py checks the names match).
ADJECTIVES = (
    "amber brave breezy bright bouncy calm cheerful clever cosmic cozy crimson curious dapper daring dreamy "
    "eager fancy frosty gentle gleaming glowing golden happy honest humble jolly keen kind lively lucky lunar "
    "mellow merry mighty minty misty mossy nifty nimble noble peppy plucky polite quick quiet rosy rusty "
    "silver snowy sparkly spry starry sunny swift tidy tiny velvet vivid wandering whimsical witty zesty "
    "patient sunlit"
).split(" ")
NOUNS = (
    "acorn badger beetle biscuit button cactus clover comet cricket dolphin dumpling ember falcon feather "
    "fern galaxy garnet gecko hazel heron iceberg jigsaw kettle kite koala lagoon lantern lynx maple meadow "
    "moose muffin nebula newt nutmeg orchid otter owl panda pebble penguin pinecone pretzel puddle puffin "
    "quill quokka raven ripple rocket saffron sparrow sprout teapot thimble tulip turtle umbrella voyager "
    "waffle walrus willow yak zebra"
).split(" ")

# What JavaScript's \s and trim() count as space.
_SPACE = "\t\n\v\f\r                  　﻿"
_SPACES = re.compile("[" + re.escape(_SPACE) + "]+")


def default_name(id: str) -> str:
    """The starting name for a player ID, such as "Amber Otter"."""
    data = from_base32(id)
    return f"{ADJECTIVES[data[0] % 64].capitalize()} {NOUNS[data[1] % 64].capitalize()}"


def tidy_name(name: object) -> str:
    """Tidy a chosen name: trimmed, single spaces, no control characters, at most 40 characters
    (counted as JavaScript counts them). Returns "" if nothing is left."""
    if not isinstance(name, str):
        return ""
    text = "".join(c for c in name if unicodedata.category(c) not in ("Cc", "Cf"))
    text = _SPACES.sub(" ", text).strip(_SPACE)
    units = text.encode("utf-16-le", "surrogatepass")[:80]
    if len(units) == 80 and 0xD800 <= int.from_bytes(units[78:80], "little") <= 0xDBFF:
        units = units[:78]  # JavaScript would keep half of a character here; drop it instead
    return units.decode("utf-16-le", "surrogatepass").strip(_SPACE)


def short_site(address: str) -> str:
    """A game's site, short enough for a person to compare on two screens: the address's host (and port),
    with an ID at its start (a game's long address at a relay or a host) cut to its first and last four
    characters, such as "abcd...wxyz.relay.endlessmind.com". Any other site, a site name such as
    "coffee-path-plate-goose.relay.endlessmind.com" among them, is shown as it is."""
    parts = urlsplit(address)
    host = parts.hostname or ""
    if parts.port is not None and parts.port != {"http": 80, "https": 443}.get(parts.scheme):
        host += f":{parts.port}"
    first = host.split(".")[0]
    return f"{first[:4]}...{first[-4:]}{host[len(first):]}" if is_id(first) else host


# A game's site name, the same recipe as siteWords in shared/names.js (tests/test_cross.py checks it):
# the SHA-256 of the ID's 52 characters, read as one big-endian number, written in base len(SITE_LIST),
# its four lowest digits giving the four words, lowest first. SITE_LIST is the BIP39 list without these.
NOT_IN_SITES = frozenset((
    "abandon abuse access accident account accuse addict adult affair afraid alarm alcohol alien anger "
    "angry anxiety armed army arrest assault asthma attack auction audit aunt awful awkward baby "
    "bachelor bargain battle betray bitter blade blame blast bleak bless blind blood body bomb bone "
    "bonus boring boss boy brother budget bullet bunker burden buyer cancel cannon cash casino cheap "
    "chronic cigar click clinic congress cousin crash crazy credit crime cruel crush cry dad damage "
    "danger daughter demise denial dentist deny deposit despair destroy diet disagree disease dismiss "
    "disorder divorce dizzy doctor domain donkey donor dose drastic drill dumb dutch enemy error evil "
    "execute exile expire false fat fatal father fatigue fault federal fee female fever flush fury "
    "garbage gloom goddess gospel govern grief guilt gun hard harsh hazard hip hole horror hospital hurt "
    "husband ill illegal illness immune income infant inflict inhale inject injury inmate insane install "
    "invest jealous junk kick kid kidney kiss knife lady lawsuit lazy liar license loan lonely lottery "
    "mad maid mail man marriage misery mistake mom mother naive nasty negative neglect nephew nuclear "
    "nurse obey odor offer olympic orphan panic payment penalty pig pill pistol police poverty price "
    "prison prize problem profit punch purchase refuse regret reject reward rifle riot rude sad sadness "
    "satoshi scare secret security senior shock shoot sibling sick siege sister skull slam smoke sniff "
    "soldier spoil stomach strike struggle suffer suspect swear symptom tobacco toddler toilet token "
    "tragic trap trash trouble ugly unable uncle unfair unhappy update upgrade upset useless verify "
    "vicious virus wage warfare weapon weird wet wife wine winner woman worry wreck wrong"
).split(" "))
SITE_LIST = [word for word in WORDS if word not in NOT_IN_SITES]
_SITE_SET = frozenset(SITE_LIST)
SITE_WORDS = 4


def site_words(id: str) -> str:
    """The site name made from an ID, such as "coffee-path-plate-goose": the same ID gives the same words
    everywhere, forever."""
    if not is_id(id):
        raise ValueError(f"{id} is not an ID.")
    number = int.from_bytes(hashlib.sha256(id.encode("ascii")).digest(), "big")
    words = []
    for _ in range(SITE_WORDS):
        number, digit = divmod(number, len(SITE_LIST))
        words.append(SITE_LIST[digit])
    return "-".join(words)


def is_site_words(name: str) -> bool:
    """Whether a name could be a site name made by site_words: four words of its list, joined by hyphens."""
    words = name.split("-")
    return len(words) == SITE_WORDS and all(word in _SITE_SET for word in words)
