# Lecture 1: Engineering Software That People Can Depend On

[![Watch: The Software Lifecycle Behind a Room Booking | Software Engineering Full Course, Lecture 1](https://img.youtube.com/vi/36YhAfCZrB4/maxresdefault.jpg)](https://www.youtube.com/watch?v=36YhAfCZrB4)

▶️ **Watch on YouTube:** [The Software Lifecycle Behind a Room Booking | Software Engineering Full Course, Lecture 1](https://www.youtube.com/watch?v=36YhAfCZrB4) (45:54)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/software-engineering-tutorial-full-course-lecture-1-build-software/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**What makes working code an engineered system?**

## What you will learn

- Distinguish a locally correct function from a dependable user-facing service.
- Identify stakeholders, system boundaries, and competing quality concerns.
- Explain why delivery and maintenance belong in the engineering lifecycle.
- Separate an observation, an assumption, and evidence supporting a claim.
- Explain one technical decision in terms of benefit, cost, and affected people.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-01.html) | [PDF](../../site/pdf/week-01.pdf) |
| Turkish | [slides file](../../site/weeks/week-01.tr.html) | [PDF](../../site/pdf/week-01.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-01.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. Two green confirmations cannot both be right
2. The booking button is not the whole system
3. The same screen can serve one person and exclude another
4. Faster is not a complete description of better
5. A failure can teach the next requirement
6. What would make us believe this works?
7. Who carries the cost of an engineering shortcut?
8. One domain, many kinds of explanation

## Check yourself

Answer first, then open the answer.

<details>
<summary>What is wrong with two successful overlapping confirmations?</summary>

They violate the intended exclusivity rule even when each screen and request appears successful.

</details>

<details>
<summary>Why include support staff in the stakeholder map?</summary>

Their diagnostic needs influence observability, documentation, privacy, and recovery decisions.

</details>

<details>
<summary>Does passing one booking example establish correctness for simultaneous requests?</summary>

No. The evidence does not cover that interaction condition.

</details>

<details>
<summary>Which representation answers “What happens after a timeout?”</summary>

A state model or a sequence/timeline view, depending on whether the question concerns possible states or a particular interaction.

</details>

---

Next: [Lecture 2: From Ambiguous Requests to Verifiable Requirements](../lecture-02/README.md)
