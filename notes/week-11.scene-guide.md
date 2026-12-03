# Week 11 · scene guide

Deck: `site/weeks/week-11.html`. Reading copy: `site/pdf/week-11.pdf`.

The instructor preparation guide for the completed material. The deck has thirteen pages, eight planned scenes, eighteen condition presets and seventy-two scene states; the opening controls and six check questions bring inspection to 85 states. The shared shell, palette, control meanings and animation conventions are those of Weeks 6 to 10: diagrams and charts carry the explanation, and each motion follows a control operation and ends in a readable state. Principles, outcomes and the six checks use the plan's wording; each condition asks its own question, and the correct options are spread evenly across A, B and C (6, 6 and 6). Principles and checks sit on separate closing pages so every card and answer remains readable without shrinking type. No rehearsal, narration, shot list or recording route is supplied.

The central question is: **Which observation would help distinguish the possible causes of a failure?**

## Case and controls

Campus Rooms is fictional. Ari is U-01 and Bo is U-02; C101 is the booking room; release A-101 carries over from Week 10. Q-01 (Search API p95 at most 500 ms at 50 concurrent users under its declared fixture) and Q-02 (over 7 days, at least 99% of eligible booking requests receive a correct outcome within 2 seconds) stay separate; R-01 (no overlapping confirmed bookings) and R-04 (notification delay never undoes a confirmation) remain in force. The 1,000-request seven-day record (980 good, 10 slow, 5 timeouts, 5 server failures), the two twenty-point latency datasets (A and B), the correlated packet `req-7f3a` (2,400 ms, 2,300 ms storage wait, `pool_waiting = 17`), the off-path notification trace `req-9c12` (125 ms confirmation, 9,000 ms later email), the six-request toy retry model (Q1–Q6, capacity 2/round, `Q6#1` dropped in round 1), the 300 incompatible stored records and the two CPU-versus-Q-02 counterexamples are simulated teaching values; no live service measurement is described.

Next/Previous change the page. Step/Back change the demonstration. Replay restarts the selected preset; Reset restores that scene's baseline preset. Scene 5 (`#/retry-amplification`) also provides Run/Pause over the discrete rounds. Re-entering a page restores its initial state. The deck supports keyboard operation, `record=1`, `motion=off` and reduced motion. Controls and individually inspectable diagram elements carry unique pointer targets.

## Pages and scene conditions

| Page | Stable link | Baseline and comparison | State that exposes the misconception |
|---|---|---|---|
| 1 | `#/opening` | Ari waits 2.4 s to book C101; check the top-line summary, then inspect what stays open | HTTP 200 OK, 200 ms average and passing `/health` all look green while Ari waited 2,400 ms. |
| 2 | `#/outcomes` | Outcomes, Q-01 vs Q-02 vs R-01/R-04, what carries over from Week 10 | The central question beside the separate promises it tests. |
| 3 | `#/define-good-service` · Anchor | Classify & measure; compare Error budget | "Every rejection is an outage": state 1 (timely conflict rejection at 400 ms is a good event); state 2 (fast 200 ms overlap breaks R-01 -> bad); state 4 (health check excluded before counting); Error budget state 2 (10-event budget, 20 observed, burn rate 2 -> 3.5 days in a fresh window, observed window already over). |
| 4 | `#/latency-is-a-distribution` · Bridge | By the average; compare By the tail (p95) | "Average latency describes everyone": state 4 of baseline (Dataset A and Dataset B both average 200 ms while two people in B wait 1,100 ms); By the tail state 1 (nearest-rank p95 separates 200 ms from 1,100 ms). |
| 5 | `#/correlate-the-observations` · Anchor | Slow confirmation (`req-7f3a`); compare User waits 9 s (`req-9c12`) | State 1–3 of baseline: aggregate latency spots the symptom, the trace localizes 2,300 ms in storage wait, and the redacted log explains `storage pool exhausted` (`pool_waiting = 17`). User waits 9 s: confirmation finishes in 125 ms while email waits 9,000 ms off-path under R-04. |
| 6 | `#/hypothesis-before-fix` · Bridge | Trace & queue; compare No trace and optional Scan vs index | Trace & queue state 2: identity failure is ruled out (40 ms), slow storage is supported; state 3 separates boundary waits (trace) from in-function compute (profile). No trace: missing trace/logs leave multiple causes open. Scan vs index: qualitative trade-off (lookup vs storage + write upkeep) with no invented timings. |
| 7 | `#/retry-amplification` · Anchor | Naive retries; compare Bounded + circuit (includes Run/Pause) | "Retry until it works": Naive rounds 1–7 (queue peaks at 7, 7 duplicate effects, drains round 7 with 13 served attempts). Bounded + circuit rounds 1–4 (circuit opens at 4 timeouts, peak drops to 3, all 6 finish round 4 with 0 duplicates and 6 served attempts; recalls Week 6 operation keys and admission control). |
| 8 | `#/mitigate-and-communicate` · Bridge | Slow bookings (safe exposure rollback); compare Rollback unsafe | Baseline state 2–3: restore useful service safely, verify recovery, communicate known facts accurately, then investigate preserved evidence; explicit Coordinator/Operator/Communicator roles. Rollback unsafe: 300 incompatible records block code rollback; graceful degradation pauses week-view search while keeping R-01 intact. |
| 9 | `#/actionable-alerts` · Bridge | Noisy vs SLO; compare CPU vs Q-02 and Burn rate | Noisy vs SLO: raw CPU pings name no service objective or decision. CPU vs Q-02: 88% CPU with 99.6% good bookings (false urgency) vs 22% CPU with 94% good bookings blocked on storage (missed failure). Burn rate: 3.5 days applies to a fresh 7-day window; displayed window already spent 200%; urgency uses impact, remaining budget and corroborating windows. |
| 10 | `#/learn-after-the-incident` · Bridge | Causal timeline; compare Testable follow-ups | Baseline: systemic conditions replace "someone made a mistake"; verified facts stay apart from open hypotheses. Testable follow-ups: "be more careful" changes nothing verifiable; owned system changes carry concrete verification evidence feeding into Week 12. |
| 11 | `#/principles` | Eight linked principles with plain-language summaries | Links back to each scene's demonstration without `href` bubbles in record mode. |
| 12 | `#/checks` | Six individually opened questions with answers | Question 6 transfers the principle to a fast batch report that silently omits valid input records. Answers close on re-entry. |
| 13 | `#/sources` | Week 12 handoff, carried-forward items, dated tool examples (2026) and eight primary sources | The next question asks how a useful system can change without losing the behavior people rely on. |

## Deliberate simplifications

- `classify_booking_event`, the 7-day SLO/burn-rate arithmetic, nearest-rank p95 on Datasets A and B, and every round of the naive and bounded retry models are recomputed and checked by `plan/tools/check_plan.py`.
- The twenty-point latency datasets illustrate nearest-rank percentiles and are not a load test validating Q-01.
- The retry model uses discrete rounds, a fixed 2-per-round FIFO dependency and deterministic drop of `Q6#1`; backoff with jitter is explained conceptually without adding unmodeled numbers.
- The optional scan-versus-index comparison in Scene 4 is strictly qualitative with no invented benchmark timings; operation counts are kept distinct from elapsed time.
- The two CPU counterexamples (88% / 99.6% and 22% / 94%) are simulated workloads showing why utilization alone neither confirms nor rules out user impact.
- OpenTelemetry supports additional signals beyond logs, metrics and traces (baggage, and events/profiles in development or proposal); this lecture deliberately concentrates on logs, metrics and traces.

## Reading copy and later recording

The twenty-four-page PDF preserves the opening situation, outcomes, the Q-02 classification table and 7-day error-budget/burn-rate arithmetic, both Chart.js latency histograms with their tables and nearest-rank p95 method, both correlated incident packets (`req-7f3a` and `req-9c12`), the hypothesis-prediction-evidence table with missing-trace and qualitative scan-vs-index panels, both naive and bounded retry queue states with comparison summary and Week 6 operation-key reminder, the six-stage incident timeline under safe rollback and compatibility-blocked degradation, noisy vs actionable alerts with both counterexamples and fresh-vs-observed burn-rate windows, the factual causal timeline and improvement-to-verification map, all eight principles, all six checks with answers, and the handoff, tools, sources and glossary. It serves as the local recovery copy if an interactive component is unavailable.

A recording agent reads the plan, fixtures, this guide and the operated deck, then generates its own recording material under `plan/22_recording_track.txt`. Nothing here fixes narration, timing or which pages a recording shows.
