"""Generate site/index.html (English) and site/index.tr.html (Turkish) from plan/plan_manifest.json and the files present in site/.

  python scripts/build_index.py
  python scripts/build_index.py --check      exit 1 when index.html is stale

The index lists every week with its number, central question, concise scope (the scene
headings from the manifest), and links to the deck and the student PDF. A week whose deck
file is missing or holds only some of its eight scenes is marked as in preparation; a PDF
link appears only when site/pdf/week-NN.pdf exists. A Turkish edition of a complete week
(weeks/week-NN.tr.html with all its scenes, pdf/week-NN.tr.pdf) gets its own links. The Turkish
index takes its titles, questions and scene headings from scripts/lecture_pages.tr.json and is written
only when that file covers every week.
"""
from __future__ import annotations

import argparse
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "plan" / "plan_manifest.json"
SITE = ROOT / "site"
OUT = {"en": SITE / "index.html", "tr": SITE / "index.tr.html"}
TR_TEXTS = ROOT / "scripts" / "lecture_pages.tr.json"
VIDEO_LINKS = SITE / "assets" / "video_links.json"


def scenes_present(week_html: Path, ids: list[str]) -> list[str]:
    if not week_html.exists():
        return []
    text = week_html.read_text(encoding="utf-8")
    js = week_html.with_suffix(".js")
    if js.exists():
        text += js.read_text(encoding="utf-8")
    return [sid for sid in ids if re.search(rf"['\"]{re.escape(sid)}['\"]", text)]


def render() -> str:
    m = json.loads(MANIFEST.read_text(encoding="utf-8"))
    videos = json.loads(VIDEO_LINKS.read_text(encoding="utf-8")) if VIDEO_LINKS.exists() else {}
    playlist = videos.get("playlist", {}).get("url")
    course_page = videos.get("course_page")
    playlist_link = (f'<p><a href="{html.escape(playlist, quote=True)}">Watch the full course playlist</a>'
                     + (f' · <a href="{html.escape(course_page, quote=True)}">Course page with written notes and transcripts</a>' if course_page else '')
                     + (' · <a href="index.tr.html" lang="tr" hreflang="tr">Türkçe sürüm</a>' if TR_TEXTS.exists() else '')
                     + '</p>' if playlist else '')
    rows = []
    for w in m["weeks"]:
        n = w["number"]
        deck = SITE / "weeks" / f"week-{n:02d}.html"
        pdf = SITE / "pdf" / f"week-{n:02d}.pdf"
        ids = [s["id"] for s in w["scenes"]]
        present = scenes_present(deck, ids)
        complete = len(present) == len(ids)
        title = html.escape(w["title"].title().replace("And", "and").replace("Of", "of").replace("The", "the").replace("Through", "through"))
        scope = " ".join(f"<span>{i + 1}. {html.escape(s['instructor_title'])}</span>" for i, s in enumerate(w["scenes"]))
        if complete:
            deck_link = f'<a class="btn btn--primary" href="weeks/week-{n:02d}.html#/{ids[0]}">Open the lecture</a>'
            status = '<span class="status">Deck complete · 8 scenes</span>'
        elif present:
            deck_link = f'<a class="btn" href="weeks/week-{n:02d}.html#/{present[0]}">Open the shell-test scene</a>'
            status = f'<span class="status status--partial">In preparation · {len(present)} of 8 scenes ({", ".join(present)})</span>'
        else:
            deck_link = '<span class="btn is-disabled" aria-disabled="true">Deck in preparation</span>'
            status = '<span class="status">Authored in a later phase</span>'
        pdf_link = (f'<a class="btn" href="pdf/week-{n:02d}.pdf">Student PDF</a>' if pdf.exists()
                    else '<span class="btn is-disabled" aria-disabled="true">PDF not yet exported</span>')
        tr_deck, tr_pdf = SITE / "weeks" / f"week-{n:02d}.tr.html", SITE / "pdf" / f"week-{n:02d}.tr.pdf"
        video = videos.get("videos", {}).get(str(n))
        video_link = (f'<a class="btn" href="{html.escape(video["url"], quote=True)}">Watch video · {html.escape(video["duration"])}</a>'
                      if video else '')
        if video and video.get("page"):
            video_link += f'<a class="btn" href="{html.escape(video["page"], quote=True)}">Notes and transcript</a>'
        if complete and tr_deck.exists() and len(scenes_present(tr_deck, ids)) == len(ids):
            pdf_link += f'<a class="btn" lang="tr" hreflang="tr" href="weeks/week-{n:02d}.tr.html#/{ids[0]}">Türkçe ders</a>'
        if complete and tr_pdf.exists():
            pdf_link += f'<a class="btn" lang="tr" hreflang="tr" href="pdf/week-{n:02d}.tr.pdf">Türkçe PDF</a>'
        rows.append(f"""
      <li class="week{' is-ready' if complete else ''}">
        <div class="num"><small>Week</small>{n:02d}</div>
        <div>
          <h2>{title}</h2>
          <p class="question">{html.escape(w['question'])}</p>
          <p class="scope">{scope}</p>
        </div>
        <div class="links">{deck_link}{video_link}{pdf_link}{status}</div>
      </li>""")
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Software Engineering · 14 lectures around Campus Rooms</title>
<meta name="description" content="Software engineering full course in 14 lectures: requirements, modeling, architecture, code review, testing, security, delivery, reliability, maintenance and AI-assisted engineering. Interactive slides, PDFs and videos, in English and Turkish.">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="shared/index.css">
</head>
<body>
<div class="wrap">
  <header class="hero">
    <div class="eyebrow">Software Engineering · lecture site</div>
    <h1>Fourteen questions about one room-booking service</h1>
    <p>Every lecture follows the same rhythm: a situation you can picture, a prediction, the mechanism revealed step by step, one changed condition, a comparison, and the principle that explains the difference. The recurring example is Campus Rooms, a fictional service that reserves campus rooms.</p>
    <p>Each week is one interactive deck and one printable PDF. Open a deck at any scene through its link, such as <code>weeks/week-01.html#/two-confirmations</code>.</p>
    {playlist_link}
  </header>
  <section class="how" aria-label="How to use the decks">
    <div><b>Pages and steps are different controls.</b> Right and Left arrows change the page. Down and Up arrows step the demonstration on the page; Step never changes the page.</div>
    <div><b>Replay and Reset are different.</b> Replay restarts the selected condition. Reset returns to the baseline condition and the first step. Reopening a scene always starts at its baseline, paused.</div>
    <div><b>Works without a network.</b> Open this page with a double-click, or start the site with <code>python scripts/serve.py --root site</code> and open <code>http://127.0.0.1:8000/</code>. The PDFs open directly.</div>
  </section>
  <ol class="weeks" aria-label="Weeks">{''.join(rows)}
  </ol>
  <footer>
    <p>Dark theme on screen; the PDFs use a light print layout. Keyboard help inside a deck: press <code>?</code>. All names, numbers and incidents are authored teaching examples unless a source is named on the page.</p>
  </footer>
</div>
</body>
</html>
"""


def render_tr() -> str | None:
    m = json.loads(MANIFEST.read_text(encoding="utf-8"))
    texts = json.loads(TR_TEXTS.read_text(encoding="utf-8")) if TR_TEXTS.exists() else {}
    if any(str(w["number"]) not in texts for w in m["weeks"]):
        return None
    videos = json.loads(VIDEO_LINKS.read_text(encoding="utf-8")) if VIDEO_LINKS.exists() else {}
    e = lambda x: html.escape(x, quote=True)
    rows = []
    for w in m["weeks"]:
        n, t = w["number"], texts[str(w["number"])]
        v = videos.get("videos", {}).get(str(n), {})
        scope = " ".join(f"<span>{i + 1}. {html.escape(x)}</span>" for i, x in enumerate(t["scenes"]))
        links = [f'<a class="btn btn--primary" href="weeks/week-{n:02d}.tr.html#/{w["scenes"][0]["id"]}">Dersi aç</a>',
                 f'<a class="btn" href="pdf/week-{n:02d}.tr.pdf">Türkçe PDF</a>']
        if v:
            links.append(f'<a class="btn" href="{e(v["url"])}">Video (İngilizce) · {html.escape(v["duration"])}</a>')
            if v.get("page"):
                links.append(f'<a class="btn" href="{e(v["page"])}">Notlar ve döküm (İngilizce)</a>')
        links.append(f'<a class="btn" lang="en" hreflang="en" href="weeks/week-{n:02d}.html#/{w["scenes"][0]["id"]}">English lecture</a>')
        rows.append(f"""
      <li class="week is-ready">
        <div class="num"><small>Hafta</small>{n:02d}</div>
        <div>
          <h2>{html.escape(t["title"])}</h2>
          <p class="question">{html.escape(t["question"])}</p>
          <p class="scope">{scope}</p>
        </div>
        <div class="links">{"".join(links)}</div>
      </li>""")
    return f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Yazılım Mühendisliği · Campus Rooms örneğiyle 14 ders</title>
<meta name="description" content="14 derslik Türkçe yazılım mühendisliği dersi: gereksinimler, modelleme, mimari, kod inceleme, test, güvenlik, sürekli teslim, güvenilirlik, bakım ve yapay zekâ destekli geliştirme. Etkileşimli sunumlar ve PDF.">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="shared/index.css">
</head>
<body>
<div class="wrap">
  <header class="hero">
    <div class="eyebrow">Yazılım Mühendisliği · ders sitesi</div>
    <h1>Tek bir oda rezervasyon hizmeti üzerine on dört soru</h1>
    <p>Her ders aynı akışı izler: gözünüzde canlandırabileceğiniz bir durum, bir tahmin, adım adım açılan işleyiş, değişen tek bir koşul, bir karşılaştırma ve farkı açıklayan ilke. Derslerin ortak örneği, kampüsteki odaları ayırtmaya yarayan kurgusal hizmet Campus Rooms'tur.</p>
    <p>Her haftanın bir etkileşimli sunumu ve yazdırılabilir bir PDF'i vardır. Videolar ve yazılı notlar İngilizcedir.</p>
    <p><a href="{e(videos.get("playlist", {}).get("url", ""))}">Oynatma listesinin tamamı (İngilizce)</a> · <a href="{e(videos.get("course_page", ""))}">Yazılı notlar ve dökümlerle ders sayfası (İngilizce)</a> · <a href="index.html" lang="en" hreflang="en">English version</a></p>
  </header>
  <section class="how" aria-label="Sunumların kullanımı">
    <div><b>Sayfa ve adım ayrı denetimlerdir.</b> Sağ ve Sol ok sayfayı değiştirir. Aşağı ve Yukarı ok sayfadaki gösterimi adım adım ilerletir; adımlar sayfayı değiştirmez.</div>
    <div><b>Yeniden oynatma ve sıfırlama farklıdır.</b> Yeniden oynatma, seçili koşulu baştan başlatır. Sıfırlama, başlangıç koşuluna ve ilk adıma döner.</div>
    <div><b>İnternet bağlantısı olmadan çalışır.</b> Bu sayfayı çift tıklayarak açmanız yeterlidir; PDF'ler doğrudan açılır.</div>
  </section>
  <ol class="weeks" aria-label="Haftalar">{"".join(rows)}
  </ol>
  <footer>
    <p>Ekranda koyu tema, PDF'lerde açık renkli yazdırma düzeni kullanılır. Sunum içinde klavye yardımı: <code>?</code>. Sayfada bir kaynak belirtilmedikçe bütün adlar, sayılar ve olaylar ders için hazırlanmış örneklerdir.</p>
  </footer>
</div>
</body>
</html>
"""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    status = 0
    for lang, text in (("en", render()), ("tr", render_tr())):
        out = OUT[lang]
        if text is None:
            print(f"skipped {out.relative_to(ROOT).as_posix()}: scripts/lecture_pages.tr.json does not cover every week")
        elif not args.check:
            out.write_text(text, encoding="utf-8", newline="\n")
            print(f"wrote {out.relative_to(ROOT).as_posix()}")
        elif not out.exists() or out.read_text(encoding="utf-8") != text:
            print(f"STALE {out.relative_to(ROOT).as_posix()}: run python scripts/build_index.py")
            status = 1
        else:
            print(f"OK {out.relative_to(ROOT).as_posix()} is current")
    return status


if __name__ == "__main__":
    raise SystemExit(main())
