# The site-name recipe against the fixed vectors in tests/site-words.json, which the JavaScript checks too.

import hashlib
import json
from pathlib import Path

import pytest

from endlessmind import is_site_words, site_words
from endlessmind.names import NOT_IN_SITES, SITE_LIST
from endlessmind.words_en import WORDS

FIXED = json.loads((Path(__file__).resolve().parents[2] / "tests" / "site-words.json").read_text(encoding="utf-8"))


def test_the_fixed_vectors():
    assert len(SITE_LIST) == FIXED["listSize"]
    assert hashlib.sha256(" ".join(SITE_LIST).encode()).hexdigest() == FIXED["listSha256"]
    for vector in FIXED["vectors"]:
        assert site_words(vector["id"]) == vector["words"]
        assert is_site_words(vector["words"])
    assert NOT_IN_SITES <= set(WORDS)
    assert not is_site_words("labor-burst-aisle-gun")
    with pytest.raises(ValueError):
        site_words("not-an-id")
