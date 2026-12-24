# Lecture 14: Connecting the Lifecycle through One Engineering Decision

[![Watch: Hidden Costs of a Microservice: Booking System Design | Software Engineering Full Course, Lecture 14](https://img.youtube.com/vi/-7Y7k_PZxJ4/maxresdefault.jpg)](https://www.youtube.com/watch?v=-7Y7k_PZxJ4)

▶️ **Watch on YouTube:** [Hidden Costs of a Microservice: Booking System Design | Software Engineering Full Course, Lecture 14](https://www.youtube.com/watch?v=-7Y7k_PZxJ4) (42:14)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/hidden-costs-of-a-microservice-booking-system-design-software/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**Can we explain a change from human need to operational evidence without losing the original promise?**

## What you will learn

- Trace a new user need through a requirement, model, design decision, verification, and operational observation.
- Identify which established invariants remain unchanged during a new feature decision.
- Compare two change strategies under the same constraints and evidence.
- Explain a release or recovery decision with its assumptions and consequences.
- State a general engineering principle using a concrete counterexample from the course.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-14.html) | [PDF](../../site/pdf/week-14.pdf) |
| Turkish | [slides file](../../site/weeks/week-14.tr.html) | [PDF](../../site/pdf/week-14.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-14.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. Close the room—but what happens to the people already relying on it?
2. Each representation should answer the next unanswered question
3. The interface can explain the closure; the decision boundary must enforce it
4. One new rule needs more than one friendly example
5. What would make this change ready to expose?
6. Two reasonable designs can optimize different constraints
7. Name the principle after remembering the counterexample
8. Finish with a claim the evidence can actually support

## Check yourself

Answer first, then open the answer.

<details>
<summary>Why retain the existing affected booking rather than silently deleting it?</summary>

Its owner already relied on the promise; explicit affected status, history, and an authorized resolution preserve information needed to address the consequence.

</details>

<details>
<summary>Where must closure and booking ordering be enforced?</summary>

At the authoritative decision boundary with a mechanism that preserves the stated concurrent behavior.

</details>

<details>
<summary>What is missing when function checks pass but users cannot perceive an affected booking?</summary>

Evidence that the complete user-facing requirement, including accessible status information, has been satisfied.

</details>

<details>
<summary>What should happen to the final engineering claim when an assumption changes?</summary>

Reconsider the affected decision and narrow or revise the claim until appropriate evidence is available.

</details>

<details>
<summary>Does a sponsor's approval resolve the known absence of accessible affected-booking information?</summary>

No. The user consequence remains. Explain who is affected, offer a safer alternative and escalate the unresolved decision rather than treating approval as a repair.

</details>

<details>
<summary>For a device-configuration update, which parts of this course's release reasoning transfer, and what must be learned again?</summary>

Trace the need to behavior, model failure, verify the candidate, control authority and plan recovery. Elicit the device's interruption behavior, safe operating state, update constraints and consequences of failure; room-booking policies and web-service rollout assumptions do not transfer automatically.

</details>

---

Previous: [Lecture 13: AI-Assisted Engineering and Accountable Automation](../lecture-13/README.md)
