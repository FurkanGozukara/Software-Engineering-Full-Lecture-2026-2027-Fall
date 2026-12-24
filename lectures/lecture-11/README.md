# Lecture 11: Reliability, Observability, and Performance Reasoning

[![Watch: Restore Service First, Explain Root Cause Later | Software Engineering Full Course, Lecture 11](https://img.youtube.com/vi/L2aL8b6fGvg/maxresdefault.jpg)](https://www.youtube.com/watch?v=L2aL8b6fGvg)

▶️ **Watch on YouTube:** [Restore Service First, Explain Root Cause Later | Software Engineering Full Course, Lecture 11](https://www.youtube.com/watch?v=L2aL8b6fGvg) (30:08)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/the-user-waited-9s-yet-the-api-took-125ms-why-software-engineering/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**Which observation would help distinguish the possible causes of a failure?**

## What you will learn

- Define an eligible event, a good event, an indicator, and an objective for a specific service promise.
- Interpret a latency distribution without relying only on its average.
- Use correlated observations to distinguish plausible incident causes.
- Explain how retries can increase load and why recovery controls need conditions.
- Separate immediate mitigation from later causal learning.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-11.html) | [PDF](../../site/pdf/week-11.pdf) |
| Turkish | [slides file](../../site/weeks/week-11.tr.html) | [PDF](../../site/pdf/week-11.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-11.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. A successful status code is not the complete promise
2. The average can hide the experience we need to improve
3. Each signal answers a different part of the question
4. A plausible story needs a distinguishing observation
5. Trying harder can increase the pressure on a failing dependency
6. Restoring a useful service and explaining a cause are different jobs
7. An alert should help someone decide what to do
8. The explanation should improve the system, not find a scapegoat

## Check yourself

Answer first, then open the answer.

<details>
<summary>What is the observed good-event rate for the declared fixture?</summary>

980 divided by 1,000, or 98%.

</details>

<details>
<summary>How many bad events does the illustrative 99% objective allow in that window?</summary>

Ten of 1,000, which is the error budget; twenty are observed, a burn rate of 2.

</details>

<details>
<summary>Which signal helps locate where one request spent time?</summary>

A correlated trace can localize time across the observed request path, within its sampling and instrumentation limits.

</details>

<details>
<summary>Why might a high CPU reading not justify an urgent incident alert by itself?</summary>

Its significance depends on user impact, capacity risk, and an actionable response, not the number alone.

</details>

<details>
<summary>Does the historical burn-rate illustration tell us how much budget remains now?</summary>

No. Remaining budget depends on the current window and observations; the 3.5-day calculation assumes a fresh window and a sustained rate.

</details>

<details>
<summary>A batch report finishes quickly but silently omits valid input records. Is elapsed time enough to call the run successful?</summary>

No. Define success using correct, sufficiently complete output and the relevant deadline or latency condition. Preserve rejected-input reasons and trace missing records; fast completion alone misses the user promise.

</details>

---

Previous: [Lecture 10: Automated Delivery and Evidence-Based Release](../lecture-10/README.md) · Next: [Lecture 12: Maintenance, Evolution, and Sustainable Change](../lecture-12/README.md)
