import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

import app as briefready

briefready.limiter.enabled = False
client = briefready.app.test_client()


def post(text):
	return client.post("/api/analyze", json={"text": text})


def test_empty_text():
	response = post("")
	assert response.status_code == 400
	assert response.get_json()["code"] == "empty"


def test_too_long():
	response = post("a" * 3001)
	assert response.status_code == 400
	assert response.get_json()["code"] == "too_long"


def test_text_must_be_a_string():
	assert post(123).status_code == 400


def test_fallback_when_ai_fails(monkeypatch):
	def boom(text):
		raise RuntimeError("no ai")

	monkeypatch.setattr(briefready, "call_llm", boom)
	d = post("Build a modern website quickly for my bakery.").get_json()
	assert any("AI analysis is unavailable" in w for w in d["warnings"])
	assert d["vague_terms"]


def test_invented_quote_is_removed(monkeypatch):
	fake = [{
		"category": "feature",
		"title": "Payments",
		"label": "confirmed",
		"quote": "online payments",
		"note": "",
	}]
	monkeypatch.setattr(briefready, "call_llm", lambda t: fake)
	d = post("Build a website for my bakery.").get_json()
	assert not any(i["title"] == "Payments" for i in d["items"])
	assert any("not found" in w for w in d["warnings"])


def test_vague_quote_is_not_confirmed(monkeypatch):
	fake = [{
		"category": "constraint",
		"title": "Speed",
		"label": "confirmed",
		"quote": "fast",
		"note": "",
	}]
	monkeypatch.setattr(briefready, "call_llm", lambda t: fake)
	d = post("The app should be fast and let people book.").get_json()
	item = next(i for i in d["items"] if i["title"] == "Speed")
	assert item["label"] == "unclear"
