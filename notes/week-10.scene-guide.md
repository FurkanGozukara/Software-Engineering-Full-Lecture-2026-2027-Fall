# Week 10 · scene guide

Deck: `site/weeks/week-10.html`. Reading copy: `site/pdf/week-10.pdf`.

The instructor preparation guide for the completed material. The deck has twelve pages, eight planned scenes, twenty condition presets and seventy-nine scene states; the opening buttons and the six check questions bring inspection to 91 states. The shared shell, palette, control meanings and animation conventions are those of Weeks 6 to 9: diagrams carry the explanation, and each motion follows a control operation and ends in a readable state. Principles, outcomes and the six checks use the plan's wording; each condition asks its own question, and the correct options are spread across A, B and C (6, 7 and 7). No rehearsal, narration, shot list or recording route is supplied.

The central question is: **What evidence should travel with a change before it reaches users?**

## Case and controls

Campus Rooms is fictional. Ari is U-01 and Bo is U-02; B-001 (C101, 10:00 to 11:00, Confirmed) belongs to U-01. R-02 (a booking lasts 30 through 120 minutes, both included) and R-03 (you can cancel your own future confirmed booking) carry the lecture. The changes CH-01 and CH-02, the artifacts A-101, A-102 and A-103, the source revision r7, the locks L1 and L2, the shortened digests, the setting AUTHZ_MODE, the flag quick_rebook, the servers app-1 to app-3, the cohorts, the versions v1, v2 and v2.1, the 300 records, the 40 emails, the deployment records D01 to D10 and the workload shares are simulated teaching values; no real delivery platform, team or measurement is described. The nightly placement of the broader checks (scene 1) and the bookkeeping split of D07 (scene 6) are labeled variants.

Next/Previous change the page. Step/Back change the demonstration. Replay restarts the selected preset; Reset restores that scene's baseline preset. Re-entering a page restores its initial state. The deck supports keyboard operation, `record=1`, `motion=off` and reduced motion. Controls and individually inspectable diagram elements have unique pointer targets.

## Pages and scene conditions

| Page | Stable link | Baseline and comparison | State that exposes the misconception |
|---|---|---|---|
| 1 | `#/opening` | CH-01 shows a green badge; open the badge, then ask what reaches users | The badge answers one question; which artifact, which settings and what can be undone stay open. |
| 2 | `#/outcomes` | Outcomes, the people and B-001, R-02 and R-03, what carries over from Week 9 | The question for the lecture beside the case it will test. |
| 3 | `#/change-through-gates` · Anchor | CH-01; compare CH-02 and Nightly checks | "Green pipeline means safe release": state 3 of CH-01 (static checks pass within their scope, focused checks stop `30 <= minutes < 120`); state 4 of CH-02 (the assistant's change passes four gates and the R-03 matrix stops it); Nightly checks (A-102 reaches users before the matrix runs). |
| 4 | `#/continuous-does-not-mean-uncontrolled` · Bridge | Three lanes; compare Add a person | State 1: integration means merging often, with checks. Last state: three different production release decisions over the same build and checks. Add a person: the deployment lane becomes continuous delivery, and the label says nothing about whether the checks suffice. |
| 5 | `#/artifact-and-configuration` · Anchor | Which artifact; compare Settings and Who may publish | "The same source always builds the same artifact": state 2 (r7 with lock L2 gives A-103, which no check examined). Settings: the same A-101 lets U-02 cancel B-001 under AUTHZ_MODE log-only. Who may publish: the verification run cannot publish or read release secrets; provenance binds the digest and the producer. |
| 6 | `#/deployment-and-exposure` · Bridge | Deployed; compare 50% cohort and Over the limit | State 1: deployed on three servers, exposed to nobody. 50% cohort: what the opt-in 5% never observed, then 3% failing against the 2% limit. Over the limit: the flag record's recovery condition decides; A-101 stays deployed. |
| 7 | `#/recover-after-release` · Anchor | Roll back; compare Compatible and No safe rollback | "Rollback restores everything": states 1 and 2 of Roll back (300 records v1 cannot read, 40 emails that stay sent). Compatible: records yes, emails still need notices. No safe rollback: v2.1 forward, plus 40 correction notices. |
| 8 | `#/delivery-measures` · Bridge | Ten records; compare Bookkeeping split | State 3: change fail rate and deployment rework rate have different numerators (D03, D08 against D04, D09). Bookkeeping split: frequency rises and both rates fall while users get the same change. |
| 9 | `#/feedback-after-release` · Bridge | Real traffic; compare Only the mix | State 2: week-view searches the test workload never ran. Last state: the observation returns as a new representative check and a revised assumption; earlier checks still hold. Only the mix: one-factor runs separate code, configuration and demand. |
| 10 | `#/release-rationale` · Bridge | The record; compare No safe rollback | State 0 of the record: a green badge alone. No safe rollback: three rows change, the checks do not, and the decision becomes a 5% cohort. |
| 11 | `#/principles` | Eight linked principles and six individually opened questions with answers | The transfer question concerns a command-line release tested from source while users download a separately rebuilt package. Answers close on re-entry. |
| 12 | `#/sources` | Week 11 handoff, carried-forward material, dated tool examples, terms and primary sources | The next question concerns which observation distinguishes the possible causes of a failure. |

## Deliberate simplifications

- Both R-02 revisions, CH-02's cancel check over the five cancellation-matrix rows, the cohort limit check and all five delivery measures (for the ten records and for the split) are executable fixture snippets checked by `plan/tools/check_plan.py`. The visible code is Python-like pseudocode.
- The seven gates are a teaching pipeline. Each gate's observation line names its scope; the static-check scope text is the fixture's own.
- Digests are shortened and illustrative. The rebuild difference is one transitive dependency (textenc 1.1 against 1.2, the fictional names of Week 9).
- Each circle in scene 4 stands for 5% of users; the 50% pattern is a fixed spread of ten circles, not a sample.
- The recovery timeline has four moments; the incident is a wrong time in confirmation emails.
- The DORA measure meanings are paraphrased from S17 and applied to one simulated service week; no combined score, target or ranking of people appears.
- Response times in scene 7 are simulated typical values for two request kinds, not a load-test result.

## Reading copy and later recording

The twenty-seven-page PDF preserves the opening and its three open questions, the stopped first revision, the successful path to A-101 with its evidence, the blocked CH-02 path with the matrix row that fails, the labeled nightly variant, the three lanes with their release decisions, the A-101 against A-103 evidence rows, the promoted artifact with provenance and test outcomes kept apart, the log-only configuration outcome, the build identities and provenance check, the deployment-exposure-cohort matrix with the flag record, the recovery states with their prerequisite table, the ten-record table with five results and its limits, the split variant, the feedback loop, the one-factor runs, and the release record with its no-safe-rollback variant. It is the local recovery copy if an interactive component is unavailable.

A recording agent reads the plan, fixtures, this guide and the operated deck, then generates its own recording material under `plan/22_recording_track.txt`. Nothing here fixes narration, timing or which pages a recording shows.
