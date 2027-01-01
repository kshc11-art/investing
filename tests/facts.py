#!/usr/bin/env python3
"""facts.py v0.34.1 - no fact of a screen may get lost when signs, drawings and folds take the place of words.

tests/facts_v0340.json holds the words, numbers and names every screen of the manual v0.34.0 showed (folds opened) and its count
of letters as it opened, for a phone without records (gen) and one with (rec). facts() looks for each of them on the screen of
today: in its text, in the name of a sign or a button (aria-label, title), in a closed fold, in the sheet behind '?', or in a
sheet one tap away (taps).

in a test:   old = FACTS.base("rec", "#rig--YOU");  new = FACTS.now(page, taps=["[data-block='4']"])
             lost = FACTS.facts(old, new, drop={"word": "why it may go"});  new["n"], old["n"] are the letters
by hand:     python3 tests/facts.py rec "#rig--YOU,#learn--fx"        what is lost, letters before and after
             python3 tests/facts.py --base <old index.html> <rec|gen|both> "#a,#b"   adds screens to the file"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = "file://" + os.path.join(os.path.dirname(HERE), "web", "index.html")
FILE = os.path.join(HERE, "facts_v0340.json")
EMPTY = {"v": 3, "env": {}, "tut": {}, "steps": {}, "chk": {}, "diag": {}, "lvl": {}, "bpm": {}, "ui": {"gen": "1", "was": "1"}, "perf": {}, "prac": {}, "ts": {}, "resetAt": "", "restoreAt": ""}
STATES = {"gen": EMPTY, "rec": dict(EMPTY, env={"fw": "5.2.0", "fsFn": "On Release"}, ui={"song": "YOU", "rig": "YOU", "was": "1"}, ts={"env.fw": "2026-12-20 10:00:00", "env.fsFn": "2026-12-20 10:00:00"})}
WORD = re.compile(r"[0-9A-Za-z][0-9A-Za-z.,+/%#:~_'-]*|[가-힣]+|[\u3040-\u30ff\u4e00-\u9fff]+")
PART = re.compile(r"(?:으로는|에서는|에서만|에서|으로|까지|부터|처럼|보다|마다|하고|이나|에는|에만|로는|은|는|이|가|을|를|에|로|의|과|와|도|만|고|면|서|임|함|됨)$")
# what is read without a tap, the folds opened: the words the old screen gave
SHOWN = """() => { const v = document.querySelector('#view'), n = v.innerText.length, d = [...v.querySelectorAll('details:not([open])')];
  d.forEach(x => { x.open = true; }); const t = v.innerText; d.forEach(x => { x.open = false; }); return [n, t]; }"""
# all a person can get at on the screen: every text, also in closed folds, the names of signs and controls, the notes behind '?'
REACH = """() => { const v = document.querySelector('#view'), out = [v.textContent.replace(/\\s+/g, ' ')];
  const w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode.data); out.push(l.join(' '));
  v.querySelectorAll('[aria-label],[title],[alt],[placeholder],[data-sgnote]').forEach(e => ['aria-label', 'title', 'alt', 'placeholder', 'data-sgnote'].forEach(a => { if (e.hasAttribute(a)) out.push(e.getAttribute(a)); }));
  return [v.innerText.length, out.join(' \\n ')]; }"""


GONE = {"금색": "the first line of a picture is white, as everything that is picked", "v0.34.0": "the version on the last line of home is today's"}
CLOCK = re.compile(r"\d\d:\d\d:\d\d$")  # the time of day in the trace of 가상 기기


def words(text):
    out = []
    for w in WORD.findall(text or ""):
        w = w.rstrip(".,:~'-/_")
        if (len(w) > 1 or w.isdigit()) and w not in out:
            out.append(w)
    return out


def facts(old, new, drop=()):
    """the words of old (base(), or a text) that new (now(), or a text) has nowhere; drop: words that may go, with the reason"""
    ow = old["w"].split(" ") if isinstance(old, dict) else words(old)
    nt = (new["t"] if isinstance(new, dict) else new).lower()
    have = set(w.lower() for w in words(nt))
    lost = []
    for w in ow:
        if not w or w in drop or w in GONE or CLOCK.match(w):
            continue
        x = w.lower()
        if re.match(r"[가-힣]", x):
            s = PART.sub("", x)
            if x in nt or (len(s) > 1 and s in nt):
                continue
        elif x in have or re.sub(r"^v(?=\d)", "", x) in have or re.search(r"(?<![0-9a-z])%s(?![0-9a-z])" % re.escape(x), nt):
            continue
        lost.append(w)
    return lost


def base(state, h):
    """{n: letters as the screen opened, w: its words} of v0.34.0"""
    n, w = json.load(open(FILE, encoding="utf-8"))[state][h]
    return {"n": n, "w": w}


def now(page, taps=()):
    """{n, t} of the screen open in page; taps: selectors whose sheet belongs to it (each is opened, read and closed)"""
    n, t = page.evaluate(REACH)
    for q in (["#hdrsg"] if page.locator("#hdrsg:visible").count() else []) + list(taps):
        page.locator(q).first.click()
        page.wait_for_timeout(80)
        t += " \n " + page.evaluate("() => { const b = document.querySelector('#sheetbody'); return b.innerText + ' ' + document.querySelector('#sheetttl').textContent + ' ' + [...b.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' '); }")
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
    return {"n": n, "t": t}


def phone(browser, state, page_url=PAGE, **kw):
    """a page of a phone in that state (gen, rec)"""
    ctx = browser.new_context(**dict({"viewport": {"width": 390, "height": 844}, "has_touch": True}, **kw))
    ctx.add_init_script("try { if (!localStorage.getItem('flexrig.v3')) localStorage.setItem('flexrig.v3', %s); } catch (e) {}" % json.dumps(json.dumps(STATES[state], ensure_ascii=False)))
    p = ctx.new_page()
    p.goto(page_url)
    p.wait_for_timeout(200)
    return p


def show(page, h):
    page.evaluate("h => { location.hash = h; }", h)
    page.wait_for_timeout(120)


def main(a):
    from playwright.sync_api import sync_playwright
    old = a and a[0] == "--base"
    src, st, hs = ("file://" + os.path.abspath(a[1]), a[2], a[3]) if old else (PAGE, a[0], a[1])
    D = json.load(open(FILE, encoding="utf-8")) if os.path.exists(FILE) else {}
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for s in (["gen", "rec"] if st == "both" else [st]):
            p = phone(b, s, src)
            for h in hs.split(","):
                show(p, h)
                if old:
                    n, t = p.evaluate(SHOWN)
                    D.setdefault(s, {})[h] = [n, " ".join(words(t))]
                else:
                    o, x = base(s, h), now(p)
                    print("%s %s letters %d -> %d (%+d%%) lost: %s" % (s, h, o["n"], x["n"], round((x["n"] - o["n"]) * 100.0 / max(1, o["n"])), " ".join(facts(o, x)) or "-"))
        b.close()
    if old:
        open(FILE, "w", encoding="utf-8").write(json.dumps(D, ensure_ascii=False, indent=0, sort_keys=True).replace('[\n', '[').replace('\n]', ']').replace(',\n"', ', "').replace('], "', '],\n"') + "\n")


if __name__ == "__main__":
    main(sys.argv[1:])
