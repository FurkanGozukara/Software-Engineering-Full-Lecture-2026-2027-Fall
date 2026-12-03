# Week 09 · completion record

Date: 13 November 2026. Branch: `week/09-security`, based on `main` at `1d43043`. The user requested the Week 9 material, following the earlier weeks, and then the recording of the whole lecture.

Status: complete material, browser-verified and read natively. Lecture video recorded on 13 November 2026 and rendered with the presenter avatars on 14 November 2026 (section "Lecture video" below).

## Files and scope

| Deliverable | Path |
|---|---|
| Interactive deck | `site/weeks/week-09.html`, `site/weeks/week-09.js` |
| Reading copy | `site/pdf/week-09.pdf` · 26 pages |
| Instructor guide | `notes/week-09.scene-guide.md` |
| Teaching data | `plan/assets/demo-fixtures.json`, synchronized to `site/assets/fixtures/` |
| Index and status | `site/index.html`, `README.md` |
| Source refresh | `plan/18_sources.txt` (Week 9 checks of 13 November 2026); combined plan regenerated |
| Automated coverage | CI expression widened to Week 9 and its PDF; Week 9 layout scan included |

Thirteen deck pages; the eight manifest scene identifiers are unchanged: assets-and-boundaries, identity-is-not-permission, trusted-enforcement, data-not-instructions, privacy-and-diagnostics, dependency-chain, exceptional-conditions, security-through-change. Twenty presets contain 92 scene states; the supporting page controls bring inspection to 112 states. One supporting page, `#/known-vulnerability`, continues the plan's own material for scene 6. The canonical case, earlier weekly fixtures, earlier decks and the shared shell remain unchanged.

## Outcome coverage

| Plan outcome | Explanation and answered check |
|---|---|
| Identify an asset, trust boundary, threat and mitigation | `assets-and-boundaries`: three assets, one trust boundary crossed by four arrows, claims against authority, a four-row outcome, entry point, assumption and control table; the same table's first row stops the changed request. |
| Distinguish authentication from authorization and apply ownership rules | `identity-is-not-permission`, opening: two gates, R-03 as a decision, the full matrix with the same-user but too-late refusal; closing check 1. |
| Explain why validation and authoritative enforcement belong at trusted boundaries | `trusted-enforcement`, `data-not-instructions`: two routes to one service decision, the owner taken from a request against the stored record, the same text joined into an instruction and passed as data, validation, three separate jobs, the assistant reading a file; the transfer question. |
| Compare useful diagnostics with unnecessary personal-data exposure | `privacy-and-diagnostics`: two records against one support question, pseudonymous against anonymous, one added field with access and retention, the one-line legal context; closing check 2. |
| Explain what dependency inventory and provenance evidence do and do not establish | `dependency-chain`, `known-vulnerability`: a transitive dependency, inventory, provenance and signature with their bounded claims, a changed version with an unchanged source, the response to an advisory, a secret kept as a reference; closing check 3. |

`exceptional-conditions` and `security-through-change` carry closing checks 4 and 5: three failure locations with their safe outcomes against R-03 and R-04, the lifecycle evidence map, the Top 10, ASVS and SSDF roles, and a labeled hypothetical delegation that is restored.

## Choices made from earlier weeks' findings

- **Prediction answers stay open.** Every condition change settles its motion before the next frame (`instantConditionChange`), and no caption states the answer while its prediction is open. Headings ask the scene's question without its answer.
- **Answers are spread.** The 20 predictions have correct answers A 7, B 6 and C 7. Each condition asks its own question.
- **Plan wording is kept** for principles, outcomes and the six checks, as Weeks 6 to 8 do.
- **Presenter corner.** Stage text stays out of the presenter corner in every state. Rail text reaches the corner in prediction and principle states only, the same pattern as Weeks 4 to 8.
- **One beat left out.** One beat of the dependency-chain brief is deliberately not shown, by the course author's standing content decision of 23 October 2026.

## Source review

S01, S02, S13, S14, S15, S16, S47, S48, S49 and S51 were revisited on 13 November 2026; each is still current (details in `plan/18_sources.txt`). The OWASP Top 10:2025 category names are quoted from the edition's site; the ASVS 5.0.0 requirements 8.2.2 and 8.3.1 were read from the release text and are paraphrased in the deck; SSDF 1.2 is still an initial public draft; SLSA 1.2 is still the approved version; the Cyber Resilience Act dates are unchanged. These are conceptual references; the people, bookings, logs, components, advisory and failures are original fictional teaching fixtures.

## Verification evidence

All scripts used this repository's `.venv/Scripts/python.exe`. Checks ran locally on Windows; the widened CI workflow has not been run on a remote service.

| Check | Actual result |
|---|---|
| `plan/tools/build_manifest.py --check` | Current. |
| `plan/tools/check_plan.py` | PASS: 97 anchor fixtures checked; every new result (the R-03 decision over the five matrix rows, the trusting and protected ownership versions, the joining function, the room validation) is an executed snippet. |
| `plan/tools/build_combined.py --check`; `scripts/sync_fixtures.py --check`; `scripts/build_index.py --check` | Derived plan copies, site fixtures and course index current. |
| `pytest -k "w09- or test_week_pdf_exists_and_reads[9] or test_plan"` | 106 passed, 8 skipped (scenes without sliders), 0 failed, in 120 seconds. |
| `scripts/check_deck_text.py --week 9` | PASS: 934 distinct lines, 534 sentences, zero style or public-content findings. |
| `scripts/inspect_deck.py --layout --week 9 --shots` | 112 states across 13 pages, zero layout findings, zero browser errors. Text in the presenter corner in 33 states, all rail text in prediction or principle states. |
| Native read | Every state through contact sheets; changed states at full size. The read found and fixed: a scene diagram whose decision chips sat over their own box, rail overflow in seven first states, a collapsed lifecycle panel, a record row overflowing into the answer line (the scanner missed it), a booking id cut off in a browser address, a repeated phrase in a source note, and scene identifiers shown as raw ids. |
| `scripts/export_pdf.py --week 9` | 26 pages, read through contact sheets and selected pages at reading size. The read found one print defect and it was fixed: the print stylesheet resets the transform of revealed elements, which moved three revealed diagram nodes to the corner; they now reveal through untransformed wrappers. |
| Preservation audit against `main` | All other-week fixtures unchanged; existing Week 9 fixture values kept, with additions only; no earlier deck, PDF, note or shared-shell file changed. |

Versions actually tested: Python 3.10.11; Playwright Chromium of this environment; PyMuPDF; Pillow. No runtime library was added to the deck.

Evidence: `build/inspect/week-09/` holds the layout report and 112 state captures. `build/week09-review/` holds the contact sheets, rendered PDF pages and test logs. `build/` is not tracked.

## Recording status and limits

The deck provides the frozen shell's `record=1` behavior, individually named pointer targets, deterministic states, reduced motion and print panels. Narration, shot list, timing budget and recording route live in the tutorial workspace, not in this repository.

The PDF is a browser reading copy with selectable text and vector diagrams; tagged-PDF conformance is not claimed. Weeks 10 and 12 to 14 remain in preparation; Week 11 retains its earlier shell sample.

## Lecture video (13-14 November 2026)

The Week 9 lecture was recorded from this deck in the tutorial workspace (Chrome full screen at 3840 by 2160, 60 fps): 42 takes in one session, all accepted with no retake. The narration was written to the recorded footage afterwards (record first) and synthesized: 185 units, about 30.6 minutes of speech. The edit added an eight-second cold open of four recorded mechanisms, three short explanatory animations, 123 floating detail panels that enlarge the small deck text the words depend on, a clean plate over a busy pointer, and the presenter avatar (141 placed parts; hidden while deck text sits in its corner). Two 0.3-second flashes of a foreign console window during recording were cut. Every page, condition and scene state of the deck is shown (deck coverage 13 pages, 20 conditions, 92 states).

Master file: `SE_W09_4K60_avatars_v1.mp4` (33:49, in the workspace), with its DaVinci Resolve project and timeline beside it. The recording state, checks and the review evidence live in the workspace handoff (`projects/software_engineering/week09/HANDOFF.md` there). The video and its captions are English; the video upload remains with the course author.
