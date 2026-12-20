# MindBug

Finds the wrong rule behind a student's maths mistakes, and predicts how it will show up next.

ForgeHacks December 2026 · AI + Education · Solo

**Live:** https://mindbug-forgehacks.web.app

Building window: 20 Dec 2026, 22:30 IST to 27 Dec 2026, 22:30 IST.

## How it works

- 21 question types across integers, fractions, powers and roots, and algebra.
- 8 wrong rules ("beliefs"), each with the answer it would produce.
- A Bayesian model updates the probability of each rule after every answer and picks the next question to reduce uncertainty.
- The prediction is sealed with a SHA-256 fingerprint before the student answers.
- Answers are read by a small expression parser (no `eval`). Everything runs in the browser.
- Study tools: habit dashboard, homework step checker (with optional photo reading), exam warm-up and printable practice sheet.

## Run it

Serve the `public` folder, for example `python -m http.server 8090 -d public`, and open http://localhost:8090.
Checks: `node tools/check.js`. Model test: `node tools/evaluate.js`.

## Accuracy (simulated students only)

One run of `tools/evaluate.js`: 100 simulated students, 8% random slips.

| Measure | Result |
|---|---|
| Correct rule ranked first | 89/89 |
| Students with no wrong rule who were flagged | 0/11 |
| Next-answer prediction hit | 78/89 |
| Prediction in an untested topic hit | 76/87 |

These are optimistic: the simulated students follow exactly the rules the model knows, one rule each. Real students have not been tested yet.

## Planned features

1. Question screen and integers
2. Diagnosis of the wrong rule (MindBug AI: our own model, runs in the browser)
3. Sealed prediction
4. Fractions, powers, roots and algebra
5. Cross-topic prediction
6. Fix-it lessons and accuracy report
7. Optional Cloud AI mode for explanations in words

## Build log (IST)

| Time | What happened |
|---|---|
| 2026-12-20 21:11 | Planning only, before the building window. This README created. No code written. |
| 2026-12-20 22:45 | Piece 1: question screen, answer reader, integer questions |
| 2026-12-20 22:46 | Piece 2: MindBug AI diagnosis (Bayesian model, adaptive questions) |
| 2026-12-20 22:46 | Piece 3: sealed prediction with a SHA-256 fingerprint |
| 2026-12-20 22:46 | Piece 4: fractions, powers and roots, algebra |
| 2026-12-20 22:46 | Piece 5: cross-topic prediction |
| 2026-12-20 22:47 | Piece 6: fix-it lessons, retest, report and simulated accuracy test |
| 2026-12-20 22:47 | Tested the full flow in a browser |
| 2026-12-20 22:53 | Redesign, clearer start page, homework step checker, exam checklist |
| 2026-12-20 23:01 | Published to Firebase Hosting |
| 2026-12-20 23:13 | Dashboard with habit map and practice, photo homework check |
| 2026-12-20 23:18 | New design, exam warm-up, practice sheet, model explanation view |
| 2026-12-20 23:22 | Marked exercise-book design with handwriting and red pen |
| 2026-12-20 23:23 | Make browsers load the newest version straight away |
| 2026-12-20 23:24 | New logo: a bug circled in red pen |
| 2026-12-20 23:26 | Spot-the-mistake game, mistake cards, rough-work pad |
| 2026-12-20 23:27 | Beat the Bug game, points, streak and badges |
| 2026-12-20 23:28 | Back Yourself points game and two-player duel |

## AI tools

Claude Code is used to help build this project.
