"""Generate lectures/lecture-NN/README.md (and README.tr.md) from the plan manifest and the video links.

  python scripts/build_lecture_pages.py
  python scripts/build_lecture_pages.py --check      exit 1 when a page is stale

One page per lecture for readers on GitHub: the video, the written notes and transcript on furkangozukara.com, the deck and
PDF in both languages, what the lecture teaches, its eight scenes and the self-check questions with answers. The English
text comes from plan/plan_manifest.json, the Turkish text from scripts/lecture_pages.tr.json (no Turkish page is written for
a week that is missing there). Links come from site/assets/video_links.json. The root README tables use the same data.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "plan" / "plan_manifest.json"
LINKS = ROOT / "site" / "assets" / "video_links.json"
TR = ROOT / "scripts" / "lecture_pages.tr.json"
REPO = "https://github.com/FurkanGozukara/Software-Engineering-Full-Lecture-2026-2027-Fall"
SMALL = {"And": "and", "Of": "of", "The": "the", "Through": "through", "To": "to"}

T = {
    "en": dict(lecture="Lecture", course="Software Engineering Full Course", watch="Watch", on="Watch on YouTube", notes="Written notes, chapters and full transcript",
               page="Full course page", playlist="Full course playlist", overview="All 14 lectures", question="The question of this lecture", learn="What you will learn",
               scenes="The eight interactive scenes", scenes_note="Every scene shows one situation, lets you predict the outcome, changes one condition and names the principle.",
               materials="Slides and PDF", deck="Interactive slides", pdf="PDF", deck_file="slides file", start="How to open the slides",
               start_text="Download the repository (green **Code** button, **Download ZIP**) or clone it, then open `site/weeks/{f}.html` in Chrome or Edge. The slides are plain HTML, CSS and JavaScript: nothing to install, no network needed. Right and Left change the page, Down and Up step the demonstration.",
               pdf_text="The PDF opens directly on GitHub.", checks="Check yourself", checks_note="Answer first, then open the answer.", prev="Previous", nxt="Next",
               other="Bu sayfanın Türkçesi", other_file="README.tr.md", langs={"en": "English", "tr": "Turkish"}, sep=": "),
    "tr": dict(lecture="Ders", course="Yazılım Mühendisliği Dersi", watch="İzle", on="YouTube'da izleyin (İngilizce)", notes="Yazılı ders notları, bölümler ve tam döküm (İngilizce)",
               page="Dersin tam sayfası", playlist="Oynatma listesi", overview="14 dersin tamamı", question="Bu dersin sorusu", learn="Bu derste neler öğreneceksiniz?",
               scenes="Sekiz etkileşimli sahne", scenes_note="Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.",
               materials="Ders sunumu ve PDF", deck="Etkileşimli sunum", pdf="PDF", deck_file="sunum dosyası", start="Sunum nasıl açılır?",
               start_text="Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/{f}.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.",
               pdf_text="PDF doğrudan GitHub üzerinde açılır.", checks="Kendinizi sınayın", checks_note="Önce kendiniz yanıtlayın, sonra yanıtı açın.", prev="Önceki", nxt="Sonraki",
               other="This page in English", other_file="README.md", langs={"en": "İngilizce", "tr": "Türkçe"}, sep=": "),
}


def title_case(s: str) -> str:
    words = s.title().replace("Ai-", "AI-").split(" ")
    return " ".join(SMALL.get(w, w) if i else w for i, w in enumerate(words))


def weeks(lang: str) -> dict[int, dict]:
    m = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if lang == "en":
        return {w["number"]: dict(title=title_case(w["title"]), question=w["question"], outcomes=w["outcomes"],
                                  scenes=[s["instructor_title"] for s in w["scenes"]], checks=w["checks"]) for w in m["weeks"]}
    if not TR.exists():
        return {}
    data = {int(k): v for k, v in json.loads(TR.read_text(encoding="utf-8")).items()}
    for w in m["weeks"]:
        t = data.get(w["number"])
        if t and [len(t[k]) for k in ("outcomes", "scenes", "checks")] != [len(w[k]) for k in ("outcomes", "scenes", "checks")]:
            raise SystemExit(f"week {w['number']}: lecture_pages.tr.json does not match the manifest")
    return data


def render(n: int, lang: str, data: dict[int, dict], links: dict) -> str:
    t, w, v, f = T[lang], data[n], links["videos"][str(n)], f"week-{n:02d}"
    own = f + (".tr" if lang == "tr" else "")
    def name(i): return f"{t['lecture']} {i}{t['sep']}{data[i]['title']}" if i in data else None
    def nav(i): return f"[{name(i)}](../lecture-{i:02d}/{'README.md' if lang == 'en' else 'README.tr.md'})"
    files = []
    for l in ("tr", "en") if lang == "tr" else ("en", "tr"):
        s = f + (".tr" if l == "tr" else "")
        if (ROOT / "site" / "weeks" / f"{s}.html").exists():
            pdf = f"[{t['pdf']}](../../site/pdf/{s}.pdf)" if (ROOT / "site" / "pdf" / f"{s}.pdf").exists() else ""
            files.append(f"| {t['langs'][l]} | [{t['deck_file']}](../../site/weeks/{s}.html) | {pdf} |")
    out = [f"# {name(n)}", "",
           f"[![{t['watch']}: {v['title']}](https://img.youtube.com/vi/{v['id']}/maxresdefault.jpg)]({v['url']})", "",
           f"▶️ **{t['on']}:** [{v['title']}]({v['url']}) ({v['duration']})", "",
           f"📘 **[{t['notes']}]({v['page']})** · 🎓 **[{t['page']}]({links['course_page']})** · 📺 **[{t['playlist']}]({links['playlist']['url']})** · "
           f"📦 **[{t['overview']}](../../{'README.md' if lang == 'en' else 'README.tr.md'})**", ""]
    if lang == "tr" or n in weeks("tr"):
        out += [f"🌐 [{t['other']}]({t['other_file']})", ""]
    out += [f"## {t['question']}", "", f"**{w['question']}**", "", f"## {t['learn']}", ""] + [f"- {o}" for o in w["outcomes"]] + [""]
    out += [f"## {t['materials']}", "", f"| | {t['deck']} | {t['pdf']} |", "|---|---|---|"] + files + ["", t["pdf_text"], "",
            f"**{t['start']}** {t['start_text'].format(f=own)}", ""]
    out += [f"## {t['scenes']}", "", t["scenes_note"], ""] + [f"{i}. {s}" for i, s in enumerate(w["scenes"], 1)] + [""]
    out += [f"## {t['checks']}", "", t["checks_note"], ""]
    for c in w["checks"]:
        out += ["<details>", f"<summary>{c['question']}</summary>", "", c["answer"], "", "</details>", ""]
    steps = [f"{t['prev']}{t['sep']}{nav(n - 1)}" if n - 1 in data else "", f"{t['nxt']}{t['sep']}{nav(n + 1)}" if n + 1 in data else ""]
    return "\n".join(out + ["---", "", " · ".join(s for s in steps if s)]) + "\n"


START, END = "<!-- lectures:start -->", "<!-- lectures:end -->"


def table(lang: str, links: dict) -> str:
    t, data = T[lang], weeks(lang)
    head = {"en": "| Lecture | Video | Written notes | Slides and PDF |", "tr": "| Ders | Video (İngilizce) | Yazılı notlar (İngilizce) | Türkçe sunum ve PDF |"}[lang]
    rows = [head, "|---|---|---|---|"]
    for n in sorted(data):
        v, f, s = links["videos"][str(n)], f"week-{n:02d}", "" if lang == "en" else ".tr"
        files = f"[PDF](site/pdf/{f}{s}.pdf) · [{t['deck_file']}](site/weeks/{f}{s}.html)"
        if lang == "en" and (ROOT / "site" / "pdf" / f"{f}.tr.pdf").exists():
            files += f" · [Türkçe PDF](site/pdf/{f}.tr.pdf)"
        page = f"lectures/lecture-{n:02d}/{'README.md' if lang == 'en' else 'README.tr.md'}"
        rows.append(f"| **{n}.** [{data[n]['title']}]({page}) | [{t['watch']}]({v['url']}) ({v['duration']}) | "
                    f"[{ {'en': 'Notes and transcript', 'tr': 'Notlar ve döküm'}[lang] }]({v['page']}) | {files} |")
    return "\n".join(rows)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    links, stale = json.loads(LINKS.read_text(encoding="utf-8")), []
    for lang, file in (("en", "README.md"), ("tr", "README.tr.md")):
        data = weeks(lang)
        for n in data:
            out, text = ROOT / "lectures" / f"lecture-{n:02d}" / file, render(n, lang, data, links)
            for target in re.findall(r"\]\((\.\./[^)#]+)\)", text):
                if not (out.parent / target).exists() and "README" not in target:
                    raise SystemExit(f"{out}: dead link {target}")
            if out.exists() and out.read_text(encoding="utf-8") == text:
                continue
            stale.append(out.relative_to(ROOT).as_posix())
            if not args.check:
                out.parent.mkdir(parents=True, exist_ok=True)
                out.write_text(text, encoding="utf-8", newline="\n")
    for lang, file in (("en", "README.md"), ("tr", "README.tr.md")):
        out = ROOT / file
        if not out.exists() or not weeks(lang):
            continue
        old = out.read_text(encoding="utf-8")
        new = old[:old.index(START) + len(START)] + "\n" + table(lang, links) + "\n" + old[old.index(END):]
        if new != old:
            stale.append(file)
            if not args.check:
                out.write_text(new, encoding="utf-8", newline="\n")
    print(("STALE " if args.check else "wrote ") + ", ".join(stale) if stale else "OK the lecture pages are current")
    return 1 if args.check and stale else 0


if __name__ == "__main__":
    raise SystemExit(main())
