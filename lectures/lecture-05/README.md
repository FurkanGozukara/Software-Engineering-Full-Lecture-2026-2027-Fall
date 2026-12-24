# Lecture 5: Modularity, Interfaces, and the Cost of Change

[![Watch: Coupling Explained: One Copied Rule Ties 3 Parts | Software Engineering Full Course, Lecture 5](https://img.youtube.com/vi/V26mbmrSUCk/maxresdefault.jpg)](https://www.youtube.com/watch?v=V26mbmrSUCk)

▶️ **Watch on YouTube:** [Coupling Explained: One Copied Rule Ties 3 Parts | Software Engineering Full Course, Lecture 5](https://www.youtube.com/watch?v=V26mbmrSUCk) (48:20)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/why-did-we-build-it-this-way-decision-records-software-engineering/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**When one requirement changes, which parts should need to change?**

## What you will learn

- Trace the effect of a requirement change through dependent components.
- Distinguish cohesive responsibility from unrelated work gathered in one module.
- Explain how an interface can hide changeable implementation details.
- Recognize why fewer lines or more abstractions do not automatically mean better design.
- Explain refactoring as structural change with preserved intended behavior.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-05.html) | [PDF](../../site/pdf/week-05.pdf) |
| Turkish | [slides file](../../site/weeks/week-05.tr.html) | [PDF](../../site/pdf/week-05.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-05.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. Two designs can look identical until something changes
2. Watch a single policy change spread
3. A module name is not a reason for its contents to belong together
4. A replacement fits only when its behavior fits
5. Who should know about the replaceable detail?
6. Change the structure without quietly changing the promise
7. A flexible design can still be unnecessarily complicated
8. A future maintainer needs the reason, not only the diagram

## Check yourself

Answer first, then open the answer.

<details>
<summary>Why is a duplicated duration rule risky?</summary>

Copies can change inconsistently and create conflicting decisions.

</details>

<details>
<summary>Does a centralized rule mean only one check is needed?</summary>

No. Different checks should still independently examine its important behavior and integration.

</details>

<details>
<summary>Why did the replacement notifier break the design despite matching parameters?</summary>

It violated the expected failure behavior and affected confirmation.

</details>

<details>
<summary>What should an architecture or design decision record preserve?</summary>

Context, alternatives, choice, consequences, and the assumptions or triggers that warrant revisiting it.

</details>

<details>
<summary>Does a well-typed result prove that cancellation is authorized?</summary>

No. Shape, domain validity and permission are separate claims with separate evidence.

</details>

<details>
<summary>An image library changes its file decoder while retaining the same function name. What does a caller still need to check?</summary>

Check accepted inputs, pixel and color meaning, error results and side effects promised by the interface. A matching name or type shape does not settle behavioral compatibility.

</details>

---

Previous: [Lecture 4: Development Flow, Uncertainty, and Engineering Decisions](../lecture-04/README.md) · Next: [Lecture 6: Architecture, Interactions, and Distributed Failure](../lecture-06/README.md)
