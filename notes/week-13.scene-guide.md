# Week 13 · scene guide

Deck: `site/weeks/week-13.html`. Reading copy: `site/pdf/week-13.pdf`.

The instructor preparation guide for the completed material. The deck has fourteen pages, eight planned scenes, twenty-two condition presets and 132 scene states; the opening questions, the outcomes page, the principles page, the six check questions, the handoff and the sources bring inspection to 148 states. The shared shell, palette, control meanings and animation conventions are those of Weeks 6 to 12: code, diagrams, tables and records carry the explanation, and each motion follows a control operation and ends in a readable state. Principles, outcomes and the six checks use the plan's wording; each condition asks its own question, the correct options are spread across A, B and C (7, 8 and 7) in a non-periodic order, the decide card stays on screen with the correct option marked in the state that reveals it, each Step reveals one narrated value, and each scene's principle arrives on its own final Step. No rehearsal, narration, shot list or recording route is supplied.

The central question is: **Does plausible-looking output satisfy the intended behavior, and who can verify that?**

## Case and controls

Campus Rooms is fictional. Ari is U-01 and Bo is U-02; booking B-001 (room C101, owner U-01) is the booking the cancellation examples use. R-02 (30 through 120 minutes inclusive) and R-03 (an authenticated requester cancels their own future confirmed booking) are the rules every candidate is checked against. Every candidate, generated test, task brief, permission list, repository note (`docs/fast-path.md`), instruction file (`assistant-instructions.md`), flow count, change record, package name (`textenc-turbo`) and evaluation case is a fictional teaching example in `plan/assets/demo-fixtures.json`. No assistant or model runs in the deck, no product is compared or ranked, and no live service measurement is described. Code is Python-like pseudocode.

Next/Previous change the page. Step/Back change the demonstration. Replay restarts the selected preset; Reset restores that scene's baseline preset. Re-entering a page restores its initial state. The deck supports keyboard operation, `record=1`, `motion=off` and reduced motion. Controls, code lines, table rows, matrix cells, record rows, cards and prediction options carry unique pointer targets.

## Pages and scene conditions

| Page | Stable link | Baseline and comparison | State that exposes the misconception |
|---|---|---|---|
| 1 | `#/opening` | The candidate `is_valid_duration` with its explanation and 5 passing generated tests; four questions to settle, opened one at a time | "It reads cleanly, explains itself and passes its tests, so it is ready": each question points to the scene that answers it. |
| 2 | `#/outcomes` | Five outcomes, R-02 and R-03, the Week 8 and Week 12 lessons carried forward | The central question beside the rules the candidates must meet. |
| 3 | `#/plausible-candidate` · Anchor | As drafted (8 states); compare One character fixed (6 states) | "A fluent explanation means correct code": inputs chosen from R-02 replay one per Step; 120 minutes returns False where R-02 expects accepted, while the explanation claims 120. Corrected: only `<` became `<=`; the 120 and 121 results are replayed while the prose stays unchanged. |
| 4 | `#/shared-assumption` · Anchor | Generated only (5 states); compare Independent check (5) and Ownership matrix (5) | "Five of five passing tests settle R-02": one shared reading ("up to 120" means below 120) feeds both the code and its tests. Independent: a check derived from R-02 as written expects True for 120 and fails on the candidate; a second assistant given the same misreading is another generator, not another basis. Ownership: a `may_cancel` candidate trusts the request's owner field, so Bo's request claiming U-02 is allowed until the owner is read from the stored booking. |
| 5 | `#/context-and-unknowns` · Bridge | Silent brief (6 states); compare Bounded task (6) and Delegation variant (7) | "A candidate fills gaps sensibly": candidate 1 invents a staff override; candidate 2 keeps R-03 and writes the open question for the policy owner. Bounded task: four proposed R-02 boundary cases are each checked against R-02 before they join the tests. Variant: an approved, labeled delegate rule changes exactly one check, then R-03 is restored. |
| 6 | `#/bounded-actions` · Anchor | Patch task (10 states); compare Broad access (5) and Approval (6) | "More access makes the assistant more useful": the path from reading the repository to applying a change, then five capabilities the patch does not need, decided one per Step, and three limits enforced outside the model. Broad: every permission and no approval step lets the 120 defect reach production bookings unattended. Approval: a bare "Approve this change?" decides nothing until the diff, the generated tests and the independent R-02 check are attached, one per Step. |
| 7 | `#/untrusted-instructions` · Bridge | Note read (6 states); compare Enforced (5 states) | "A file in the repository is an instruction": the fictional `docs/fast-path.md` note asks automated tools to skip verification; it is named prompt injection [S34] and, at agent level, goal hijack [S44]. Enforced: the same note meets a workflow rule outside the model (no passing checks, no proposal), and the redirect is blocked; filtering is shown as a partial layer. |
| 8 | `#/output-and-flow` · Bridge | Baseline flow (4 states); compare Faster drafting (5), Faster verification (5) and Evidence (6) | "Faster drafting means faster delivery": a constructed toy model reused from Week 4 (eight equal changes, drafting 2 and verification 1 a round) finishes in round 9 with at most 5 waiting. Doubling drafting still finishes in round 9 with 7 waiting; doubling verification finishes in round 5. Evidence: a self-report survey [S54], a controlled task study [S53], this simulation and a capability model [S57] each answer a different question. No productivity multiplier is stated. |
| 9 | `#/provenance-and-understanding` · Bridge | Change record (8 states); compare Dependency (5) and Two explanations (6) | "The assistant wrote it" answers nothing a maintainer needs: the fictional change record shows requirement, author, reason, checks, reviewer and the unresolved staff question one row per Step. Dependency: the fictional `textenc-turbo` import is absent from the course registry, so the build waits for a person [S50]. Limitation: the explanation that names its open question helps the reviewer more than the one claiming every case works. |
| 10 | `#/two-different-engineering-questions` · Bridge | Build time (4 states); compare Runtime model (9 states) | "AI-assisted code needs AI to run": the accepted change is ordinary code and Campus Rooms runs it with no model. Runtime (hypothetical): a room-suggestion model inside the service adds an evaluation set, regression reruns, a deterministic baseline, version records, a fallback with budgets and an authority boundary, one per Step; NIST SP 800-218A covers this case [S35]. |
| 11 | `#/principles` | Eight linked principles with plain-language summaries | Links back to each scene's demonstration without `href` in record mode. |
| 12 | `#/checks` | Six individually opened questions with answers, one open at a time | Question 6 transfers the reasoning to a repository-wide rename by a script that can write anywhere on disk. Answers close on re-entry. |
| 13 | `#/handoff` | The Week 14 question, what carries forward, and the dated "In practice" examples | 2026 examples named factually: OpenAI Codex, Claude Code, GitHub Copilot and Cursor as coding assistants, MCP servers as connectors; no ranking. |
| 14 | `#/sources` | Twelve primary sources | Full addresses and key terms are in the reading copy. |

## Free band for the presenter's surroundings

Every page keeps a free area of at least 520 x 300 CSS px (at 1920 x 1080) outside the presenter corner and the subtitle band, checked in every state by the recording audit:

| Pages | Free band (CSS px) |
|---|---|
| Scene pages 3, 4, 5, 6, 8, 9 and 10 | x 792–1312, y 556–856 (below the right stage column) |
| Scene page 7 (`untrusted-instructions`) | x 48–568, y 556–856 (below the task and permission cards) |
| Pages 1, 2, 11, 12, 13 and 14 | x 1340–1860, y 176–476 (right of the page content) |

## Deliberate simplifications

- The candidate, corrected and boundary-case duration checks use the R-02 values 29, 30, 60, 119, 120 and 121; the ownership matrix uses three requests against B-001.
- The flow board is a constructed toy model under stated rules (equal cards, fixed capacities, no rework); its rounds are not a forecast or a measured productivity figure.
- The runtime room-suggestion model is hypothetical: Campus Rooms has no runtime model, and its evaluation set lists acceptable answers rather than scores.
- Tool names appear only as dated examples on the handoff page; the checks, permissions and records apply to each of them.

## Reading copy and later recording

The twenty-eight-page PDF preserves the opening situation, outcomes, both plausible-candidate panels, the three shared-assumption panels with the ownership matrix, the three context panels, the three bounded-action panels, both untrusted-instruction panels, the three flow panels with the toy model and evidence table, the three change-record panels, both build-time and runtime panels, all eight principles, all six checks with answers, the handoff and tools, and the sources with key terms. Each panel note states its question and answer. It serves as the local recovery copy if an interactive component is unavailable.

A recording agent reads the plan, fixtures, this guide and the operated deck, then generates its own recording material under `plan/22_recording_track.txt`. Nothing here fixes narration, timing or which pages a recording shows.
