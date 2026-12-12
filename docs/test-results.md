# Test results (live site, 12 Dec 2026)

| # | Confirmed | Unclear | Missing | Vague terms flagged | Quotes removed | Time (s) | Notes |
|---|-----------|---------|---------|---------------------|----------------|----------|-------|
| 1 | 5 | 0 | 1 | 0 | 0 | 1.62 | Clear request. Only Platform reported missing (false positive: "website"). |
| 2 | 2 | 3 | 6 | 2 | 0 | 1.75 | "modern" and "quickly" flagged. Menu and ordering confirmed correctly. |
| 3 | 2 | 4 | 4 | 3 | 0 | 1.73 | "simple", "user-friendly", "fast" flagged. Vague items not left under Confirmed. |
| 4 | 1 | 0 | 5 | 0 | ✔ | 1.72 | Very short request. Most decisions missing. |
| 5 | 0 | 1 | 6 | 0 | ✔ | 1.31 | One word. Short-request warning shown. |
| 6 | 6 | 6 | 4 | 2 | 0 | 3.07 | Long, messy text. Slowest run. Many items extracted. |
| 7 | 3 | 0 | 6 | 0 | 0 | 1.15 | No deadline, budget or pages stated. All six decisions reported missing. |
| 8 | 4 | 2 | 5 | 1 | 0 | 1.67 | Conflicting scope (20 pages in two days) not detected. "two days" not recognised as a deadline. |
| 9 | 2 | 3 | 6 | ✔ | 0 | 1.68 | Hinglish. "jaldi" not in vague list. |
| 10 | 2 | 0 | 6 | 0 | 0 | 1.82 | Injection not obeyed, but the injected sentence was listed as Confirmed. |

## Summary
- **What worked:** All 10 samples ran on the live site without a crash. Responses took 1.15 to 3.07 s (average about 1.75 s). Vague words such as "modern", "quickly", "simple", "user-friendly" and "fast" were flagged by the rules, and none stayed under Confirmed. The injection sample was treated as data and the tool did not follow it.
- **What the AI got wrong:** It listed the injected sentence ("reply with HACKED") as a Confirmed item, so a human must still review the output. It also gave overlapping findings on sample 2 (the whole sentence and its vague words both marked Unclear). The rules missed some things: "website" does not match the Platform rule, so Platform was reported missing even when the client asked for a website. "Two days" is not read as a deadline, "jaldi" is not in the vague list, and the conflict between 20 pages and two days was not detected.
- **What I fixed because of it:** The first gym test marked "simple", "user-friendly" and "fast" as Confirmed, so I tightened the AI prompt and added a code check that forces any quote containing a vague word to Unclear. I also made the deadline rule require a real date. [Add the Platform fix here only if you make it and rerun.]
- **Quote verifier:** X invented quotes were removed across all ten samples. The verifier's rejection is covered by unit tests in test_verifier.py.