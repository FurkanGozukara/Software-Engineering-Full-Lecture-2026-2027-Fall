# Lecture 6: Architecture, Interactions, and Distributed Failure

[![Watch: Monolith or Microservices? Follow One Lost Answer | Software Engineering Full Course, Lecture 6](https://img.youtube.com/vi/r3lQevA-vtY/maxresdefault.jpg)](https://www.youtube.com/watch?v=r3lQevA-vtY)

▶️ **Watch on YouTube:** [Monolith or Microservices? Follow One Lost Answer | Software Engineering Full Course, Lecture 6](https://www.youtube.com/watch?v=r3lQevA-vtY) (53:06)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/monolith-or-microservices-follow-one-lost-answer-software-engineering/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**What changes when a dependency becomes slow, unavailable, or uncertain?**

## What you will learn

- Distinguish a module boundary from a process or deployment boundary.
- Read context, component, and runtime views at an appropriate level.
- Explain how a concurrent check-then-write can violate a shared invariant.
- Distinguish timeout, failure, and unknown outcome.
- Compare synchronous and asynchronous interactions, including their costs.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-06.html) | [PDF](../../site/pdf/week-06.pdf) |
| Turkish | [slides file](../../site/weeks/week-06.tr.html) | [PDF](../../site/pdf/week-06.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-06.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. A box can mean a responsibility, a process, or a machine
2. Follow one request across real boundaries
3. More deployable pieces create more boundaries to manage
4. Two individually sensible actions can violate one shared rule
5. A timeout does not tell us whether a write happened
6. A confirmed booking and a pending email can both be true
7. An added field and a changed meaning are not equivalent
8. Choose the smallest structure that protects the required promises

## Check yourself

Answer first, then open the answer.

<details>
<summary>Why can two availability checks both return true?</summary>

They can observe the same earlier state before either write has been enforced.

</details>

<details>
<summary>Why not block confirmation on every notification attempt?</summary>

It couples the booking promise to an external dependency unnecessarily under R-04; separate work still needs reliable tracking.

</details>

<details>
<summary>What should happen when an operation key is reused with a different payload?</summary>

A defined conflict or rejection, not silently treating the altered request as the original operation.

</details>

<details>
<summary>Is a C4 container always a Docker container?</summary>

No. It denotes an application or data-store boundary in that model, not a specific packaging technology.

</details>

<details>
<summary>What survives a crash after an atomic booking-and-pending-notification commit?</summary>

The booking and the pending work remain recorded; delivery still needs recovery, and a later retry can repeat a delivery attempt.

</details>

<details>
<summary>A batch importer crashes after storing a record but before marking its input complete. What makes a restart safe?</summary>

Define a stable identity for the intended operation and coordinate its effect with durable completion evidence, or make replay preserve the intended result. A crash does not establish that no write occurred; reusing an identity for changed input needs an explicit policy.

</details>

---

Previous: [Lecture 5: Modularity, Interfaces, and the Cost of Change](../lecture-05/README.md) · Next: [Lecture 7: Collaboration, Version History, and Reviewable Change](../lecture-07/README.md)
