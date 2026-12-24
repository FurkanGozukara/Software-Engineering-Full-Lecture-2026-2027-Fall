# Lecture 4: Development Flow, Uncertainty, and Engineering Decisions

[![Watch: A Meeting Alone Is Not a Feedback Loop: Here Is Why | Software Engineering Full Course, Lecture 4](https://img.youtube.com/vi/SQ6TDGisaC0/maxresdefault.jpg)](https://www.youtube.com/watch?v=SQ6TDGisaC0)

▶️ **Watch on YouTube:** [A Meeting Alone Is Not a Feedback Loop: Here Is Why | Software Engineering Full Course, Lecture 4](https://www.youtube.com/watch?v=SQ6TDGisaC0) (53:02)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/bottlenecks-explained-why-faster-coding-is-not-enough-software/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**Where is work waiting, and what would actually improve the flow?**

## What you will learn

- Distinguish iteration, increments, and a single large batch of delivery.
- Locate a bottleneck using queues and completion evidence.
- Distinguish work-in-progress, throughput, cycle time, and lead time.
- Explain an estimate as conditional information rather than a guarantee.
- Choose a next action using risk, dependency, feedback value, and capacity.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-04.html) | [PDF](../../site/pdf/week-04.pdf) |
| Turkish | [slides file](../../site/weeks/week-04.tr.html) | [PDF](../../site/pdf/week-04.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-04.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. Eight finished parts can still be one late discovery
2. A meeting does not create a feedback loop by itself
3. Making one stage faster can make the next queue longer
4. A shorter internal cycle can hide a longer external wait
5. A precise number can be less honest than a range
6. The most useful next step may be the one that reduces uncertainty
7. “Coded” and “ready to rely on” are different claims
8. A process change is a hypothesis, too

## Check yourself

Answer first, then open the answer.

<details>
<summary>Review processes one item per round. Will doubling implementation necessarily double completion?</summary>

No. Review remains the limiting stage in the stated model.

</details>

<details>
<summary>What is the difference between iteration and increment?</summary>

Iteration revisits or refines understanding or a solution; an increment adds usable capability.

</details>

<details>
<summary>Why might a risky assumption deserve attention before an easy visible feature?</summary>

Resolving it can prevent later work from relying on a false premise.

</details>

<details>
<summary>What should accompany a process improvement claim?</summary>

A baseline, a stated change, a relevant outcome measure, and attention to quality or other side effects.

</details>

<details>
<summary>Why can the smallest implementation estimate still be the more expensive choice?</summary>

Waiting, integration, continuing support, exit cost and displaced valuable work can change the lifecycle comparison.

</details>

<details>
<summary>A library team writes changes faster, but maintainers can review no more than before. What should it inspect next?</summary>

Inspect waiting work, review capacity, accepted changes and rework. Faster drafting can grow the queue without improving completion; choose the next improvement from the constraint and its quality consequences.

</details>

---

Previous: [Lecture 3: Modeling Behavior, Data, and User Interaction](../lecture-03/README.md) · Next: [Lecture 5: Modularity, Interfaces, and the Cost of Change](../lecture-05/README.md)
