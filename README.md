# Software Engineering course site

**Full course page with every lecture, chapter notes and transcripts:** [Software Engineering Full Course: Requirements, Design, Testing & Delivery (14 Lectures)](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)

## Watch the lectures

[Open the full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0).

| Lecture | Video | Materials |
|---|---|---|
| 1 — Engineering Software That People Can Depend On | [Watch](https://www.youtube.com/watch?v=36YhAfCZrB4) · 45:55 | [Deck](site/weeks/week-01.html) · [PDF](site/pdf/week-01.pdf) |
| 2 — From Ambiguous Requests To Verifiable Requirements | [Watch](https://www.youtube.com/watch?v=wJibevFLxqg) · 1:00:11 | [Deck](site/weeks/week-02.html) · [PDF](site/pdf/week-02.pdf) |
| 3 — Modeling Behavior, Data, and User Interaction | [Watch](https://www.youtube.com/watch?v=0zo0d3tKydU) · 57:45 | [Deck](site/weeks/week-03.html) · [PDF](site/pdf/week-03.pdf) |
| 4 — Development Flow, Uncertainty, and Engineering Decisions | [Watch](https://www.youtube.com/watch?v=SQ6TDGisaC0) · 53:02 | [Deck](site/weeks/week-04.html) · [PDF](site/pdf/week-04.pdf) |
| 5 — Modularity, Interfaces, and the Cost of Change | [Watch](https://www.youtube.com/watch?v=V26mbmrSUCk) · 48:21 | [Deck](site/weeks/week-05.html) · [PDF](site/pdf/week-05.pdf) |
| 6 — Architecture, Interactions, and Distributed Failure | [Watch](https://www.youtube.com/watch?v=r3lQevA-vtY) · 53:06 | [Deck](site/weeks/week-06.html) · [PDF](site/pdf/week-06.pdf) |
| 7 — Collaboration, Version History, and Reviewable Change | [Watch](https://www.youtube.com/watch?v=6aCc7uEiLO0) · 41:47 | [Deck](site/weeks/week-07.html) · [PDF](site/pdf/week-07.pdf) |
| 8 — Testing Behavior and Building Credible Evidence | Video to follow | [Deck](site/weeks/week-08.html) · [PDF](site/pdf/week-08.pdf) |
| 9 — Security, Privacy, and Trustworthy Dependencies | Video to follow | [Deck](site/weeks/week-09.html) · [PDF](site/pdf/week-09.pdf) |
| 10 — Automated Delivery and Evidence-Based Release | Video to follow | [Deck](site/weeks/week-10.html) · [PDF](site/pdf/week-10.pdf) |
| 11 — Reliability, Observability, and Performance Reasoning | Video to follow | [Deck](site/weeks/week-11.html) · [PDF](site/pdf/week-11.pdf) |
| 12 — Maintenance, Evolution, and Sustainable Change | Video to follow | [Deck](site/weeks/week-12.html) · [PDF](site/pdf/week-12.pdf) |
| 13 — AI-Assisted Engineering and Accountable Automation | Video to follow | [Deck](site/weeks/week-13.html) · [PDF](site/pdf/week-13.pdf) |
| 14 — Connecting the Lifecycle Through One Engineering Decision | Video to follow | [Deck](site/weeks/week-14.html) · [PDF](site/pdf/week-14.pdf) |

## Quick start (no installation)

```
git clone https://github.com/FurkanGozukara/Software-Engineering-Full-Lecture-2026-2027-Fall.git
```

Then open `site/index.html` in Chrome or Edge (double-click it) and follow the link to a lecture.
The decks are plain HTML, CSS and JavaScript: nothing to install, no network needed. Each week's
printable notes are in `site/pdf/`. Keyboard: Right/Left arrows change the page, Down/Up arrows step
the demonstration, `?` shows the help. Optional local server for clean links:
`python scripts/serve.py --root site` and open `http://127.0.0.1:8000/`.

Status: all fourteen weeks are complete (deck, PDF, scene guide, completion record); the index
links every deck and every PDF.

A fourteen-lecture introduction to software engineering for a general audience, with interactive decks and printable reading copies. Campus Rooms is the fictional worked example, with short comparisons showing how the principles apply to other software. The teaching plan is in `plan/`; the student-facing site is `site/`.

Weeks 2-14 were revised on 22 September 2026. See the [curriculum review and weekly improvements](notes/curriculum-review-2026-09-22.md), the [combined instructor plan](plan/Software_Engineering_14_Week_Plan.md), or its [PDF](plan/Software_Engineering_14_Week_Plan.pdf). Week 1 remains as delivered.

## Layout

```
AGENTS.md  CLAUDE.md          rules for the authoring agents (AGENTS.md is the single home)
plan/                         the teaching plan: week1..14.txt, support files, assets/demo-fixtures.json,
                              plan_manifest.json (derived), tools/, tests/, pytest.ini, requirements-dev.txt
docs/scene-contract.md        DOM and JavaScript contract every deck implements
site/                         the student distribution, and nothing else
  index.html                  course index: week, central question, scope, deck and PDF links
  weeks/week-01.html ...      one deck per week
  shared/                     theme.css, print.css, lecture-controls.js, visual-components.js
  vendor/                     pinned local libraries with THIRD_PARTY_NOTICES.txt
  assets/                     diagrams and a copy of the fixture data the decks render
  pdf/week-01.pdf ...         student PDFs exported from the print view
  README.txt                  how to start the site offline
notes/week-NN.*.md            instructor scene guides and completion records (no cue lists or narration)
scripts/serve.py              local server; scripts/export_pdf.py: print-view PDF export
tasks/                        task templates for the recurring authoring jobs
.github/workflows/ci.yml      the same checks on every push once the repository has a remote
```

## Run the checks

```
pip install -r plan/requirements-dev.txt
python -m playwright install chromium
python plan/tools/build_manifest.py --check
python plan/tools/check_plan.py
python plan/tools/build_combined.py --check
cd plan && SE_COURSE_SITE=../site pytest -q
python scripts/inspect_deck.py --layout --week 1 --out build/inspect/week-01
```

## Serve and export

```
python scripts/serve.py --root site --port 8000      # then open http://127.0.0.1:8000/
python scripts/export_pdf.py --site site --week 1     # or --all
```

The site must work with the network disabled. The supported route is the local server above; do not promise that every deck works from `file://` unless that route has been tested.

## Phase 0 state (17 September 2026)

Built and verified: the shared shell, the complete Week 1 deck with its PDF and scene guide, and the
two shell-test scenes `weeks/week-05.html#/dependency-example` and
`weeks/week-11.html#/latency-is-a-distribution`. Weeks 2-4, 6-10 and 12-14 are not built yet, so
until they exist the deck and PDF tests are run filtered to the decks that exist:

```
cd plan && SE_COURSE_SITE=../site pytest -q -k "w01- or w05-dependency-example or w11-latency-is-a-distribution or test_week_pdf_exists_and_reads[1]"
```

Author-side helpers added in Phase 0 (all under `scripts/`): `sync_fixtures.py` copies the plan
fixtures into the site (`--check` in CI), `build_index.py` regenerates `site/index.html`,
`check_deck_text.py --week N` runs the workspace narration style checker over
every visible string of a deck and of its print view, and `inspect_deck.py` captures scene states and
the print view for a native read; with `--layout` it scans every state at 3840 by 2160 for
overlapping, overflowing and escaping text (`--shots` saves one capture per state). The per-week
completion record and scene guide live in `notes/` (`notes/week-NN.completion.md`,
`notes/week-NN.scene-guide.md`). There is no instructor rehearsal.

The repository holds no speaking cues: no cue lists, shot lists, narration, shot-duration budgets or
recorded routes. A recording agent analyzes the plan and the deck at run time and generates the
shot list, the narration and speech, and the tutorial (`plan/22_recording_track.txt`).
