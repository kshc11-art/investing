#!/usr/bin/env python3
"""test_web.py v0.3.1 - opens web/index.html in headless Chromium and WebKit
(Playwright) and checks it against the project data.
Routes are plain "#name" hashes ("#rig--LEMON--diff"), as the Claude artifact frame requires.

W1  every rig x scene x block: the tile state shown in the scene preview equals
    the rig JSON (O -> ON, X -> OFF, '-' -> 유지, auto-engage -> AUTO), and the
    A/B side shows modelB/cabB/micB (R05/R07)
W2  report completion conditions: HYSTERIA B1 = 8X10 BLUE LINE / DYN 421,
    A1 = 4X12 CLASSIC 30W / DYN 57; MASTER-D A/B
W3  diagnostics: 16 E cards with all 6 columns, every non-E check listed, every trouble in data/troubles.json
W4  integrated search finds models, symptoms, docs and tone recipes
W5  records: save, reload, export JSON/CSV/MD, copy, import (file + paste, bad entries skipped),
    reset; v0.2 (flexrig.v1) migration; storage failure banner; corrupt / v2 store kept as backup
W6  footswitch trainer (simulation): press / hold / re-press UNKNOWN / On Press, pedal input
    updates the tiles (Auto-Engage [추론]), Off Delay timer does not redraw another rig
W7  doc viewer and links (Hysteria chapter in doc 19), file view (license), "08·06 문서" links both docs
W9  every internal link and data-go on every route is a plain #name route of an existing view
W10 Claude artifact mock: account store load/merge/save, downloads capability, button hidden without it
W11 firmware badges (step, rig), BPM kept per rig, no theme switch, viewer data-theme honoured
W12 v0.3.1: song sections = data/songs.json perform (switch computed from the footswitch settings), stage view
    (next/back buttons, keys, lock, next song from the setlist), section editor saved in the records,
    send screen (entry sheet = rig blocks and scenes), accessory bar, Korean status names, Apple SD Gothic Neo
W8  layout: no horizontal overflow at 320/375/390/430 px and 844x390 landscape,
    controls (buttons, selects, inputs, tab bar) at least 44 px, no console errors, no network requests
A browser engine is not an iPhone: real Safari stays H-20.
Usage: python3 tests/test_web.py [--browsers chromium,webkit] [--shots]
"""
import json
import os
import sys
import glob
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
URL = "file://" + os.path.join(ROOT, "web", "index.html")
FAILS = []
COUNT = [0]


def ok(cond, msg):
    COUNT[0] += 1
    if not cond:
        FAILS.append(msg)
        print("  FAIL " + msg)


def rigs():
    out = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "rigs", "*.rigdesign.json"))):
        d = json.load(open(f, encoding="utf-8"))
        out[d["rig"]] = d
    return out


def go(page, h):
    page.evaluate("h => { location.hash = h; }", h)
    page.wait_for_timeout(60)


def tiles(page):
    return page.evaluate("""() => Array.from(document.querySelectorAll('.chain .tile[data-block]')).map(t => ({
        slot: +t.dataset.block, side: t.dataset.side, cls: t.className.replace('tile','').trim(), text: t.innerText }))""")


def open_scene(page, rig, scene):
    go(page, "#rig--" + rig)
    bank = scene[0]
    btn = page.locator('[data-bank="%s"]' % bank)
    if btn.count():
        btn.first.click()
    page.locator('[data-scene="%s"]' % scene).first.click()
    page.wait_for_timeout(30)


def w1(page, R):
    n = 0
    for rig, d in R.items():
        for sname, st in d["scenes"].items():
            open_scene(page, rig, sname)
            ts = {t["slot"]: t for t in tiles(page)}
            ok(len(ts) == len(d["blocks"]), "%s %s: %d tiles for %d blocks" % (rig, sname, len(ts), len(d["blocks"])))
            for b in d["blocks"]:
                t = ts.get(b["slot"])
                if not t:
                    continue
                c = b.get("control", "scene")
                want = "auto" if c == "auto-engage" else {"O": "on", "X": "off", "-": "keep"}.get(st.get(str(b["slot"])), "keep")
                ok(t["cls"] == want, "%s %s slot %d: tile %s, data %s" % (rig, sname, b["slot"], t["cls"], want))
                if b.get("doubling") == "switch":
                    side = st.get("doubling", "A")
                    ok(t["side"] == side, "%s %s slot %d: side %s, data %s" % (rig, sname, b["slot"], t["side"], side))
                    for k in ("model", "cab", "mic"):
                        key = k if side == "A" else k + "B"
                        if b.get(key):
                            ok(b[key] in t["text"], "%s %s slot %d: %s %r not shown (%r)" % (rig, sname, b["slot"], key, b[key], t["text"]))
                        elif b.get(k):
                            ok("미설정" in t["text"], "%s %s slot %d: missing %s must show 미설정" % (rig, sname, b["slot"], key))
                n += 1
    print("  W1 checked %d block states" % n)


def w2(page):
    open_scene(page, "HYSTERIA", "B1 BASS RIFF")
    t5 = [t for t in tiles(page) if t["slot"] == 5][0]
    ok("8X10 BLUE LINE" in t5["text"] and "DYN 421" in t5["text"] and "DYN 57" not in t5["text"], "HYSTERIA B1 slot 5 shows %r" % t5["text"])
    t4 = [t for t in tiles(page) if t["slot"] == 4][0]
    ok("04 Hangar 18 LH1000" in t4["text"], "HYSTERIA B1 slot 4 shows %r" % t4["text"])
    page.locator('.tile[data-block="5"]').click()
    page.wait_for_timeout(50)
    sheet = page.inner_text("#sheetbody")
    ok("8X10 BLUE LINE" in sheet and "DYN 421" in sheet, "HYSTERIA B1 block sheet side B")
    page.locator("#sheet [data-close]").last.click()
    open_scene(page, "HYSTERIA", "A1 RIFF")
    t5 = [t for t in tiles(page) if t["slot"] == 5][0]
    ok("4X12 CLASSIC 30W" in t5["text"] and "DYN 57" in t5["text"], "HYSTERIA A1 slot 5 shows %r" % t5["text"])
    open_scene(page, "MASTER-D", "B3 HIGH GAIN")
    tt = {t["slot"]: t for t in tiles(page)}
    ok("82 LEAD 800 100W" in tt[7]["text"] and "4X12 GREEN 25W" in tt[8]["text"], "MASTER-D B3 sides")
    open_scene(page, "MASTER-D", "A1 CLEAN")
    tt = {t["slot"]: t for t in tiles(page)}
    ok("64 BLACK LUX NORM" in tt[7]["text"] and "1X12 BLACK PANEL LUX" in tt[8]["text"], "MASTER-D A1 sides")
    go(page, "#rig--LEMON--diff")
    page.select_option("#dA", "A1 VERSE")
    page.wait_for_timeout(30)
    page.select_option("#dB", "B2 STR-PAD")
    page.wait_for_timeout(30)
    txt = page.inner_text("#view")
    ok("Hybrid Synth" in txt and "OFF → ON" in txt, "LEMON diff A1→B2 shows synth OFF → ON")
    # LEMON-DT amp now carries the LEMON start values (review finding 3); block notes are shown
    go(page, "#rig--LEMON-DT--blocks")
    txt = page.inner_text("#view")
    ok("64 BLACK LUX NORM" in txt and "Treble" in txt, "LEMON-DT amp settings shown")
    ok("메모:" in txt, "block notes rendered")


def w3(page):
    checks = json.load(open(os.path.join(ROOT, "data", "checks.json"), encoding="utf-8"))["groups"]
    go(page, "#diag--string6")
    ok(page.locator('#view a[href^="#diag--item--E"]').count() == 16, "16 E cards")
    for it in [g for g in checks if g["id"] == "E"][0]["items"]:
        go(page, "#diag--item--" + it["id"])
        dts = page.locator("#view .card dl.kv").first.locator("dt").count()
        ok(dts == 6, "%s shows %d of 6 columns" % (it["id"], dts))
        body = page.inner_text("#view .card")
        ok(it["cells"][4][:15] in body, "%s follow-up column text" % it["id"])
    go(page, "#diag--checks")
    n = sum(len(g["items"]) for g in checks if g["id"] != "E")
    ok(page.locator('#view a[href^="#diag--item--"]').count() == n, "non-E checks listed (%d)" % n)
    go(page, "#diag--troubles")
    nt = sum(len(g["items"]) for g in json.load(open(os.path.join(ROOT, "data", "troubles.json"), encoding="utf-8"))["groups"])
    ok(page.locator("#view details").count() == nt, "%d troubles listed" % nt)
    go(page, "#diag--item--E11")
    ok("보류" in page.inner_text("#view"), "E11 blocked status")
    go(page, "#diag--item--E08")
    ok("Main 노브" in page.inner_text("#view"), "E08 says AUX ignores the Main knob")


def w4(page):
    go(page, "#find")
    for q, want in (("Fuzz Factory", "D11"), ("Klon", "K Drive"), ("끊김", "끊김"), ("5.1.0", "5.1.0"), ("Bank A/B", "Bank"), ("DYN 421", "DYN 421")):
        page.fill("#q", q)
        page.wait_for_timeout(80)
        txt = page.inner_text("#results")
        ok(want in txt and "결과 없음" not in txt, "search %r" % q)
    # a document hit keeps its section anchor in memory and scrolls there
    page.fill("#q", "Phase Invert")
    page.wait_for_timeout(80)
    hit = page.locator('#results a[data-a]').first
    ok(hit.count() == 1, "search hit with a section anchor")
    if hit.count():
        hit.click()
        page.wait_for_timeout(120)
        ok(page.evaluate("() => location.hash").startswith("#doc--"), "document hit opens a #doc-- route")
        ok(page.evaluate("() => window.scrollY") > 0, "document hit scrolls to its section")
    # a parameter hit opens the effects list with the query kept in memory
    go(page, "#find")
    page.fill("#q", "Feedback")
    page.wait_for_timeout(80)
    ph = page.locator('#results a[data-q]').first
    if ph.count():
        ph.click()
        page.wait_for_timeout(80)
        ok(page.input_value("#mq") != "", "parameter hit fills the model search box")


def w5(browser, kw):
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.goto(URL)
    go(page, "#diag--item--H-22")
    page.select_option('select[data-f="st"]', "pass")
    page.fill('textarea[data-f="meas"]', "1.50 표시")
    page.locator('textarea[data-f="meas"]').dispatch_event("change")
    page.fill('textarea[data-f="ev"]', "IMG_0001.jpg")
    page.locator('textarea[data-f="ev"]').dispatch_event("change")
    page.reload()
    go(page, "#diag--item--H-22")
    ok(page.input_value('textarea[data-f="meas"]') == "1.50 표시", "record persists after reload")
    ok(page.inner_text("#hwbadge").strip() == "실기 1", "badge counts 1 user pass")
    go(page, "#diag--records")
    ok("브라우저" in page.inner_text("#view"), "records screen names the browser store")
    page.locator('[data-export="json"]').click()
    data = json.loads(page.input_value("#exportbox"))
    ok(data["data"]["chk"]["H-22"]["ev"] == "IMG_0001.jpg", "export JSON contains the record")
    page.locator('[data-export="csv"]').click()
    ok("H-22" in page.input_value("#exportbox"), "export CSV")
    page.locator('[data-export="md"]').click()
    ok("| H-22 |" in page.input_value("#exportbox"), "export Markdown")
    page.locator('[data-copy]').click()
    page.wait_for_timeout(150)
    ok(page.inner_text("#copymsg").strip() != "", "copy button reports a result")
    ok(page.locator("#savefile").is_visible(), "file save offered when opened as a file")
    page.locator('[data-export="json"]').click()
    page.locator("[data-reset]").click()
    page.locator("[data-reset]").click()
    ok(page.inner_text("#hwbadge").strip() == "실기 0", "reset")
    tmp = os.path.join(ROOT, "tests", "results", "import-test.json")
    os.makedirs(os.path.dirname(tmp), exist_ok=True)
    json.dump(data, open(tmp, "w", encoding="utf-8"), ensure_ascii=False)
    page.set_input_files("#importfile", tmp)
    page.wait_for_timeout(200)
    ok("가져옴" in page.inner_text("#importmsg"), "import JSON file")
    ok(page.inner_text("#hwbadge").strip() == "실기 1", "import restores the pass record")
    os.remove(tmp)
    # pasted import with malformed entries: they are skipped and counted, exports still work
    bad = json.loads(json.dumps(data))
    bad["data"]["chk"]["H-01"] = None
    bad["data"]["chk"]["NOPE-1"] = {"st": "pass"}
    bad["data"]["diag"]["E04"] = [None, {"t": "2026-12-01 10:00", "s6": "-12"}]
    page.fill("#importbox", json.dumps(bad, ensure_ascii=False))
    page.locator("[data-importtxt]").click()
    page.wait_for_timeout(100)
    msg = page.inner_text("#importmsg")
    ok("건너뜀" in msg and "3건" in msg, "pasted import skips 3 malformed entries (%r)" % msg)
    page.locator('[data-export="csv"]').click()
    ok("H-22" in page.input_value("#exportbox"), "CSV export after a bad import")
    page.fill("#importbox", '{"app":"flexrig","data":{"v":2}}')
    page.locator("[data-importtxt]").click()
    ok("v2" in page.inner_text("#importmsg"), "import of a v2 record is refused with the reason")
    ctx.close()
    ctx = browser.new_context(**kw)
    ctx.add_init_script("try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('flexrig.v1', JSON.stringify({'H-04': true}))}}catch(e){}")
    page = ctx.new_page()
    page.goto(URL)
    rec = page.evaluate("() => window.FLEXAPP.REC()")
    ok(rec["chk"].get("H-04", {}).get("st") == "done1", "v0.2 flexrig.v1 migration")
    ctx.close()
    for raw, want in (("{bad json", "읽지 못했습니다"), ('{"v":2,"chk":{}}', "v2")):
        ctx = browser.new_context(**kw)
        ctx.add_init_script("try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('flexrig.v3', %s)}}catch(e){}" % json.dumps(raw))
        page = ctx.new_page()
        page.goto(URL)
        ok(want in page.inner_text("#storewarn"), "corrupt store %r: banner names the reason" % raw)
        ok(page.evaluate("() => localStorage.getItem('flexrig.v3.bak')") == raw, "corrupt store %r kept in the backup key" % raw)
        ctx.close()
    ctx = browser.new_context(**kw)
    ctx.add_init_script("Storage.prototype.setItem = function(){ throw new Error('quota'); };")
    page = ctx.new_page()
    page.goto(URL)
    ok(page.locator("#storewarn").is_visible(), "storage failure banner")
    ctx.close()


def fs_press(page, n, hold_ms=60):
    b = page.locator('[data-fs="%d"]' % n)
    # keep the switch clear of the floating tab bar and accessory before pressing at its position
    b.evaluate("el => el.scrollIntoView({block: 'center'})")
    page.wait_for_timeout(30)
    box = b.bounding_box()
    page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    page.mouse.down()
    page.wait_for_timeout(hold_ms)
    page.mouse.up()
    page.wait_for_timeout(40)


def pedal(page, v):
    page.evaluate("v => { const e = document.querySelector('#simpos'); e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); }", v)
    page.wait_for_timeout(30)


def tslot(page, slot):
    return page.get_attribute('#trainchain .tile[data-tslot="%d"]' % slot, "class")


def w6(page, R):
    go(page, "#rig--HYSTERIA--train")
    ok("Global Settings" in page.inner_text("#trainhead"), "trainer labels the footswitch mode as a global setting")
    fs_press(page, 2)
    ok("A2 CHORUS" in page.inner_text("#trainlog"), "trainer FS2 -> A2")
    fs_press(page, 2, 1150)
    ok("Bank B" in page.inner_text("#trainlog"), "trainer FS2 hold -> Bank B")
    fs_press(page, 1)
    ok("B1 BASS RIFF" in page.inner_text("#trainlog"), "trainer FS1 in bank B -> B1")
    fs_press(page, 1)
    ok("UNKNOWN" in page.inner_text("#trainlog").split("\n")[0], "trainer re-press -> UNKNOWN")
    t5 = page.inner_text('#trainchain .tile[data-tslot="5"]')
    ok("8X10 BLUE LINE" in t5, "trainer shows B cabinet after B1")
    # pedal input updates the tiles; Toe Up = 0 % bypasses after Off Delay
    ex = R["HYSTERIA"]["expression"]["pedals"]["A"]
    slot, delay = ex["targets"][0]["slot"], ex["offDelay_ms"]
    page.locator("[data-simreset]").click()
    ok("auto" in tslot(page, slot), "auto-engage tile starts bypassed")
    pedal(page, 50)
    ok("on" in tslot(page, slot).split(), "pedal input switches the Auto-Engage tile on")
    ok("[추론" in page.inner_text("#trainlog").split("\n")[0], "engage-on-movement is tagged [추론]")
    ok(page.locator("#simpos").count() == 1, "slider survives the update")
    pedal(page, 0)
    page.wait_for_timeout(delay + 150)
    ok("auto" in tslot(page, slot), "Toe Up (0 %%) bypasses after %d ms" % delay)
    ok("바이패스" in page.inner_text("#trainlog").split("\n")[0], "bypass logged")
    # a pending Off Delay must not redraw the next rig
    pedal(page, 50)
    pedal(page, 0)
    go(page, "#rig--LEMON--train")
    page.wait_for_timeout(delay + 150)
    ok(page.locator("#trainchain .tile").count() == len(R["LEMON"]["blocks"]), "Off Delay timer leaves the next rig alone")
    ok("Off Pos" not in page.inner_text("#trainlog"), "LEMON log has no HYSTERIA entries")
    go(page, "#rig--CORE-ALT-LITE--train")
    fs_press(page, 2, 1150)
    ok("Hold 기능 없음" in page.inner_text("#trainlog"), "On Press hold disabled")
    ok("A2 FUZZ" in page.inner_text("#trainlog"), "On Press acts on press")


def w7(page):
    go(page, "#doc--04")
    ok("E11" in page.inner_text("article.doc"), "doc 04 rendered with generated E table")
    ok(page.locator("article.doc table").count() >= 3, "doc tables rendered")
    go(page, "#doc--19")
    ok("8X10 BLUE LINE" in page.inner_text("article.doc") and "HY-04" in page.inner_text("article.doc"), "doc 19 carries the merged Hysteria chapter (blocks, HY records)")
    go(page, "#learn--tut--F02")
    links = page.locator('#view a[href^="#doc--"]').count() + page.locator('#view a[href^="#diag--item--"]').count()
    ok(links >= 1, "tutorial text links to docs/checks")
    go(page, "#learn--tut--A03")
    ok(page.locator('#view a[href="#doc--08"]').count() >= 1 and page.locator('#view a[href="#doc--06"]').count() >= 1, '"08·06 문서" links both documents')
    ok("미확인" in page.inner_text("#view") and "1+3+5" in page.inner_text("#view"), "A03 marks the THR TAP check unverified and warns about 1+3+5")
    go(page, "#doc--readme")
    fl = page.locator('article.doc a[href^="#file--"]')
    ok(fl.count() >= 1, "README links a repository file")
    if fl.count():
        fl.first.click()
        page.wait_for_timeout(80)
        ok("MIT" in page.inner_text("#view"), "file view shows the license text")
    go(page, "#doc--07")
    page.locator("details.toc summary").click()
    toc = page.locator("details.toc a").nth(3)
    toc.click()
    page.wait_for_timeout(100)
    ok(page.evaluate("() => location.hash") == "#doc--07" and page.evaluate("() => window.scrollY") > 0, "TOC entry scrolls within the same #doc route")


ROUTES = ["#home", "#learn--first", "#learn--tut--F07", "#learn--tones", "#learn--tone--D11", "#learn--effects", "#learn--model--k-drive", "#rig", "#rig--LEMON",
          "#rig--HYSTERIA--blocks", "#rig--LEMON--diff", "#rig--HYSTERIA--train", "#rig--MASTER-D--pedal", "#rig--LEMON--level",
          "#rig--ASSASSIN--cue", "#rig--YOU--check", "#diag", "#diag--item--E04", "#diag--checks", "#diag--troubles", "#diag--records",
          "#find", "#doc--19", "#doc--07", "#file--sources-license-headrush-core-toolkit-txt", "#rig--HYSTERIA--cue",
          "#play--LEMON-DT", "#play--MASTER-D", "#send", "#send--HYSTERIA"]
VIEWS = ("home", "learn", "rig", "diag", "find", "doc", "file", "play", "send")
RESERVED = ("settings", "sidebar", "customize", "upgrade", "downloads")


def w9(page):
    seen = set()
    for r in ROUTES:
        go(page, r)
        ok("찾지 못했습니다" not in page.inner_text("#view"), "route %s renders" % r)
        hs = page.evaluate("""() => Array.from(document.querySelectorAll('a[href^="#"], [data-go]')).map(e => e.getAttribute('data-go') || e.getAttribute('href'))""")
        for h in hs:
            if h in seen:
                continue
            seen.add(h)
            plain = bool(__import__("re").match(r"^#[A-Za-z0-9-]+$", h))
            ok(plain, "link %r on %s is not a plain #name" % (h, r))
            name = h[1:].split("--")[0]
            ok(name in VIEWS and name not in RESERVED and not name.startswith("comment-"), "link %r on %s: unknown view" % (h, r))
    # every distinct link target renders without a "not found" message
    bad = []
    for h in sorted(seen):
        go(page, h)
        if "찾지 못했습니다" in page.inner_text("#view"):
            bad.append(h)
    ok(not bad, "link targets that do not render: %s" % bad[:5])
    print("  W9 checked %d distinct link targets" % len(seen))


MOCK = """
window.__dbsets = [];
window.__dbdocs = {"data/users/u1/flexrig": {v: 3, app: 'flexrig', json: JSON.stringify({v: 3, env: {fw: '5.2.0'}, tut: {}, steps: {}, chk: {'H-01': {st: 'pass', ev: 'IMG_1', t: '2026-12-01 10:00'}}, diag: {}, lvl: {}, bpm: {}, ui: {}})}};
window.claude = { use: function (name) {
  if (name === 'db') return Promise.resolve({ doc: function (p) { return {
      get: function () { var d = window.__dbdocs[p]; return Promise.resolve({ exists: !!d, data: function () { return d; } }); },
      set: function (b) { window.__dbsets.push([p, b]); window.__dbdocs[p] = b; return Promise.resolve(); } }; } });
  if (name === 'user') return Promise.resolve({ id: function () { return Promise.resolve('u1'); } });
  if (name === 'downloads') return Promise.resolve(%s);
  return Promise.resolve(null);
} };
"""


def w10(browser, kw):
    ctx = browser.new_context(**kw)
    ctx.add_init_script(MOCK % "{ save: function (o) { window.__saved = o; return Promise.resolve(); } }")
    page = ctx.new_page()
    page.goto(URL)
    page.wait_for_timeout(300)
    st = page.evaluate("() => window.FLEXAPP.STORE().state")
    ok(st == "db", "account store in use (%s)" % st)
    rec = page.evaluate("() => window.FLEXAPP.REC()")
    ok(rec["chk"].get("H-01", {}).get("st") == "pass", "account store record merged on load")
    ok(page.inner_text("#hwbadge").strip() == "실기 1", "badge reflects the account store record")
    go(page, "#diag--item--H-25")
    page.select_option('select[data-f="st"]', "fail")
    page.wait_for_timeout(1200)
    sets = page.evaluate("() => window.__dbsets")
    ok(len(sets) >= 1 and sets[-1][0] == "data/users/u1/flexrig", "change written to data/users/<id>/flexrig")
    ok(sets and '"H-25"' in sets[-1][1]["json"] and '"H-01"' in sets[-1][1]["json"], "written document holds old and new records")
    go(page, "#diag--records")
    ok("계정 저장소" in page.inner_text("#view"), "records screen names the account store")
    ok(page.locator("#savefile").is_visible(), "file save offered with the downloads capability")
    page.locator("#savefile").click()
    page.wait_for_timeout(150)
    saved = page.evaluate("() => window.__saved || null")
    ok(saved and saved["filename"].endswith(".json") and '"flexrig"' in saved["data"], "downloads.save receives the JSON export")
    ctx.close()
    ctx = browser.new_context(**kw)
    ctx.add_init_script(MOCK % "null")
    page = ctx.new_page()
    page.goto(URL)
    page.wait_for_timeout(300)
    go(page, "#diag--records")
    ok(not page.locator("#savefile").is_visible(), "no file button inside the artifact without the downloads capability")
    ok(page.locator("[data-copy]").is_visible(), "copy stays available")
    ctx.close()


def w11(page, R):
    go(page, "#learn--tut--F02")
    ok("5.1.0" in page.inner_text("#view"), "F02 Engage Tuner step shows its 5.1.0 requirement")
    go(page, "#rig--YOU")
    ok("5.1.0" in page.inner_text("#view"), "YOU shows minimum firmware 5.1.0 (BBD Mode)")
    go(page, "#rig--ASSASSIN--cue")
    page.fill("#bpm", "100")
    page.locator("#bpm").dispatch_event("input")
    go(page, "#rig--YOU--cue")
    you = (R["YOU"].get("tempo") or {}).get("bpm") or 120
    ok(page.input_value("#bpm") == str(you), "BPM is kept per rig (YOU shows %s)" % you)
    go(page, "#rig--ASSASSIN--cue")
    ok(page.input_value("#bpm") == "100", "ASSASSIN keeps its own BPM")
    ok(page.locator("#theme").count() == 0, "no theme switch (the viewer sets data-theme)")
    page.evaluate("() => document.documentElement.setAttribute('data-theme', 'dark')")
    ok(page.evaluate("() => getComputedStyle(document.body).backgroundColor") == "rgb(18, 20, 23)", "data-theme=dark honoured")
    page.evaluate("() => document.documentElement.removeAttribute('data-theme')")


def songs():
    return json.load(open(os.path.join(ROOT, "data", "songs.json"), encoding="utf-8"))


def w12(page, R):
    S = {s["rig"]: s for s in songs()["songs"]}
    font = page.evaluate("() => getComputedStyle(document.body).fontFamily")
    ok("Apple SD Gothic Neo" in font.split(",")[0], "body font starts with Apple SD Gothic Neo (%s)" % font[:40])
    # sections list = songs.json perform, first row = the rig's saved scene, bank change computed
    go(page, "#rig--LEMON--cue")
    secs = S["LEMON"]["perform"]["sections"]
    ok(page.locator("#view .secs li").count() == len(secs), "LEMON sections listed (%d)" % len(secs))
    txt = page.inner_text("#view .secs")
    ok("Rig 불러온 상태 그대로" in txt and "FS2 길게 → Bank B, FS1" in txt and "FS2 길게 → Bank A, FS2" in txt, "LEMON switch column computed (bank B and back)")
    go(page, "#rig--LEMON-DT--cue")
    ok("Am G F C F" in page.inner_text("#view .secs") and "F#m D E A D" in page.inner_text("#view .secs"), "LEMON-DT shows hand shapes a semitone up")
    # stage view
    go(page, "#play--HYSTERIA")
    hs = S["HYSTERIA"]["perform"]["sections"]
    ok(page.locator("#stage").is_visible() and not page.locator(".tabs").is_visible(), "stage view hides the tab bar")
    ok(page.inner_text("#stage h2.sec") == hs[0]["name"], "stage starts at the first section")
    page.locator("[data-pnext]").click()
    ok(page.inner_text("#stage h2.sec") == hs[1]["name"], "다음 moves on")
    page.keyboard.press("ArrowRight")
    ok(page.inner_text("#stage h2.sec") == hs[2]["name"] and "FS2 → A2 CHORUS" in page.inner_text("#stage .press"), "arrow key moves on, press row shows FS2 → A2 CHORUS")
    page.keyboard.press("PageUp")
    ok(page.inner_text("#stage h2.sec") == hs[1]["name"], "PageUp goes back (page-turner pedal)")
    page.keyboard.press("ArrowDown")
    page.keyboard.press("ArrowUp")
    ok(page.inner_text("#stage h2.sec") == hs[1]["name"], "Down/Up arrows (AirTurn default mode) move and come back")
    page.locator("[data-plock]").click()
    ok("locked" in page.get_attribute("#stage", "class") and page.locator("[data-pnext]").is_disabled(), "lock disables the touch buttons")
    page.keyboard.press("ArrowRight")
    ok(page.inner_text("#stage h2.sec") == hs[2]["name"], "keys still work while locked")
    for _ in range(len(hs)):
        page.keyboard.press("ArrowRight")
    ok("Assassin" in page.inner_text("#stage .nxt"), "last section offers the next song of the setlist (Assassin)")
    go(page, "#play--MASTER-D")
    ok(page.inner_text("#stage h2.sec") == list(R["MASTER-D"]["scenes"])[0], "core rig: stage walks the scenes")
    # section editor: save, persist, reset
    go(page, "#rig--HYSTERIA--cue")
    page.locator('[data-secedit="0"]').click()
    page.fill("#se-name", "테스트 인트로")
    page.select_option("#se-scene", "A3 SOLO")
    page.locator("[data-secsave]").click()
    page.wait_for_timeout(50)
    first = page.inner_text("#view .secs li >> nth=0")
    ok("테스트 인트로" in first and "FS3 → A3 SOLO" in first, "edited section saved with a recomputed switch (%r)" % first[:60])
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#rig--HYSTERIA--cue")
    ok("테스트 인트로" in page.inner_text("#view .secs"), "edited sections survive a reload")
    page.locator("[data-secreset]").click()
    page.locator("[data-secreset]").click()
    ok("테스트 인트로" not in page.inner_text("#view .secs"), "처음 순서로 restores songs.json")
    # send screen: entry sheet mirrors the rig
    go(page, "#send--HYSTERIA")
    v = page.inner_text("#view")
    ok("Dropbox" in v and "H-33" in v, "send screen explains the Dropbox target and H-33")
    rows = page.locator("#view table").first.locator("tbody tr").count()
    ok(rows == len(R["HYSTERIA"]["blocks"]), "entry sheet lists every block (%d)" % rows)
    sc = page.locator("#view table").nth(1).locator("tbody tr").count()
    ok(sc == len(R["HYSTERIA"]["scenes"]), "entry sheet lists every scene (%d)" % sc)
    ok("8X10 BLUE LINE" in v and "638" in v, "entry sheet shows the B cab and the 638 ms delay")
    # accessory bar and Korean status names
    go(page, "#rig--ASSASSIN")
    ok(page.locator("#acc").is_visible() and "Assassin" in page.inner_text("#acc"), "accessory bar shows the last rig")
    ok(page.locator('#acc a[href="#play--ASSASSIN"]').count() == 1, "accessory opens the stage view")
    ok("실기 확인 필요" in page.inner_text("#view") and "HARDWARE TEST REQUIRED" not in page.inner_text("#view"), "status capsules read in Korean")


def w8(browser, name, shots):
    sizes = [(320, 640), (375, 667), (390, 844), (430, 932), (844, 390)]
    for w, h in sizes:
        ctx = browser.new_context(viewport={"width": w, "height": h}, has_touch=True)
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.goto(URL)
        for r in ROUTES:
            go(page, r)
            sw = page.evaluate("() => document.documentElement.scrollWidth")
            ok(sw <= w + 1, "%s %dx%d %s: page wider than screen (%d)" % (name, w, h, r, sw))
            small = page.evaluate("""() => Array.from(document.querySelectorAll('button, select, input:not([type=range]):not([type=file]), .tabs a')).filter(e => {
                const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 44 || r.width < 44); }).map(e => (e.innerText || e.id || e.outerHTML).slice(0, 40))""")
            ok(not small, "%s %dx%d %s: controls under 44 px %s" % (name, w, h, r, small[:3]))
            if shots and w == 390:
                os.makedirs(os.path.join(HERE, "results", "screens"), exist_ok=True)
                fn = "%s-%s.png" % (name, r.strip("#") or "home")
                page.screenshot(path=os.path.join(HERE, "results", "screens", fn), full_page=False)
        ok(not errs, "%s %dx%d console/page errors: %s" % (name, w, h, errs[:3]))
        ctx.close()


def main():
    names = "chromium,webkit"
    for a in sys.argv[1:]:
        if a.startswith("--browsers="):
            names = a.split("=", 1)[1]
    shots = "--shots" in sys.argv
    R = rigs()
    with sync_playwright() as p:
        for name in names.split(","):
            try:
                browser = getattr(p, name).launch()
            except Exception as e:
                print("## %s: SKIP (%s)" % (name, str(e).split("\n")[0][:80]))
                continue
            print("## %s %s" % (name, browser.version))
            kw = {"viewport": {"width": 390, "height": 844}, "has_touch": True}
            ctx = browser.new_context(**kw)
            page = ctx.new_page()
            external = []
            page.on("request", lambda req: external.append(req.url) if not req.url.startswith(("file:", "data:", "blob:", "about:")) else None)
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.goto(URL)
            before = COUNT[0]
            w1(page, R)
            w2(page)
            w3(page)
            w4(page)
            w6(page, R)
            w7(page)
            w9(page)
            w11(page, R)
            w12(page, R)
            ok(not external, "%s network requests: %s" % (name, external[:3]))
            ok(not errs, "%s page errors: %s" % (name, errs[:3]))
            ctx.close()
            w5(browser, kw)
            w10(browser, kw)
            w8(browser, name, shots)
            print("  %s: %d assertions" % (name, COUNT[0] - before))
            browser.close()
    print("\n%d assertions, %d failed" % (COUNT[0], len(FAILS)))
    for f in FAILS[:40]:
        print("- " + f)
    sys.exit(1 if FAILS else 0)


if __name__ == "__main__":
    main()
