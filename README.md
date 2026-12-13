# BriefReady

BriefReady turns one pasted client request into a draft project brief. It separates what
the client confirmed from what is unclear and what is missing, quotes the client's own
words for every finding, and writes a checklist and a short list of questions to send
back. It is for freelancers and small teams who receive vague requests by chat or email.

## Live demo
https://briefready-nonx.onrender.com

The free Render plan sleeps when idle, so the first visit can take up to a minute.

## How it works
1. Paste a client request (up to 3000 characters).
2. The AI finds deliverables, features, constraints, dates and responsibilities, each with
   a quote copied from the request.
3. The quote verifier checks every quote against the pasted text. An item whose quote is
   not found is removed and a warning is shown.
4. Code forces vague wording (for example "modern", "simple", "fast") and dates without an
   exact date to Unclear.
5. Rules flag vague words and list decisions the request never settles (deadline, pages,
   content, budget, platform, definition of done).
6. The brief and checklist use confirmed items only. Everything else is marked
   "To be confirmed". Questions are listed with the most important first.

## Tech stack
Python, Flask, flask-limiter, python-dotenv, gunicorn, Groq API (model
openai/gpt-oss-120b), HTML, CSS and JavaScript, Render, GitHub.

## Project structure
- backend/app.py: the Flask server, AI call, quote verifier and rules
- backend/test_*.py: automated tests
- frontend/: the web page (index.html, app.js, style.css)
- samples/requests.md: ten fixed sample requests
- docs/test-results.md: results of running the ten samples on the live site

## Run locally
1. `git clone https://github.com/Yamini-i/briefready.git`
2. `cd briefready`
3. `python -m venv venv`
4. Activate it. Windows: `venv\Scripts\activate`. Mac or Linux: `source venv/bin/activate`
5. `pip install -r requirements.txt`
6. Copy `.env.example` to `.env` and put your own Groq API key in it
7. `python backend/app.py`
8. Open http://127.0.0.1:5000

## Run the tests
```
pip install pytest
python -m pytest backend -v
```
The tests replace the AI with a fake, so they need no API key and make no network calls.

## Reliability
- Quote verifier: invented quotes are removed with a warning.
- Vague quotes and dates without an exact date can never be Confirmed.
- Sentences that try to give orders to the tool are ignored, with a notice.
- If the AI fails, the rule-based checks still run and a warning is shown.
- Rate limit of 10 requests per minute, a 3000-character cap, and results cached by text.

## Privacy and AI use
The pasted text is sent to Groq for analysis. It is not saved to a database. Results are
kept in server memory, keyed by a hash of the text, until the server restarts. Please
remove sensitive client details before pasting. The output is a draft: always check and
edit it before you use it.

## Known limitations
- The rules are keyword lists. English works best, and only a few Hinglish words are known.
- Conflicting scope (for example 20 pages in two days) is not detected.
- The rate limit and the cache live in memory and reset when the server restarts.
- The AI can miss items, so the draft needs a human check.

## Team
Team VHack.
- Yamini Biswal: backend, AI prompt, quote verifier, rules, tests, deployment and documents.
- Priyanka Priyadarsini Das: frontend, editing and copy features.