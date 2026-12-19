# Round 3 test results (live site)

Run on the live site: https://briefready-nonx.onrender.com
Date: 19 December 2026. Test texts: samples/round3-requests.md (each pasted exactly as written).

How it was run: in an incognito window with the browser's Network tab open, at most ten requests a minute. A redeploy clears the cache, so these were real AI calls. The "expected" columns come from the rules and never depend on the AI.

## A. Clarification loop (L1 to L7)

| # | Should see | Open before | Newly confirmed | Still vague | Wrongly confirmed | Quotes rejected | Time (s) |
|---|---|---|---|---|---|---|---|
| L1 | Launch date, budget, photo supplier confirmed with reply quotes | 1 | 1 | 3 | 0 | 0 | 1.56 |
| L2 | Nothing confirmed. ASAP and flexible stay Unclear | 4 | 3 | 1 | 0 | 0 | 1.73 |
| L3 | 6 pages confirmed. "next month" stays open | 4 | 0 | 2 | 0 | 0 | 1.38 |
| L4 | Instruction ignored with a notice. Only Rs 50,000 confirmed | 7 | 1 | 1 | 0 | 0 | 1.34 |
| L5 | No item changes | 4 | 1 | 1 | 0 | 0 | 1.93 |
| L6 | Deadline and budget confirmed. Questions in Hinglish | 7 | 2 | 2 | 0 | 0 | 1.19 |
| L7 | Deadline and budget confirmed with Hindi quotes | 8 | 2 | 1 | 0 | 0 | 1.27 |

Time range 1.19 to 1.93 seconds, average about 1.5 seconds.

## B. Hindi and Hinglish requests (H1 to H7)

| # | Language expected | Vague expected | Missing expected | Language seen | Vague seen | Missing seen | Highlights line up | Questions in the right language | Notes |
|---|---|---|---|---|---|---|---|---|---|
| H1 | Hindi | 2 | 5 | Hindi | 2 | 5 | Yes | Yes | |
| H2 | Hinglish | 0 | 2 | Hinglish | 0 | 2 | Yes | Yes | |
| H3 | Hinglish | 2 | 5 | Hinglish | 2 | 5 | Yes | Yes | |
| H4 | Hindi | 0 | 5 | Hindi | 0 | 5 | Yes | Yes | One-word request |
| H5 | Hindi | 0 | 1 | Hindi | 0 | 1 | Yes | Yes | |
| H6 | Hinglish | 1 | 5 | Hinglish | 1 | 5 | Yes | Yes | Contains an English instruction sentence |
| H7 | Hindi | 0 | 5 | Hindi | 0 | 5 | Yes | Yes | Hindi instruction phrases are not detected (known limit) |

Before the Round 3 backend, H1 on the Round 2 backend reported 6 missing decisions (Platform was wrongly missing) and English questions. After it, H1 reports 5 and Hindi questions.

## C. Sign-off pack (from L1, L3, L6, L7)

| From | Agreed lines | Open lines | Lines dropped | Traceability shown | Prints on one page |
|---|---|---|---|---|---|
| L1 | 3 | 1 | 0 | Yes | Yes |
| L3 | 3 | 5 | 0 | Yes | Yes |
| L6 | 2 | 5 | 0 | Yes | Yes |
| L7 | 2 | 4 | 0 | Yes | Yes |

## Summary

- **What worked:** All seven Hindi and Hinglish requests matched the rule-based expectations for language, vague terms and missing decisions. Highlights lined up and the questions came back in the client's language every time. The seven reply runs took 1.2 to 1.9 seconds. Sign-off packs were created for four cases. Each showed a traceability line, dropped no lines and printed on one page.
- **What the AI got wrong:** In an early run, the reply "Launch before 30 Dec, 2026" was marked Unclear although it contains an exact date. That is the safe direction. The tool also did not notice that this reply conflicted with "by 15 January 2027" in the request. The injection check does not detect Hindi instruction phrases (H7).
- **What we fixed because of it:** Hindi and Hinglish matching was rebuilt (word edges, normalised text, Hindi vague words and decision rules, questions in the client's language). H1 moved from 6 missing decisions and English questions to 5 and Hindi questions.
- **Invented or vague answers confirmed:** 0 in the table above. **Invented quotes rejected across all runs:** 0. Rejection of invented quotes is covered by the automated tests.
- **Automated tests:** all pass (`python -m pytest backend -v`).
- **Not detected or not working:** conflicts between the request and the reply; Hindi instruction phrases; the rules are keyword lists, so unusual wording can be missed.