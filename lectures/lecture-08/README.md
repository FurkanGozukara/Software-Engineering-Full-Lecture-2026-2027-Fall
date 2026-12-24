# Lecture 8: Testing Behavior and Building Credible Evidence

[![Watch: Test-First Development: Write the Failing Check First | Software Engineering Full Course, Lecture 8](https://img.youtube.com/vi/F6rv0ZSmmbs/maxresdefault.jpg)](https://www.youtube.com/watch?v=F6rv0ZSmmbs)

▶️ **Watch on YouTube:** [Test-First Development: Write the Failing Check First | Software Engineering Full Course, Lecture 8](https://www.youtube.com/watch?v=F6rv0ZSmmbs) (45:23)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/the-mutant-survived-and-every-check-passed-software-engineering-full/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**Which checks would challenge our assumptions rather than merely repeat them?**

## What you will learn

- Derive ordinary, boundary, and invalid cases from a stated rule.
- Choose a suitable scope for a check and explain what it leaves unexamined.
- Distinguish executing code from asserting the intended result.
- Explain a property and a small mutation-based challenge to a test suite.
- Recognize shared assumptions, uncontrolled inputs, and flaky observations.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-08.html) | [PDF](../../site/pdf/week-08.pdf) |
| Turkish | [slides file](../../site/weeks/week-08.tr.html) | [PDF](../../site/pdf/week-08.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-08.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. One passing example can hide the wrong boundary
2. Input categories make omissions easier to see
3. Different checks answer different questions
4. The expected answer needs its own justification
5. A useful property describes more than one example
6. Executed is not the same as checked
7. A moving clock can make a stable rule look unreliable
8. A check can guide a change and later guard its meaning

## Check yourself

Answer first, then open the answer.

<details>
<summary>Which two cases distinguish an inclusive 120-minute limit from no upper limit?</summary>

120 must be accepted and 121 rejected, under otherwise valid conditions.

</details>

<details>
<summary>Do adjacent intervals overlap under the course rule?</summary>

No. The end of one may equal the start of the next because the intervals are half-open.

</details>

<details>
<summary>Why test the storage boundary as well as the overlap function?</summary>

Correct local arithmetic alone does not protect the invariant against concurrent operations.

</details>

<details>
<summary>Why can implementation and test agree while both are wrong?</summary>

They may share the same mistaken assumption or calculate the expected result using the defective logic.

</details>

<details>
<summary>Does a controlled test double establish that the real provider honors its contract?</summary>

No. It isolates a claim; evidence at the real boundary is still needed.

</details>

<details>
<summary>A file converter passes a test whose expected output is produced by the same conversion function. What would strengthen the test?</summary>

Use an independently derived small example and a property justified by the format's meaning, including a relevant boundary. If round-trip conversion is promised, check it too; a shared defect can make both directions agree while still producing the wrong result.

</details>

---

Previous: [Lecture 7: Collaboration, Version History, and Reviewable Change](../lecture-07/README.md) · Next: [Lecture 9: Security, Privacy, and Trustworthy Dependencies](../lecture-09/README.md)
