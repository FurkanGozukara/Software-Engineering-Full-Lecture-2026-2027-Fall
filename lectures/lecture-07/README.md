# Lecture 7: Collaboration, Version History, and Reviewable Change

[![Watch: What a Code Reviewer Actually Needs to See | Software Engineering Full Course, Lecture 7](https://img.youtube.com/vi/6aCc7uEiLO0/maxresdefault.jpg)](https://www.youtube.com/watch?v=6aCc7uEiLO0)

▶️ **Watch on YouTube:** [What a Code Reviewer Actually Needs to See | Software Engineering Full Course, Lecture 7](https://www.youtube.com/watch?v=6aCc7uEiLO0) (41:47)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/all-checks-pass-is-the-change-ready-to-merge-software-engineering/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**How can several people change one system without losing intent or trust?**

## What you will learn

- Read a small commit graph and distinguish commits, branch references, and merges.
- Explain the difference between a textual conflict and an incompatible behavioral change.
- Identify the context and evidence needed to review a change.
- Explain how dependency and configuration choices affect reproducibility.
- Use history and decision records to explain why a change was made.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-07.html) | [PDF](../../site/pdf/week-07.pdf) |
| Turkish | [slides file](../../site/weeks/week-07.tr.html) | [PDF](../../site/pdf/week-07.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-07.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. History is a graph of states and relationships
2. A conflict asks for a decision about meaning
3. No conflict does not mean no contradiction
4. A diff is easier to judge when the claim is visible
5. Distance from shared reality can grow quietly
6. A source snapshot is only part of a reproducible run
7. The reason for a change should survive the conversation
8. Shared confidence comes from several kinds of evidence

## Check yourself

Answer first, then open the answer.

<details>
<summary>What distinguishes a branch label from a commit?</summary>

A branch label points to a commit and can move; the recorded commit represents a particular snapshot and ancestry.

</details>

<details>
<summary>Can two changes merge cleanly and still conflict?</summary>

Yes. Their behavior or assumptions can contradict even when the edited text does not overlap.

</details>

<details>
<summary>What context should accompany a policy change?</summary>

The intended requirement, affected behavior, relevant design constraints, and checks demonstrating the change.

</details>

<details>
<summary>Why record dependency inputs?</summary>

The same source can run differently when its resolved dependencies or configuration differ.

</details>

<details>
<summary>What should resolve a substantive review disagreement?</summary>

A clear claim, the evidence needed to decide it and an accountable decision; durable rationale should survive the discussion.

</details>

<details>
<summary>A library's code and documentation merge cleanly, but they describe different default behavior. Is the change ready?</summary>

Resolve the intended contract and check the implementation and documentation against it. A textual merge detects some overlapping edits; it does not reconcile meaning across different files.

</details>

---

Previous: [Lecture 6: Architecture, Interactions, and Distributed Failure](../lecture-06/README.md) · Next: [Lecture 8: Testing Behavior and Building Credible Evidence](../lecture-08/README.md)
