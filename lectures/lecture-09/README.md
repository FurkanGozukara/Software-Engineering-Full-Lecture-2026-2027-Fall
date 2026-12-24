# Lecture 9: Security, Privacy, and Trustworthy Dependencies

[![Watch: 8 Security Principles Every Developer Should Know | Software Engineering Full Course, Lecture 9](https://img.youtube.com/vi/yEG1HoJPsN4/maxresdefault.jpg)](https://www.youtube.com/watch?v=yEG1HoJPsN4)

▶️ **Watch on YouTube:** [8 Security Principles Every Developer Should Know | Software Engineering Full Course, Lecture 9](https://www.youtube.com/watch?v=yEG1HoJPsN4) (33:49)

📘 **[Written notes, chapters and full transcript](https://furkangozukara.com/videos/hiding-the-cancel-button-doesn-t-protect-the-booking-software/)** · 🎓 **[Full course page](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Full course playlist](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[All 14 lectures](../../README.md)**

🌐 [Bu sayfanın Türkçesi](README.tr.md)

## The question of this lecture

**What must remain true when a request, dependency, or assumption cannot be trusted?**

## What you will learn

- Identify an asset, trust boundary, threat, and proposed mitigation in a simple system.
- Distinguish authentication from authorization and apply ownership rules.
- Explain why validation and authoritative enforcement belong at trusted boundaries.
- Compare useful diagnostics with unnecessary personal-data exposure.
- Explain what dependency inventory and provenance evidence do and do not establish.

## Slides and PDF

| | Interactive slides | PDF |
|---|---|---|
| English | [slides file](../../site/weeks/week-09.html) | [PDF](../../site/pdf/week-09.pdf) |
| Turkish | [slides file](../../site/weeks/week-09.tr.html) | [PDF](../../site/pdf/week-09.tr.pdf) |

The PDF opens directly on GitHub.

**How to open the slides** Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/week-09.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.

## The eight interactive scenes

Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.

1. What are we trying to protect, and from whom?
2. Being signed in does not authorize every action
3. A disabled button is guidance, not a security boundary
4. Input should not acquire unintended authority
5. Useful evidence does not require collecting everything
6. A component brings dependencies and assumptions with it
7. Failure behavior can preserve or violate the promise
8. Security evidence belongs throughout the lifecycle

## Check yourself

Answer first, then open the answer.

<details>
<summary>May U-02 cancel a future booking owned by U-01 in the baseline?</summary>

No. Authentication alone does not satisfy the ownership requirement.

</details>

<details>
<summary>Why is a request identifier preferable to a full private message in this diagnostic example?</summary>

It can connect relevant observations while avoiding content that is unnecessary for the stated support question.

</details>

<details>
<summary>What does a component inventory establish?</summary>

Which recorded components are included or expected within its defined scope; it does not by itself establish that they are safe.

</details>

<details>
<summary>Should notification failure automatically cancel an already confirmed booking?</summary>

No. Under R-04 the booking remains confirmed while notification work is explicitly pending or failed and recoverable.

</details>

<details>
<summary>How do a Top 10 risk, an ASVS requirement and an SSDF practice differ?</summary>

They describe an awareness concern, a verifiable application control expectation and a development practice respectively; each informs a different decision.

</details>

<details>
<summary>A desktop application hides its export button, but its export entry point can still be called. Where does the permission decision belong?</summary>

At the trusted boundary that performs the export, using protected identity and data-access rules. Interface visibility guides interaction; it cannot enforce a restriction when another path reaches the operation.

</details>

---

Previous: [Lecture 8: Testing Behavior and Building Credible Evidence](../lecture-08/README.md) · Next: [Lecture 10: Automated Delivery and Evidence-Based Release](../lecture-10/README.md)
