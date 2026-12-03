# Week 09 · scene guide

Deck: `site/weeks/week-09.html`. Reading copy: `site/pdf/week-09.pdf`.

The instructor preparation guide for the completed material. The deck has thirteen pages, eight planned scenes, twenty condition presets and ninety-two scene states; the supporting page controls bring inspection to 112 states. One supporting page continues the plan's own material for scene 6: the response to a known vulnerability, the secret kept as a reference, and the one-line Cyber Resilience Act context. The shared shell, palette, control meanings and animation conventions are those of Weeks 6 to 8: diagrams carry the explanation, and each motion follows a control operation and ends in a readable state. Principles, outcomes and the six checks use the plan's wording; each condition asks its own question, and the correct options are spread across A, B and C (7, 6 and 7). No rehearsal, narration, shot list or recording route is supplied.

The central question is: **What must remain true when a request, dependency, or assumption cannot be trusted?**

## Case and controls

Campus Rooms is fictional. Ari is U-01 and Bo is U-02; B-001 (C101, 10:00 to 11:00, Confirmed) belongs to U-01. R-03 (you can cancel your own future confirmed booking) and R-04 (a failed notification leaves a confirmed booking confirmed) carry the lecture. The log values, the second booking B-002, the release `campus-rooms 1.8.0`, the components `mailkit 2.4` and `textenc 1.1/1.2`, the advisory and the failures are invented; no real system, person or vulnerability is described. The coordinator policy in scene 8 is a labeled hypothetical, and R-03 returns in its last state.

Next/Previous change the page. Step/Back change the demonstration. Replay restarts the selected preset; Reset restores that scene's baseline preset. Re-entering a page restores its initial state. The deck supports keyboard operation, `record=1`, `motion=off` and reduced motion. Controls and individually inspectable diagram elements have unique pointer targets.

## Pages and scene conditions

| Page | Stable link | Baseline and comparison | State that exposes the misconception |
|---|---|---|---|
| 1 | `#/opening` | Bo sends a cancel request for B-001; then Ari opens My bookings | Four checks pass and B-001 is cancelled; the missing check is whose booking it is. |
| 2 | `#/outcomes` | Outcomes, the people and B-001, the rules in play | The question for the lecture beside the case it will test. |
| 3 | `#/assets-and-boundaries` · Anchor | Map the system; compare Another booking id | State 4 of the baseline: room, time and booking id are claims, and authority comes from the verified identity and the stored owner. Last state of Another booking id: the ownership check stops the false cancellation the threat table names. |
| 4 | `#/identity-is-not-permission` · Anchor | Bo asks; compare Ari asks and At the start time | State 3 of Bo asks: signed in, Confirmed, in the future, and still denied. At the start time: the owner is denied too, and the full matrix appears. |
| 5 | `#/trusted-enforcement` · Bridge | Button hidden; compare Trusts the request | State 3 of Button hidden: a request without the page meets the same service decision. Trusts the request: the owner taken from the request cancels B-001 until one line reads it from the stored booking. |
| 6 | `#/data-not-instructions` · Bridge | Joined in; compare Passed as data and An assistant reads | State 3 of Joined in: "or any room" becomes part of the instruction and storage returns every booking. Passed as data: the same text finds nothing, validation refuses it, and the three jobs stay separate. |
| 7 | `#/privacy-and-diagnostics` · Anchor | Log everything; compare One more need | State 2 of the baseline: only request_id answers the support question directly. Last state: B-001 is pseudonymous, not anonymous. One more need adds one field with its access and retention. |
| 8 | `#/dependency-chain` · Bridge | As built; compare textenc 1.2 | State 2 of As built: mailkit brings textenc into the release. Last state: what inventory, provenance and signature each establish and leave open. textenc 1.2: the source is unchanged and the release is not. |
| 9 | `#/known-vulnerability` | Locate, evaluate, update, verify, record; the secret | The inventory locates the affected release; the secret is a reference with an owner and a revocation path. |
| 10 | `#/exceptional-conditions` · Bridge | Email fails; compare Permission fails and Write fails | Permission fails: no positive decision means no access. Write fails: the full failure-location table, where neither blanket rule fits. |
| 11 | `#/security-through-change` · Bridge | The loop; compare Evidence map and Delegation | State 1 of The loop: a rule nobody wrote cannot be found at the end. Evidence map: Top 10 awareness, ASVS requirements 8.2.2 and 8.3.1, SSDF practices. Delegation: what must be looked at again, then R-03 restored. |
| 12 | `#/principles` | Eight linked principles and six individually opened questions with answers | The transfer question concerns a desktop export button that is hidden while its entry point can still be called. Answers close on re-entry. |
| 13 | `#/sources` | Week 10 handoff, carried-forward material, dated tool examples, terms and primary sources | The next question concerns the evidence that travels with a change before it reaches users. |

## Deliberate simplifications

- `may_cancel`, the trusting and protected ownership versions, the joining function and the room validation are executable fixture snippets checked by `plan/tools/check_plan.py`. The visible code is Python-like pseudocode.
- The storage language in scene 4 is made up, so the boundary between data and instructions is visible without any real query syntax or attack sequence.
- Scene 7 keeps the request fixed as a booking; its permission step stands for the same positive-decision promise that R-03 makes for cancelling.
- The retention of 30 days and the provider region are illustrative values, labeled as such.
- The ASVS requirement texts are paraphrased; their identifiers are those of the published 5.0.0 release. The OWASP Top 10:2025 category names are quoted as retrieved on 13 November 2026.
- One beat of the plan's dependency-chain brief is deliberately not shown, by the course author's standing content decision of 23 October 2026.

## Reading copy and later recording

The twenty-six-page PDF preserves the opening and its missing check, the boundary diagram with the asset-threat-control table, the full decision matrix including the same-user but too-late refusal, the two routes and the one-line ownership change, the structured-data illustration with the three responsibilities, the before-and-after records with a field-purpose-access-retention row, the dependency set with the bounded claims of each evidence type and the changed version, the vulnerability response and the secret reference, the failure-location-to-safe-outcome table with R-03 and R-04, and the lifecycle evidence map with the policy-change trace. It is the local recovery copy if an interactive component is unavailable.

A recording agent reads the plan, fixtures, this guide and the operated deck, then generates its own recording material under `plan/22_recording_track.txt`. Nothing here fixes narration, timing or which pages a recording shows.
