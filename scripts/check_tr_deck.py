"""Check a Turkish deck against its English deck: same structure, no text left in English.

  python scripts/check_tr_deck.py --week 7 [--out build/tr-check/week-07.json]

Both editions are walked at the same time in two hidden browsers (every page, condition and
state, the page buttons, and the print view). Reported:
  structure     page ids, conditions, state counts or cue targets that differ from the English deck
  misses        fixture strings shown without a Turkish entry (window.__TR_MISSES)
  same_text     text that is identical in both decks and still reads like English words
  errors        console errors, page errors and failed requests of the Turkish deck
Text that stays English on purpose (ids, code, names, source titles) appears under same_text:
read that list, translate what a reader should see in Turkish, and leave the rest.
Exit code 1 for structure, misses or errors; same_text is for a person to judge.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

TEXTS_JS = r"""
(sel) => { const out = []; const root = sel ? document.querySelector(sel) : document.body; if (!root) return out;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { const p = n.parentElement; if (p && !p.closest('script,style')) { const t = n.textContent.replace(/\s+/g, ' ').trim(); if (t) out.push(t); } }
  for (const e of root.querySelectorAll('[aria-label],[title],[placeholder],[alt]')) for (const a of ['aria-label', 'title', 'placeholder', 'alt']) { const v = e.getAttribute(a); if (v) out.push(v.replace(/\s+/g, ' ').trim()); }
  return out; }
"""
CUES_JS = r"""(pid) => Array.from(document.querySelectorAll(`section[data-page-id="${pid}"] [data-cue-target]`)).map((e) => e.getAttribute('data-cue-target')).sort()"""
CONDS_JS = r"""(id) => Array.from(document.querySelectorAll(`[data-scene="${id}"] [data-control=condition]`)).map((b) => b.getAttribute('data-condition-id'))"""


def walk(week: int, lang: str) -> dict:
    from playwright.sync_api import sync_playwright
    from inspect_deck import NEXT_PAGE_BUTTON_JS, serve
    import http.server
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None   # no request log
    server, base = serve(ROOT / "site")
    stem = f"week-{week:02d}" + (f".{lang}" if lang else "")
    texts: dict[str, set] = {}
    shape, errors = [], []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1920, "height": 1080})
            page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on("requestfailed", lambda r: errors.append(f"requestfailed: {r.url}"))
            page.goto(f"{base}/weeks/{stem}.html?record=1&motion=off")
            page.wait_for_selector("body[data-page-count]")

            def take(pid: str) -> None:
                texts.setdefault(pid, set()).update(page.evaluate(TEXTS_JS, f'section[data-page-id="{pid}"]'))

            for pg in page.evaluate("() => window.lecture.pages()"):
                pid = pg["id"]
                page.evaluate("(id) => window.lecture.gotoScene(id)", pid)
                take(pid)
                if pg["kind"] != "scene":
                    pressed: list[str] = []
                    while len(pressed) < 40:
                        target = page.evaluate(NEXT_PAGE_BUTTON_JS, [pid, pressed])
                        if not target:
                            break
                        pressed.append(target)
                        take(pid)
                    shape.append([pid, pg["kind"], pressed, page.evaluate(CUES_JS, pid)])
                    continue
                conds = []
                for cond in page.evaluate(CONDS_JS, pid):
                    page.evaluate("(c) => window.lecture.setCondition(c)", cond)
                    n = page.evaluate("(id) => window.lecture.state(id).count", pid)
                    take(pid)
                    for _ in range(n - 1):
                        page.evaluate("() => window.lecture.step()")
                        take(pid)
                    conds.append([cond, n])
                shape.append([pid, "scene", conds, page.evaluate(CUES_JS, pid)])
            misses = set(page.evaluate("() => Array.from(window.__TR_MISSES || [])"))
            page.goto(f"{base}/weeks/{stem}.html?print=1")
            page.wait_for_selector('html[data-print-ready="true"]', timeout=60000)
            texts["print view"] = set(page.evaluate(TEXTS_JS, None))
            misses |= set(page.evaluate("() => Array.from(window.__TR_MISSES || [])"))
            shape.append(["print view", page.locator("[data-print-panel]").count(), page.locator(".print-page").count(), page.title()])
            browser.close()
    finally:
        server.shutdown()
    return {"texts": {k: sorted(v) for k, v in texts.items()}, "shape": shape, "misses": sorted(misses), "errors": errors}


ENGLISH = re.compile(r"\b(the|and|of|to|is|are|was|not|for|with|when|what|which|who|how|this|that|from|has|have|can|does|it|its|an|by|on|in|at|or|if|then|before|after|only|every|each|no|yes|one|two|all|still|same|new|old|change|check|user|users|request|system|service|state|rule|test|code|version|data|error|time|room|booking|release|review|evidence|result|step|page|scene|week|principle|question|answer|example|source|note|status|owner|team|risk|cost|value|start|end|open|close|closed|failed|passed|pass|fail|ready|done|allowed|denied|accepted|rejected|confirmed|cancelled|unknown)\b", re.I)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--week", type=int, required=True)
    ap.add_argument("--out")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    with ProcessPoolExecutor(2) as pool:
        en, tr = pool.map(walk, [args.week] * 2, ["", "tr"])
    problems = []
    for a, b in zip(en["shape"], tr["shape"]):
        if a[:1] + a[1:3] != b[:1] + b[1:3]:
            problems.append(f"{a[0]}: English {a[1:3]} / Turkish {b[1:3]}")
        elif a[0] != "print view" and a[3] != b[3]:
            problems.append(f"{a[0]}: cue targets differ: {sorted(set(a[3]) ^ set(b[3]))[:12]}")
    if len(en["shape"]) != len(tr["shape"]):
        problems.append(f"page count: English {len(en['shape'])} / Turkish {len(tr['shape'])}")
    same = {}
    for pid, words in tr["texts"].items():
        left = [t for t in words if t in set(en["texts"].get(pid, [])) and ENGLISH.search(t)]
        if left:
            same[pid] = left
    report = {"week": args.week, "structure": problems, "misses": tr["misses"], "errors": tr["errors"], "same_text": same}
    if args.out:
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.out).write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"week {args.week}: structure {len(problems)}, misses {len(tr['misses'])}, errors {len(tr['errors'])}, same_text {sum(map(len, same.values()))}")
    for key in ("structure", "misses", "errors"):
        for line in report[key][:60]:
            print(f"  {key}: {line}")
    seen = set()
    for pid, left in same.items():
        for t in left:
            if t not in seen:
                seen.add(t)
                print(f"  same_text [{pid}]: {t[:200]}")
    return 1 if problems or tr["misses"] or tr["errors"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
