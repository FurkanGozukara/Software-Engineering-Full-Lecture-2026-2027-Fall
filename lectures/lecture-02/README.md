# Lecture 2: From Ambiguous Requests to Verifiable Requirements

[![Watch: Behavior, Quality or Business Rule? 4 Statement Kinds | Software Engineering Full Course, Lecture 2](https://img.youtube.com/vi/wJibevFLxqg/maxresdefault.jpg)](https://www.youtube.com/watch?v=wJibevFLxqg)

▶️ **Watch on YouTube:** [Behavior, Quality or Business Rule? 4 Statement Kinds | Software Engineering Full Course, Lecture 2](https://www.youtube.com/watch?v=wJibevFLxqg) (1:00:10)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/turn-stakeholder-requests-into-verifiable-requirements-full-course/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**How would we know that a requirement has been satisfied?**

## What you will learn

- Identify ambiguity, missing stakeholders, and hidden assumptions in a request.
- Turn a request into observable behavior with boundary and failure cases.
- Distinguish a requirement from a solution decision and a supporting assumption.
- Connect a requirement to a design decision and an independent verification check.
- Explain how a changed requirement affects linked evidence.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-02.html) | [PDF](../../site/pdf/week-02.pdf) |
| Turkish | [slides file](../../site/weeks/week-02.tr.html) | [PDF](../../site/pdf/week-02.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-02.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. One sentence, three incompatible interpretations
2. An omitted user can hide an entire requirement
3. Turn “short booking” into a rule we can examine
4. “Fast” needs a workload and a measurement boundary
5. A precise requirement can still describe the wrong thing
6. A requirement should lead somewhere
7. The loudest request is not automatically the next one
8. A changed rule should not leave old evidence pretending to be current

## Check yourself

Answer first, then open the answer.

<details>
<summary>Is “Use Framework X to make booking fast” a clear behavior requirement?</summary>

It mixes a solution choice with an underspecified quality objective; define the needed outcome and conditions separately.

</details>

<details>
<summary>Should a 120-minute booking satisfy R-02?</summary>

Yes. The upper limit is inclusive; other validity and availability checks still apply.

</details>

<details>
<summary>What is missing from “Search must finish in 500 milliseconds”?</summary>

At least the measurement boundary, workload, proportion or percentile, and conditions.

</details>

<details>
<summary>What does selecting R-03 in the matrix tell us?</summary>

Which decisions and checks are linked to cancellation authorization; those links need review when the rule changes.

</details>

<details>
<summary>Does supplying R-02 to an assistant guarantee that its candidate is correct?</summary>

No. The explicit rule makes an independent judgment possible; the inclusive boundary still needs to be checked.

</details>

<details>
<summary>A desktop editor request says 'save my work safely.' What must be clarified before choosing autosave?</summary>

Clarify what counts as saved, acceptable loss after interruption, recovery feedback and overwrite behavior. Choose an observable recovery example with the user; autosave is a possible design, not the requirement itself.

</details>

---

Previous: [Lecture 1: Engineering Software That People Can Depend On](../lecture-01/README.md) · Next: [Lecture 3: Modeling Behavior, Data, and User Interaction](../lecture-03/README.md)
