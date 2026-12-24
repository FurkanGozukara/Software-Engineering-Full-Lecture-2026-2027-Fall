# Lecture 12: Maintenance, Evolution, and Sustainable Change

[![Watch: Expand, Migrate, Contract: Safely Rename Stored Data | Software Engineering Full Course, Lecture 12](https://img.youtube.com/vi/ew8_GVxF5pY/maxresdefault.jpg)](https://www.youtube.com/watch?v=ew8_GVxF5pY)

▶️ **Watch on YouTube:** [Expand, Migrate, Contract: Safely Rename Stored Data | Software Engineering Full Course, Lecture 12](https://www.youtube.com/watch?v=ew8_GVxF5pY) (33:52)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/expand-migrate-contract-safely-rename-stored-data-software/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**How can a useful system change without losing the behavior people rely on?**

## What you will learn

- Distinguish observed existing behavior from intended required behavior.
- Explain a compatibility-preserving data transition and its recovery conditions.
- Identify the future change cost and risk represented by a specific debt item.
- Prioritize maintenance using evidence about impact, uncertainty, and reversibility.
- Compare resource use per successful task without overstating environmental conclusions.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-12.html) | [PDF](../../site/pdf/week-12.pdf) |
| Turkish | [slides file](../../site/weeks/week-12.tr.html) | [PDF](../../site/pdf/week-12.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-12.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. Existing behavior is evidence, not automatically the requirement
2. A rewrite and a refactoring carry different uncertainties
3. Old and new versions may need to coexist
4. Name the future cost, not just the disliked code
5. The loudest complaint is not always the most important change
6. Removing something is also a compatibility decision
7. Doing less work is useful only if the promise still holds
8. The next maintainer needs the reason and the current state

## Check yourself

Answer first, then open the answer.

<details>
<summary>When may the old representation be removed safely in the depicted transition?</summary>

After relevant consumers and stored data have migrated, compatibility evidence is sufficient, and recovery implications are understood.

</details>

<details>
<summary>Is fixing an incorrect boundary a pure refactoring?</summary>

No. It intentionally changes externally observable behavior to satisfy the rule.

</details>

<details>
<summary>What makes a debt item actionable?</summary>

A specific deferred cost or risk, the conditions that cause it, a possible change, and evidence for its priority.

</details>

<details>
<summary>What is the resource reduction in the declared fixture?</summary>

Reads per successful search decrease from 10 to 2, an 80% reduction under the same stated conditions; this is not an emissions measurement.

</details>

<details>
<summary>Why does a successful backup job not settle migration recovery?</summary>

The data must be restorable and consistent, later writes must be accounted for, and the restoration interruption must meet the relevant requirement.

</details>

<details>
<summary>A desktop application's update changes its document format. Does reinstalling the old application recover the documents?</summary>

Only if that version can read the actual saved data or a verified conversion or restore path exists. Account for edits since any backup and communicate the recovery consequences before changing the format.

</details>

---

Previous: [Lecture 11: Reliability, Observability, and Performance Reasoning](../lecture-11/README.md) · Next: [Lecture 13: AI-Assisted Engineering and Accountable Automation](../lecture-13/README.md)
