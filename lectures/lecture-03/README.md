# Lecture 3: Modeling Behavior, Data, and User Interaction

[![Watch: User Journey to Sequence Diagram: 5 Models Explained | Software Engineering Full Course, Lecture 3](https://img.youtube.com/vi/0zo0d3tKydU/maxresdefault.jpg)](https://www.youtube.com/watch?v=0zo0d3tKydU)

▶️ **Watch on YouTube:** [User Journey to Sequence Diagram: 5 Models Explained | Software Engineering Full Course, Lecture 3](https://www.youtube.com/watch?v=0zo0d3tKydU) (57:45)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/pick-the-right-diagram-before-you-draw-software-engineering-full/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**Which model answers the question we are actually asking?**

## What you will learn

- Choose a model suited to a behavior, structure, or interaction question.
- Read a state transition with an event, condition, and outcome.
- Distinguish a stored booking from a transient interface or request state.
- Explain entity identity and relationships without duplicating shared facts.
- Locate a contradiction between a requirement, a diagram, and an interface message.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-03.html) | [PDF](../../site/pdf/week-03.pdf) |
| Turkish | [slides file](../../site/weeks/week-03.tr.html) | [PDF](../../site/pdf/week-03.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-03.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. Follow the person before drawing the internals
2. A booking cannot be in every state at once
3. Two copies of a room name can disagree
4. Some rules are clearer as rows than as arrows
5. The same final state can hide different interaction histories
6. Loading, empty, error, and success are different promises
7. A beautiful diagram can contradict the requirement
8. A model is allowed to leave things out

## Check yourself

Answer first, then open the answer.

<details>
<summary>A response times out after persistence. Is the booking necessarily absent?</summary>

No. The requester may not know the result even though the booking exists.

</details>

<details>
<summary>Why reference a room ID instead of copying its current name everywhere?</summary>

Identity remains stable when the displayed name changes; historical snapshots should be modeled deliberately.

</details>

<details>
<summary>Which model best exposes combinations of ownership and status?</summary>

A decision table.

</details>

<details>
<summary>How can a diagram be tested before code exists?</summary>

Walk concrete examples through it and compare outcomes with requirements and complementary models.

</details>

<details>
<summary>Can a valid state diagram establish that pending notification work will eventually complete?</summary>

No. Permitted states and transitions do not establish the scheduling and recovery assumptions needed for progress.

</details>

<details>
<summary>A mobile note says 'saved on this device' while synchronization is pending. Does that contradict the cloud copy being older?</summary>

No. Local persistence and remote synchronization are separate states. Model both and make the message identify which promise has been met; pending synchronization still needs a defined completion or recovery path.

</details>

---

Previous: [Lecture 2: From Ambiguous Requests to Verifiable Requirements](../lecture-02/README.md) · Next: [Lecture 4: Development Flow, Uncertainty, and Engineering Decisions](../lecture-04/README.md)
