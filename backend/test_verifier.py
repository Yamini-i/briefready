import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

from app import find_quote


def test_exact_quote():
	assert find_quote("Build a modern website", "modern website") == (8, 22)


def test_ignores_case_and_extra_spaces():
	assert find_quote("Build a Modern Website", "modern website") == (8, 22)


def test_invented_quote_is_rejected():
	assert find_quote("Build a modern website", "with online payments") is None


def test_empty_quote_is_rejected():
	assert find_quote("Build a modern website", "") is None


def test_extra_spaces_in_the_original_text():
	assert find_quote("Build  a   modern website", "a modern") == (7, 17)