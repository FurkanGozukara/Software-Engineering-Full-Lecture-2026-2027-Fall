# Week 14 · completion record

Date: 21 December 2026. Branch: `week/14-lifecycle`, based on `main` at `21a275a` (which holds Week 13). The Week 14 material was requested in the same style and quality as Week 13. Week 14 is the final lecture; with it all fourteen weeks are complete.

Status: complete material, browser-verified and read natively. Lecture recording and production follow in the tutorial workspace.

## Files and scope

| Deliverable | Path |
|---|---|
| Interactive deck | `site/weeks/week-14.html`, `site/weeks/week-14.js` |
| Reading copy | `site/pdf/week-14.pdf` · 33 pages |
| Instructor guide | `notes/week-14.scene-guide.md` |
| Teaching data | `plan/assets/demo-fixtures.json`, synchronized to `site/assets/fixtures/` |
| Source verification & plan build | `plan/18_sources.txt`, `Software_Engineering_14_Week_Plan.md`, `Software_Engineering_14_Week_Plan.pdf` |
| Index and status | `site/index.html`, `README.md` (all fourteen weeks complete; no week in preparation) |
| Automated coverage | `.github/workflows/ci.yml` widened to Week 14 (`w14-`, `test_week_pdf_exists_and_reads[14]`, and the Week 14 layout scan) |

Twenty-one deck pages; the eight manifest scene identifiers are unchanged: `new-need-old-promises`, `trace-the-change`, `locate-authority`, `verification-weave`, `release-with-a-fault`, `compare-defensible-options`, `course-principles`, `engineering-explanation`. Three scenes continue on a second page named `<scene-id>-2` (`release-with-a-fault-2`, `compare-defensible-options-2`, `course-principles-2`) so that tables stay at six rows or fewer and text stays at reading size; each continuation section carries its base scene identifier. Opening, recall and outcomes come first; principles (two pages), the misconception clinic, the checks (two pages), the handoff and the sources close the deck. Twenty-two presets contain 148 scene states and 26 predictions; the other pages bring inspection to 176 states. Every window title is "Week 14 · " followed by the page heading. The canonical case, earlier weekly fixtures, earlier decks, PDFs, notes and the shared shell remain unchanged.

## Outcome coverage

| Plan outcome | Explanation and answered check |
|---|---|
| 1. Trace a new user need through a requirement, model, design decision, verification, and operational observation. | One closure of C101 runs through every scene: the ambiguous request and R-06 (`new-need-old-promises`), the model for each question (`trace-the-change`), the booking decision point (`locate-authority`), the check matrix and keyboard journey (`verification-weave`), the paused release and the cohort observation (`release-with-a-fault`), then the decision narrative that links need, rule, design, checks, release, observation and the open question (`engineering-explanation`); the recall page lists the record parts with their scenes; checks 1 to 3. |
| 2. Identify which established invariants remain unchanged during a new feature decision. | R-01 to R-05 carried in on the recall page; R-06 joins them with none changed (`trace-the-change`, state 6 of Who acts); R-03 still governs cancellation and R-04 keeps notification status separate (`new-need-old-promises` Treat B-002, `verification-weave` staff-action row, the notification-failure condition); the half-open convention holds at the boundary; check 2. |
| 3. Compare two change strategies under the same constraints and evidence. | `compare-defensible-options`: the same requirements, workload and criteria; change surface, operational boundary, authority, maintenance and failure modes, then running, support, exit and displaced work, with no winner score; the several-campus condition reopens the comparison without deciding it. Decide cards P6a to P6c. |
| 4. Explain a release or recovery decision with its assumptions and consequences. | `release-with-a-fault`: the record pauses A-110, the corrected A-111 goes to a small cohort, the sponsor case names who bears the consequence and escalates; the notification-failure condition keeps B-002 affected with a pending notice, and the five-item decision record narrows the claim until the observation arrives; checks 4 and 5. |
| 5. State a general engineering principle using a concrete counterexample from the course. | `course-principles`: six earlier situations are recalled before each principle is named, then the generic reservation service shows what transfers; check 6 transfers the reasoning to a device-configuration update. Decide cards P7a to P7g. |

## Item-by-item coverage of `plan/week14.txt`

PDF page numbers refer to the 33-page reading copy.

| Plan item | Where it is shown |
|---|---|
| §1 One bounded change across requirements, models, architecture, checks, release, operation and learning; familiar identifiers; explicit disagreement preserved | Pages 4 to 14 follow C101's closure only; no new business context; the design comparison ends with B deferred, not rejected, and an open question with an owner. PDF 5 to 26. |
| §1 In practice (dated examples, 2026) | Handoff page "In practice" card: GitHub Issues or Jira, a reviewed pull request, GitHub Actions CI gates, a feature flag, OpenTelemetry signals; "Examples, not a ranking". PDF 32. |
| §2 Five outcomes | Outcomes page with the scenes that carry each; PDF 4. |
| §3 Preparation: closure request, future calendar with a confirmed booking, requirement and architecture map, two candidate approaches | Opening page (request, Thursday calendar with B-001, B-002 and Ari's request); recall page (R-01 to R-05, the closure thread); dependency graph in `trace-the-change`; options A and B in `compare-defensible-options`. PDF 2, 3, 7, 18. |
| §3 R-06 wording; accepted after the opening clarification; R-03 and R-04 unchanged; labeled addition, not retroactive | `new-need-old-promises` Treat B-002 state 6 (accepted only after the comparison), states 7 and 8 (Week 1 thread closed; Week 13's "may staff cancel any booking?" answered No, R-03 governs); the requirement card in `trace-the-change`; outcomes page, cover and narrative Rule row say "Week 14 addition". PDF 1, 6, 7, 24. |
| §3 One release with a missing interface cue; one dependency-failure variant | A-110 without the cue (`release-with-a-fault`); the mail provider is down when the closure is recorded (`release-with-a-fault-2`). PDF 14, 16. |
| §4 Page order | Opening, recall, outcomes, the eight scenes in plan order, principles and checks, handoff and sources. |
| s1 Visual idea | The closure band over C101's Thursday with B-002 and Ari's request drawn separately (opening page and As written). |
| s1 Situation, prediction, mechanism | P1a "Does 'disable C101' say what happens to B-002?"; when, who, new requests and existing holders revealed one per Step; "Two jobs: stop new promises; resolve the one already made" (As written, states 2 to 7). PDF 5. |
| s1 Change one condition | Treat B-002: delete quietly, keep unmarked, keep marked affected, compared on what Bo sees, history, resolution and telling Bo (P1b), then R-06 accepted (states 1 to 6). PDF 6. |
| s1 Principle; PDF treatment | Final Step of Treat B-002; PDF 5 to 6 print the ambiguous request, the accepted extension and new versus existing bookings. |
| s2 Visual idea | Six linked model tiles: requirement card, state note, decision table, sequence diagram, dependency graph, check matrix. |
| s2 Situation, prediction, mechanism | P2a (who may record: decision table) and P2b (ordering: sequence diagram); "R-06 joins R-01 to R-05; none of them changes"; no single diagram answers both. PDF 7 to 8. |
| s2 Change one condition | Closure [13:00,15:00) and request [15:00,16:00): allowed under the half-open convention (P2c); B-002 still overlaps; [17:00,18:00) is allowed under the original closure. PDF 9 prints the adjacency case with rule labels. |
| s2 Principle; PDF treatment | Final Step of Boundary; PDF 7 to 9. |
| s3 Visual idea | Browser-only check beside the authoritative booking decision with an informative interface. |
| s3 Situation, prediction, mechanism | P3a "C101's card is hidden. Can a confirmation still happen?"; stale tab and saved link; Week 9 trust boundary; "Booking checks R-06 for every path" returning "Rejected: closure". PDF 10. |
| s3 Change one condition | Closure lands while Ari's request is in flight (P3b); logical times t1 to t3; interface-only, closure-first and request-first outcomes; Week 6 guard; "Not settled here: the storage mechanism. No lock icon decides it." PDF 11 prints both alternatives, the interleaving and the decision-ordering requirement. |
| s3 Principle | Final Step of In flight. |
| s4 Visual idea; situation and mechanism | Check matrix with six rows: friendly, non-overlap, boundary, staff action, in flight, owner message (P4a); three gaps exposed. PDF 12 prints the matrix with expected outcomes and the gap. |
| s4 Change one condition | All function checks pass, the cue is missing; a keyboard journey through My bookings hears only "Confirmed" (P4b); a new matrix row and the announced, keyboard-reachable cue [S25]. PDF 13. |
| s4 Principle | Final Step of No cue. |
| s5 Visual idea; situation and mechanism | Release record for A-110: checks, compatibility, exposure, observation; paused (P5a); A-111 adds the cue; a small cohort first. PDF 14. |
| s5 Sponsor pressure | Before the fix, a fictional sponsor asks to proceed (P5b): who bears it, explain the concern, a safer path (defer or small cohort), escalate to the release owner; avoid harm [S58]; no new booking permission. PDF 15. |
| s5 Notification failure | Design 1 loses Bo's task; Design 2 keeps B-002 affected and the notice pending and retried under R-04 (P5c); neither undoes the closure or history. PDF 16. |
| s5 Compact decision record | Owner, permitted action, independent result, observation after exposure, recovery condition; the missing observation narrows the claim to the small cohort (P5d); the observation widens it; the exposure flag has an owner and a removal condition. PDF 17. |
| s5 Principle | Final Step of the record condition. |
| s6 Visual idea; situation and mechanism | Side-by-side decision records A (inside the app) and B (closure service), same requirements, workload and criteria; P6a "None, on one campus today"; five criteria with no winner score. PDF 18. |
| s6 Running, support, exit, displaced work, deferral | P6b; four cost rows, the Week 4 callback, B deferred and recorded in DR-002 with a revisit trigger. PDF 19. |
| s6 Change one condition | Several campus operators need separate release schedules (P6c): the trigger recorded in DR-002 and DR-001; new contract, data-ownership and ordering questions; "B is a candidate, not a verdict"; owner named. PDF 20. |
| s6 Principle | Final Step of Campuses. |
| s7 Situation, prediction, mechanism | Six situations recalled before each principle (P7a to P7f): false confirmation (W1), ambiguous requirement (W2), clean-but-wrong merge (W7), shared test assumption (W13, from W8), unsafe rollback (W10), overpowered automation (W13). PDF 21 to 22 print each principle beside its counterexample and source scene. |
| s7 Change one condition | Generic reservation service (P7g): what carries over and what is asked again (duration, cancellation, closure effects, interval convention). PDF 23. |
| s7 Principle | Final Step of Generic. |
| s8 Visual idea; situation and mechanism | Decision narrative (fictional) linking need, rule, design, checks, release, observation and open question; P8a; claim "R-06 holds in these checks, for one campus". PDF 24. |
| s8 Change one condition; narrowing claim | Remove the in-flight ordering check (P8b): the claim narrows; restoring the check earns it back. PDF 25. |
| s8 Uncertainty with a named owner | Open question row and status: several campuses, owner the architecture lead, before any campus joins. |
| s8 Fresh transfer question | A lab lends shared equipment (P8c): duration, fairness, identity and harm asked again; what transfers named; the lecture returns to Bo. PDF 26. |
| s8 Principle; PDF treatment | Final Step of New domain; PDF 24 to 26 are the closing student reference. |
| §6 Guardrails | No new business context or distributed algorithm; R-06 labeled throughout; B-002 never silently cancelled; staff closure authority is not a cancel permission; alternatives comparable; the changed condition labeled; no certification implied (claim states "no certification is implied"). |
| §7 Misconception clinic | Clinic page, three statements and diagnoses with their scenes. PDF 29. |
| §8 Six checks with answers | Checks pages 1 to 3 and 4 to 6, plan wording; Q5 is the sponsor case; Q6 is the device-configuration transfer, verbatim. PDF 30 to 31. |
| §9 PDF continuity | R-06, existing-booking treatment, the check matrix, release evidence, both decisions and the principles are printed and readable without animation, with stable scene links; Q6 closes the transfer in the reading copy. |
| §10 Handoff | The six-move reasoning pattern, each move tied to its scene, and the central question answered. PDF 32. |
| §11 Sources | Sources page S01, S02, S25, S58 with their use in this lecture; full addresses in the PDF. PDF 33. |

Items assigned to Week 14 elsewhere in the plan: `15_curriculum_currency_and_coverage.txt` (requirements revisited through elicitation, observable acceptance, stakeholder validation and traceability: scenes 1, 2 and 4; maintenance through existing behavior, compatible evolution, debt and retirement: the R-01 to R-05 carry-over, the additive A-111, the deferred option B, retiring a contract and the exposure flag with its removal condition; professional responsibility: the sponsor condition [S58]). `21_instructor_preflight.txt` and `23_build_plan_and_schedule.txt` assign nothing specific to Week 14 beyond the shared authoring process.

Not shown, with reason: none of the plan items is omitted. Kept out on purpose: the Week 9 dependency-chain beat proposed in the course coverage audit (F-16, excluded as instructed) and any storage or lock mechanism (§5 scene 3 says not to settle it by drawing a lock icon; the deck states it is not settled).

## Choices made from earlier weeks' findings

- **Prediction answers stay open.** No caption, rail text, badge, table, chip, heading, condition label, lead, card title or status line states an answer while its prediction is open. `build/week14-review/scripts/leak_check.py` checks every pre-reveal state against its correct option: 0 leaks in 25 of 26 predictions; the one match (P1b) is the table header "Keep it, marked affected", shown with equal weight beside the other two options as the three columns being compared, so it is structural. A semantic read moved or hid everything else that leaned toward an answer (see the native-read list below).
- **The decide card stays on screen in the reveal state.** Question and options remain; the correct option is outlined, its key reads `A ✓`, `B ✓` or `C ✓`, and the card is titled "The answer".
- **One narrated value per Step; principle on its own final Step.** A stage-signature check found no Step without a visible stage change.
- **Answers spread evenly.** 26 predictions: A 8, B 9, C 9, in the order B C A C B A B C A C B A C B A B C A B A C B C A C B.
- **Plan wording kept** for principles, outcomes and the six checks; principleShort is at most twelve words.
- **Identifiers stay whole and keep their case.** Identifiers, times, intervals, week and scene numbers are wrapped as unbreakable units in the stage, the rail, headings and leads; print notes lower-case only a leading word, never an identifier. Rendered-text and PDF-text scans found no lowercased identifier.
- **Presenter corner, subtitle band and free band.** No element reaches `x >= 1664, y >= 696` in any of the 176 states; no lesson text enters `x 288..1632, y >= 864`; every page keeps the free 520 x 300 CSS px band listed in the scene guide. Pages were split rather than text shrunk.
- **Fictional and dated content is labeled.** Requests, candidates, the sponsor message, records, the cohort and the lab carry "fictional" labels; tool names appear only as dated 2026 examples with no ranking.
- **Coordinator audit items applied.** Scene 7 cards trace to W1 `two-confirmations`, W2 `ambiguous-request`, W7 `clean-merge-wrong-behavior`, W13 `shared-assumption` (origin W8 `oracle-independence`), W10 `recover-after-release` and W13 `bounded-actions`; scene 1 closes the room-closure thread and answers Week 13's question with No (R-06 grants recording authority, R-03 governs cancellation); scene 2 uses the half-open convention; DR-001/DR-002 "several campuses" is the revisit trigger; running, support, exit and displaced work with the Week 4 callback; B deferred with a trigger and the flag with an owner and removal condition; fairness stays open; Q6 uses the `transfer_checks` Week 14 text verbatim; the lecture closes by returning to Bo; the Week 9 dependency-chain beat stays excluded; the Week 12 completion record was not edited.

## Source review

S01, S02, S25 and S58 are the week's primary references; each was checked on 21 December 2026 and the result recorded in `plan/18_sources.txt` before its "Use:" line. S01 and S02 returned HTTP 200 (SWEBOK landing page still referring to SWEBOK V4; CS2023 final report page). S25 returned HTTP 403 (a browser challenge) to automated requests; a reading tool returned the WCAG 2.2 Recommendation of 12 December 2024 with success criterion 2.1.1 Keyboard. The S58 booklet PDF returned HTTP 200 (28 pages) with "Contribute to society and to human well-being" and "Avoid harm"; the S58 HTML page still returned HTTP 403. The keyboard journey and status-message cue (scene 4) and the avoid-harm framing (scene 5) are applications to fictional fixtures; no conformance or legal claim is made.

## Verification evidence

All scripts ran locally on Windows with this repository's `.venv/Scripts/python.exe`, hidden and at below-normal priority, at most two heavy jobs at once. The widened CI workflow has not been run on a remote service.

| Check | Actual result |
|---|---|
| `plan/tools/build_manifest.py --check` | Current. |
| `plan/tools/check_plan.py` | PASS: 64 sources (52 cited by weeks), rules R-01 to R-06, 112 anchor fixtures. |
| `plan/tools/build_combined.py --check`; `scripts/sync_fixtures.py --check`; `scripts/build_index.py --check` | Derived plan copies, site fixtures and course index current. |
| `pytest -k "w14- or test_week_pdf_exists_and_reads[14] or test_plan"` | 104 passed, 10 skipped (8 scenes without sliders, 2 scenes without `deck_shows`), 0 failed, in 141.25 seconds. After this run one pre-reveal value (A-111's permitted action) was hidden until its reveal; the recording audit, the leak check, `inspect_deck` and the PDF export were rerun on that final version. An earlier run found one failure (an animation still running after leaving `course-principles`), fixed before the final run. |
| `pytest -k "w13- or test_week_pdf_exists_and_reads[13]"` | Week 13 regression after the shared fixture update: 98 passed, 15 skipped, 0 failed, in 119.61 seconds. |
| Unfiltered `pytest` (finale item G-02) | Not completed: the full fourteen-week sweep was stopped at about 63% on the coordinator's order, with no failure up to that point. The CI `-k` filter is kept; dropping it after a complete unfiltered run is owed. |
| `scripts/check_deck_text.py --week 14` | PASS: 1044 distinct lines, 0 of 609 sentences flagged (0.0%; limit 2%), 0 about proof or evidence, 0 public-content violations. A first run flagged one line arguing about proof; it was reworded. |
| `scripts/inspect_deck.py --layout --week 14 --shots` | 176 states across 21 pages, 0 with findings, 0 console/page/network errors; presenter corner reached in 0 of 176 states. |
| Recording audit (`build/week14-review/scripts/audit_w14.py`) | 176 states: 0 corner elements, 0 band texts, 0 free-band intrusions, 0 overflows, 0 head overflows, 0 rail-line overflows, 0 duplicate pointer targets, 0 `href` in record mode, 0 wrong titles, 0 Steps without a stage change, 0 lowercased identifiers; smallest read text 30 CSS px, smallest visible text 24 CSS px (labels, tags, eyebrows), highest rail card bottom 683 px. |
| Leak check (`leak_check.py`) and semantic read | 26 predictions, 0 leaks apart from the structural P1b header noted above; distribution A 8, B 9, C 9. |
| Native read | All 176 states read through 30 contact sheets, changed states again after each fix batch. Found and fixed: identifiers breaking at hyphens in the rail and notes; spaces lost around identifiers inside flex tags ("byR-06"); "scene 6scene 7" run together in the clinic; the "afternoon?" band label; recall chips overflowing their card; mark colors in the B-002 treatment table not following the value; both models not marked in the ordering comparison; pre-reveal leaks (the My bookings and keyboard-journey cards before P4b, the R-04 note before P5c, the "small cohort" permitted action and "one gap" label before P5d, the "New questions" card, lead and trigger text before P6c, scene 7 card names before each reveal, the "Asked again" card before P8c); an observed value shown as already observed; "shown as" prefixes; A and B columns coloured as right and wrong in the design comparison; "five matrix checks" where the matrix has six; a claim status that stayed amber after the check was restored; the narrative title; the opening and handoff overflowing into the subtitle band; a pointer animation still running when leaving scene 7 (found by the deck tests). |
| `scripts/export_pdf.py --week 14` | 33 pages, read page by page through contact sheets. Found and fixed: lowercased identifiers in print notes ("r-06", "b-002"); an author-tool sentence from the fixture note; a lowercase sentence start; "double-booked?." punctuation; "scenes 1" for a single scene; a cover page spilling its footer onto a near-empty second page. Text scan: no lowercased identifier, every scene identifier and "week-14" present, smallest page 620 characters. |
| Accessibility (axe, through the deck tests) | Passed for all eight scenes. |
| Preservation audit | Week 14 fixtures were merged by `build/week14-review/scripts/add_w14_fixtures.py`; against the branch base every one of the 8288 pre-existing leaf values in `plan/assets/demo-fixtures.json` and in the site copy is unchanged (0 changed or missing; 8758 leaves after; anchors 107 to 112); the fixture diffs contain additions only (747 lines added, 0 removed). No earlier deck, PDF, note or shared-shell file changed. |
| Offline index check (finale item G-01) | `site/index.html` links 14 decks and 14 PDFs, every file present, every deck anchor present, all fourteen marked "Deck complete · 8 scenes", no "in preparation". |

Versions actually tested: Python 3.10.11 of this repository's environment; Playwright 1.64.1 with its Chromium; PyMuPDF 1.28.2; Pillow 12.3.0. No runtime library was added to the deck.

Evidence: `build/inspect/week-14/` holds the layout report, presenter-corner report and state captures; `build/week14-review/` holds the recording audit, contact sheets, PDF renders, leak check, test logs and source checks. `build/` is not tracked.

## Recording status and limits

Owed: run the unfiltered `pytest` suite once and, if it passes, drop the `-k` filter from `.github/workflows/ci.yml` (finale item G-02).

The deck provides the frozen shell's `record=1` behavior, individually named pointer targets, deterministic states, reduced motion and print panels. Narration, shot list, timing budget and recording route live in the tutorial workspace, not in this repository.

The shared shell still prints "Student notes" as the PDF cover heading and "Student heading" in its scene table; both come from `site/shared/` and were left unchanged. The three continuation pages appear in the PDF cover's scene table as their own rows (11 rows for 8 scenes). "Pull request" appears for the first time in the course decks on this lecture's handoff page; earlier weeks taught reviewed change without that product term. The Week 13 completion record still says "Week 14 remains in preparation"; it was left unchanged as instructed. The PDF is a browser reading copy with selectable text and vector diagrams; tagged-PDF conformance is not claimed.

## Lecture video

The lecture was recorded from this deck and completed on 21 December 2026. The 4K recording runs 42:14 at 60 fps (`152,022` frames, `SE_W14_20261221_4K.mp4`). It has English captions (`698` cues), 40 chapters, and a 50-thumbnail publication package (`SE_W14_publication_assets.zip`). All fourteen course lectures are now recorded and delivered locally.

