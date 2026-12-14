# Week 13 · completion record

Date: 13 December 2026. Branch: `week/13-ai-assisted`, based on `week/12-maintenance` at `3e2f41f`. The Week 13 material was requested in the same style and quality as Week 12.

Status: complete material, browser-verified and read natively. Lecture recording and production follow in the tutorial workspace.

## Files and scope

| Deliverable | Path |
|---|---|
| Interactive deck | `site/weeks/week-13.html`, `site/weeks/week-13.js` |
| Reading copy | `site/pdf/week-13.pdf` · 28 pages |
| Instructor guide | `notes/week-13.scene-guide.md` |
| Teaching data | `plan/assets/demo-fixtures.json`, synchronized to `site/assets/fixtures/` |
| Source verification & plan build | `plan/18_sources.txt`, `Software_Engineering_14_Week_Plan.md`, `Software_Engineering_14_Week_Plan.pdf` |
| Index and status | `site/index.html`, `README.md` |
| Automated coverage | `.github/workflows/ci.yml` widened to Week 13 (`w13-`, `test_week_pdf_exists_and_reads[13]`, and the Week 13 layout scan) |

Fourteen deck pages; the eight manifest scene identifiers are unchanged: `plausible-candidate`, `shared-assumption`, `context-and-unknowns`, `bounded-actions`, `untrusted-instructions`, `output-and-flow`, `provenance-and-understanding`, `two-different-engineering-questions`. Principles, the six closing checks, the handoff and the sources sit on separate pages (`principles`, `checks`, `handoff`, `sources`). Twenty-two presets contain 132 scene states; the opening questions and the closing pages bring inspection to 148 states. Every visible text renders at 22 CSS px or larger. The canonical case, earlier weekly fixtures, earlier decks and the shared shell remain unchanged.

## Outcome coverage

| Plan outcome | Explanation and answered check |
|---|---|
| Evaluate a generated candidate against explicit requirements and independent checks | `plausible-candidate`: R-02 inputs replayed one per Step expose the 120-minute counterexample behind a fluent explanation; the one-character correction is judged by the replayed 120 and 121 results, not the unchanged prose; `context-and-unknowns` accepts four proposed boundary cases only after each value is checked against R-02; closing check 1. |
| Explain why agreement between generated code and generated tests can be weak evidence | `shared-assumption`: one shared reading feeds the code and its five passing tests; an independent check derived from R-02 fails on the candidate; a second assistant given the same misreading is another generator, not another basis; the ownership matrix shows a request-trusting `may_cancel` allowing Bo's claimed-owner request. |
| Identify permissions and approval boundaries appropriate to an automated engineering action | `bounded-actions`: the patch path, five unneeded capabilities decided one per Step, three limits enforced outside the model, broad unattended access reaching production, and an approval that means something only with the diff and check results attached; `context-and-unknowns` keeps an unknown staff policy as a question for the policy owner; closing checks 2 and 6. |
| Recognize untrusted content that attempts to redirect an automated workflow | `untrusted-instructions`: the fictional `docs/fast-path.md` note is content, not authority, named prompt injection [S34] and goal hijack [S44]; a workflow rule outside the model blocks the redirect, and filtering is shown as a partial layer; closing check 3. |
| Distinguish increased output from improved verified delivery and maintainable understanding | `output-and-flow`: the constructed toy model (8 equal changes) finishes in round 9 whether drafting is 2 or 4 a round, and in round 5 when verification doubles; four kinds of evidence answer different questions with no productivity multiplier; `provenance-and-understanding` shows the change record, the invented dependency and honest limits; `two-different-engineering-questions` separates build-time assistance from a hypothetical runtime model; closing checks 4 and 5. |

## Choices made from earlier weeks' findings

- **Prediction answers stay open.** No caption, rail text, badge, table, chip, heading, condition label or status line states an answer while its prediction is open; a script checks every pre-reveal state against its correct option (`build/week13-review/scripts/leak_check.py`: 0 leaks in 22 presets). Condition labels, card titles and enforcement items that hinted at an answer were reworded before the reveal.
- **The decide card stays on screen in the reveal state.** The question and all three options remain, with the correct option outlined, its key marked `A ✓`, `B ✓` or `C ✓` at the option's size, and the card titled "The answer".
- **One narrated value per Step, and the principle on its own Step.** Inputs, matrix cells, capabilities, evidence items, record rows and runtime needs appear one per Step; each scene's principle arrives on a separate final Step with a visible stage change. A stage-signature check found no Step without a stage change.
- **Answers are spread evenly.** The 22 predictions have correct answers A 7, B 8 and C 7, in the non-periodic order C A B B C A C B A A C B C A B B C A B C A B.
- **Plan wording is kept** for principles, outcomes and the six checks; each scene has a plain-language summary of at most twelve words.
- **Identifiers stay whole and keep their case.** Identifiers, file names and package names are wrapped against breaking and exempted from upper-case styling; a rendered-text scan found no lowercased or case-transformed identifier or name, and a PDF text scan found none either.
- **Presenter corner, subtitle band and free band.** The rail is compacted (shorter questions, one-line options and condition labels) instead of shrinking type: no text, card, chip, cell or control reaches `x >= 1664, y >= 696` in any of the 148 states, no lesson text enters the subtitle band (`x 288..1632, y >= 864`), and every page keeps a free 520 x 300 CSS px area, listed in the scene guide.
- **Fictional and dated content is labeled.** Candidates, notes, records and packages carry "fictional example" labels; the flow board is labeled a constructed toy model; the runtime model is labeled hypothetical; tool names appear only as dated 2026 examples with no ranking.

## Source review

S01, S02, S18, S19, S33, S34, S35, S44, S50, S53, S54 and S57 are the week's primary references; all twelve were live-checked on 13 December 2026 (HTTP 200) and recorded in `plan/18_sources.txt`. The S18 address redirects to the 2025 DORA report page; the S44 category names rest on the published summaries already recorded in the register. Verification, excessive agency, prompt injection, package hallucination, self-report and controlled-study limits and the AI-system development profile are paraphrased from those references and applied only to fictional room-booking fixtures.

## Verification evidence

All scripts ran locally on Windows using this repository's `.venv/Scripts/python.exe`. The widened CI workflow has not been run on a remote service.

| Check | Actual result |
|---|---|
| `plan/tools/build_manifest.py --check` | Current. |
| `plan/tools/check_plan.py` | PASS: 64 sources (52 cited by weeks), 107 anchor fixtures checked. |
| `plan/tools/build_combined.py --check`; `scripts/sync_fixtures.py --check`; `scripts/build_index.py --check` | Derived plan copies, site fixtures and course index current. |
| `pytest -k "w13- or test_week_pdf_exists_and_reads[13] or test_plan"` | 99 passed, 15 skipped (8 scenes without sliders, 7 scenes without `deck_shows`), 0 failed, in 127.29 seconds. A first run found one axe contrast failure (fixed, see below). |
| `pytest -k "w12- or test_week_pdf_exists_and_reads[12]"` | Week 12 regression after the shared fixture update: 98 passed, 15 skipped, 0 failed, in 135.76 seconds. |
| `scripts/check_deck_text.py --week 13` | PASS: 1078 distinct lines, 0 of 531 sentences flagged (0.0%; limit 2%), 0 about proof or evidence, 0 public-content violations. |
| `scripts/inspect_deck.py --layout --week 13 --shots` | 148 states across 14 pages, 0 with findings, 0 console/page/network errors; presenter corner reached in 0 of 148 states. |
| Recording audit (`build/week13-review/scripts/audit_w13.py`, motion off and on) | 148 states: 0 corner elements, 0 band texts, 0 free-band intrusions, 0 overflows, 0 code overflows, 0 Steps without a stage change, 0 lowercased identifiers, smallest rendered text 22 CSS px, highest rail card bottom 689 px. |
| Native read | All 148 states read through contact sheets and changed states at 4K full size. The read found and fixed: rail cards reaching the presenter corner, stages reaching the subtitle band, SVG tick labels scaling below 22 px, code lines overflowing their boxes, a header address overlapping the deck title, a change-record Requirement row that contradicted its own Reason row, card titles and status cells wrapping under their marks, a capability label overflowing into the next column, an evidence tag that stayed visible after evidence arrived, a warning symbol on a blocked redirect, a lowercased variant sentence, and awkward double colons in captions. |
| `scripts/export_pdf.py --week 13` | 28 pages, read page by page through contact sheets. The read found and fixed: panel notes that gave an answer without its question (each note now states both), a lowercased "Campus Rooms" in a print note, and "round0" from the shared flow fixture text. |
| Accessibility (axe, through the deck tests) | A dimmed card's muted text failed contrast (3.37); the dimmed card opacity was raised and the scene now passes. |
| Preservation audit | Week 13 fixture additions were merged by `build/week13-review/scripts/add_w13_fixtures.py`; a comparison against the branch base confirmed every pre-existing key and value unchanged; no earlier deck, PDF, note or shared-shell file changed. |

Versions actually tested: Python 3.10.11 of this repository's environment; Playwright Chromium of this environment; PyMuPDF 1.28.2; Pillow 12.3.0. No runtime library was added to the deck.

Evidence: `build/inspect/week-13/` holds the layout report, presenter-corner report and state captures; `build/week13-review/` holds the recording audit, contact sheets, PDF renders and source checks. `build/` is not tracked.

## Recording status and limits

The deck provides the frozen shell's `record=1` behavior, individually named pointer targets, deterministic states, reduced motion and print panels. Narration, shot list, timing budget and recording route live in the tutorial workspace, not in this repository. The window title of every page is "Week 13 · " followed by the page heading.

The shared shell still prints "Student notes" as the PDF cover heading and "Student heading" in its scene table; both come from `site/shared/` and were left unchanged. `?video-text=1` has no effect on this branch; the deck is authored at the readable size directly. The runtime panel of the last scene prints at a reduced scale in the reading copy because its stage is tall. The PDF is a browser reading copy with selectable text and vector diagrams; tagged-PDF conformance is not claimed. Week 14 remains in preparation.

## Lecture video (13–14 December 2026)

The lecture was recorded from this deck on 13 December and completed on 14 December. The 4K recording runs 37:34 at 60 fps. It has English captions and 39 chapters.
