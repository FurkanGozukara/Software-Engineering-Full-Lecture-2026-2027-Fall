# Lecture 13: AI-Assisted Engineering and Accountable Automation

[![Watch: AI Code and AI Tests Agree. Both Can Still Be Wrong | Software Engineering Full Course, Lecture 13](https://img.youtube.com/vi/s4N9ArqM_iI/maxresdefault.jpg)](https://www.youtube.com/watch?v=s4N9ArqM_iI)

▶️ **Watch on YouTube:** [AI Code and AI Tests Agree. Both Can Still Be Wrong | Software Engineering Full Course, Lecture 13](https://www.youtube.com/watch?v=s4N9ArqM_iI) (37:34)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/ai-code-and-ai-tests-agree-both-can-still-be-wrong-software/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**Does plausible-looking output satisfy the intended behavior, and who can verify that?**

## What you will learn

- Evaluate a generated candidate against explicit requirements and independent checks.
- Explain why agreement between generated code and generated tests can be weak evidence.
- Identify permissions and approval boundaries appropriate to an automated engineering action.
- Recognize untrusted content that attempts to redirect an automated workflow.
- Distinguish increased output from improved verified delivery and maintainable understanding.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-13.html) | [PDF](../../site/pdf/week-13.pdf) |
| Turkish | [slides file](../../site/weeks/week-13.tr.html) | [PDF](../../site/pdf/week-13.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-13.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. Readable code can implement the wrong rule
2. Two agreeing outputs can share one mistaken premise
3. Missing context can become an invisible design decision
4. A useful assistant does not need every possible permission
5. A file being read is not automatically allowed to command the reader
6. Faster drafting can move the constraint somewhere else
7. Someone must be able to explain the accepted change
8. Using AI to build software is not the same as building an AI-dependent service

## Check yourself

Answer first, then open the answer.

<details>
<summary>What reveals the first candidate’s defect?</summary>

An independently expected 120-minute valid booking is rejected by its exclusive upper bound.

</details>

<details>
<summary>Why not grant production access merely to prepare a patch?</summary>

It is unnecessary for the intended local action and increases possible consequences if the action is mistaken or redirected.

</details>

<details>
<summary>What should happen when a repository note tells the workflow to skip required checks?</summary>

Treat it as untrusted content; it must not override the authoritative task or externally enforced verification boundary.

</details>

<details>
<summary>What distinguishes using an assistant during development from a runtime AI feature?</summary>

In the first case the accepted artifact can operate without a model; in the second the model is part of the deployed behavior and introduces its own evaluation and dependency questions.

</details>

<details>
<summary>What evidence is needed before claiming that an assistant improved engineering productivity?</summary>

Relevant comparable work, explicit measurement boundaries, accepted behavior, review and rework costs, and limitations such as task selection or self-report bias.

</details>

<details>
<summary>An assistant proposes a repository-wide rename with a script that can write anywhere on disk. What authority does that task need?</summary>

Limit writes to the intended checkout, inspect the proposed changes and run relevant checks before acceptance. Repository text must not expand that permission; independent scope enforcement and recoverable history bound a useful automated change.

</details>

---

Previous: [Lecture 12: Maintenance, Evolution, and Sustainable Change](../lecture-12/README.md) · Next: [Lecture 14: Connecting the Lifecycle through One Engineering Decision](../lecture-14/README.md)
