# Week 12 · completion record

Date: 8 December 2026. Branch: `week/12-maintenance`, based on `main` at `b1d21ee`. The Week 12 material was requested in the same style and quality as Weeks 9 to 11.

Status: complete material, browser-verified and read natively. Lecture recording and production follow in the tutorial workspace.

## Files and scope

| Deliverable | Path |
|---|---|
| Interactive deck | `site/weeks/week-12.html`, `site/weeks/week-12.js` |
| Reading copy | `site/pdf/week-12.pdf` · 25 pages |
| Instructor guide | `notes/week-12.scene-guide.md` |
| Teaching data | `plan/assets/demo-fixtures.json`, synchronized to `site/assets/fixtures/` |
| Source verification & plan build | `plan/18_sources.txt`, `Software_Engineering_14_Week_Plan.md`, `Software_Engineering_14_Week_Plan.pdf` |
| Index and status | `site/index.html`, `README.md` |
| Automated coverage | `.github/workflows/ci.yml` widened to Week 12 (`w12-`, `test_week_pdf_exists_and_reads[12]`, and the Week 12 layout scan) |

Thirteen deck pages; the eight manifest scene identifiers are unchanged: `understand-before-changing`, `safe-small-change`, `expand-migrate-contract`, `technical-debt-with-interest`, `prioritize-by-consequence`, `dependency-and-interface-retirement`, `resource-per-useful-outcome`, `evolution-record`. Principles and the six closing checks sit on separate pages (`principles` and `checks`). Eighteen presets contain 113 scene states; the opening dependents, the principles page and the six check questions bring inspection to 128 states. Every visible text renders at 22 CSS px or larger. The canonical case, earlier weekly fixtures, earlier decks and the shared shell remain unchanged.

## Outcome coverage

| Plan outcome | Explanation and answered check |
|---|---|
| Distinguish observed existing behavior from intended required behavior | `understand-before-changing`: observations of the legacy handler beside R-02 (121 minutes observed accepted, required rejected), a characterization check that records rather than decides, and the 121-to-120 correction as a bug fix with a frozen check that fails on the fix; `safe-small-change` separates a behavior-preserving extraction from a whole rewrite; closing check 2. |
| Explain a compatibility-preserving data transition and its recovery conditions | `expand-migrate-contract`: record forms for B-001, the six-cell reader-record matrix resolved one record form per Step, three contraction conditions, rollback after contraction, an early contraction that breaks the Room door display, and restore evidence beyond a successful backup job (usable data, consistency, later writes after 02:00, restoration interruption, requirement-owned targets, the delivered 11:30 email); `dependency-and-interface-retirement` attaches usage evidence and removal conditions; closing checks 1 and 5. |
| Identify the future change cost and risk represented by a specific debt item | `technical-debt-with-interest`: untidy code, a defect and a debt item told apart; the three copies of the R-02 rule shown one per Step; a debt record with shortcut, interest, trigger, repayment, assumptions and revisit point; frequent change moves repayment to now; closing check 3. |
| Prioritize maintenance using evidence about impact, uncertainty, and reversibility | `prioritize-by-consequence`: four needs compared one property per Step with a reasoned order and no numeric score; a public path raises urgency without changing the order; a fictional unsupported dependency moves its update path to first. |
| Compare resource use per successful task without overstating environmental conclusions | `resource-per-useful-outcome`: 1,000 and 200 storage reads for 100 successful searches (10 and 2 per successful search, 80% fewer) under the same correctness and freshness conditions, a labeled resource proxy with no SCI score, and a stale cache whose fewer reads are not useful outcomes; closing check 4. `evolution-record` keeps the transition's state shared with people and the assistant instruction file; closing check 6 transfers the reasoning to a desktop document format. |

## Choices made from earlier weeks' findings

- **Prediction answers stay open.** No caption, rail text, badge, table, chip, heading, condition label or status line states an answer while its prediction is open; a script checks every pre-reveal state against its correct option (`build/week12-review/scripts/leak_check.py`: 0 leaks). Each condition opens on its own question, and a preset opens its state 0 without the answer.
- **The decide card stays on screen in the reveal state.** The question and all three options remain, with the correct option outlined, its key marked `A ✓`, `B ✓` or `C ✓` at the option's size, and the card titled "The answer".
- **One narrated value per Step.** Rows, matrix columns, bars, consumers, copies and record rows appear one per Step; the evolution record and the debt copies were split accordingly.
- **Answers are spread evenly.** The 18 predictions have correct answers A 6, B 6 and C 6.
- **Plan wording is kept** for principles, outcomes and the six checks.
- **Identifiers stay whole and keep their case.** Identifiers are wrapped against breaking and exempted from upper-case styling; a rendered-text scan found no lowercased or case-transformed identifier or name.
- **Presenter corner and subtitle band.** The rail is compacted (shorter spacing, hidden progress dots and condition eyebrow) instead of shrinking type: no text, card, chip, cell or control reaches `x >= 1664, y >= 696` in any of the 128 states, and no lesson text enters the subtitle band (`x 288..1632, y >= 864`).
- **Interactive motion.** Web Animations API transitions (rule pills gliding from the Handler into the Policy interface, rows and matrix cells resolving, bars growing, order rows sliding to their new rank, record rows and file lines appearing) settle within about one second, stay deterministic under `?record=1` and disable cleanly under `?motion=off`.

## Source review

S01, S02, S23, S24, S37 and S56 are the week's primary references; all six were live-checked on 8 December 2026 (HTTP 200) and recorded in `plan/18_sources.txt`. Maintenance, evolutionary database design, engineering over time, the SCI specification's requirements and the backup-versus-restore distinction are paraphrased from those references and applied only to fictional room-booking fixtures.

## Verification evidence

All scripts ran locally on Windows using this repository's `.venv/Scripts/python.exe`. The widened CI workflow has not been run on a remote service.

| Check | Actual result |
|---|---|
| `plan/tools/build_manifest.py --check` | Current. |
| `plan/tools/check_plan.py` | PASS: 64 sources (52 cited by weeks), 106 anchor fixtures checked, including the five Week 12 duration snippets executed over 29, 30, 120, 121 and 122. |
| `plan/tools/build_combined.py --check`; `scripts/sync_fixtures.py --check`; `scripts/build_index.py --check` | Derived plan copies, site fixtures and course index current. |
| `pytest -k "w12- or test_week_pdf_exists_and_reads[12] or test_plan"` | 99 passed, 15 skipped (8 scenes without sliders, 7 scenes without `deck_shows`), 0 failed, in 135.49 seconds. |
| `pytest -k "w11- or test_week_pdf_exists_and_reads[11]"` | Week 11 regression after the shared fixture update: 100 passed, 13 skipped, 0 failed, in 115.06 seconds. |
| `scripts/check_deck_text.py --week 12` | PASS: 984 distinct lines, 0 of 457 sentences flagged (0.0%; limit 2%), 0 about proof or evidence, 0 public-content violations. |
| `scripts/inspect_deck.py --layout --week 12 --shots` | 128 states across 13 pages, 0 with findings, 0 console/page/network errors; presenter corner reached in 0 of 128 states. |
| Recording audit (`build/week12-review/scripts/audit_w12.py`, motion off and on) | 128 states: 0 corner elements, 0 band texts, 0 overflows or card overlaps, 0 lowercased identifiers, smallest rendered text 22 CSS px (cap height 15 CSS px, 30 px at 4K), highest rail card bottom 689 px. |
| Native read | All 128 states read through contact sheets and changed states at 4K full size. The read found and fixed: rail cards reaching the presenter corner in reveal states, stages overflowing into the subtitle band, card overlaps from flex shrinking, an upper-cased `durationMinutes` in a card title, a duplicated "bug fix" label, restore-evidence notes that were untrue for two items, a stale-cache mark that wrongly failed the R-01 check, a lowercased "Bo", duplicated rank words in captions, an empty order card before any rank, column widths jumping between states, and casing after colons in captions and print notes. |
| `scripts/export_pdf.py --week 12` | 25 pages, read page by page through contact sheets; the final text was re-checked after the last caption and print-note fixes. |
| Preservation audit | Week 12 fixture additions were merged by a preservation-checking script confirming every pre-existing key and value remained identical; no earlier deck, PDF, note or shared-shell file changed. |

Versions actually tested: Python 3.10.11 of this repository's environment; Playwright Chromium of this environment; PyMuPDF 1.28.2; Pillow 12.3.0. No runtime library was added to the deck.

Evidence: `build/inspect/week-12/` holds the layout report, presenter-corner report and state captures; `build/week12-review/` holds the recording audit, contact sheets, PDF renders and the author report. `build/` is not tracked.

## Recording status and limits

The deck provides the frozen shell's `record=1` behavior, individually named pointer targets, deterministic states, reduced motion and print panels. Narration, shot list, timing budget and recording route live in the tutorial workspace, not in this repository.

The shared shell still prints "Student notes" as the PDF cover heading and "Student heading" in its scene table; both come from `site/shared/` and were left unchanged. The PDF is a browser reading copy with selectable text and vector diagrams; tagged-PDF conformance is not claimed. Weeks 13 and 14 remain in preparation.

## Lecture video (8 December 2026)

The lecture was recorded from this deck and completed on 8 December. The 4K recording runs 33:51 at 60 fps. It has English captions and 46 chapters.
