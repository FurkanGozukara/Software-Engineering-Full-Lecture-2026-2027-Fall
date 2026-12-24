# Lecture 10: Automated Delivery and Evidence-Based Release

[![Watch: 8 Principles of Safe Software Delivery (CI/CD) | Software Engineering Full Course, Lecture 10](https://img.youtube.com/vi/JY5ktB31Evo/maxresdefault.jpg)](https://www.youtube.com/watch?v=JY5ktB31Evo)

▶️ **Watch on YouTube:** [8 Principles of Safe Software Delivery (CI/CD) | Software Engineering Full Course, Lecture 10](https://www.youtube.com/watch?v=JY5ktB31Evo) (42:29)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/roll-back-to-v1-it-can-t-read-the-300-new-records-software/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**What evidence should travel with a change before it reaches users?**

## What you will learn

- Explain continuous integration, continuous delivery, and continuous deployment without tying them to a vendor.
- Identify which evidence a release gate provides and its limitations.
- Explain why the tested artifact and production artifact must be related unambiguously.
- Compare deployment, user exposure, rollback, and forward recovery.
- Interpret a small balanced set of delivery measures with explicit denominators.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-10.html) | [PDF](../../site/pdf/week-10.pdf) |
| Turkish | [slides file](../../site/weeks/week-10.tr.html) | [PDF](../../site/pdf/week-10.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-10.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. A release path should make its evidence visible
2. Integration, readiness, and deployment are different decisions
3. Release the thing you checked, with the intended settings
4. Installed code and visible behavior can change at different times
5. Undoing code does not necessarily undo effects
6. Count outcomes without turning one number into the goal
7. Passing gates does not end verification
8. Ready means the remaining risk has been considered

## Check yourself

Answer first, then open the answer.

<details>
<summary>What is the distinction between continuous delivery and continuous deployment here?</summary>

A releasable state with an explicit production decision versus automatic production deployment of changes that pass the declared gates.

</details>

<details>
<summary>Why keep configuration visible when promoting one artifact?</summary>

Configuration can change behavior independently of artifact identity.

</details>

<details>
<summary>What is the change fail rate in the ten-deployment fixture?</summary>

Two of ten deployments required immediate intervention, so the rate is 20%.

</details>

<details>
<summary>Does a notification already delivered disappear after code rollback?</summary>

No. External effects need their own reconciliation or compensating behavior.

</details>

<details>
<summary>Why can the same artifact require new release evidence under different settings?</summary>

Configuration, identity, permissions and dependencies can change behavior even when the artifact digest stays fixed.

</details>

<details>
<summary>A command-line release was tested from source, but users download a separately rebuilt package. What connects their result to those checks?</summary>

Identify the distributed artifact and its resolved build inputs. Promote the verified package where possible, or verify the rebuilt artifact and the relevant environment; matching source alone leaves other inputs unsettled.

</details>

---

Previous: [Lecture 9: Security, Privacy, and Trustworthy Dependencies](../lecture-09/README.md) · Next: [Lecture 11: Reliability, Observability, and Performance Reasoning](../lecture-11/README.md)
