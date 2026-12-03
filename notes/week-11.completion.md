# Week 11 · completion record

Date: 2 December 2026. Branch: `week/11-reliability`, based on `main` at `1d43043`, preserving the pre-existing uncommitted Weeks 9 and 10 working-tree material unchanged. The user requested the Week 11 material in the same style and quality as earlier weeks, followed by lecture recording in the tutorial workspace.

Status: complete material, browser-verified and read natively. Lecture recording and production follow in the tutorial workspace.

## Files and scope

| Deliverable | Path |
|---|---|
| Interactive deck | `site/weeks/week-11.html`, `site/weeks/week-11.js` |
| Reading copy | `site/pdf/week-11.pdf` · 24 pages |
| Instructor guide | `notes/week-11.scene-guide.md` |
| Teaching data | `plan/assets/demo-fixtures.json`, synchronized to `site/assets/fixtures/` |
| Source verification & plan build | `plan/18_sources.txt`, `Software_Engineering_14_Week_Plan.md`, `Software_Engineering_14_Week_Plan.pdf` |
| Index and status | `site/index.html`, `README.md` |
| Automated coverage | `.github/workflows/ci.yml` widened to Week 11 (`w11-`, `test_week_pdf_exists_and_reads[11]`, and Week 11 layout scan) |

Thirteen deck pages; the eight manifest scene identifiers are unchanged: `define-good-service`, `latency-is-a-distribution`, `correlate-the-observations`, `hypothesis-before-fix`, `retry-amplification`, `mitigate-and-communicate`, `actionable-alerts`, `learn-after-the-incident`. Principles and the six closing checks sit on separate pages (`principles` and `checks`) so every card and answer remains readable without crowding. Eighteen presets contain 72 scene states; the opening controls and the six check questions bring inspection to 85 states. Every scene uses the standard two-column layout at the Week 9–10 recording type scale (`>= 20 px` stage body text). The canonical case, earlier weekly fixtures, earlier decks, and the shared shell remain unchanged.

## Outcome coverage

| Plan outcome | Explanation and answered check |
|---|---|
| Define an eligible event, a good event, an indicator, and an objective for a specific service promise | `define-good-service`, opening: eligibility, correctness, and timing classification (`classify_booking_event`), honest timely conflict as a good outcome, fast wrong confirmation and slow correct response as bad outcomes, 980 / 1,000 = 98% against a 99% objective, 10-event error budget and burn rate 2 (3.5 days), separated from Q-01 (`p95 <= 500 ms`, 50 concurrent users); closing checks 1 and 2. |
| Interpret a latency distribution without relying only on its average | `latency-is-a-distribution`: two 20-request datasets (`A` and `B`) sharing the exact mean of 220 ms while `p95` jumps from 200 ms to 1,100 ms, nearest-rank quantile calculation across sorted values, and two-bar vs full-histogram comparison; closing check 3. |
| Use correlated observations to distinguish plausible incident causes | `correlate-the-observations` and `hypothesis-before-fix`: correlated incident packet (`req-7f3a`, `rel-1042`, `trace-91a`, `pool_waiting = 17`, redacted log with masked `email_hash`) showing separate roles of metrics, traces, and logs, async notification outside the synchronous request path (`req-9c12`), and four hypotheses tested against specific distinguishing observations (`H2` supported, `H1` / `H3` / `H4` ruled out or unsupported); closing check 4. |
| Explain how retries can increase load and why recovery controls need conditions | `retry-amplification`: live step/run FIFO queue toy model (capacity 2/round, `Q1–Q6`, `Q6#1` dropped in round 1) comparing naive immediate retries (peak queue 7, 7 duplicate effects, 13 served attempts, drains round 7) against bounded retries with backoff, timeout budget, and circuit breaker (peak queue 3, 0 duplicate effects, 6 served attempts, drains round 4), plus operation keys (Week 6) and admission control / load shedding; closing check 5. |
| Separate immediate mitigation from later causal learning | `mitigate-and-communicate`, `actionable-alerts`, and `learn-after-the-incident`: six-stage timeline (`Detect → Assess impact → Mitigate → Verify recovery → Communicate → Investigate`) with explicit coordinator/operator/communicator handoff, safe exposure rollback vs unsafe rollback when stored schema changed, actionable burn-rate alert vs noisy CPU threshold, and blame-free post-incident review producing four verifiable system follow-ups; closing check 6 (transfer outside room booking). |

## Choices made from earlier weeks' findings

- **Prediction answers stay open.** Every condition change settles motion before the next frame (`instantConditionChange`), and no caption, rule bar, comparison table, label, or status badge states the answer while its prediction is open.
- **Answers are spread evenly.** The 18 predictions have correct answers A 6, B 6, and C 6. Each condition asks its own question.
- **Plan wording is kept** for principles, outcomes, and the six checks, matching Weeks 6 to 10.
- **Identifiers stay whole.** Case rules leave identifiers (`R-01`, `Q-01`, `req-4b7f`, `rel-1042`, `trace-91a`, `Q6#1`, `quick_rebook`) intact without mid-token line breaks.
- **Presenter corner.** Stage text stays out of the presenter corner (`x >= 1664, y >= 696` at 1920x1080) in every state. Rail text reaches the corner in 30 of 85 states, all prediction or principle states, matching Weeks 4 to 10.
- **Interactive motion.** Web Animations API transitions (gliding request-token pill, bar grows, Chart.js histogram reveals, staggered waterfall spans, verdict reveals, live FIFO queue run/pause with sliding served/retry pills, timeline glows, and alert-card reveals) remain deterministic under `?record=1` and disable cleanly under `?motion=off`.

## Source review

S01, S02, S20, S21, S22, S45, S55, and S59 are the week's primary references; all eight were live-checked on 2 December 2026 (HTTP 200) and recorded in `plan/18_sources.txt`. SLI/SLO/error-budget/burn-rate concepts and OpenTelemetry signal roles are paraphrased from those references and applied only to fictional room-booking fixtures. All requests, timings, traces, queues, logs, incidents, alerts, and follow-ups are original fictional teaching fixtures.

## Verification evidence

All scripts ran locally on Windows using this repository's `.venv/Scripts/python.exe`. The widened CI workflow has not been run on a remote service.

| Check | Actual result |
|---|---|
| `plan/tools/build_manifest.py --check` | Current. |
| `plan/tools/check_plan.py` | PASS: 64 sources (52 cited by weeks), 103 anchor fixtures checked; every computed result (SLI/SLO classification snippet `classify_booking_event`, both 20-request latency distributions and nearest-rank percentiles, naive vs bounded retry queue simulations) is verified. |
| `plan/tools/build_combined.py --check`; `scripts/sync_fixtures.py --check`; `scripts/build_index.py --check` | Derived plan copies, site fixtures, and course index current. |
| `pytest -k "w11- or test_week_pdf_exists_and_reads[11] or test_plan"` | 101 passed, 13 skipped (8 scenes without sliders, 5 bridge scenes without `deck_shows`), 0 failed, in 119.82 seconds. |
| `pytest -k "w10- or test_week_pdf_exists_and_reads[10]"` | Week 10 regression after shared fixture update: 105 passed, 8 skipped (scenes without sliders), 0 failed, in 119.57 seconds. |
| `scripts/check_deck_text.py --week 11` | PASS: 922 distinct lines, 0 of 359 sentences flagged (0.0%; limit 2%), 0 about proof or evidence, 0 public-content violations. |
| `scripts/inspect_deck.py --layout --week 11 --shots` | 85 states across 13 pages, 0 layout findings, 0 console/page/network errors. Presenter corner reached in 30 states, all rail prediction or principle states. |
| Native read | All 85 states inspected through contact sheets (`build/inspect/week-11/sheets/`) and changed states at 4K full size. The read found and fixed: 15 state-0 rail vertical overflows and 1 Scene 7 state-3 overflow, stray manual backticks interacting with `protectIds()`, Chart A `p95` callout label overlapping a histogram bar, duplicate `n = 20` table text, stale `is-dim` class on Scene 1 state 5, wrapped verdict badges in Scene 4, left-aligned numeric headers in Scene 5, WCAG AA contrast ratio (3.26 -> > 4.5) on Scene 6 state-0 `<tspan>` by removing dim opacity at state 0, and prediction-answer leaks at state 0 of Scenes 1, 2, 3, 5, and 6. |
| `scripts/export_pdf.py --week 11` | 24 pages, inspected through contact sheets and updated full-size check renders (`p13`–`p15` re-verified after the final comparison-table visibility update). |
| Preservation audit | Week 11 fixture additions were merged by a preservation-checking script confirming every pre-existing key and value remained identical; no earlier deck, PDF, note, or shared-shell file changed. |

Versions actually tested: Python 3.10.11 of this repository's environment; Playwright Chromium of this environment; PyMuPDF 1.28.2; Pillow 12.3.0. No runtime library was added to the deck.

Evidence: `build/inspect/week-11/` holds the layout report, presenter-corner report, 85 state captures, contact sheets, and PDF check renders. `build/` is not tracked.

## Recording status and limits

The deck provides the frozen shell's `record=1` behavior, individually named pointer targets, deterministic states, reduced motion, and print panels. Narration, shot list, timing budget, and recording route live in the tutorial workspace, not in this repository.

The PDF is a browser reading copy with selectable text and vector diagrams; tagged-PDF conformance is not claimed. Weeks 12 to 14 remain in preparation.

## Lecture video (2–3 December 2026)

The lecture was recorded from this deck on 2 December and completed on 3 December. The 4K recording runs 30:08 at 60 fps. It has English captions and 32 chapters.
