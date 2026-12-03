# Week 10 · completion record

Date: 22 November 2026. Branch: `week/10-delivery`, based on `main` at `1d43043`, with the uncommitted Week 9 material kept as it is. The user requested the Week 10 material, following the earlier weeks; the lecture recording follows separately.

Status: complete material, browser-verified and read natively. Lecture video recorded and rendered with the presenter avatar on 22 November 2026 (section "Lecture video" below).

## Files and scope

| Deliverable | Path |
|---|---|
| Interactive deck | `site/weeks/week-10.html`, `site/weeks/week-10.js` |
| Reading copy | `site/pdf/week-10.pdf` · 27 pages |
| Instructor guide | `notes/week-10.scene-guide.md` |
| Teaching data | `plan/assets/demo-fixtures.json`, synchronized to `site/assets/fixtures/` |
| Index and status | `site/index.html`, `README.md` |
| Automated coverage | CI expression widened to Week 10 and its PDF; Week 10 layout scan included |

Twelve deck pages; the eight manifest scene identifiers are unchanged: change-through-gates, continuous-does-not-mean-uncontrolled, artifact-and-configuration, deployment-and-exposure, recover-after-release, delivery-measures, feedback-after-release, release-rationale. Twenty presets contain 79 scene states; the opening buttons and the six check questions bring inspection to 91 states. No continuation page was needed: each scene fits its page at the Week 9 type scale. The canonical case, earlier weekly fixtures, earlier decks and the shared shell remain unchanged.

## Outcome coverage

| Plan outcome | Explanation and answered check |
|---|---|
| Explain continuous integration, continuous delivery and continuous deployment without tying them to a vendor | `continuous-does-not-mean-uncontrolled`: three lanes over the same build and checks, the production release decision in each, an added human decision that turns deployment into delivery; tools named only as dated examples; closing check 1. |
| Identify which evidence a release gate provides and its limitations | `change-through-gates`, opening: seven gates with what each observes, the static-check scope, the stopped first revision, CH-02 from an automated assistant stopped by the R-03 matrix, the labeled nightly placement; `feedback-after-release`. |
| Explain why the tested artifact and production artifact must be related unambiguously | `artifact-and-configuration`: r7 with lock L1 gives A-101, r7 rebuilt with lock L2 gives A-103, promotion by digest, provenance beside test outcomes, build identities and the provenance check; closing checks 2 and 5 and the transfer question. |
| Compare deployment, user exposure, rollback and forward recovery | `deployment-and-exposure` and `recover-after-release`: deployed against exposed, cohorts and the flag record, the 300 records and 40 emails a rollback leaves, the compatibility-preserving transition, the forward correction and reconciliation; closing check 4. |
| Interpret a small balanced set of delivery measures with explicit denominators | `delivery-measures`: all five DORA measures computed from D01 to D10 in the 7-day window with each denominator, distinct numerators for failures and rework, the labeled bookkeeping split; closing check 3. |

`release-rationale` carries the release record for A-101 and its no-safe-rollback variant.

## Choices made from earlier weeks' findings

- **Prediction answers stay open.** Every condition change settles its motion before the next frame (`instantConditionChange`), and no caption, heading, label, status or table states an answer while its prediction is open.
- **Answers are spread.** The 20 predictions have correct answers A 6, B 7 and C 7. Each condition asks its own question.
- **Plan wording is kept** for principles, outcomes and the six checks, as Weeks 6 to 9 do.
- **Identifiers stay whole.** Case changes never touch identifiers, and identifiers such as A-101, CH-02 or AUTHZ_MODE never break across lines in stage text or captions.
- **Presenter corner.** Stage text stays out of the presenter corner in every state. Rail text reaches the corner in 39 states, all of them prediction or principle states, the same pattern as Weeks 4 to 9.

## Source review

S01, S02, S16 and S17 are the week's primary references; their Week 10 checks of 22 November 2026 are recorded in `plan/18_sources.txt`. The DORA measure names and meanings are paraphrased from S17 and applied to the simulated delivery records only. The changes, artifacts, digests, settings, cohorts, versions, records and workloads are original fictional teaching fixtures.

## Verification evidence

All scripts used this repository's `.venv/Scripts/python.exe`. Checks ran locally on Windows; the widened CI workflow has not been run on a remote service.

| Check | Actual result |
|---|---|
| `plan/tools/build_manifest.py --check` | Current. |
| `plan/tools/check_plan.py` | PASS: 100 anchor fixtures checked; every new computed result (both R-02 revisions over six duration cases, CH-02's cancel check over the five matrix rows, the cohort limit check, the five delivery measures for the ten records and for the split) is an executed snippet. |
| `plan/tools/build_combined.py --check`; `scripts/sync_fixtures.py --check`; `scripts/build_index.py --check` | Derived plan copies, site fixtures and course index current. |
| `pytest -k "w10- or test_week_pdf_exists_and_reads[10] or test_plan"` | 106 passed, 8 skipped (scenes without sliders), 0 failed, in 144 seconds. |
| `pytest -k "w09- or test_week_pdf_exists_and_reads[9]"` | Week 9 regression after the shared fixture update: 105 passed, 8 skipped (scenes without sliders), 0 failed. |
| `scripts/check_deck_text.py --week 10` | PASS: 927 distinct lines, 478 sentences, zero style or public-content findings. |
| `scripts/inspect_deck.py --layout --week 10 --shots` | 91 states across 12 pages, zero layout findings, zero browser errors. Text in the presenter corner in 39 states, all rail text in prediction or principle states. |
| Native read | Every state through contact sheets; changed states at full size. The read found and fixed: a cancellation matrix and its note running into the status line (twice), identifiers broken at their hyphen in captions and status lines, lane names hidden until their step so the stage looked empty, a gate table whose observation column pushed the matrix out of its card, an identity comparison shown as two dense text cards (now a diagram), a request arrow drawn across a setting chip, a response-time label wrapping below its bar, and type below the Week 9 scale in several diagrams and tables. |
| `scripts/export_pdf.py --week 10` | 27 pages, read page by page. The read found and fixed: the opening page repeating its first sentence, a panel note starting in lower case, a doubled “?.” after a question, and the scene 1 matrix note touching the status line. |
| Preservation audit | The fixture additions were merged by a script that compared every existing value before writing: all earlier fixture values unchanged, additions only; no earlier deck, PDF, note or shared-shell file changed. |

Versions actually tested: Python 3.10 of this repository's environment; Playwright Chromium of this environment; PyMuPDF 1.28.2; Pillow. No runtime library was added to the deck.

Evidence: `build/inspect/week-10/` holds the layout report, the presenter-corner report and 91 state captures. `build/` is not tracked.

## Lecture video (22 November 2026)

The Week 10 lecture was recorded from this deck in the tutorial workspace (Chrome full screen at 3840 by 2160, 60 fps): 43 accepted takes. The narration was written to the recorded footage afterwards (record first) and synthesized: 178 units over a 42:29 edit. The edit adds a short cold open of recorded mechanisms, three explanatory animations, floating detail panels that enlarge the small deck text the words depend on (every prediction question is enlarged while it is read, and its card is held on screen while the answer letter is named), clean plates over two browser download notices, and the presenter avatar (41 generated parts, six of them repaired by a gentle zoom; hidden while deck text sits in its corner). Two review renders and 84 targeted previews were read natively before the master.

**Deck change after recording.** The page 6 lead (`#/deployment-and-exposure`) read "A flag and a cohort decide who sees its new path.", which states the answer of that page's prediction while it is open. It now reads "Find out who sees its new path." (`site/weeks/week-10.js`); `scripts/check_deck_text.py --week 10` passes and the reading PDF is re-exported (its print view never carried the lead). The recorded video keeps the original page and covers that sentence until the answer is revealed.

Master file: `SE_W10_20261122_4K.mp4` (42:29, in the workspace), with its DaVinci Resolve project and timeline beside it. The recording state, checks and review evidence live in the workspace handoff (`projects/software_engineering/week10/HANDOFF.md` there). The video and its captions are English; the video upload remains with the course author.

## Recording status and limits

The deck provides the frozen shell's `record=1` behavior, individually named pointer targets, deterministic states, reduced motion and print panels. Narration, shot list, timing budget and recording route live in the tutorial workspace, not in this repository.

The PDF is a browser reading copy with selectable text and vector diagrams; tagged-PDF conformance is not claimed. Weeks 12 to 14 remain in preparation; Week 11 retains its earlier shell sample.
