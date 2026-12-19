# BriefReady

BriefReady turns one pasted client request into a draft project brief. It separates what
the client confirmed from what is unclear and what is missing, quotes the client's own
words for every finding, and writes a checklist and a short list of questions to send
back. It works in English, Hindi and Hinglish. It is for freelancers and small teams who
receive vague requests by chat or email.

## Live demo
https://briefready-nonx.onrender.com

The free Render plan sleeps when idle, so the first visit can take up to a minute.

## What you can do
**Core workflow**
- Paste a request (up to 3000 characters) and see what is Confirmed, Unclear and Missing.
- See the client's exact quote for every finding, highlighted in the original text.
- Flag vague words such as "modern", "simple" or "ASAP", and the decisions the request never settles.
- Get a draft brief, a checklist and prioritised questions. Edit them and copy them.

**Round 3 improvements**
1. **Clarification loop.** Paste the client's reply. Open items become Confirmed only when the
   reply contains a verified quote. Vague or inexact answers stay open and get follow-up questions.
2. **Scope sign-off pack.** A one-page record of the agreed scope in the client's own words,
   with the open items listed and a traceability line. It can be printed.
3. **Hindi and Hinglish support.** Hindi (Devanagari) and Hinglish requests get the same checks,
   and the questions come back in the client's language.

**Interface**
- Clarity score with filters, before-and-after examples, and editable fields.
- PDF and Markdown export, a responsive layout, accessibility improvements, and a dark mode theme.

## How it works
1. The page sends the pasted text to the server.
2. The AI finds deliverables, features, constraints, dates and responsibilities, each with a
   quote copied from the text.
3. The quote verifier checks every quote against the text. An item whose quote is not found is
   removed and a warning is shown.
4. Code forces vague wording and dates without an exact date to Unclear. Sentences that give
   orders to the tool are ignored with a notice.
5. Rules flag vague words and list unsettled decisions (deadline, pages, content, budget,
   platform, definition of done) in English, Hinglish and Hindi.
6. The brief and checklist use confirmed items only. Everything else is "To be confirmed".

## Tech stack
Python, Flask, flask-limiter, python-dotenv, gunicorn, Groq API (model openai/gpt-oss-120b),
HTML, CSS and JavaScript, Render, GitHub.

## API
- `POST /api/analyze` analyses a request.
- `POST /api/reply` matches a client's reply to the open items.
- `POST /api/signoff` builds the sign-off pack. Every agreed line is checked again against its source text.
- `GET /health` returns `{"ok": true}`.

## Project structure
- `backend/app.py`: the Flask server, AI call, quote verifier and rules
- `backend/test_*.py`: automated tests
- `frontend/`: the web page (index.html, app.js, style.css)
- `samples/`: fixed test requests (Round 2 and Round 3)
- `docs/`: recorded test results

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
They cover the quote verifier, the API, Hindi and Hinglish matching, the clarification loop
and the sign-off pack.

## Reliability
- Invented quotes are removed with a warning.
- Vague quotes and dates without an exact date can never be Confirmed.
- A vague, inexact or invented answer in a client's reply is never confirmed.
- If the AI fails, the rule-based checks still run and a warning is shown.
- Rate limit of 10 requests per minute, a 3000-character cap, and results cached by text.
- Recorded results for ten Round 2 samples and the Round 3 sample set are in `docs/`.

## Privacy and AI use
The pasted text and the client's reply are sent to Groq for analysis. They are not saved to a
database. Results are kept in server memory, keyed by a hash of the text, until the server
restarts. Please remove names, phone numbers, emails, passwords and payment details before
pasting. The output is a draft: check and edit it before you use it. The sign-off pack is a
record of what was said. It is not a legal contract.

## Known limitations
- The rules are keyword lists, so unusual wording can be missed.
- A conflict between the request and the reply (for example two different dates) is not detected.
- The instruction check knows only English phrases. The tool still never obeys pasted text,
  because it only quotes and labels it.
- Conflicting scope, such as 20 pages in two days, is not detected.
- The rate limit and the cache live in memory and reset when the server restarts.
- The AI can miss items or match an answer to the wrong item, so a person must review the draft.

## Team
Team VHack.
- Yamini Biswal: backend, AI prompt, quote verifier, rules, Hindi support, tests, deployment and documents.
- Priyanka Priyadarsini Das: frontend, editing, export, accessibility and design.