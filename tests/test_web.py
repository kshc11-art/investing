#!/usr/bin/env python3
"""test_web.py v0.19.0 - opens web/index.html in headless Chromium and WebKit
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
    reset; v0.2 (flexrig.v1 {checks:{ID:1}}) migration and the older flat shape; storage failure banner;
    corrupt / v2 store kept as backup; 6th-string before/after sorted by time (GPT review 2.2);
    merge: newer or same-time-different wins, env/bpm/steps carry change times, deletions travel (2.3)
W6  virtual Flex Prime footswitches (replaces the v0.3 trainer): press / hold / re-press H-06 / On Press,
    pedal moves the Auto-Engage block (X-02), Off Delay timer does not touch another rig
W7  doc viewer and links (Hysteria chapter in doc 19), file view (license), "08·06 문서" links both docs
W9  every internal link and data-go on every route is a plain #name route of an existing view
W10 Claude artifact mock: account store load/merge/save, downloads capability, button hidden without it
W11 firmware badges (step, rig), BPM kept per rig, no theme switch, dark stage palette under any viewer theme
W12 v0.3.1: song sections = data/songs.json perform (switch computed from the footswitch settings), stage view
    (next/back buttons, keys, lock, next song from the setlist), section editor saved in the records,
    send screen (entry sheet = rig blocks and scenes), last rig on the home screen, Korean status names, Apple SD Gothic Neo
W13 v0.4.0 virtual Flex Prime, INTEGRATION.md UI-02..UI-15: keyboard + reduced motion, tap/double tap without
    redraw, volume 0 silence and where it stops, 5 paths x 14 slots, tails, EXP Classic 1 / Advanced 4 /
    Auto-Engage 2 with editing side apart from the active side, toe only at 100 %, Wham semitones,
    Bank A/B + On Press + Momnt, one input in four modes, No Change depends on the previous scene,
    rig load / scene / asterisk rules, BPM table, references exist, practice task recorded
W14 v0.4.1 GPT review counter-examples: deleted measurement not revived by an old backup (C01), tie rule (C04),
    before/after only under the same condition (C05), Advanced Block values and block Tails in the device (C06, C07),
    saved scene and pedal side (C08), Advanced pedal holds its maximum (C09), STEREO? for an off stereo block (C10),
    MAIN 0 vs rig output (C11), practice asks before dropping edits (C12), virtual rigs kept / exported / imported
    (C13), pedal scale named (C16), replaced block drops pedal targets (C17), no step without an action (C19);
    signal view (one node per block, scene diff, No Change, scene matrix), footswitch timeline, spotlight, RANGE,
    MIDI lab (CC#20-26, 49-51 press-only hold, 76, 92, CC#1), TAIL timeline, manual map, anchored evidence links,
    purpose-first home
W15 v0.6.0 tab practice (synthetic transcription, not a user file): song list, loader, bad JSON message, bars and
    sections drawn, play moves the cursor, section jump, loop, speed, track, saved across reload, clear, full-screen
    mode ends on leaving; sound and files guide (six cards, links to the tab player and A04)
W16 v0.9.0 alphaTab score in tab practice (zip with JSON + MusicXML): draws, cursor, sections, notation switch, track, no network
W17 v0.10.0 effects course: lessons cover every effect model, demo cards, play / A-B / slider, chain page, model to lesson link
W18 v0.10.1 iPhone audio rules: no context before a tap, interrupted context replaced, silent keeper, song pre-roll from a section
W19 v0.10.2 review fixes C01-C07: score clear, mismatched score, loop seek, timeline, checks, storage failure, tuning
W20 v0.11.0 practice integration: Scene line, A-B loop, timeline strip and waveform, tap to seek
W21 v0.12.0 effect pictures: one per demo card, redrawn by the sliders
W22 v0.13.1 transcription review: chip, coloured notes (alphaTab too), strip marks, list and filter, decisions kept, dropped when the note changes, exported
W23 v0.14.0 Tone Lab: chain drawn, play with level and spectrum, reorder, parallel lanes, add block, presets, level match,
    own DI file, export, kept after reload, demo cards still play after the engine change
W24 v0.15.0 fretboard and theory: tones spelled by degree, notes on the neck, diatonic chords, chord shapes for a
    tuning (Drop D power chord open), scales over a chord, window, tap a note, kept after reload
W25 v0.15.1 rhythm strokes and design checks: arrows follow the hand (down on the beat side), ghosts, mutes and accents
    drawn, play head moves, tempo and chord, stops when leaving, kept; text on coloured boxes at least 4.5:1, headings in order
W26 v0.15.2 app-like shell (no zoom, home-screen app, text size), shorter screens (lesson and chain tabs, folded values
    and chapters, dictionary 40 at a time), pictures (paths, positions, order ladder), tab marks from the JSON on both
    views (palm mute, let ring, pick direction), JSON/MusicXML disagreement, plain JSON tab
W27 v0.15.3 ties: the struck first note (tie start) sounds and has no brackets, held notes (stop, continuation,
    tie_in_strings) are silent and bracketed, a partly tied chord strikes only its new strings; type: chord lines,
    list notes, smallest notes, reading measure
W28 v0.15.4 no chord line on the stage (section list keeps it); the tab cursor keeps moving with the beat between
    notes on the simple tab and on the score
W29 v0.15.5 Motion (vendored mini): route enter, sheet spring, tab panes, Tone Lab block FLIP; no inline transform
    left on #view (fixed layers stay right) even after interrupted routes; nothing moves under reduced motion
W30 v0.15.6 external review: the sheet keeps Tab inside and gives focus back, the stage keeps focus on 다음 and
    ignores a held key, the switch words follow the device settings in use, a malformed tab JSON is a message (old tab
    kept), a zip with a bad JSON leaves the stored score alone, a loop longer than the audio goes round, everyday
    search words, the zoom option, dim7 in harmonic minor, CSV cells that start with = stay text
W34 v0.19.0 refused storage (Safari private mode): the tab song opens for this visit, says it was not kept, a tap
    while it reloads throws nothing, the song file plays from memory; WebKit contexts get their own profile folder
    (a normal Safari tab), since a plain Playwright WebKit context refuses Blobs like a private tab
W35 v0.19.0 tone compare (Rig > 점검): a 2 kHz boost comes back as an end-EQ band 3 peak, a brighter original as a band 4
    shelf; a second file picked while the first decodes still counts
W37 v0.21.0 tone analyzer (Rig > 점검): measures on synthetic sounds (attack, decay, tail, evenness, stereo width and
    correlation, mono detection), lining up a late take, scene-aware candidates scaled by the strength with the scenes a
    shared block also touches, rigpatch/0.1 JSON, a TST- .rig with the patched value, the LEMON targets, start/length
    of a file, and a failed file clearing the old result; external review A01-A05 (w37_gpt): lining-up score -1~1 over
    the overlap, both sides analysed on the same overlap, no rigpatch/TST for a different passage, cancelling sides,
    a start past the end of a WAV, scene state '-' uncertain, the patch based on the repository design; round 2
    (w37_gpt2): the score measured on drifted and same-tempo takes, the export only after '같은 구간 (귀로 확인)',
    whole-file comparisons said and locked, no width move from cancelling sides, candidates marked reference only
    while locked, a new pick clears its side, the app's minus in scores, the '유지(-)' note only when it costs a candidate
W36 v0.20.0 iPhone remote (web/flexrig.user.js) on a mock Flex Prime that keeps state: rig, device, 14 slots,
    values in screen units (curves 0/5/6/10, position only when unknown), Korean meanings, no writes while reading,
    403/401 messages, a button over the official editor
W38 v0.23.0 remote scene panel (S166 FootSwitch): scene switches with the current one, a scene's table (slot states,
    amp A/B, preset), read-only on song rigs, unconfirmed slot names, text states and two-state scenes; on a TST rig
    부르기, one-key writes after a fresh read, unsaved scene changes remembered until a save, the FootSwitch allow-list
W40 v0.24.0 home (21 doc 6.1): the 실제 기기 card (remote link, setup, 마지막 내가 확인, checks to do), six task tiles,
    the #tone hub (설계 in the app, 반영 with the remote), tab names, the 기기 확인 N/M badge, source lines on the
    virtual device, the stage and the tone compare, the old home blocks on 레슨 and 문제 해결, 320 px layout
W8  layout (UI-01, UI-16): no horizontal overflow at 320/375/390/430 px, 375x812, 812x375, 844x390, 1024x768,
    controls (buttons, selects, inputs, tab bar) at least 44 px, no console errors, no network requests
A browser engine is not an iPhone: real Safari stays H-20.
Usage: python3 tests/test_web.py [--browsers chromium,webkit] [--shots]
"""
import json
import re
import os
import sys
import glob
import shutil
import tempfile
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
URL = "file://" + os.path.join(ROOT, "web", "index.html")
FAILS = []
COUNT = [0]


def hw_items():
    """v0.24.0: the number of hardware check items (kind 'hardware' groups in data/checks.json), M of the header badge"""
    d = json.load(open(os.path.join(ROOT, "data", "checks.json"), encoding="utf-8"))
    return sum(len(g["items"]) for g in d["groups"] if g["kind"] == "hardware")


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
    page.select_option("#dA", "A1 ARP")
    page.wait_for_timeout(30)
    page.select_option("#dB", "A2 LEAD")
    page.wait_for_timeout(30)
    txt = page.inner_text("#view")
    ok("K Drive" in txt and "OFF → ON" in txt, "LEMON diff A1→A2 shows the lead drive OFF → ON (v0.21.0)")
    # LEMON-DT amp now carries the LEMON start values (review finding 3); block notes are shown
    go(page, "#rig--LEMON-DT--blocks")
    page.evaluate("document.querySelectorAll('#view details.blk-p').forEach(d => d.open = true)")  # values folded under each block (v0.15.2)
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
    # v0.24.0 home redesign: the badge reads 기기 확인 N/M (M = hardware check items)
    ok(page.inner_text("#hwbadge").strip() == "기기 확인 1/%d" % hw_items(), "badge counts 1 user pass")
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
    # v0.24.0 home redesign: the badge reads 기기 확인 N/M (M = hardware check items)
    ok(page.inner_text("#hwbadge").strip() == "기기 확인 0/%d" % hw_items(), "reset")
    tmp = os.path.join(ROOT, "tests", "results", "import-test.json")
    os.makedirs(os.path.dirname(tmp), exist_ok=True)
    json.dump(data, open(tmp, "w", encoding="utf-8"), ensure_ascii=False)
    page.set_input_files("#importfile", tmp)
    page.wait_for_timeout(200)
    ok("가져옴" in page.inner_text("#importmsg"), "import JSON file")
    # v0.24.0 home redesign: the badge reads 기기 확인 N/M (M = hardware check items)
    ok("초기화" in page.inner_text("#importmsg") and page.inner_text("#hwbadge").strip() == "기기 확인 0/%d" % hw_items(), "records older than 'reset all' are held back and the reason shown")
    page.locator("[data-unreset]").click()
    page.wait_for_timeout(100)
    # v0.24.0 home redesign: the badge reads 기기 확인 N/M (M = hardware check items)
    ok(page.inner_text("#hwbadge").strip() == "기기 확인 1/%d" % hw_items(), "restoring them on purpose brings the pass record back")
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
    # v0.2 stored {checks: {ID: 1}, scene: {...}} (git bf0d2dd web/template.html); the flat {ID: true} shape is read too
    for raw, label in ((json.dumps({"checks": {"H-04": 1, "H-26": 1}, "scene": {"LEMON": "A1"}}), "v0.2 {checks:{ID:1}}"), (json.dumps({"H-04": True}), "flat {ID:true}")):
        ctx = browser.new_context(**kw)
        ctx.add_init_script("try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('flexrig.v1', %s)}}catch(e){}" % json.dumps(raw))
        page = ctx.new_page()
        page.goto(URL)
        rec = page.evaluate("() => window.FLEXAPP.REC()")
        ok(rec["chk"].get("H-04", {}).get("st") == "done1", "%s migration H-04" % label)
        if "checks" in raw:
            ok(rec["chk"].get("H-26", {}).get("st") == "done1" and "2건" in page.inner_text("#storewarn"), "v0.2 migration moves both checks and says so")
        ctx.close()
    # 2.2: a merge appends older entries after newer ones; the comparison must still be later minus earlier
    v3 = {"v": 3, "env": {"fw": "4.0.0"}, "tut": {"F01": {"st": "fail", "t": "2026-12-01 10:00:00"}}, "steps": {"F01:1": "done"}, "chk": {"H-02": {"st": "fail", "t": "2026-12-01 10:00:00"}},
          "diag": {"E04": [{"t": "2026-12-01 10:20:00", "stage": "조정 후", "s6": "-18", "s5": "-12"}, {"t": "2026-12-01 10:30:00", "stage": "반복 측정", "s6": "-17"}, {"t": "2026-12-01 10:00:00", "stage": "조정 전", "s6": "-10", "s5": "-12"}]},
          "lvl": {}, "bpm": {"HYSTERIA": 87}, "ui": {}, "perf": {}, "prac": {}, "ts": {"env.fw": "2026-12-01 10:00:00", "bpm.HYSTERIA": "2026-12-01 10:00:00", "steps.F01:1": "2026-12-01 10:00:00"}}
    ctx = browser.new_context(**kw)
    ctx.add_init_script("try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('flexrig.v3', %s)}}catch(e){}" % json.dumps(json.dumps(v3)))
    page = ctx.new_page()
    page.goto(URL)
    go(page, "#diag--item--E04")
    dtxt = page.inner_text("[data-diff]")
    ok("6현 −8.0" in dtxt and "5현 0.0" in dtxt and "조정 전" in dtxt and "조정 후" in dtxt, "6th-string diff sorted by time: before 10:00 -> after 10:20 (%r)" % dtxt)
    other = {"app": "flexrig", "data": {"v": 3, "env": {"fw": "5.2.0"}, "tut": {"F01": {"st": "done", "t": "2026-12-01 10:05:00"}}, "steps": {}, "chk": {"H-02": {"st": "pass", "t": "2026-12-01 10:00:00"}},
             "diag": {}, "lvl": {}, "bpm": {"HYSTERIA": 90}, "ui": {}, "perf": {}, "prac": {"P01": {"t": "2026-12-01 10:06:00", "st": "done"}},
             "ts": {"env.fw": "2026-12-01 10:05:00", "bpm.HYSTERIA": "2026-12-01 10:05:00", "steps.F01:1": "2026-12-01 10:05:00"}}}
    go(page, "#diag--records")
    page.fill("#importbox", json.dumps(other, ensure_ascii=False))
    page.locator("[data-importtxt]").click()
    page.wait_for_timeout(100)
    rec = page.evaluate("() => window.FLEXAPP.REC()")
    ok(rec["chk"]["H-02"]["st"] == "pass", "same time, different content: the incoming pass wins over fail")
    ok(rec["tut"]["F01"]["st"] == "done", "newer tutorial result wins")
    ok(rec["env"].get("fw") == "5.2.0" and rec["bpm"].get("HYSTERIA") == 90, "firmware 4.0.0 -> 5.2.0 and BPM 87 -> 90 arrive (env/bpm change times)")
    ok("F01:1" not in rec["steps"], "a step cleared later on the other phone is cleared here too")
    ok(rec["prac"].get("P01", {}).get("st") == "done", "practice record merges")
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


def dv(page):
    return page.evaluate("() => window.FLEXAPP.dev()")


def dvc(page, cmd, a=None, b=None):
    sel = '[data-dv="%s"]' % cmd + ('[data-a="%s"]' % a if a is not None else '') + ('[data-b="%s"]' % b if b is not None else '')
    loc = page.locator(sel).first
    loc.evaluate("el => el.scrollIntoView({block: 'center'})")
    loc.click()
    page.wait_for_timeout(40)


def fs_press(page, n, hold_ms=60):
    b = page.locator('[data-dfs="%d"]' % n)
    b.evaluate("el => el.scrollIntoView({block: 'center'})")
    bb = b.bounding_box()
    page.mouse.move(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 3)
    page.mouse.down()
    page.wait_for_timeout(hold_ms)
    page.mouse.up()
    page.wait_for_timeout(50)


def combo(page, c):
    """two pointers down at once (FS1+FS2 or FS2+FS3), as on the floor"""
    page.evaluate("""c => { const a = document.querySelector('[data-dfs="' + c[0] + '"]'), b = document.querySelector('[data-dfs="' + c[1] + '"]');
        const ev = (el, t, id) => el.dispatchEvent(new PointerEvent(t, {bubbles: true, cancelable: true, pointerId: id, isPrimary: id === 11}));
        ev(a, 'pointerdown', 11); ev(b, 'pointerdown', 12); ev(a, 'pointerup', 11); ev(b, 'pointerup', 12); }""", c)
    page.wait_for_timeout(50)


def pedal(page, v):
    page.evaluate("v => { const e = document.getElementById('dvexp'); e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); }", v)
    page.wait_for_timeout(30)


def traced(page, text, n=8):
    return any(text in t["m"] for t in dv(page)["trace"][:n])


def dv_reset(page, rig):
    go(page, "#dev--" + rig)
    dvc(page, "reset")
    go(page, "#dev")
    go(page, "#dev--" + rig)


def w6(page, R):
    dv_reset(page, "HYSTERIA")
    d = dv(page)
    ok(d["cur"]["id"] == "HYSTERIA" and d["scene"] == "A1 RIFF", "device loads HYSTERIA in its saved scene")
    ok("Global Settings" not in page.inner_text("#dvstate") and "On Release" in page.inner_text("#dvstate"), "state strip shows the global footswitch setting")
    fs_press(page, 2)
    ok(dv(page)["scene"] == "A2 CHORUS", "FS2 -> A2 CHORUS")
    fs_press(page, 2, 1150)
    ok(dv(page)["bank"] == "B" and traced(page, "Bank B"), "FS2 hold -> Bank B (Global: FS2 hold = Bank A/B)")
    fs_press(page, 1)
    d = dv(page)
    ok(d["scene"] == "B1 BASS RIFF", "FS1 in bank B -> B1")
    sides = {i: s["side"] for i, s in enumerate(d["cur"]["slots"]) if s and s.get("x2") == "switch"}
    ok(sides and all(v == "B" for v in sides.values()), "B1 switches the doubled amp and cab to B")
    ok("8X10 BLUE LINE" in page.inner_text("#dvpath"), "screen shows the B cabinet")
    fs_press(page, 1)
    ok(traced(page, "H-06", 2) or any(t["ref"] == "H-06" for t in dv(page)["trace"][:2]), "re-press of the lit scene is H-06 (not invented)")
    # Auto-Engage: pedal movement switches Chord Wham on (X-02), Toe Up 0 % bypasses after Off Delay
    ex = R["HYSTERIA"]["expression"]["pedals"]["A"]
    slot, delay = ex["targets"][0]["slot"], ex["offDelay_ms"]
    fs_press(page, 2, 1150)
    pedal(page, 50)
    d = dv(page)
    ok(d["cur"]["slots"][slot - 1]["on"], "pedal input switches the Auto-Engage block on")
    ok(d["trace"][0]["ref"] == "X-02" or any(t["ref"] == "X-02" for t in d["trace"][:3]), "engage-on-movement is tagged X-02")
    pedal(page, 0)
    page.wait_for_timeout(delay + 200)
    ok(not dv(page)["cur"]["slots"][slot - 1]["on"], "Toe Up (0 %%) bypasses after %d ms" % delay)
    pedal(page, 50)
    pedal(page, 0)
    combo(page, "23")
    page.wait_for_timeout(delay + 200)
    d = dv(page)
    ok(d["cur"]["id"] != "HYSTERIA", "FS2+FS3 -> next rig")
    ok(not any("바이패스" in t["m"] and "Off Pos" in t["m"] for t in d["trace"][:3]), "a pending Off Delay does not act on the next rig")
    # On Press: no holds, acts on press
    dv_reset(page, "CORE-ALT-LITE")
    dvc(page, "menu")
    dvc(page, "menugo", "global")
    dvc(page, "gset", "fn", "On Press")
    dvc(page, "back")
    dvc(page, "back")
    fs_press(page, 2, 1150)
    d = dv(page)
    ok(d["bank"] == "A" and d["scene"] == "A2 FUZZ", "On Press: FS2 acts on press, the hold does nothing (bank %s, scene %s)" % (d["bank"], d["scene"]))
    dvc(page, "menu")
    dvc(page, "menugo", "global")
    dvc(page, "gset", "fn", "On Release")
    ok(dv(page)["g"]["fn"] == "On Release", "global setting restored")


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


ROUTES = ["#home", "#tone", "#rig--LEMON--compare", "#learn--map", "#learn--first", "#learn--tut--F07", "#learn--tones", "#learn--tone--D11", "#learn--effects", "#learn--model--k-drive", "#rig", "#rig--LEMON",
          "#rig--HYSTERIA--blocks", "#rig--LEMON--diff", "#rig--HYSTERIA--train", "#rig--MASTER-D--pedal", "#rig--LEMON--level",
          "#rig--ASSASSIN--cue", "#rig--YOU--check", "#diag", "#diag--item--E04", "#diag--checks", "#diag--troubles", "#diag--records",
          "#find", "#doc--19", "#doc--07", "#file--sources-license-headrush-core-toolkit-txt", "#rig--HYSTERIA--cue",
          "#play--LEMON-DT", "#play--MASTER-D", "#send", "#send--HYSTERIA",
          "#dev", "#dev--HYSTERIA", "#dev--tasks", "#dev--labs", "#dev--lab--eq", "#dev--lab--pitch", "#dev--lab--tail", "#dev--lab--midi", "#dev--conn", "#dev--task--P01",
          "#learn--advanced", "#learn--sound", "#tab", "#tab--YOU", "#learn--fx", "#learn--fx--delay", "#learn--fx--chain", "#learn--fx--lab", "#learn--fb", "#learn--rhythm"]
VIEWS = ("home", "tone", "learn", "rig", "diag", "find", "doc", "file", "play", "send", "dev", "tab", "ai", "remote")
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
window.__subs = {};
window.__push = function (p, d) { window.__dbdocs[p] = d; (window.__subs[p] || []).forEach(function (f) { f({ exists: true, data: function () { return d; } }); }); };
window.__dbdocs = {"data/users/u1/flexrig": {v: 3, app: 'flexrig', json: JSON.stringify({v: 3, env: {fw: '5.2.0'}, tut: {}, steps: {}, chk: {'H-01': {st: 'pass', ev: 'IMG_1', t: '2026-12-01 10:00'}}, diag: {}, lvl: {}, bpm: {}, ui: {}})}};
window.claude = { use: function (name) {
  if (name === 'db') return Promise.resolve({ doc: function (p) { return {
      get: function () { var d = window.__dbdocs[p]; return Promise.resolve({ exists: !!d, data: function () { return d; } }); },
      set: function (b) { window.__dbsets.push([p, b]); window.__dbdocs[p] = b; return Promise.resolve(); },
      onSnapshot: function (f) { (window.__subs[p] = window.__subs[p] || []).push(f); return function () {}; } }; } });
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
    # v0.24.0 home redesign: the badge reads 기기 확인 N/M (M = hardware check items)
    ok(page.inner_text("#hwbadge").strip() == "기기 확인 1/%d" % hw_items(), "badge reflects the account store record")
    go(page, "#diag--item--H-25")
    page.select_option('select[data-f="st"]', "fail")
    page.wait_for_timeout(1200)
    sets = page.evaluate("() => window.__dbsets")
    ok(len(sets) >= 1 and sets[-1][0] == "data/users/u1/flexrig", "change written to data/users/<id>/flexrig")
    ok(sets and '"H-25"' in sets[-1][1]["json"] and '"H-01"' in sets[-1][1]["json"], "written document holds old and new records")
    # GPT review 2.3: another phone writes in between; the next save reads, merges, then writes (no blind overwrite)
    page.evaluate("""() => { const p = 'data/users/u1/flexrig', d = window.__dbdocs[p], r = JSON.parse(d.json);
        r.chk['H-26'] = {st: 'pass', t: '2099-01-01 00:00:00'}; r.env.fw = '5.2.1'; r.ts = r.ts || {}; r.ts['env.fw'] = '2099-01-01 00:00:00';
        window.__dbdocs[p] = {v: 3, app: 'flexrig', json: JSON.stringify(r)}; }""")
    page.select_option('select[data-f="st"]', "pass")
    page.wait_for_timeout(1200)
    last = json.loads(page.evaluate("() => window.__dbsets[window.__dbsets.length - 1][1].json"))
    ok(last["chk"].get("H-26", {}).get("st") == "pass" and last["chk"].get("H-25", {}).get("st") == "pass" and last["env"].get("fw") == "5.2.1", "save merges the other phone's H-26 and firmware before writing")
    ok(page.evaluate("() => window.FLEXAPP.REC().chk['H-26'].st") == "pass", "merged record also lands on this phone")
    # C02: no transactions in the store; a live write from the other phone is merged here and what it lacked is sent back
    n0 = page.evaluate("() => window.__dbsets.length")
    page.evaluate("""() => { const p = 'data/users/u1/flexrig', r = {v: 3, env: {}, tut: {}, steps: {}, chk: {'H-27': {st: 'pass', t: '2099-02-01 00:00:00'}}, diag: {}, lvl: {}, bpm: {}, ui: {}, perf: {}, prac: {}, ts: {}};
        window.__push(p, {v: 3, app: 'flexrig', rev: 99, json: JSON.stringify(r)}); }""")
    page.wait_for_timeout(1500)
    ok(page.evaluate("() => window.FLEXAPP.REC().chk['H-27'] && window.FLEXAPP.REC().chk['H-27'].st") == "pass", "C02 live write from the other phone merged (onSnapshot)")
    back = json.loads(page.evaluate("() => window.__dbsets[window.__dbsets.length - 1][1].json")) if page.evaluate("() => window.__dbsets.length") > n0 else {}
    ok(back.get("chk", {}).get("H-25") and back.get("chk", {}).get("H-27"), "C02 the merged record is written back (the other phone lacked H-25)")
    ok(page.evaluate("() => window.__dbsets[window.__dbsets.length - 1][1].rev") >= 100, "C02 revision counter moves past the other phone's")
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
    ok(page.evaluate("() => getComputedStyle(document.body).backgroundColor") == "rgb(14, 13, 12)", "warm black palette (real unit) under any viewer theme (#0e0d0c)")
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
    ok("Rig 불러온 상태 그대로" in txt and "FS2 → A2 LEAD" in txt and "FS3 → A3 SOLO" in txt and "FS1 → A1 ARP" in txt, "LEMON switch column computed (v0.21.0 bank A only)")
    go(page, "#rig--LEMON-DT--cue")
    ok("Am G | F C | F C | D#dim7 E" in page.inner_text("#view .secs") and "F#m D | E A" in page.inner_text("#view .secs"), "LEMON-DT shows hand shapes a semitone up (v0.21.0 chords from the bass stem)")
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
    # v0.15.8: H-33 moved inside the closed file card; the heading names the device test instead
    sv = page.locator("#view details.snd").text_content()
    ok("Dropbox" in v and "H-33" in sv, "send screen explains the Dropbox target and H-33")
    # v0.15.8: the format is known from public Prime rigs; one device test remains, no USB sample
    # v0.16.0: the card now saves the .rig itself (W32 opens the file)
    # v0.18.0: the user loaded a web-made .rig through Dropbox (LEMON-DT, Drop Tune block shown): the card
    # says it opens on the device and asks only for the value check, no longer for the TST-RT-01 sample
    ok("기기에서 열림 확인" in sv and "기기 시험 전" not in sv and "TST-RT-01" not in sv and "값·Scene" in sv
       and "기기용 .rig 저장" in sv and "샘플 1개" not in sv and "USB Transfer" not in sv,
       "file card saves a .rig, says it opens on the device and asks for the value check")
    # v0.18.0 (user: FS2 hold opened the looper, Bank B unreachable): the one global setting a loaded rig needs,
    # the heading of the value check, and the design version so an older file on the device can be told apart
    ok("Assign Looper Footswitch" in sv and "Bank A/B" in sv and "넣은 뒤 한 번: 값·Scene 대조" in sv
       and ("설계 " + R["HYSTERIA"]["version"]) in sv,
       "file card names the FS2-hold global setting, the value check and the design version")
    # v0.18.0 review: the generator changed (amp Gain now written) while design versions did not, so the card
    # names the release a file must be newer than
    ok("v0.18.0 전에 저장한 파일" in sv and "앰프 Gain" in sv,
       "file card asks to re-save files saved before v0.18.0 (amp Gain was missing)")
    # v0.18.0 guard (user: "리드의 오버드라이브가 약함" on YOU), v0.21.2 (user: "솔로에 강한 드라이브 ... 크런치 ... 잘 안된다"):
    # the solo has its own RAT-type distortion, on in A3 alone; the rhythm crunch (Palace OD) is on in A2 and in the B1 interlude
    # v0.21.3 (user: "풋스위치별로 앰프 설정도 다르게 ... 앰프로 드라이브 ... 페달로 볼륨도"): the drive comes from amp B
    # (Switch-Doubling, B in A2/A3/B1), the solo adds a boost; pedal A is a volume pedal, B the ending ambience
    on = lambda blk: [n for n, st in R["YOU"]["scenes"].items() if st.get(str([b for b in R["YOU"]["blocks"] if b["block"] == blk][0]["slot"])) == "O"]
    amp = [b for b in R["YOU"]["blocks"] if b["block"] == "Amp"][0]
    ok(amp.get("doubling") == "switch" and amp.get("modelB") and {n: s.get("doubling") for n, s in R["YOU"]["scenes"].items()} == {"A1 CLEAN": "A", "A2 DRIVE": "B", "A3 LEAD": "B"},
       "YOU amp drive: Switch-Doubling, A clean in A1, B in A2/A3 (v0.21.6: bank A only)")
    pb = [b for b in R["YOU"]["blocks"] if b["block"] == "Palace OD"][0]
    ok(pb["params"]["Type"] == "Boost" and on("Palace OD") == ["A3 LEAD"] and not [b for b in R["YOU"]["blocks"] if b["block"] in ("Black Death", "Jimmy OD")],
       "YOU solo: Palace OD as a boost, on in A3 only (%s)" % on("Palace OD"))
    ex = R["YOU"]["expression"]["pedals"]
    vs = [b for b in R["YOU"]["blocks"] if b["block"] == "Volume"][0]["slot"]
    # v0.23.2 (user: the volume pedal is hard to handle in rehearsal): heel 40 %, not silence (was heel 0)
    ok(ex["A"]["targets"] == [{"slot": vs, "param": "Volume", "heel": 40, "toe": 100}] and len(ex["B"]["targets"]) == 2 and on("Volume") == list(R["YOU"]["scenes"]),
       "YOU pedal A = volume heel 40 (every scene), B = ending ambience")
    # v0.23.2 (user: "YOU 리드로 바꿀 때 음량이 너무 큼"): lead target A3 +5 -> +3 dB over A1; the LEAD+3 EQ adds 1 dB, not 3
    geq = [b for b in R["YOU"]["blocks"] if b["block"] == "Graphic EQ"][0]
    ok(S["YOU"]["levels"] == {"A1 CLEAN": 0, "A2 DRIVE": 2, "A3 LEAD": 3} and geq["slot"] == 8 and geq["params"]["Gain"] == 1.0
       and "Gain" in (geq.get("overrides") or []) and on("Graphic EQ") == ["A3 LEAD"],
       "YOU lead level: targets 0 / +2 / +3 dB, slot 8 Graphic EQ Gain 1.0 (LEAD+3 with Gain changed), on in A3 only")
    ok(any("A3 +3 dB" in c for c in S["YOU"]["cues"]) and "+5 dB" not in json.dumps(S["YOU"], ensure_ascii=False),
       "YOU cue names the A3 +3 dB target, no +5 dB left in cues or sections")
    # the four song rigs with a volume pedal: heel 40, toe 100; silence is the device volume or the tuner, not the pedal
    for k in ("YOU", "ANNIE", "LEMON", "LEMON-DT"):
        vt = [t for t in R[k]["expression"]["pedals"]["A"]["targets"]
              if [b for b in R[k]["blocks"] if b["slot"] == t["slot"]][0]["block"] == "Volume"]
        cues = " ".join(S[k]["cues"]) + " ".join(sec.get("pedal", "") for sec in (S[k].get("perform") or {}).get("sections", []))
        ok(len(vt) == 1 and vt[0]["param"] == "Volume" and vt[0]["heel"] == 40 and vt[0]["toe"] == 100
           and "힐이면 무음" not in cues and "무음은 기기 볼륨 또는 튜너" in cues and "힐 = 무음" not in R[k]["expression"].get("note", ""),
           "%s volume pedal heel 40 / toe 100, cue says silence is the device volume or the tuner (%r)" % (k, vt))
        # v0.23.2 review: heel 40 % no longer reaches silence, so a fade or swell cue says the guitar volume does the rest
        secs = (S[k].get("perform") or {}).get("sections", [])
        texts = list(S[k]["cues"]) + [sec.get(f) or "" for sec in secs for f in ("name", "play", "pedal")]
        fade = [x for x in texts if re.search("스웰|힐 쪽으로|줄이며 끝", x)]
        ok(all("기타 볼륨" in x for x in fade),
           "%s fade and swell cues say the pedal stops at heel 40 %% and the guitar volume goes to silence (%r)" % (k, [x for x in fade if "기타 볼륨" not in x]))
    # v0.21.0 guard (two-guitar arrangement, user = lead): no string pad or autoswell left; the lead drive and the doubler
    # are on in A2 LEAD and A3 SOLO only; A1 ARP is the old A1 VERSE (clean)
    for k in ("LEMON", "LEMON-DT"):
        bl = {b["block"]: str(b["slot"]) for b in R[k]["blocks"]}
        on = lambda blk: [n for n, st in R[k]["scenes"].items() if st.get(bl[blk]) == "O"]
        ok("Hybrid Synth" not in bl and "Autoswell" not in bl and on("K Drive") == ["A2 LEAD", "A3 SOLO"] and on("Stereo Doubler") == ["A2 LEAD", "A3 SOLO"],
           "%s v0.21.0 lead scenes: drive and doubler on in A2/A3 only" % k)
    rows = page.locator("#view .elist > li").count()
    ok(rows == len(R["HYSTERIA"]["blocks"]), "entry sheet lists every block (%d)" % rows)
    sc = page.locator("#view table").first.locator("tbody tr").count()
    ok(sc == len(R["HYSTERIA"]["scenes"]), "entry sheet lists every scene (%d)" % sc)
    ok("8X10 BLUE LINE" in v and "638" in v, "entry sheet shows the B cab and the 638 ms delay")
    # Korean status names; the last rig opened is on the home screen (the accessory bar is gone in v0.4.1)
    go(page, "#rig--ASSASSIN")
    ok("실기 확인 필요" in page.inner_text("#view") and "HARDWARE TEST REQUIRED" not in page.inner_text("#view"), "status names read in Korean")
    go(page, "#home")
    ok("Assassin" in page.inner_text(".nowrig") and page.locator('.nowrig a[href="#play--ASSASSIN"]').count() == 1, "home shows the last rig and its stage view")
    ok(page.locator("#acc").count() == 0, "no accessory bar")
    # v0.23.2: the scene board shows the lowered lead target
    open_scene(page, "YOU", "A3 LEAD")
    ok("+3 dB" in page.inner_text(".boardstat") and "+5 dB" not in page.inner_text(".boardstat"),
       "YOU A3 LEAD board shows the +3 dB target (%r)" % page.inner_text(".boardstat"))


def w13(browser, kw, R):
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    # UI-03 one tap selects without redrawing the slot, a second tap opens the block (index + time, not element identity)
    dv_reset(page, "HYSTERIA")
    page.evaluate("() => { document.querySelector('[data-dslot=\"1\"]').__mark = 1; }")
    page.locator('[data-dslot="1"]').click()
    ok(dv(page)["ui"]["sel"] == 1 and page.evaluate("() => document.querySelector('[data-dslot=\"1\"]').__mark === 1"), "UI-03 first tap selects in place")
    ok(page.locator('#dvselbar [data-dv="onoff"]').count() == 1, "UI-03 On/Off appears after one tap")
    page.locator('[data-dslot="1"]').click()
    ok(dv(page)["ui"]["scr"] == "block", "UI-03 second tap opens block settings")
    dvc(page, "back")
    # UI-13 scene keeps the rig, On/Off has no asterisk, deleting a block does; another rig asks; discard restores
    fs_press(page, 2)
    d = dv(page)
    ok(d["scene"] == "A2 CHORUS" and d["cur"]["id"] == "HYSTERIA" and not d["star"], "UI-13 scene change keeps the rig name and no *")
    page.locator('[data-dslot="7"]').click()
    dvc(page, "onoff")
    ok(not dv(page)["star"] and dv(page)["changed"], "UI-13 On/Off: changed but no *")
    page.wait_for_timeout(450)
    page.locator('[data-dslot="7"]').click()
    page.locator('[data-dslot="7"]').click()
    ok(dv(page)["ui"]["scr"] == "block", "block settings for slot 8")
    dvc(page, "bdel")
    d = dv(page)
    ok(d["star"] and d["cur"]["slots"][7] is None and "*" in page.inner_text(".s-name"), "UI-13 block delete shows *")
    combo(page, "23")
    ok((dv(page)["ui"].get("dlg") or {}).get("t") == "unsaved", "UI-13 * + next rig -> Cancel/Save New Rig/Save/Discard")
    dvc(page, "dlg", "cancel")
    ok(dv(page)["cur"]["id"] == "HYSTERIA" and dv(page)["star"], "Cancel stays")
    combo(page, "23")
    dvc(page, "dlg", "discard")
    ok(dv(page)["cur"]["id"] == "MOTP", "Discard loads the next rig (MOTP)")
    combo(page, "12")
    d = dv(page)
    ok(d["cur"]["id"] == "HYSTERIA" and d["cur"]["slots"][7] is not None and d["scene"] == "A1 RIFF" and not d["star"], "UI-13 back to HYSTERIA: saved state, block back, saved scene")
    # UI-10 Bank A/B; Momnt keeps the block on only while held and drops the hold function
    dvc(page, "hwmenu")
    dvc(page, "hw")
    dvc(page, "fsbox", "1")
    u = [x for x in dv(page)["cur"]["slots"] if x and x["name"] == "Tape Echo"][0]["u"]
    dvc(page, "pickb", u)
    dvc(page, "pickp", "On")
    dvc(page, "fsmode", "1")
    ok(dv(page)["cur"]["fs"]["A"][1]["mode"] == "Momnt" and dv(page)["star"], "UI-10 FS2 = Tape Echo Momnt (Hardware Assign change -> *)")
    dvc(page, "back")
    b = page.locator('[data-dfs="2"]')
    b.evaluate("el => el.scrollIntoView({block: 'center'})")
    bb = b.bounding_box()
    page.mouse.move(bb["x"] + bb["width"] / 2, bb["y"] + 20)
    page.mouse.down()
    page.wait_for_timeout(1200)
    d = dv(page)
    i = [k for k, x in enumerate(d["cur"]["slots"]) if x and x["u"] == u][0]
    ok(d["cur"]["slots"][i]["on"] and d["bank"] == "A", "UI-10 Momnt: on while held, no Bank A/B hold")
    page.mouse.up()
    page.wait_for_timeout(60)
    ok(not dv(page)["cur"]["slots"][i]["on"], "UI-10 Momnt: off on release")
    combo(page, "23")
    dvc(page, "dlg", "discard")
    # UI-11 the same FS2 press in Stomp, Rig, Hybrid and Setlist modes
    dv_reset(page, "HYSTERIA")
    fs_press(page, 2)
    r_stomp = dv(page)["scene"]
    fs_press(page, 1, 1150)
    ok(dv(page)["ui"]["mode"] == 1, "UI-11 FS1 hold opens the mode selection")
    fs_press(page, 2)
    ok(dv(page)["mode"] == "rig", "UI-11 FS2 -> Rig mode")
    fs_press(page, 2)
    r_rig = dv(page)["cur"]["id"]
    fs_press(page, 1, 1150)
    fs_press(page, 3)
    fs_press(page, 1)
    ok(dv(page)["mode"] == "hybrid", "UI-11 FS1 hold, FS3, FS1 -> Hybrid")
    fs_press(page, 2)
    r_hyb = dv(page)["cur"]["id"]
    fs_press(page, 1, 1150)
    fs_press(page, 2, 1150)
    ok(dv(page)["mode"] == "setlist", "UI-11 FS1 hold, FS2 hold -> Setlist")
    s0 = dv(page)["setShown"]
    fs_press(page, 2)
    r_set = dv(page)["setShown"]
    ok(r_stomp == "A2 CHORUS" and r_rig == "ASSASSIN" and r_hyb == "ANNIE" and r_set != s0, "UI-11 FS2: scene %s / rig %s / previous rig %s / setlist %s" % (r_stomp, r_rig, r_hyb, r_set))
    fs_press(page, 1)
    ok(dv(page)["list"] == 1 and dv(page)["mode"] == "rig" and any(t["ref"] == "H-36" for t in dv(page)["trace"][:12]), "setlist entered (H-36 marks the mode after entering)")
    fs_press(page, 2)
    ok(traced(page, "[Empty]"), "[Empty] slot in Rig mode does nothing (S01 4.9)")
    # UI-12 No Change: the result of C depends on the scene before it
    dv_reset(page, "HYSTERIA")
    st = R["HYSTERIA"]["scenes"]
    diff = [k for k in st["A1 RIFF"] if k.isdigit() and st["A1 RIFF"][k] in "OX" and st["A2 CHORUS"].get(k) in "OX" and st["A1 RIFF"][k] != st["A2 CHORUS"][k]]
    k = diff[0]
    dvc(page, "hwmenu")
    dvc(page, "hw")
    dvc(page, "scedit", "2")
    for _ in range(3):
        if (dv(page)["cur"]["scenes"][2]["st"].get("b" + k)) == "-":
            break
        dvc(page, "scst", "b" + k)
    ok(dv(page)["cur"]["scenes"][2]["st"]["b" + k] == "-", "slot %s set to No Change in A3" % k)
    dvc(page, "back")
    dvc(page, "back")
    fs_press(page, 1)
    fs_press(page, 3)
    v1 = dv(page)["cur"]["slots"][int(k) - 1]["on"]
    fs_press(page, 2)
    fs_press(page, 3)
    v2 = dv(page)["cur"]["slots"][int(k) - 1]["on"]
    ok(v1 != v2 and traced(page, "No Change"), "UI-12 A1->A3 and A2->A3 differ for the No Change block")
    combo(page, "23")
    dvc(page, "dlg", "discard")
    # UI-07 EXP modes: Classic 1, Advanced 4, Auto-Engage 2; editing side is not the active side
    dv_reset(page, "HYSTERIA")
    dvc(page, "hwmenu")
    dvc(page, "hw")
    n_on = lambda: page.locator('[data-dv="expbox"]:not([disabled])').count()
    ok(n_on() == 2, "UI-07 Auto-Engage: 2 boxes")
    dvc(page, "expmode")
    ok(dv(page)["cur"]["exp"]["mode"] == "Classic" and n_on() == 1, "UI-07 Classic: 1 box")
    dvc(page, "expmode")
    ok(n_on() == 4, "UI-07 Advanced: 4 boxes")
    dvc(page, "expedit", "B")
    ok(dv(page)["ui"]["expEdit"] == "B" and dv(page)["expSide"] == "A", "UI-07 editing pedal B while pedal A stays active")
    dvc(page, "back")
    combo(page, "23")
    dvc(page, "dlg", "discard")
    # UI-08 toe switch only at 100 %; UI-04 volume 0 = silence, and where it stops
    dv_reset(page, "LEMON")
    for v, want in ((0, "A"), (50, "A"), (100, "B")):
        pedal(page, v)
        dvc(page, "toe")
        ok(dv(page)["expSide"] == want, "UI-08 toe at %d %% -> pedal %s" % (v, want))
    # v0.23.2: LEMON's volume pedal keeps 40 % at the heel (OUT 70 x 40 % = 28), the pedal alone no longer mutes it
    dv_reset(page, "LEMON")
    pedal(page, 0)
    d = dv(page)
    ok(d["out"]["v"] == 28 and not d["out"]["why"] and "볼륨 블록" not in page.inner_text("#dvstate"),
       "UI-04 LEMON heel 40 %%: pedal 0 %% keeps OUT %d, no silence reason (%r)" % (d["out"]["v"], d["out"]["why"]))
    # a heel set to 0 on the Hardware Assign RANGE (as a user may on the device) still gives silence and its reason
    dvc(page, "hwmenu")
    dvc(page, "hw")
    dvc(page, "exprng")
    dvc(page, "rngsel", "0", "heel")
    for _ in range(8):
        dvc(page, "rngadj", "-5")
    ok(dv(page)["cur"]["exp"]["A"]["t"][0]["heel"] == 0, "UI-04 RANGE heel 40 -> 0 in eight -5 steps")
    dvc(page, "back")
    pedal(page, 50)
    pedal(page, 0)
    d = dv(page)
    ok(d["out"]["v"] == 0 and "볼륨" in d["out"]["why"] and "볼륨" in page.inner_text("#dvstate"), "UI-04 volume pedal 0 % with heel 0: OUT 0 and the reason shown")
    go(page, "#dev--conn")
    ok("Rig 블록" in page.inner_text(".chainx li.stop"), "UI-04 signal trace stops at the rig's volume block, before MAIN/cable")
    go(page, "#dev")
    dvc(page, "menu")
    dvc(page, "menugo", "global")
    dvc(page, "gset", "tuner0", "On")
    dvc(page, "back")
    dvc(page, "back")
    pedal(page, 40)
    pedal(page, 0)
    ok(dv(page)["tuner"]["on"], "UI-04 Engage Tuner when Vol. is at 0% opens the tuner")
    fs_press(page, 3)
    ok(not dv(page)["tuner"]["on"], "tuner FS3 exit")
    dvc(page, "menu")
    dvc(page, "menugo", "global")
    dvc(page, "gset", "tuner0", "Off")
    # UI-05 five paths x 14 slots, MIX join on split paths
    dv_reset(page, "HYSTERIA")
    dvc(page, "plus")
    dvc(page, "newrig")
    for pid, split in (("S", False), ("M343", True), ("M533", True), ("M723", True), ("I", True)):
        dvc(page, "pathmenu")
        dvc(page, "setpath", pid)
        ok(page.locator("#dvpath [data-dslot]").count() == 14 and (page.locator("#dvpath .mix").count() == 1) == split, "UI-05 path %s: 14 slots, MIX %s" % (pid, split))
    ok(any(t["ref"] == "H-37" for t in dv(page)["trace"][:3]), "path change relayout marked H-37")
    # UI-06 tails: rig switch with TAIL on/off, and the four combinations + constraints in the lab
    dv_reset(page, "HYSTERIA")
    dvc(page, "tail")
    combo(page, "23")
    ok(traced(page, "이어짐"), "UI-06 TAIL on: tails continue into the next rig")
    combo(page, "12")
    combo(page, "23")
    ok(traced(page, "끊김"), "UI-06 TAIL off (saved state): tails cut")
    go(page, "#dev--lab--tail")
    def labset(k, key, v):
        labset_any(page, k, key, v)
    labset("tail", "fx", 0)
    ok("H-38" in page.inner_text("#labviz-tail .cur"), "UI-06 rig TAIL on + block Tails off -> hardware check H-38")
    labset("tail", "rig", 0)
    ok("끊김" in page.inner_text("#labviz-tail"), "UI-06 both off -> cut")
    labset("tail", "nam", 1)
    ok("NAM" in page.inner_text("#labviz-tail p:last-of-type"), "UI-06 NAM blocks rig-switch tails")
    labset("tail", "nam", 0)
    labset("tail", "loop", 1)
    ok("FX Loop" in page.inner_text("#labviz-tail p:last-of-type"), "UI-06 FX Loop / USB Audio stop tails")
    # UI-09 Wham: semitones at 0 / 50 / 100 %
    go(page, "#dev--lab--pitch")
    for iv, pos, st_, ratio in ((-24, 50, "−12 반음", "×0.500"), (-12, 100, "−12 반음", "×0.500"), (12, 50, "+6 반음", "×1.414"), (24, 100, "+24 반음", "×4.000"), (24, 0, "0 반음", "×1.000")):
        labset("pitch", "iv", iv)
        labset("pitch", "pos", pos)
        t = page.inner_text("#dvpitch")
        ok(st_ in t and ratio in t, "UI-09 %+d st at %d %% -> %s %s (%r)" % (iv, pos, st_, ratio, t))
    labset("pitch", "par", 1)
    ok("원음과 섞여" in page.inner_text("#labviz-pitch"), "UI-05 pitch on one split path mixes with the dry path")
    # UI-14 BPM 120 -> 500 / 375 / 166.7 ms
    go(page, "#dev--lab--tempo")
    labset("tempo", "bpm", 120)
    cells = {n: page.inner_text('#labviz-tempo [data-note="%s"]' % n) for n in ("1/4", "1/8.", "1/8T")}
    ok(cells == {"1/4": "500 ms", "1/8.": "375 ms", "1/8T": "166.7 ms"}, "UI-14 120 BPM %r" % cells)
    # UI-02 keyboard and reduced motion
    dv_reset(page, "HYSTERIA")
    page.locator('[data-dfs="2"]').focus()
    page.keyboard.press("Enter")
    page.wait_for_timeout(50)
    ok(dv(page)["scene"] == "A2 CHORUS", "UI-02 Enter on FS2 presses it")
    page.keyboard.down("Enter")
    page.wait_for_timeout(1150)
    page.keyboard.up("Enter")
    ok(dv(page)["bank"] == "B", "UI-02 holding Enter for 1 s is a hold")
    page.emulate_media(reduced_motion="reduce")
    ok(page.evaluate("() => getComputedStyle(document.querySelector('.fsw .cap')).transitionDuration") in ("0s", "0s, 0s"), "UI-02 reduced motion: no transitions")
    page.emulate_media(reduced_motion="no-preference")
    # UI-15 references: every check ID the device cites exists; every S01 reference is a section number
    js = open(os.path.join(ROOT, "web", "app.js"), encoding="utf-8").read()
    checks = {it["id"] for g in json.load(open(os.path.join(ROOT, "data", "checks.json"), encoding="utf-8"))["groups"] for it in g["items"]}
    import re as _re
    cited = set(_re.findall(r"'([HXSNM]-\d{2})'", js[js.index("virtual Flex Prime (v0.4.2)"):]))
    ok(cited and cited <= checks, "UI-15 cited checks exist (missing: %s)" % sorted(cited - checks))
    s01 = set(_re.findall(r"'S01 ([0-9.]+)'", js))
    ok(s01 and all(_re.match(r"^[34]\.\d+(\.\d+)?$", x) for x in s01), "UI-15 S01 references are section numbers %s" % sorted(s01)[:5])
    # practice task: P01 is checked step by step and recorded
    go(page, "#dev--task--P01")
    ok(page.locator(".coach li.cur").count() == 1, "P01 coach shown")
    dvc(page, "hwmenu")
    dvc(page, "hw")
    dvc(page, "back")
    ok(page.evaluate("() => window.FLEXAPP.REC().prac.P01 && window.FLEXAPP.REC().prac.P01.st") == "done" and page.locator(".coach.done").count() == 1, "P01 completed and recorded")
    # v0.23.2: P09 runs on LEMON, whose volume heel is now 40 %: step 1 says the rig stays audible at pedal 0 %, the
    # tuner at 0 % is the silence; the practice can still be finished (it asked for OUT 0, which heel 40 never gives)
    dv_reset(page, "LEMON")
    go(page, "#dev--task--P09")
    ok(dv(page)["task"] == "P09" and "힐 40 %" in page.inner_text(".coach") and "Rig 출력 0" not in page.inner_text(".coach"),
       "P09 step 1 names the 40 %% heel (%r)" % page.inner_text(".coach")[:120])
    pedal(page, 50)
    pedal(page, 0)
    ok(dv(page)["tstep"] == 1 and dv(page)["out"]["v"] > 0, "P09 step 1: pedal 0 %% on LEMON leaves OUT %d" % dv(page)["out"]["v"])
    dvc(page, "menu")
    dvc(page, "menugo", "global")
    dvc(page, "gset", "tuner0", "On")
    dvc(page, "back")
    dvc(page, "back")
    pedal(page, 40)
    pedal(page, 0)
    fs_press(page, 3)
    ok(page.evaluate("() => window.FLEXAPP.REC().prac.P09 && window.FLEXAPP.REC().prac.P09.st") == "done",
       "P09 completed on LEMON with heel 40 %% (step %r)" % dv(page)["tstep"])
    dvc(page, "menu")
    dvc(page, "menugo", "global")
    dvc(page, "gset", "tuner0", "Off")
    ok(not errs, "W13 page errors: %s" % errs[:3])
    ctx.close()


def labset_any(page, k, key, v):
    """two-state lab controls are switches (v0.4.1), the rest are sliders"""
    btn = page.locator('[data-lab="%s"][data-k="%s"][data-v="%s"]' % (k, key, v))
    if btn.count():
        btn.first.evaluate("el => el.scrollIntoView({block: 'center'})")
        btn.first.click()
        page.wait_for_timeout(30)
        return
    page.evaluate("a => { const e = document.querySelector('[data-lab=\"' + a[0] + '\"][data-k=\"' + a[1] + '\"]'); e.value = a[2]; e.dispatchEvent(new Event('input', {bubbles: true})); }", [k, key, v])


def w14(browser, kw, R):
    """v0.4.1: GPT review C01-C24 counter-examples and the new device views (D04-D07)"""
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    # C01: a deleted measurement does not come back from an older backup
    go(page, "#diag--item--E04")
    page.fill("#m-s6", "-10")
    page.locator('[data-maddr="E04"]').click()
    page.wait_for_timeout(50)
    ok(len(page.evaluate("() => window.FLEXAPP.REC().diag.E04 || []")) == 1, "C01 measurement added")
    go(page, "#diag--records")
    page.locator('[data-export="json"]').click()
    backup = page.input_value("#exportbox")
    go(page, "#diag--item--E04")
    page.locator('[data-mdel="E04"]').first.click()
    page.wait_for_timeout(50)
    go(page, "#diag--records")
    page.fill("#importbox", backup)
    page.locator("[data-importtxt]").click()
    page.wait_for_timeout(80)
    ok(not page.evaluate("() => window.FLEXAPP.REC().diag.E04"), "C01 deleted measurement stays deleted after importing the older backup")
    # C04: same time, different content -> the same winner whichever phone merges first
    rec = page.evaluate("() => window.FLEXAPP.REC()")
    rec["chk"]["H-02"] = {"st": "pass", "t": "2026-12-01 10:00:00"}
    page.fill("#importbox", json.dumps({"app": "flexrig", "data": rec}, ensure_ascii=False))
    page.locator("[data-importtxt]").click()
    rec["chk"]["H-02"] = {"st": "fail", "t": "2026-12-01 10:00:00"}
    page.fill("#importbox", json.dumps({"app": "flexrig", "data": rec}, ensure_ascii=False))
    page.locator("[data-importtxt]").click()
    page.wait_for_timeout(50)
    ok(page.evaluate("() => window.FLEXAPP.REC().chk['H-02'].st") == "pass", "C04 tie: pass then fail keeps pass (the same rule as fail then pass in W5)")
    # C05: before/after only between the same pick-up, path and THR position
    two = {"app": "flexrig", "data": {"v": 3, "diag": {"E03": [{"t": "2026-12-02 10:00:00", "stage": "조정 전", "s6": "-10", "pick": "넥"}, {"t": "2026-12-02 10:10:00", "stage": "조정 후", "s6": "-16", "pick": "브릿지"}]}}}
    page.fill("#importbox", json.dumps(two, ensure_ascii=False))
    page.locator("[data-importtxt]").click()
    go(page, "#diag--item--E03")
    ok(page.locator('[data-diff="0"]').count() == 1 and "비교하지 않음" in page.inner_text('[data-diff="0"]'), "C05 different pick-ups: not compared")
    go(page, "#diag--records")
    two["data"]["diag"]["E03"].append({"t": "2026-12-02 10:20:00", "stage": "조정 후", "s6": "-15", "pick": "넥"})
    page.fill("#importbox", json.dumps(two, ensure_ascii=False))
    page.locator("[data-importtxt]").click()
    go(page, "#diag--item--E03")
    ok(page.locator('[data-diff="1"]').count() == 1 and "같은 조건" in page.inner_text('[data-diff="1"]'), "C05 same condition (넥): compared")
    # C06 / C07: Advanced Block values and the block's own Tails reach the device
    go(page, "#dev--HYSTERIA")
    d = dv(page)
    sd = [x for x in d["cur"]["slots"] if x and x["name"] == "Stereo Doubler"][0]
    ok(sd["adv"]["og"] == -1, "C06 Stereo Doubler Output Gain −1 dB from the rig design")
    page.locator('[data-dslot="7"]').click()
    ok("읽은 값" in page.inner_text("#dvctx") and "블록" in page.inner_text("#dvctx"), "C14 the principle picture beside the device reads the selected block's values")
    page.wait_for_timeout(450)
    tails_false = [b["slot"] for b in R["HYSTERIA"]["blocks"] if (b.get("params") or {}).get("Tails") is False]
    ok(tails_false and all(d["cur"]["slots"][s - 1]["tails"] is False for s in tails_false), "C07 block Tails false kept (slots %s)" % tails_false)
    # D04/D05: three views of one state; the signal graph shows what the scene changed and what it left
    dvc(page, "view", "sig")
    nblk = len([x for x in d["cur"]["slots"] if x])
    ok(page.locator(".sg-n").count() == nblk and dv(page)["view"] == "sig", "signal view: one node per block (%d)" % nblk)
    fs_press(page, 2)
    st = R["HYSTERIA"]["scenes"]
    changed = [k for k in st["A1 RIFF"] if k.isdigit() and st["A1 RIFF"][k] in "OX" and st["A2 CHORUS"].get(k) in "OX" and st["A1 RIFF"][k] != st["A2 CHORUS"][k]]
    ok(page.locator(".sg-n.chg").count() == len(changed) and set(dv(page)["diff"]["on"] + dv(page)["diff"]["off"]) == {"b" + k for k in changed}, "scene diff A1 -> A2 highlights only %s" % changed)
    nc = [k for k in st["A2 CHORUS"] if k.isdigit() and st["A2 CHORUS"][k] == "-"]
    ok(page.locator(".sg-n.nc").count() == len(nc), "No Change nodes dotted (%d)" % len(nc))
    ok(page.locator(".sg-mx tbody tr").count() == nblk and page.locator(".sg-mx th.cur").count() == 1, "scene matrix: blocks x scenes, current column marked")
    ok("짧게" in page.inner_text("#dvfstl li >> nth=0"), "footswitch timeline: short press drawn")
    fs_press(page, 3, 1150)
    ok("길게" in page.inner_text("#dvfstl li >> nth=0"), "footswitch timeline: hold drawn")
    fs_press(page, 3)
    dvc(page, "signode", "6")
    dvc(page, "signode", "6")
    ok(dv(page)["ui"]["scr"] == "block" and page.locator("#dvscr .s-hd").count() == 1, "signal view: double tap opens the block screen on the touchscreen")
    dvc(page, "back")
    ok(page.locator(".sg").count() == 1, "back to the main screen shows the graph again")
    dvc(page, "view", "scr")
    ok(page.locator("#dvfp.v-scr #dvpath").count() == 1, "screen view: the touchscreen")
    dvc(page, "view", "dev")
    # C09: Advanced — the side left behind holds its target at the maximum
    dv_reset(page, "LEMON")
    lem = dv(page)
    ok(lem["cur"]["exp"]["mode"] == "Advanced" and lem["expSide"] == "A", "LEMON pedal is Advanced, side A")
    pedal(page, 100)
    dvc(page, "toe")
    held = dv(page)["held"]
    ok(held and held[0]["v"] == 100 and held[0]["side"] == "A" and dv(page)["expSide"] == "B", "C09 Advanced: pedal A target held at its maximum after the toe switch (%s)" % held[:1])
    # C08: save keeps the scene and the pedal side as the saved state
    dv_reset(page, "LEMON")
    fs_press(page, 2)
    pedal(page, 100)
    dvc(page, "toe")
    sc2, side2 = dv(page)["scene"], dv(page)["expSide"]
    dvc(page, "savemenu")
    dvc(page, "save")
    combo(page, "23")
    combo(page, "12")
    d = dv(page)
    ok(d["cur"]["id"] == "LEMON" and d["scene"] == sc2 and d["expSide"] == side2 == "B", "C08 saved scene %s and pedal %s come back on load" % (sc2, side2))
    # C17: replacing a block drops pedal targets whose parameter is gone
    dv_reset(page, "HYSTERIA")
    page.locator('[data-dslot="0"]').click()
    page.locator('[data-dslot="0"]').click()
    dvc(page, "modelpick")
    dvc(page, "addmodel", "Octaves")
    ok(not dv(page)["cur"]["exp"]["A"]["t"] and traced(page, "Pitch"), "C17 Chord Wham -> Octaves drops the pedal A Pitch target")
    combo(page, "23")
    dvc(page, "dlg", "discard")
    # C10: a stereo-named block that is off -> STEREO? (not decided)
    dv_reset(page, "HYSTERIA")
    dvc(page, "plus")
    dvc(page, "newrig")
    page.locator('[data-dslot="0"]').click()
    dvc(page, "addsec", "DELAY")
    dvc(page, "addmodel", "STEREO DOUBLER")
    ok(dv(page)["stereo"]["st"] is True, "C10 Stereo Doubler on: STEREO")
    page.wait_for_timeout(450)
    page.locator('[data-dslot="0"]').click()
    page.locator('[data-dslot="0"]').click()
    ok(dv(page)["ui"]["scr"] == "block" and "개념값" in page.inner_text("#dvscr"), "C15 a block added from the list marks values whose device default is unknown")
    dvc(page, "back")
    page.wait_for_timeout(450)
    page.locator('[data-dslot="0"]').click()
    dvc(page, "onoff")
    ok(dv(page)["stereo"]["st"] is None and "STEREO?" in page.inner_text(".dvst"), "C10 Stereo Doubler off: STEREO? (undecided) in the status panel (v0.5.3: not on the drawn screen)")
    # C11: MAIN 0 -> rig output still 70 %, what you hear is silent, and why
    page.evaluate("() => { const e = document.getElementById('dvmain'); e.value = 0; e.dispatchEvent(new Event('input', {bubbles: true})); }")
    o = dv(page)["out"]
    ok(o["v"] > 0 and o["ear"] == 0 and "MAIN" in o["earWhy"], "C11 MAIN 0: rig output %d %%, heard 0 (%s)" % (o["v"], o["earWhy"]))
    page.evaluate("() => { const e = document.getElementById('dvmain'); e.value = 6; e.dispatchEvent(new Event('input', {bubbles: true})); }")
    # C12: starting a practice on another rig asks before dropping edits
    ok(dv(page)["star"], "new rig with a block has *")
    go(page, "#dev--task--P06")
    ok((dv(page)["ui"].get("dlg") or {}).get("t") == "unsaved" and dv(page)["task"] is None, "C12 P06 with * asks first, task not started")
    dvc(page, "dlg", "cancel")
    ok(dv(page)["cur"]["id"] != "LEMON" and dv(page)["star"], "C12 Cancel keeps the edit")
    # C19: a step already true when the task starts needs an action first
    dv_reset(page, "LEMON")
    fs_press(page, 3)
    go(page, "#dev--task--P06")
    ok(dv(page)["task"] == "P06" and dv(page)["tstep"] == 0, "C19 P06 step 1 not ticked by the state alone")
    ok(page.locator(".spot").count() == 1, "D07 spotlight on the control of the current step")
    fs_press(page, 3)
    fs_press(page, 2)
    ok(dv(page)["tstep"] >= 1, "C19 step ticks after an action")
    dvc(page, "coachstop")
    # RANGE on the Hardware Assign screen; units in the pedal readout (C16)
    dv_reset(page, "HYSTERIA")
    dvc(page, "hwmenu")
    dvc(page, "hw")
    dvc(page, "exprng")
    h0 = dv(page)["cur"]["exp"]["A"]["t"][0]["heel"]
    dvc(page, "rngsel", "0", "heel")
    dvc(page, "rngadj", "5")
    ok(dv(page)["cur"]["exp"]["A"]["t"][0]["heel"] == min(100, h0 + 5) and dv(page)["star"], "RANGE heel %d -> %d with *" % (h0, h0 + 5))
    ok(page.locator(".rngbar").count() >= 1, "Hardware Assign draws the heel-toe range")
    dvc(page, "back")
    ok("눈금" in page.inner_text("#dvstate") or "%" in page.inner_text("#dvstate"), "C16 pedal readout names the scale")
    combo(page, "23")
    dvc(page, "dlg", "discard")
    # MIDI lab (V42): incoming CC drives the same device
    dv_reset(page, "HYSTERIA")
    go(page, "#dev--lab--midi")
    dvc(page, "midi", "22", "127")
    ok(dv(page)["scene"] == "A2 CHORUS" and any(t["ref"] == "H-11" for t in dv(page)["trace"][:6]), "MIDI CC#22 -> scene A2 (mapping marked H-11)")
    dvc(page, "midi", "20", "127")
    ok(dv(page)["bank"] == "B", "MIDI CC#20 -> Bank B")
    dvc(page, "midi", "24", "127")
    ok(dv(page)["scene"] == "B1 BASS RIFF", "MIDI CC#24 -> B1")
    dvc(page, "midi", "92", "127")
    ok(dv(page)["tuner"]["on"], "MIDI CC#92 opens the tuner")
    dvc(page, "midi", "92", "127")
    ok(not dv(page)["tuner"]["on"], "MIDI CC#92 again closes it")
    b1 = dv(page)["cur"]["slots"][1]["on"]
    dvc(page, "midi", "76", "127")
    ok(dv(page)["cur"]["slots"][1]["on"] != b1, "MIDI CC#76 toggles block 2")
    dvc(page, "midi", "51", "127")
    page.wait_for_timeout(1150)
    t3 = dv(page)["tuner"]["on"]
    dvc(page, "midi", "51", "0")
    ok(t3 and "CC#51" in page.inner_text(".mflow li >> nth=0"), "MIDI CC#51 127 without 0 -> FS3 hold function (Tuner)")
    dvc(page, "midi", "92", "127")
    ok(not dv(page)["tuner"]["on"], "MIDI CC#92 closes the tuner the hold opened")
    page.evaluate("() => { const e = document.getElementById('dvmidi1'); e.value = 64; e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); }")
    ok(dv(page)["expPos"] == 50, "MIDI CC#1 64 -> pedal 50 %")
    # TAIL timeline: event switch and the 2x2
    go(page, "#dev--lab--tail")
    lab = lambda: page.get_attribute("#labviz-tail svg", "aria-label") or ""
    ok("블록 Off" in lab() and "이어짐" in lab(), "TAIL timeline: block Off, tails continue (%s)" % lab())
    labset_any(page, "tail", "ev", 1)
    ok("Rig 전환" in lab(), "TAIL timeline: rig change event (%s)" % lab())
    labset_any(page, "tail", "nam", 1)
    ok("NAM" in page.inner_text("#labviz-tail p:last-of-type"), "TAIL + NAM on rig change: cut")
    # manual map and anchored evidence links
    go(page, "#learn--map")
    rows = page.locator(".mmap li").count()
    ok(rows >= 45, "manual map lists the S01 sections (%d)" % rows)
    ok(page.locator(".mmap .badge").count() == rows, "every section has a status")
    go(page, "#dev--HYSTERIA")
    dvc(page, "hwmenu")
    dvc(page, "hw")
    a = page.locator('#dvscr a.ev-o[data-a]').first
    ok(a.count() == 1 and a.get_attribute("data-a"), "evidence tag opens the 07 section (data-a %s)" % (a.get_attribute("data-a") if a.count() else None))
    dvc(page, "back")
    # home: purpose first
    go(page, "#home")
    # v0.24.0 home redesign: six task tiles; Wham (P08) is in the 가상 기기 > 실습 list, two taps from home
    ok(page.locator(".goals a").count() == 6 and page.locator('.goals a[href="#dev"]').count() == 1, "home starts with 6 task tiles (가상 기기 -> #dev)")
    go(page, "#dev--tasks")
    ok(page.locator('#view [data-dv="task"][data-a="P08"]').count() == 1, "Wham practice P08 in the 가상 기기 실습 list")
    go(page, "#home")
    ok(page.locator("#acc").count() == 0 and page.locator(".devhero").count() == 0, "no accessory bar, no hero card")
    # C13: a saved virtual rig survives a reload; export -> wipe -> import
    dv_reset(page, "MOTP")
    page.locator('[data-dslot="0"]').click()
    page.locator('[data-dslot="0"]').click()
    dvc(page, "bdel")
    dvc(page, "savemenu")
    dvc(page, "save")
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#dev--MOTP")
    ok(dv(page)["cur"]["id"] == "MOTP" and dv(page)["cur"]["slots"][0] is None, "C13 saved virtual rig kept after reload")
    page.locator('[data-dv="rigname"]').focus()
    page.keyboard.press("ArrowDown")
    page.wait_for_timeout(60)
    page.locator("details.s-xio").evaluate("el => el.open = true")
    blob = page.input_value("#dvxio")
    dvc(page, "devwipe")
    page.locator("details.s-xio").evaluate("el => el.open = true")
    dvc(page, "devwipe")
    go(page, "#dev--MOTP")
    ok(dv(page)["cur"]["slots"][0] is not None, "C13 wipe restores the design")
    page.locator('[data-dv="rigname"]').focus()
    page.keyboard.press("ArrowDown")
    page.wait_for_timeout(60)
    page.locator("details.s-xio").evaluate("el => el.open = true")
    page.fill("#dvxio", blob)
    dvc(page, "dvimp")
    d = dv(page)
    ok(d["cur"]["name"].endswith("(가져옴)") and d["cur"]["slots"][0] is None, "C13 pasted virtual rig imported as a new rig")
    # C18 (rule changed in v0.23.2, GPT review v0.2.0 U01): the virtual device's global settings stay with the virtual
    # device; the rig's cues follow the design until the unit's own settings are picked in 장비 상태 (W30 U01)
    go(page, "#dev--HYSTERIA")
    dvc(page, "menu")
    dvc(page, "menugo", "global")
    dvc(page, "gset", "fs2", "Looper")
    go(page, "#rig--HYSTERIA--cue")
    v = page.inner_text("#view")
    ok("스위치 안내 기준" not in v and "FS2 길게 Looper" not in v, "C18 virtual FS2 hold = Looper does not change the rig's cues (%r)" % v[v.find("스위치"):][:120])
    go(page, "#dev--HYSTERIA")
    ok(dv(page)["ui"]["scr"] == "global", "the device is still on Global Settings after the detour")
    dvc(page, "gset", "fs2", "Bank A/B")
    dvc(page, "back")
    dvc(page, "back")
    ok(not errs, "W14 page errors: %s" % errs[:3])
    ctx.close()
    # C03: v0.2 checks can be brought in again after a v0.3 migration that missed them; filled only where empty
    ctx = browser.new_context(**kw)
    ctx.add_init_script("try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('flexrig.v1', %s);localStorage.setItem('flexrig.v3', %s)}}catch(e){}"
                        % (json.dumps(json.dumps({"checks": {"H-04": 1, "H-26": 1}})), json.dumps(json.dumps({"v": 3, "chk": {"H-26": {"st": "fail", "t": "2026-12-01 10:00:00"}}}))))
    page = ctx.new_page()
    page.goto(URL)
    go(page, "#diag--records")
    ok(page.locator("[data-v1import]").count() == 1, "C03 re-import offered while flexrig.v1 is still there")
    page.locator("[data-v1import]").click()
    page.wait_for_timeout(80)
    rec = page.evaluate("() => window.FLEXAPP.REC()")
    ok(rec["chk"]["H-04"]["st"] == "done1" and rec["chk"]["H-26"]["st"] == "fail" and "1건" in page.inner_text("#importmsg"), "C03 H-04 filled, the newer H-26 result kept (%r)" % page.inner_text("#importmsg"))
    ctx.close()


def tab_sample():
    """8 bars at 120 BPM (2 s a bar): Intro 2, Verse 4, Chorus 2; Lead and Rhythm."""
    def bars(fret):
        out = []
        for i, sec in enumerate(["Intro", "Intro", "Verse", "Verse", "Verse", "Verse", "Chorus", "Chorus"]):
            out.append({"measure": i + 1, "section": sec, "chords": [{"label": "E", "offset_eighths": 0}],
                        "events": [{"duration_eighths": 2, "notes": [{"string": 6, "fret": fret}]} for _ in range(4)]})
        return out
    return {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"Lead": bars(7), "Rhythm": bars(0)}}


def w15(browser, kw, R):
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab")
    songs_n = len([x for x in json.load(open(os.path.join(ROOT, "data", "songs.json"), encoding="utf-8"))["songs"] if x.get("kind", "song") == "song"])
    n = page.locator(".setlist li").count()
    ok(n == songs_n, "W15 tab list: %d songs (expected %d)" % (n, songs_n))
    ok(page.locator('#view a[href="#learn--sound"]').count() == 1, "W15 tab list links the sound guide")
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    ok(page.evaluate("document.body.classList.contains('tabmode')"), "W15 tab page is full screen")
    ok(page.locator(".tabp .tp-dev").count() == 1, "W15 loader links the device Practice Tool guide")
    page.set_input_files("#tpjson", files=[{"name": "bad.json", "mimeType": "application/json", "buffer": b'{"foo": 1}'}])
    page.wait_for_timeout(300)
    ok("tracks" in page.inner_text("#tpmsg"), "W15 bad JSON message: %r" % page.inner_text("#tpmsg"))
    data = json.dumps(tab_sample()).encode("utf-8")
    page.set_input_files("#tpjson", files=[{"name": "sample.json", "mimeType": "application/json", "buffer": data}])
    page.wait_for_selector(".tp-m", timeout=5000)
    ok(page.locator(".tp-m").count() == 8, "W15 bars drawn: %d" % page.locator(".tp-m").count())
    secs = page.locator(".tp-secs [data-tp=sec]").all_inner_texts()
    ok(secs == ["인트로", "벌스", "후렴"], "W15 section chips: %s" % secs)
    ok(page.locator(".tp-trk [data-tp=track]").count() == 2, "W15 lead/rhythm toggle")
    page.click("[data-tp=play]")
    page.wait_for_timeout(900)
    ok("준비" in page.inner_text("[data-tp=play]") and page.inner_text("#tppos").startswith(("♩", "1/")),
       "W15 one bar of count-in before the tab moves: %r" % page.inner_text("[data-tp=play]"))
    page.wait_for_timeout(3700)
    pos = page.inner_text("#tppos")
    ok(pos.startswith("2/8마디"), "W15 playing moves to bar 2 after the 2 s count-in + 2.5 s at 120 BPM: %r" % pos)
    ok("멈춤" in page.inner_text("[data-tp=play]"), "W15 play button turns into pause")
    ok(page.locator(".tp-m .cur[visibility=visible]").count() == 1, "W15 one visible cursor")
    page.click("[data-tp=sec][data-a='2']")
    page.wait_for_timeout(200)
    pos = page.inner_text("#tppos")
    ok(pos.startswith("7/8마디 · 후렴"), "W15 chorus chip jumps to bar 7: %r" % pos)
    ok(page.locator(".tp-secs .now").inner_text() == "후렴", "W15 current section chip marked")
    page.click("[data-tp=loop]")
    page.wait_for_timeout(100)
    ok(page.get_attribute("[data-tp=loop]", "aria-pressed") == "true" and page.inner_text("[data-tp=loop]") == "구간 반복",
       "W15 loop button pressed with a short label: %r" % page.inner_text("[data-tp=loop]"))
    page.wait_for_timeout(4600)
    pos = page.inner_text("#tppos")
    ok(pos.startswith(("7/", "8/")), "W15 loop stays in the chorus: %r" % pos)
    page.click("[data-tp=speed]")
    ok(page.inner_text("[data-tp=speed]") == "속도 90%", "W15 speed cycles: %r" % page.inner_text("[data-tp=speed]"))
    page.click("[data-tp=track][data-a=Rhythm]")
    page.wait_for_timeout(200)
    ok(page.get_attribute("[data-tp=track][data-a=Rhythm]", "aria-pressed") == "true", "W15 rhythm track selected")
    ok(page.locator(".tp-m").count() == 8, "W15 rhythm bars drawn")
    page.click("[data-tp=play]")
    page.click("[data-tp=loop]")
    page.click("[data-tp=seek][data-a='7']")
    page.wait_for_timeout(100)
    ok(page.inner_text("#tppos").startswith("8/8마디"), "W15 tap a bar to start there (%r)" % page.inner_text("#tppos"))
    page.keyboard.press("ArrowLeft")
    page.wait_for_timeout(150)
    ok(page.inner_text("#tppos").startswith("7/8마디"), "W15 page-turner left: back to the section start (%r)" % page.inner_text("#tppos"))
    page.keyboard.press("ArrowLeft")
    page.keyboard.press("ArrowLeft")
    page.wait_for_timeout(150)
    ok(page.inner_text("#tppos").startswith("1/8마디"), "W15 page-turner left again: previous sections (%r)" % page.inner_text("#tppos"))
    page.keyboard.press("PageDown")
    page.wait_for_timeout(150)
    ok(page.inner_text("#tppos").startswith("3/8마디 · 벌스"), "W15 page-turner right: next section (%r)" % page.inner_text("#tppos"))
    page.set_viewport_size({"width": 320, "height": 640})
    page.wait_for_timeout(150)
    sw = page.evaluate("() => Math.max(document.documentElement.scrollWidth, document.querySelector('.tp-ctl').scrollWidth)")
    ok(sw <= 321, "W15 320 px: player controls fit (%d)" % sw)
    small = page.evaluate("""() => Array.from(document.querySelectorAll('#tabp button, #tabp a')).filter(e => {
        const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && !e.closest('.tp-body') && (r.height < 44 || r.width < 44); }).map(e => e.innerText.slice(0, 20))""")
    ok(not small, "W15 320 px: player controls at least 44 px %s" % small[:3])
    page.set_viewport_size({"width": 390, "height": 844})
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.click("[data-tp=count]")
    ok(page.evaluate("JSON.parse(localStorage.getItem('flexrig.tp') || '{}').count") is False, "W15 count-in switch saved")
    page.click("[data-tp=count]")
    page.keyboard.press("Escape")
    go(page, "#home")
    ok(not page.evaluate("document.body.classList.contains('tabmode')"), "W15 full screen ends on leaving")
    page.reload()
    go(page, "#tab--YOU")
    page.wait_for_selector(".tp-m", timeout=5000)
    ok(page.locator(".tp-m").count() == 8, "W15 transcription kept after reload")
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(200)
    page.click("[data-tp=clear]")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    ok(page.locator(".tp-m").count() == 0, "W15 clear returns to the loader")
    go(page, "#learn--sound")
    ok(page.locator("details.snd").count() == 6, "W15 sound guide cards: %d" % page.locator("details.snd").count())
    ok(page.locator("details.snd[open]").count() == 1, "W15 first card open")
    ok(page.locator('details.snd a[href="#tab"]').count() == 1 and page.locator('details.snd a[href="#learn--tut--A04"]').count() == 1,
       "W15 guide links the tab player and A04")
    txt = page.text_content("#view")
    for k in ["Practice Tool", "TONE3000", "ReValver", "IR 2048", "USB Transfer", "ReAmp"]:
        ok(k in txt, "W15 guide mentions %s" % k)
    go(page, "#learn--advanced")
    ok(page.locator('#view a[href="#learn--sound"]').count() == 1, "W15 advanced list starts with the sound guide")
    ok(not errs, "W15 page errors: %s" % errs[:3])
    ctx.close()


def tab_sample_xml():
    """The same 8 bars as tab_sample() as MusicXML with two TAB parts (made up, not a user transcription)."""
    tuning = "".join('<staff-tuning line="%d"><tuning-step>%s</tuning-step><tuning-octave>%d</tuning-octave></staff-tuning>' % (i + 1, st, o)
                     for i, (st, o) in enumerate([("E", 2), ("A", 2), ("D", 3), ("G", 3), ("B", 3), ("E", 4)]))
    def part(pid, fret):
        bars = []
        for m in range(8):
            attrs = ('<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time>'
                     '<clef><sign>TAB</sign><line>5</line></clef><staff-details><staff-lines>6</staff-lines>%s</staff-details></attributes>'
                     '<sound tempo="120"/>' % tuning) if m == 0 else ''
            notes = "".join('<note><pitch><step>E</step><octave>2</octave></pitch><duration>2</duration><type>quarter</type>'
                            '<notations><technical><string>6</string><fret>%d</fret></technical></notations></note>' % fret for _ in range(4))
            bars.append('<measure number="%d">%s%s</measure>' % (m + 1, attrs, notes))
        return '<part id="%s">%s</part>' % (pid, "".join(bars))
    return ('<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list>'
            '<score-part id="P1"><part-name>Lead Guitar</part-name></score-part><score-part id="P2"><part-name>Rhythm Guitar</part-name></score-part>'
            '</part-list>' + part("P1", 7) + part("P2", 0) + '</score-partwise>')


def w16(browser, kw):
    """v0.9.0 tab practice with alphaTab: a zip with JSON + MusicXML renders through web/vendor/alphatab."""
    import io
    import zipfile
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("sample/sample.json", json.dumps(tab_sample()))
        z.writestr("sample/sample.musicxml", tab_sample_xml())
        z.writestr("sample/sample_review.json", "{}")
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs, reqs = [], []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("request", lambda r: reqs.append(r.url))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "sample.zip", "mimeType": "application/zip", "buffer": buf.getvalue()}])
    try:
        page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface > *').length > 0", timeout=15000)
    except Exception:
        pass
    ok(page.locator("#tpat .at-surface > *").count() > 0, "W16 alphaTab draws the MusicXML from the zip")
    ok(page.locator(".tp-secs [data-tp=sec]").count() == 3, "W16 sections still come from the JSON")
    page.wait_for_timeout(300)
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    ok("악보: alphaTab" in page.inner_text("#sheet"), "W16 settings name the score engine")
    ok(page.get_attribute("[data-tp=std]", "aria-pressed") == "false", "W16 standard notation off by default")
    page.keyboard.press("Escape")
    page.click("[data-tp=play]")
    page.wait_for_timeout(2600)
    a = page.evaluate("() => { var c = document.getElementById('tpcur'); return c && !c.hidden ? parseFloat(c.style.left) : null; }")
    page.wait_for_timeout(700)
    b = page.evaluate("() => { var c = document.getElementById('tpcur'); return c && !c.hidden ? parseFloat(c.style.left) : null; }")
    ok(a is not None and b is not None and b != a, "W16 cursor follows the clock over the alphaTab score (%s -> %s)" % (a, b))
    page.click("[data-tp=play]")
    page.click("[data-tp=sec][data-a='2']")
    page.wait_for_timeout(200)
    ok(page.inner_text("#tppos").startswith("7/8마디 · 후렴"), "W16 section jump with alphaTab (%r)" % page.inner_text("#tppos"))
    h1 = page.evaluate("() => document.getElementById('tpat').scrollHeight")
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.click("[data-tp=std]")
    page.keyboard.press("Escape")
    page.wait_for_timeout(1500)
    h2 = page.evaluate("() => document.getElementById('tpat').scrollHeight")
    ok(h2 > h1, "W16 standard notation switch adds staves (%d -> %d)" % (h1, h2))
    page.click("[data-tp=track][data-a=Rhythm]")
    page.wait_for_timeout(1200)
    ok(page.locator("#tpat .at-surface > *").count() > 0 and page.get_attribute("[data-tp=track][data-a=Rhythm]", "aria-pressed") == "true", "W16 rhythm part drawn")
    ok(not [u for u in reqs if not u.startswith(("file:", "data:", "blob:", "about:"))], "W16 no network requests")
    ok(any(u.endswith("vendor/alphatab/alphaTab.min.js") for u in reqs), "W16 library loaded from web/vendor")
    go(page, "#home")
    ok(page.evaluate("typeof alphaTab") == "object", "W16 library stays loaded for the next visit")
    ok(not errs, "W16 page errors: %s" % errs[:3])
    ctx.close()


def w17(browser, kw):
    """v0.10.0 effects course: list, every lesson renders with its demo cards, demo play / A-B / slider, chain page,
    model page link back to its lesson, lessons cover every effect model of the catalogue."""
    G = json.load(open(os.path.join(ROOT, "data", "param_glossary.json"), encoding="utf-8"))
    L = G.get("lessons", {})
    M = json.load(open(os.path.join(ROOT, "data", "flexprime_models.json"), encoding="utf-8"))["models"]
    fx = [m["name"] for m in M if not any(x in m["section"] for x in ("AMP MODELS", "CABS", "CAB MODELS", "CAB MICS", "IMPULSE", "VOCAL"))]
    mapped = [n for c in L.get("order", []) for n in L["cats"][c].get("models", [])]
    ok(not [n for n in fx if n not in mapped], "W17 every effect model sits in one lesson: missing %s" % [n for n in fx if n not in mapped][:5])
    ok(len(mapped) == len(set(mapped)), "W17 no model in two lessons")
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#learn--fx")
    ok(page.locator(".fx-cats li").count() == len(L["order"]), "W17 lesson list shows %d kinds" % len(L["order"]))
    for c in L["order"]:
        go(page, "#learn--fx--" + c)
        n = page.locator(".fx-demo").count()
        ok(n == len(L["cats"][c].get("demo", [])) and n >= 1, "W17 %s: %d demo cards" % (c, n))
        ok(L["cats"][c]["t"] in page.inner_text("#view h2"), "W17 %s title" % c)
    go(page, "#learn--fx--delay")
    page.click("[data-fx=play] >> nth=0")
    page.wait_for_timeout(400)
    ok(page.get_attribute("[data-fx=play] >> nth=0", "aria-pressed") == "true", "W17 demo plays")
    page.click("[data-fx=ab][data-a='0'] >> nth=0")
    ok(page.get_attribute("[data-fx=ab][data-a='0'] >> nth=0", "aria-pressed") == "true", "W17 A/B switch to the dry sound")
    page.locator("[data-fxs] >> nth=0").fill("600")
    page.wait_for_timeout(200)
    page.click("[data-fx=play] >> nth=0")
    ok(page.get_attribute("[data-fx=play] >> nth=0", "aria-pressed") == "false", "W17 demo stops")
    page.click("[data-fx=play] >> nth=0")
    go(page, "#learn--fx--chain")
    ok(page.locator("[data-fx=play][aria-pressed=true]").count() == 0, "W17 leaving the lesson stops the demo")
    ok(page.locator(".fx-part").count() == len(L["chain"]["parts"]), "W17 chain page shows every part")
    ok(page.locator(".fx-split").count() >= 4, "W17 parallel builds drawn as split flows")
    go(page, "#learn--model--k-drive")
    ok(page.locator('#view a[href="#learn--fx--drive"]').count() == 1, "W17 model page links its lesson")
    ok(not errs, "W17 page errors: %s" % errs[:3])
    ctx.close()


AC_SPY = """
(() => {
  const Base = window.AudioContext;
  window.__acMade = 0; window.__forceInterrupted = false;
  class Spy extends Base {
    constructor(o) { super(o); window.__acMade++; }
    get state() { return window.__forceInterrupted ? 'interrupted' : super.state; }
    resume() { return window.__forceInterrupted ? Promise.resolve() : super.resume(); }
  }
  window.AudioContext = Spy; window.webkitAudioContext = Spy;
})();
"""


def silent_wav(seconds, rate=8000):
    import struct
    n = int(seconds * rate)
    return b"RIFF" + struct.pack("<I", 36 + n) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 1, 1, rate, rate, 1, 8) + b"data" + struct.pack("<I", n) + b"\x80" * n


def w18(browser, kw):
    """v0.10.1 iPhone audio rules: no AudioContext before a tap, a stuck 'interrupted' context is replaced on the next
    tap, the silent media keeper runs only while demo sound plays, a song file starts from the chosen section with a
    one-bar pre-roll."""
    ctx = browser.new_context(**kw)
    ctx.add_init_script(AC_SPY)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    for r in ("#home", "#learn--fx--delay", "#tab--YOU", "#learn--fx--reverb"):
        go(page, r)
    page.wait_for_timeout(300)
    ok(page.evaluate("window.__acMade") == 0, "W18 no audio context before a tap (%d)" % page.evaluate("window.__acMade"))
    page.evaluate("window.__forceInterrupted = true")
    page.click("[data-fx=play] >> nth=0")
    page.wait_for_timeout(1700)
    page.click("[data-fx=play] >> nth=0")
    page.click("[data-fx=play] >> nth=0")
    page.evaluate("window.__forceInterrupted = false")
    page.wait_for_timeout(200)
    ok(page.evaluate("window.__acMade") == 2, "W18 a stuck interrupted context is replaced on the next tap (%d)" % page.evaluate("window.__acMade"))
    keeper = "() => Array.from(document.querySelectorAll('audio')).filter(a => a.loop && a.id !== 'tpaudio').map(a => a.paused)"
    ok(page.evaluate(keeper) == [False], "W18 silent media keeper plays with the demo: %s" % page.evaluate(keeper))
    page.click("[data-fx=play] >> nth=0")
    page.wait_for_timeout(100)
    ok(page.evaluate(keeper) == [True], "W18 keeper pauses when the demo stops: %s" % page.evaluate(keeper))
    # song file: section start with pre-roll (8 bars at 120 BPM, 2 s a bar)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "sample.json", "mimeType": "application/json", "buffer": json.dumps(tab_sample()).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.set_input_files("#tpaud2", files=[{"name": "silence.wav", "mimeType": "audio/wav", "buffer": silent_wav(20)}])
    page.wait_for_selector(".tp-m", timeout=5000)
    page.wait_for_timeout(500)
    page.click("[data-tp=sec][data-a='2']")
    page.wait_for_timeout(200)
    page.click("[data-tp=play]")
    page.wait_for_timeout(600)
    ct = page.evaluate("document.getElementById('tpaudio').currentTime")
    ok(9.9 <= ct <= 11.2, "W18 song starts one bar before the chorus (bar 7 = 12 s, at %.2f s)" % ct)
    page.wait_for_timeout(2200)
    ct = page.evaluate("document.getElementById('tpaudio').currentTime")
    pos = page.inner_text("#tppos")
    ok(ct >= 12 and pos.startswith("7/8마디"), "W18 after the pre-roll the song is in the chorus (%.2f s, %r)" % (ct, pos))
    page.click("[data-tp=play]")
    ok(page.evaluate("document.getElementById('tpaudio').paused"), "W18 pause stops the song")
    # pause inside the pre-roll goes back to the section start, not one bar earlier each time
    page.click("[data-tp=sec][data-a='2']")
    page.click("[data-tp=play]")
    page.wait_for_timeout(500)
    page.click("[data-tp=play]")
    page.wait_for_timeout(300)
    ct = page.evaluate("document.getElementById('tpaudio').currentTime")
    ok(11.8 <= ct <= 12.2 and page.inner_text("#tppos").startswith("7/8마디"), "W18 pause in the pre-roll keeps the section start (%.2f s)" % ct)
    # from the very top: clicks first (song waits), then the song starts
    page.click("[data-tp=start]")
    page.click("[data-tp=play]")
    page.wait_for_timeout(600)
    ok(page.evaluate("document.getElementById('tpaudio').paused") and "준비" in page.inner_text("[data-tp=play]"), "W18 count-in from the top: song waits for the clicks")
    page.wait_for_timeout(2300)
    st = page.evaluate("() => { var a = document.getElementById('tpaudio'); return [a.paused, a.currentTime]; }")
    ok(st[0] is False and 0.05 < st[1] < 1.5, "W18 then the song plays from the top (%s)" % st)
    page.click("[data-tp=play]")
    ok(not errs, "W18 page errors: %s" % errs[:3])
    ctx.close()


def w19(browser, kw):
    """v0.10.2 review fixes: C01 clear removes the score, C02 mismatched score not used, C03 seek out of a loop,
    C04 per-bar timeline, C05 transcription checks, C06 storage failure message, C07 tuning from the transcription."""
    import io
    import zipfile

    def zbytes(data, xml):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("s/sample_v0.2.0.json", json.dumps(data))
            z.writestr("s/sample_v0.2.0.musicxml", xml)
        return buf.getvalue()

    def pick(page, files):
        # the loader picker, or "채보 바꾸기" in the settings once a transcription is loaded
        if page.locator("#tpjson").count():
            page.set_input_files("#tpjson", files=files)
        else:
            page.click("[data-tp=sheet]")
            page.wait_for_timeout(150)
            page.set_input_files("#tpjson2", files=files)

    def jfile(page, data, name="sample.json"):
        pick(page, [{"name": name, "mimeType": "application/json", "buffer": json.dumps(data).encode("utf-8")}])

    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    # C05: a bad string number stops the load, an odd bar length is a warning
    bad = tab_sample(); bad["tracks"]["Lead"][2]["events"][0]["notes"][0]["string"] = 9
    jfile(page, bad)
    page.wait_for_timeout(300)
    ok("채보를 쓸 수 없음" in page.inner_text("#tpmsg") and "줄 번호" in page.inner_text("#tpmsg"), "W19 C05 bad string rejected: %r" % page.inner_text("#tpmsg"))
    odd = tab_sample(); odd["tracks"]["Lead"][4]["events"].pop()
    odd["tuning_high_to_low_midi"] = [64, 59, 55, 50, 45, 38]
    jfile(page, odd)
    page.wait_for_selector(".tp-m", timeout=5000)
    ok("박자 합이 맞지 않는 마디 1개" in page.inner_text("#tpmsg"), "W19 C05 odd bar warned: %r" % page.inner_text("#tpmsg"))
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    ok("D2 (높은 줄부터)" in page.inner_text("#sheet"), "W19 C07 tuning from the transcription (Drop D)")
    page.keyboard.press("Escape")
    # C02: a score from the zip, then a JSON of another length: the score is not used
    pick(page, [{"name": "s.zip", "mimeType": "application/zip", "buffer": zbytes(tab_sample(), tab_sample_xml())}])
    page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface > *').length > 0", timeout=15000)
    short = tab_sample()
    for k in short["tracks"]:
        short["tracks"][k] = short["tracks"][k][:6]
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.click("[data-tp=clear]")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    # C01: clear removed the score as well: a plain JSON now draws the simple tab
    jfile(page, tab_sample())
    page.wait_for_selector(".tp-m", timeout=5000)
    page.wait_for_timeout(800)
    ok(page.locator("#tpat").count() == 0, "W19 C01 clearing a song removes its score")
    pick(page, [{"name": "s.zip", "mimeType": "application/zip", "buffer": zbytes(tab_sample(), tab_sample_xml())}])
    page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface > *').length > 0", timeout=15000)
    jfile(page, short, "sample_v0.2.0.json")
    page.wait_for_selector(".tp-m", timeout=5000)
    page.wait_for_timeout(800)
    ok(page.locator("#tpat").count() == 0 and "맞지 않아" in page.inner_text("#tpmsg"), "W19 C02 mismatched score not used: %r" % page.inner_text("#tpmsg"))
    # C03: playing in a loop, tap a bar outside it: go there and drop the loop (simple tab: clear the score first)
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.click("[data-tp=clear]")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    jfile(page, tab_sample())
    page.wait_for_selector(".tp-m", timeout=5000)
    page.click("[data-tp=sheet]"); page.wait_for_timeout(100)
    if page.get_attribute("[data-tp=count]", "aria-pressed") == "true":
        page.click("[data-tp=count]")
    page.keyboard.press("Escape")
    page.click("[data-tp=sec][data-a='2']")
    page.click("[data-tp=loop]")
    page.click("[data-tp=play]")
    page.wait_for_timeout(300)
    page.click("[data-tp=seek][data-a='1']")
    page.wait_for_timeout(400)
    ok(page.inner_text("#tppos").startswith("2/8마디") and page.get_attribute("[data-tp=loop]", "aria-pressed") == "false", "W19 C03 seek out of the loop (%r)" % page.inner_text("#tppos"))
    page.click("[data-tp=play]")
    # C04: per-bar start times (bar 2 starts at 5 s): 3 s after the start we are still in bar 1
    tl = tab_sample(); tl["measure_start_seconds"] = [0, 5, 7, 9, 11, 13, 15, 17]
    jfile(page, tl)
    page.wait_for_selector(".tp-m", timeout=5000)
    page.click("[data-tp=start]")
    page.click("[data-tp=play]")
    page.wait_for_timeout(3000)
    pos1 = page.inner_text("#tppos")
    page.wait_for_timeout(2500)
    pos2 = page.inner_text("#tppos")
    ok(pos1.startswith("1/8마디") and pos2.startswith("2/8마디"), "W19 C04 timeline bars (%r then %r)" % (pos1, pos2))
    page.click("[data-tp=play]")
    page.click("[data-tp=sheet]"); page.wait_for_timeout(100)
    ok("마디별 시각" in page.inner_text("#sheet"), "W19 C04 timeline named in settings")
    page.click("[data-tp=count]")
    page.keyboard.press("Escape")
    ctx.close()
    # C06: no IndexedDB (private mode): it still works and says it was not kept
    ctx = browser.new_context(**kw)
    ctx.add_init_script("Object.defineProperty(window, 'indexedDB', { value: undefined });")
    page = ctx.new_page()
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    jfile(page, tab_sample())
    page.wait_for_selector(".tp-m", timeout=5000)
    page.wait_for_timeout(200)
    ok("저장하지 못함" in page.inner_text("#tpmsg"), "W19 C06 storage failure is said: %r" % page.inner_text("#tpmsg"))
    ok(not errs, "W19 page errors: %s" % errs[:3])
    ctx.close()
    w19_gpt(browser, kw)


def w19_gpt(browser, kw):
    """v0.23.0 external review T01-T03 (tab import, the reviewer's counterexamples ported): a file is checked before it
    is drawn or stored (finite bounded note lengths, bar numbers, only the strings the tab draws, chord lists, counts,
    file size), a bar label is text wherever it is drawn (T02, also a label stored by an older version), a broken or
    oversized zip is a message (offsets, entry count, inflated size, method, encryption), a refused file leaves the
    loaded tab on screen, a score whose bars hold other numbers of notes is not used (T03), and the bars of the same
    count but other notes are still named once the score is drawn. Round 2: a notation + TAB score (two staves a part)
    counts one staff, the chord-count and score-entry messages, string letters from the file's tuning, and a
    transcription stored by an older version is checked again when the song opens."""
    import io
    import struct
    import zipfile

    def pick(page, files, timeout=None):
        # v0.25.2 (GPT review v0.6.0 QA): handing a 20 MiB buffer over took more than the page's 8 s default under load
        if page.locator("#tpjson").count():
            page.set_input_files("#tpjson", files=files, timeout=timeout)
        else:
            page.click("[data-tp=sheet]")
            page.wait_for_selector("#tpjson2", state="attached", timeout=5000)
            page.set_input_files("#tpjson2", files=files, timeout=timeout)

    def jbuf(name, data):
        return [{"name": name, "mimeType": "application/json", "buffer": data if isinstance(data, bytes) else json.dumps(data).encode("utf-8")}]

    def zbuf(name, data):
        return [{"name": name, "mimeType": "application/zip", "buffer": bytes(data)}]

    def zipped(entries):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            for n, t in entries:
                z.writestr(n, t if isinstance(t, str) else json.dumps(t))
        return bytearray(buf.getvalue())

    def cdir(b):
        # central directory records by name (offsets into b)
        e = b.rfind(b"PK\x05\x06")
        n, p, out = struct.unpack_from("<H", b, e + 10)[0], struct.unpack_from("<I", b, e + 16)[0], {}
        for _ in range(n):
            nl, xl, cl = struct.unpack_from("<HHH", b, p + 28)
            out[bytes(b[p + 46:p + 46 + nl]).decode()] = p
            p += 46 + nl + xl + cl
        return out

    def score(names, bars, per_bar, dur, typ, frets):
        # a MusicXML with TAB parts: per_bar equal notes on string 6 at frets[part]
        tuning = "".join('<staff-tuning line="%d"><tuning-step>%s</tuning-step><tuning-octave>%d</tuning-octave></staff-tuning>' % (i + 1, st, o)
                         for i, (st, o) in enumerate([("E", 2), ("A", 2), ("D", 3), ("G", 3), ("B", 3), ("E", 4)]))
        def part(pid, fret):
            out = []
            for m in range(bars):
                attrs = ('<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time>'
                         '<clef><sign>TAB</sign><line>5</line></clef><staff-details><staff-lines>6</staff-lines>%s</staff-details></attributes>'
                         '<sound tempo="120"/>' % tuning) if m == 0 else ''
                notes = "".join('<note><pitch><step>E</step><octave>2</octave></pitch><duration>%d</duration><type>%s</type>'
                                '<notations><technical><string>6</string><fret>%d</fret></technical></notations></note>' % (dur, typ, fret) for _ in range(per_bar))
                out.append('<measure number="%d">%s%s</measure>' % (m + 1, attrs, notes))
            return '<part id="%s">%s</part>' % (pid, "".join(out))
        return ('<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list>' +
                "".join('<score-part id="P%d"><part-name>%s</part-name></score-part>' % (i + 1, n) for i, n in enumerate(names)) +
                '</part-list>' + "".join(part("P%d" % (i + 1), frets[i]) for i in range(len(names))) + '</score-partwise>')

    KEPT = "() => [...document.querySelectorAll('.tp-m text.ch')].some(t => t.textContent === 'KEEP')"
    keep = tab_sample()
    for k in keep["tracks"]:
        keep["tracks"][k][0]["chords"] = [{"label": "KEEP", "offset_eighths": 0}]

    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.set_default_timeout(8000)
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)

    def load_keep():
        # back to the good file from an empty song (a bad file the app took may have broken the view)
        if page.evaluate(KEPT) and not page.locator("#tpat").count():
            return
        try:
            page.evaluate("""() => new Promise(res => { const rq = indexedDB.open('flexrig-files', 1); rq.onsuccess = () => { const tx = rq.result.transaction('f', 'readwrite');
              ['json', 'xml', 'review', 'wave'].forEach(k => tx.objectStore('f').delete('YOU:' + k)); tx.oncomplete = () => { rq.result.close(); res(true); }; }; rq.onerror = () => res(false); })""")
            page.reload()
            go(page, "#tab--YOU")
            page.wait_for_selector("#tpjson", state="attached", timeout=5000)
            pick(page, jbuf("keep.json", keep))
            page.wait_for_function(KEPT, timeout=5000)
        except Exception:
            pass

    def safe_pick(files):
        try:
            pick(page, files, 60000 if sum(len(f["buffer"]) for f in files) > 1048576 else None)
        except Exception as x:
            errs.append("pick: %s" % str(x)[:80])

    def refused(label, files, want, wait=450, also=None):
        n0 = len(errs)
        # v0.25.2 wait for this file's answer (the last one cleared first), at most the former fixed wait
        page.evaluate("() => { const m = document.getElementById('tpmsg'); if (m) m.textContent = ''; }")
        safe_pick(files)
        try:
            page.wait_for_function("w => { const t = (document.getElementById('tpmsg') || {}).textContent || ''; return t.indexOf(w) >= 0 && t.indexOf('이전 채보 그대로') >= 0; }",
                                   arg=want, timeout=wait)
        except Exception:
            pass
        msg = page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""
        kept = page.evaluate(KEPT)
        if also:
            also()
        ok(want in msg and "이전 채보 그대로" in msg, "W19 GPT %s: refused with a message (%r)" % (label, msg[:160]))
        ok(kept and len(errs) == n0, "W19 GPT %s: the loaded tab stays on screen, no exception %s" % (label, errs[n0:n0 + 1]))
        if not kept or page.locator("#tpat").count():
            load_keep()

    load_keep()
    ok(page.evaluate(KEPT), "W19 GPT a good transcription loads first")
    # T01 (the reviewer's case): a string measure, a note length "Infinity" and a 7th string, all in one bar
    ce = {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"lead": [{"measure": "not-a-number", "events": [{"duration_eighths": "Infinity", "notes": [{"string": 7, "fret": 2}]}]}]}}
    refused("T01 reviewer's file", jbuf("ce.json", ce), "채보를 쓸 수 없음")
    d = tab_sample(); d["tracks"]["Lead"][1]["events"][0]["duration_eighths"] = "Infinity"
    refused("T01 note length Infinity", jbuf("inf.json", d), "음 길이")
    d = tab_sample(); d["tracks"]["Lead"][1]["events"][0]["duration_eighths"] = 1e9
    refused("T01 note length 1e9", jbuf("huge.json", d), "음 길이")
    d = tab_sample(); d["tracks"]["Lead"][1]["measure"] = "not-a-number"
    refused("T01 bar number not a number", jbuf("m.json", d), "마디 번호")
    d = tab_sample(); d["tracks"]["Lead"][1]["events"][0]["notes"] = [{"string": 7, "fret": 2}]
    refused("T01 7th string on a six-line tab", jbuf("s7.json", d), "7줄 튜닝")
    d = tab_sample(); d["tracks"]["Lead"][1]["chords"] = "E"
    refused("T01 chords not a list", jbuf("c1.json", d), "chords")
    d = tab_sample(); d["tracks"]["Lead"][1]["chords"] = [None]
    refused("T01 chord not an object", jbuf("c2.json", d), "chords")
    d = tab_sample(); d["time_signature"] = [1000, 4]
    refused("T01 time signature 1000/4", jbuf("ts.json", d), "time_signature")
    d = tab_sample(); d["original_audio_review"] = {"grid_origin_seconds_approx": "Infinity"}
    refused("T01 grid origin Infinity", jbuf("org.json", d), "grid_origin_seconds_approx")
    d = tab_sample(); d["tracks"] = {"T%d" % i: tab_sample()["tracks"]["Lead"][:1] for i in range(17)}
    refused("T01 17 tracks", jbuf("trk.json", d), "트랙이 너무 많음")
    d = tab_sample(); d["tracks"]["Lead"][1]["events"] = [{"duration_eighths": 0.02, "notes": []} for _ in range(300)]
    refused("T01 300 events in a bar", jbuf("ev.json", d), "이벤트가 너무 많음")
    refused("T01 a 20 MB file", jbuf("big.json", b" " * (20 * 1048576 + 1)), "너무 큼", 1500)
    # T02 (the reviewer's case): a bar label with a quote is refused and never becomes an attribute
    d = tab_sample(); d["tracks"]["Lead"][0]["measure"] = '1" data-review-marker="injected'
    refused("T02 bar label with a quote", jbuf("q.json", d), "마디 번호",
            also=lambda: ok(page.locator("[data-review-marker]").count() == 0, "W19 GPT T02 no attribute made from a bar label"))
    # zip: a local header offset past the end, an entry that inflates past 20 MB (declared, and declared small),
    # 2001 entries, an encrypted entry, a method the browser cannot unpack
    z = zipped([("s/s.json", tab_sample())]); struct.pack_into("<I", z, cdir(z)["s/s.json"] + 42, 0x7FFFFFF0)
    refused("zip local header past the end", zbuf("off.zip", z), "손상")
    big = '{"tracks": "' + "x" * (21 * 1048576) + '"}'
    refused("zip entry over 20 MB", zbuf("bomb.zip", zipped([("s/s.json", big)])), "너무 큼", 1500)
    z = zipped([("s/s.json", big)]); c = cdir(z)["s/s.json"]; lo = struct.unpack_from("<I", z, c + 42)[0]
    struct.pack_into("<I", z, c + 24, 100); struct.pack_into("<I", z, lo + 22, 100)
    refused("zip entry over 20 MB declared as 100 bytes", zbuf("bomb2.zip", z), "너무 큼", 1500)
    refused("zip with 2001 entries", zbuf("many.zip", zipped([("s/s.json", tab_sample())] + [("s/f%d.txt" % i, "") for i in range(2000)])), "너무 많음", 800)
    z = zipped([("s/s.json", tab_sample())]); c = cdir(z)["s/s.json"]; struct.pack_into("<H", z, c + 8, struct.unpack_from("<H", z, c + 8)[0] | 1)
    refused("zip encrypted entry", zbuf("enc.zip", z), "암호")
    z = zipped([("s/s.json", tab_sample())]); c = cdir(z)["s/s.json"]; lo = struct.unpack_from("<I", z, c + 42)[0]
    struct.pack_into("<H", z, c + 10, 12); struct.pack_into("<H", z, lo + 8, 12)
    refused("zip method 12 (bzip2)", zbuf("bz.zip", z), "압축 방식")
    # a 7-string transcription that gives its 7 open strings: seven lines, the 7th-string note on the lowest
    seven = tab_sample()
    seven["tuning_high_to_low_midi"] = [64, 59, 55, 50, 45, 40, 35]
    seven["tracks"]["Lead"][0]["events"][0]["notes"] = [{"string": 7, "fret": 3}]
    load_keep()
    safe_pick(jbuf("seven.json", seven))
    page.wait_for_timeout(600)
    g = page.evaluate("""() => { const s = document.querySelectorAll('.tp-m')[0]; if (!s) return null;
        const ys = [...s.querySelectorAll('line')].filter(l => !l.getAttribute('class')).map(l => +l.getAttribute('y1'));
        const t = [...s.querySelectorAll('text.fn')].map(t => +t.getAttribute('y'));
        return { lines: ys.length, low: Math.max(...ys), note: t[0], h: +s.getAttribute('viewBox').split(' ')[3] }; }""")
    ok(bool(g) and g["lines"] == 7 and g["note"] - 6 == g["low"] and g["h"] > g["note"] + 30, "W19 GPT T01 7-string tab with a 7-string tuning: seven lines, note on the 7th (%s)" % g)
    # T03: the same file names (version) and bar count, but every bar of the score holds 2 notes where the JSON has 4
    other = score(["Lead Guitar", "Rhythm Guitar"], 8, 2, 4, "half", [7, 0])
    safe_pick(zbuf("s.zip", zipped([("s/sample_v0.2.0.json", tab_sample()), ("s/sample_v0.2.0.musicxml", other)])))
    page.wait_for_timeout(2500)
    msg = page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""
    ok(page.locator("#tpat").count() == 0 and page.locator(".tp-m").count() == 8 and "맞지 않아" in msg and "음 수" in msg,
       "W19 GPT T03 a score whose bars hold other note counts is not used (%r)" % msg[:200])
    # T03 (the reviewer's case): one bar, one note each, another note in the score: drawn, and the bar is named
    ce3 = {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"Lead": [{"measure": 1, "events": [{"duration_eighths": 8, "notes": [{"string": 1, "fret": 2}]}]}]}}
    safe_pick(zbuf("t.zip", zipped([("s/test_v0.1.0.json", ce3), ("s/test_v0.1.0.musicxml", score(["Lead Guitar"], 1, 1, 8, "whole", [0]))])))
    try:
        page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface > *').length > 0", timeout=15000)
    except Exception:
        pass
    page.wait_for_timeout(800)
    msg = page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""
    ok(page.locator("#tpat").count() == 1 and "다른 마디: 리드 1" in msg, "W19 GPT T03 same count, other note: the score names the bar (%r)" % msg[:200])
    # <measure-numbering> (a print setting some editors write in bar 1) is not a bar: the matching score is used
    numbered = tab_sample_xml().replace('<measure number="1">', '<measure number="1"><print><measure-numbering>system</measure-numbering></print>')
    safe_pick(zbuf("n.zip", zipped([("s/sample_v0.2.0.json", tab_sample()), ("s/sample_v0.2.0.musicxml", numbered)])))
    try:
        page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface > *').length > 0", timeout=15000)
    except Exception:
        pass
    msg = page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""
    ok(page.locator("#tpat").count() == 1 and "맞지 않아" not in msg, "W19 GPT T03 measure-numbering is not counted as a bar (%r)" % msg[:200])
    ok(not errs, "W19 GPT page errors: %s" % errs[:3])
    ctx.close()
    def msg_now():
        return page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""

    PUT = """d => new Promise(res => { const rq = indexedDB.open('flexrig-files', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('f'); rq.onerror = () => res(false);
      rq.onsuccess = () => { const tx = rq.result.transaction('f', 'readwrite'), s = tx.objectStore('f'); ['xml', 'review', 'wave'].forEach(k => s.delete('YOU:' + k));
        s.put({ name: 'old.json', data: d, off: 0 }, 'YOU:json'); tx.oncomplete = () => { rq.result.close(); res(true); }; tx.onerror = () => res(false); }; })"""

    def reopen(data):
        # a transcription stored by an older version (its checks were looser), then the song opened again
        put = page.evaluate(PUT, data)
        page.reload()
        go(page, "#tab--YOU")
        try:
            page.wait_for_function("() => document.querySelector('.tp-m') || document.querySelector('#tpjson') || /그리지 못했습니다/.test(document.getElementById('view').textContent)", timeout=6000)
        except Exception:
            pass
        page.wait_for_timeout(300)
        return put

    # T02: a label stored by an older version (no check then) is checked again on opening (round 2): the loader names it
    # as text, and no attribute or element is made from it; a short label and a missing one are drawn as before
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.set_default_timeout(8000)
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    raw = '1" data-review-marker="injected'
    d = tab_sample(); d["tracks"]["Lead"][0]["measure"] = raw
    stored = reopen(d)
    msg = msg_now()
    ok(stored and page.locator(".tp-m").count() == 0 and "저장된 채보를 쓸 수 없음" in msg and "마디 번호" in msg, "W19 GPT T02 stored bar label with a quote: checked again on opening (%r)" % msg[:160])
    ok(page.locator("[data-review-marker]").count() == 0 and page.locator("#tpmsg *").count() == 0 and "data-review-marker" in msg,
       "W19 GPT T02 the stored label is text in the message, no attribute or element (%r)" % msg[:160])
    d = tab_sample(); d["tracks"]["Lead"][0]["measure"] = "<b>2</b>"
    reopen(d)
    msg = msg_now()
    ok(page.locator(".tp-m").count() == 0 and page.locator("#tpmsg *").count() == 0 and "<b>2</b>" in msg, "W19 GPT T02 stored label <b>2</b>: text in the message (%r)" % msg[:160])
    d = tab_sample(); d["tracks"]["Lead"][0]["measure"] = "12a"
    del d["tracks"]["Lead"][2]["measure"]
    reopen(d)
    mn = page.evaluate("[...document.querySelectorAll('.tp-m text.mn')].slice(0, 3).map(t => t.textContent)")
    ok(mn == ["12a", "2", "3"], "W19 GPT T02 stored labels drawn as text, a missing one as its place (%s)" % mn)
    ok(page.locator(".tp-mb").count() == 8 and page.get_attribute(".tp-mb >> nth=0", "aria-label") == "12a마디부터", "W19 GPT T02 the bar button name keeps the label")
    ok(not errs, "W19 GPT T02 page errors: %s" % errs[:3])
    ctx.close()

    # ---- round 2 (review of the round-1 fixes): a notation + TAB score counts one staff, the chord-count message, the
    # score entry's zip messages, string letters from the file's tuning, a stored transcription checked again on load
    def pitch(m):
        st, al = [("C", 0), ("C", 1), ("D", 0), ("D", 1), ("E", 0), ("F", 0), ("F", 1), ("G", 0), ("G", 1), ("A", 0), ("A", 1), ("B", 0)][m % 12]
        return "<pitch><step>%s</step>%s<octave>%d</octave></pitch>" % (st, "<alter>1</alter>" if al else "", m // 12 - 1)

    def staves2(data):
        # a "guitar + tablature" export (Guitar Pro, MuseScore): each part has a notation staff 1 and a TAB staff 2, and
        # every note, chord note (<chord/>) and rest is written once on each staff, staff 2 after a <backup>
        open6, typ = [64, 59, 55, 50, 45, 40], {1: "eighth", 2: "quarter", 4: "half", 8: "whole"}
        tuning = "".join('<staff-tuning line="%d"><tuning-step>%s</tuning-step><tuning-octave>%d</tuning-octave></staff-tuning>' % (i + 1, st, o)
                         for i, (st, o) in enumerate([("E", 2), ("A", 2), ("D", 3), ("G", 3), ("B", 3), ("E", 4)]))

        def staff(m, sn, voice):
            # a muted note (fret "x") as an x notehead on the open string, as Guitar Pro / MuseScore export it
            out = []
            for e in m["events"]:
                d = e["duration_eighths"]
                head = "<duration>%d</duration><voice>%d</voice><type>%s</type>%%s<staff>%d</staff>" % (d, voice, typ[d], sn)
                if not e["notes"]:
                    out.append("<note><rest/>%s</note>" % (head % ""))
                for i, n in enumerate(e["notes"]):
                    fr = 0 if n["fret"] == "x" else n["fret"]
                    tech = "<notations><technical><string>%d</string><fret>%d</fret></technical></notations>" % (n["string"], fr) if sn == 2 else ""
                    out.append("<note>%s%s%s%s</note>" % ("<chord/>" if i else "", pitch(open6[n["string"] - 1] + fr), head % ("<notehead>x</notehead>" if n["fret"] == "x" else ""), tech))
            return "".join(out)

        def part(pid, bars):
            out = []
            for i, m in enumerate(bars):
                attrs = ('<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves>'
                         '<clef number="1"><sign>G</sign><line>2</line><clef-octave-change>-1</clef-octave-change></clef>'
                         '<clef number="2"><sign>TAB</sign><line>5</line></clef><staff-details number="2"><staff-lines>6</staff-lines>%s</staff-details></attributes>'
                         '<sound tempo="120"/>' % tuning) if i == 0 else ""
                out.append('<measure number="%d">%s%s<backup><duration>8</duration></backup>%s</measure>' % (i + 1, attrs, staff(m, 1, 1), staff(m, 2, 5)))
            return '<part id="%s">%s</part>' % (pid, "".join(out))
        return ('<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list>'
                '<score-part id="P1"><part-name>Lead Guitar</part-name></score-part><score-part id="P2"><part-name>Rhythm Guitar</part-name></score-part>'
                '</part-list>' + part("P1", data["tracks"]["Lead"]) + part("P2", data["tracks"]["Rhythm"]) + '</score-partwise>')

    def drawn_at(wait=15000):
        try:
            page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface > *').length > 0", timeout=wait)
        except Exception:
            pass
        page.wait_for_timeout(500)

    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.set_default_timeout(8000)
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    load_keep()
    # a chord list over the limit is named as too many chords, not as "not a list"
    d = tab_sample(); d["tracks"]["Lead"][1]["chords"] = [{"label": "E", "offset_eighths": 0} for _ in range(300)]
    refused("R2 300 chords in a bar", jbuf("c300.json", d), "코드(chords)가 너무 많음 (300개, 최대 256개)")
    # a notation + TAB score: two staves a part, each note once a staff, with a chord and a rest in every bar
    cr = tab_sample()
    for k, (f, f2) in (("Lead", (7, 9)), ("Rhythm", (0, 2))):
        for m in cr["tracks"][k]:
            m["events"] = [{"duration_eighths": 2, "notes": [{"string": 6, "fret": f}, {"string": 5, "fret": f2}]}, {"duration_eighths": 2, "notes": []},
                           {"duration_eighths": 2, "notes": [{"string": 6, "fret": f}]}, {"duration_eighths": 2, "notes": [{"string": 6, "fret": f}]}]
    safe_pick(zbuf("g.zip", zipped([("s/sample_v0.2.0.json", cr), ("s/sample_v0.2.0.musicxml", staves2(cr))])))
    drawn_at()
    msg = msg_now()
    ok(page.locator("#tpat .at-surface > *").count() > 0 and "맞지 않아" not in msg,
       "W19 GPT R2 a notation + TAB score (2 staves a part, chords, rests) of the same notes is drawn (%r)" % msg[:200])
    # round 3: alphaTab makes such a part one track of two staves (notation without strings, then TAB) and draws the
    # TAB staff: the cursor, the bar label, the JSON's marks, the muted-note match and the notation switch follow it
    pm = json.loads(json.dumps(cr))
    pm["tracks"]["Lead"][0]["events"][0]["palm_mute"] = True
    pm["tracks"]["Lead"][1]["events"][3]["notes"] = [{"string": 6, "fret": "x"}]
    page.evaluate("() => { const t = document.getElementById('tpat'); if (t) t.setAttribute('data-old', '1'); }")
    safe_pick(zbuf("p.zip", zipped([("s/sample_v0.2.0.json", pm), ("s/sample_v0.2.0.musicxml", staves2(pm))])))
    try:
        page.wait_for_function("() => { const t = document.getElementById('tpat'); return t && !t.hasAttribute('data-old') && t.querySelectorAll('.at-surface > *').length > 0; }", timeout=15000)
    except Exception:
        pass
    page.wait_for_timeout(800)
    msg = msg_now()
    texts = page.evaluate("() => [...document.querySelectorAll('#tpat .at-surface text')].map(t => t.textContent)")
    ok(page.locator("#tpat .at-surface > *").count() > 0 and "맞지 않아" not in msg and "다른 마디" not in msg,
       "W19 GPT R3 notation + TAB score with an x note: same notes, no bar named as different (%r)" % msg[:200])
    ok("P.M." in texts, "W19 GPT R3 palm mute from the JSON shown on the TAB staff (%s)" % [t for t in texts if not re.search("[-]", t)][:12])
    page.click("[data-tp=play]")
    try:
        page.wait_for_function("() => /^[2-8]\\/8마디/.test(document.getElementById('tppos').textContent)", timeout=9000)
    except Exception:
        pass
    pos = page.inner_text("#tppos")
    hid = page.evaluate("() => { const c = document.getElementById('tpcur'); return !c || c.hidden; }")
    page.click("[data-tp=play]")
    ok(not hid and re.match("[2-8]/8마디", pos), "W19 GPT R3 notation + TAB score: cursor shown and the bar label moves while playing (%r, hidden %s)" % (pos, hid))
    CLEFS = """() => { let g = 0, t = 0; document.querySelectorAll('#tpat .at-surface text').forEach(x => { for (const ch of x.textContent) {
      const c = ch.codePointAt(0); if (c >= 0xE050 && c <= 0xE054) g++; if (c === 0xE06D) t++; } }); return [g, t]; }"""
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.click("[data-tp=std]")
    page.keyboard.press("Escape")
    try:
        page.wait_for_function("() => (" + CLEFS + ")()[0] > 0", timeout=8000)
    except Exception:
        pass
    page.wait_for_timeout(800)
    g, t = page.evaluate(CLEFS)
    ok(t > 0 and g == t, "W19 GPT R3 notation + TAB score with 오선보 on: one notation staff a line (%d treble clefs, %d TAB clefs)" % (g, t))
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.click("[data-tp=std]")
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)
    # the same layout with half the notes a staff: the two staves together hold the JSON's count, one staff does not
    thin = json.loads(json.dumps(cr))
    for k, f in (("Lead", 7), ("Rhythm", 0)):
        for m in thin["tracks"][k]:
            m["events"] = [{"duration_eighths": 4, "notes": [{"string": 6, "fret": f}]} for _ in range(2)]
    safe_pick(zbuf("h.zip", zipped([("s/sample_v0.2.0.json", cr), ("s/sample_v0.2.0.musicxml", staves2(thin))])))
    page.wait_for_timeout(2500)
    msg = msg_now()
    ok(page.locator("#tpat").count() == 0 and page.locator(".tp-m").count() == 8 and "맞지 않아" in msg and "음 수" in msg,
       "W19 GPT R2 a notation + TAB score with half the notes a staff is not used (%r)" % msg[:200])
    # a score entry the zip reader refuses next to a good JSON: the JSON loads, the message is about the score
    for label, pat, want in (("method 12", "meth", "압축 방식 (12)"), ("encrypted", "enc", "암호")):
        z = zipped([("s/sample_v0.2.0.json", tab_sample()), ("s/sample_v0.2.0.musicxml", tab_sample_xml())])
        c = cdir(z)["s/sample_v0.2.0.musicxml"]; lo = struct.unpack_from("<I", z, c + 42)[0]
        if pat == "meth":
            struct.pack_into("<H", z, c + 10, 12); struct.pack_into("<H", z, lo + 8, 12)
        else:
            struct.pack_into("<H", z, c + 8, struct.unpack_from("<H", z, c + 8)[0] | 1)
        safe_pick(zbuf("x.zip", z))
        page.wait_for_timeout(1200)
        msg = msg_now()
        tail = msg.split("악보 쓰지 않음: ")[-1] if "악보 쓰지 않음: " in msg else ""
        ok(page.locator(".tp-m").count() == 8 and want in tail and "MusicXML" in tail and "JSON만 넣기" not in msg,
           "W19 GPT R2 score entry %s: the message is about the score, not the JSON (%r)" % (label, msg[:200]))
    # string letters follow the file's tuning (note names), the standard letters without one
    def letters(data, name, lines):
        safe_pick(jbuf(name, data))
        try:
            page.wait_for_function("n => { const s = document.querySelector('.tp-m'); return s && s.querySelectorAll('text.sn').length === n; }", arg=lines, timeout=5000)
        except Exception:
            pass
        page.wait_for_timeout(400)
        return "".join(page.evaluate("() => [...(document.querySelector('.tp-m') || document.body).querySelectorAll('text.sn')].map(t => t.textContent)"))
    d = tab_sample(); d["tuning_high_to_low_midi"] = [64, 59, 55, 50, 45, 38]
    got = letters(d, "dropd.json", 6)
    ok(got == "EBGDAD", "W19 GPT R2 drop D tuning: string letters E B G D A D (%r)" % got)
    d = tab_sample(); d["tuning_high_to_low_midi"] = [64, 59, 55, 50, 45, 40, 33]
    got = letters(d, "a7.json", 7)
    ok(got == "EBGDAEA", "W19 GPT R2 7-string drop A tuning: the lowest line is A (%r)" % got)
    got = letters(tab_sample(), "std.json", 6)
    ok(got == "EBGDAE", "W19 GPT R2 no tuning in the file: standard letters (%r)" % got)
    ok(not errs, "W19 GPT R2 page errors: %s" % errs[:3])
    # stored by an older version: chords that are not a list, a null chord: refused on opening with the reason, the tab
    # page stays usable (no '화면을 그리지 못했습니다' banner; tpSvg also skips them)
    for label, chords, want in (("chords 'E'", "E", "chords가 목록"), ("a null chord", [None, {"label": "A", "offset_eighths": 4}], "코드(chords) null")):
        n0 = len(errs)
        d = tab_sample(); d["tracks"]["Lead"][1]["chords"] = chords
        put = reopen(d)
        msg, broke = msg_now(), page.locator("#view .banner.red").all_text_contents()
        ok(put and page.locator(".tp-m").count() == 0 and page.locator("#tpjson").count() == 1 and not broke and "저장된 채보를 쓸 수 없음" in msg and want in msg and len(errs) == n0,
           "W19 GPT R2 stored %s: checked again on opening, the loader says why (%r, %s, %s)" % (label, msg[:160], broke[:1], errs[n0:n0 + 1]))
    # stored by an older version: an Infinity note length, a 7th string without a 7-string tuning: refused on opening
    for label, bad, want in (("an Infinity note length", ("duration_eighths", "Infinity"), "음 길이"), ("a 7th string without a tuning", ("notes", [{"string": 7, "fret": 2}]), "7줄 튜닝")):
        n0 = len(errs)
        d = tab_sample(); d["tracks"]["Lead"][1]["events"][0][bad[0]] = bad[1]
        put = reopen(d)
        msg = msg_now()
        ok(put and page.locator(".tp-m").count() == 0 and page.locator("#tpjson").count() == 1 and "저장된 채보를 쓸 수 없음" in msg and want in msg and len(errs) == n0,
           "W19 GPT R2 stored transcription with %s: checked again on opening, the message instead of the tab (%r, %s)" % (label, msg[:160], errs[n0:n0 + 1]))
    # a good file replaces it
    safe_pick(jbuf("good.json", tab_sample()))
    try:
        page.wait_for_selector(".tp-m", timeout=5000)
    except Exception:
        pass
    ok(page.locator(".tp-m").count() == 8 and "저장된 채보" not in msg_now(), "W19 GPT R2 after a refused stored file a new file loads (%r)" % msg_now()[:120])
    ok(not errs, "W19 GPT R2 page errors: %s" % errs[:3])
    ctx.close()

    # ---- v0.23.2 (GPT review v0.2.0 T04-T06): malformed tempo, meter and tuning are refused (T05), a tempo written
    # as text is taken as a number with a note, a score with fewer parts than the JSON's tracks is not drawn (T06),
    # and the Scene line follows a play order edited after the tab was opened (T04)
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.set_default_timeout(8000)
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    load_keep()
    # 3b T05 (the reviewer's file): tempo [120], meter [3.5, [4]], eight open strings with a fraction, all in one file
    bar = {"measure": 1, "events": [{"duration_eighths": 8, "notes": [{"string": 1, "fret": 3}]}]}
    ce5 = {"tempo_bpm": [120], "time_signature": [3.5, [4]], "tuning_high_to_low_midi": [64, 59, 55, 50, 45, 40, 35.5, 30], "tracks": {"lead": [bar]}}
    refused("T05 reviewer's file", jbuf("ce5.json", ce5), "tempo_bpm은 20~400 숫자")
    TS, TU = "time_signature 형식 오류", "tuning_high_to_low_midi는 6 또는 7개 정수(20~90)"
    for label, key, val, want in (("T05 tempo [120]", "tempo_bpm", [120], "tempo_bpm은 20~400 숫자"),
                                  ("T05 tempo true", "tempo_bpm", True, "tempo_bpm은 20~400 숫자"),
                                  ("T05 tempo object", "tempo_bpm", {"bpm": 120}, "tempo_bpm은 20~400 숫자"),
                                  ("T05 meter [3.5, [4]]", "time_signature", [3.5, [4]], TS),
                                  ("T05 meter [4, [4]]", "time_signature", [4, [4]], TS),
                                  ("T05 meter [3.5, 4]", "time_signature", [3.5, 4], TS),
                                  ("T05 meter [4, true]", "time_signature", [4, True], TS),
                                  ("T05 meter [4, 3]", "time_signature", [4, 3], TS),
                                  ("T05 tuning 8 strings", "tuning_high_to_low_midi", [64, 59, 55, 50, 45, 40, 35, 30], TU),
                                  ("T05 tuning with a fraction", "tuning_high_to_low_midi", [64, 59, 55, 50, 45, 40.5], TU),
                                  ("T05 tuning 5 strings", "tuning_high_to_low_midi", [64, 59, 55, 50, 45], TU),
                                  ("T05 tuning out of range", "tuning_high_to_low_midi", [64, 59, 55, 50, 45, 10], TU),
                                  ("T05 tuning not a list", "tuning_high_to_low_midi", "EADGBE", TU)):
        d = tab_sample(); d[key] = val
        refused(label, jbuf("t05.json", d), want)
    # 3c an older transcription's tempo written as text ("120"): taken, as the number 120, with a note
    d = tab_sample(); d["tempo_bpm"] = "120"
    load_keep()
    safe_pick(jbuf("t05s.json", d))
    try:
        page.wait_for_function("() => !document.querySelector('.tp-m text.ch') || ![...document.querySelectorAll('.tp-m text.ch')].some(t => t.textContent === 'KEEP')", timeout=5000)
    except Exception:
        pass
    page.wait_for_timeout(400)
    msg = msg_now()
    got = page.evaluate("""() => new Promise(res => { const rq = indexedDB.open('flexrig-files', 1); rq.onerror = () => res(null);
      rq.onsuccess = () => { const g = rq.result.transaction('f').objectStore('f').get('YOU:json'); g.onsuccess = () => { rq.result.close(); res(g.result ? g.result.data.tempo_bpm : null); }; g.onerror = () => res(null); }; })""")
    ok(page.locator(".tp-m").count() == 8 and "tempo_bpm 글자 → 숫자" in msg and "채보를 쓸 수 없음" not in msg and got == 120 and not isinstance(got, str),
       "W19 GPT T05 tempo \"120\" taken as the number 120 with a note (%r, stored %r)" % (msg[:160], got))
    # 3e seven open strings as seven whole numbers still load (seven lines); six do too
    for label, tu, lines in (("7 strings", [64, 59, 55, 50, 45, 40, 35], 7), ("6 strings", [64, 59, 55, 50, 45, 38], 6)):
        d = tab_sample(); d["tuning_high_to_low_midi"] = tu
        safe_pick(jbuf("t05t.json", d))
        try:
            page.wait_for_function("n => { const s = document.querySelector('.tp-m'); return s && s.querySelectorAll('text.sn').length === n; }", arg=lines, timeout=5000)
        except Exception:
            pass
        page.wait_for_timeout(300)
        n = page.evaluate("() => { const s = document.querySelector('.tp-m'); return s ? s.querySelectorAll('text.sn').length : 0; }")
        ok(n == lines and "채보를 쓸 수 없음" not in msg_now(), "W19 GPT T05 tuning of %s still loads (%d lines, %r)" % (label, n, msg_now()[:120]))
    # 3d T06: a JSON of three tracks with a score of two parts: the score is not drawn over the wrong track, the simple
    # tab and the reason instead
    d3 = tab_sample(); d3["tracks"]["Bass"] = json.loads(json.dumps(d3["tracks"]["Rhythm"]))
    safe_pick(zbuf("p3.zip", zipped([("s/sample_v0.2.0.json", d3), ("s/sample_v0.2.0.musicxml", tab_sample_xml())])))
    page.wait_for_timeout(2500)
    msg = msg_now()
    ok(page.locator("#tpat").count() == 0 and page.locator(".tp-m").count() == 8 and "악보에 파트가 모자람 (JSON 3, 악보 2)" in msg,
       "W19 GPT T06 a score with fewer parts than tracks is not used (%r)" % msg[:220])
    # the same score with the two-track JSON is still drawn
    safe_pick(zbuf("p2.zip", zipped([("s/sample_v0.2.0.json", tab_sample()), ("s/sample_v0.2.0.musicxml", tab_sample_xml())])))
    drawn_at()
    msg = msg_now()
    ok(page.locator("#tpat .at-surface > *").count() > 0 and "파트가 모자람" not in msg, "W19 GPT T06 two tracks, two parts: the score is drawn (%r)" % msg[:160])
    ok(not errs, "W19 GPT T05/T06 page errors: %s" % errs[:3])
    ctx.close()

    # 3a T04: the tab is open (Scene line from the song's bar ranges), the play order is edited on the rig page, back on
    # the tab the Scene line follows the edit, not the line kept from before. Ten bars, one section each, so that the
    # edited order (which keeps no bar ranges) still maps section by section.
    # v0.24.1 the edited order keeps its bar ranges (T09, w19_gpt3): bar 1 is the first section either way
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.set_default_timeout(8000)
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    ten = tab_sample()
    for k in ten["tracks"]:
        b8 = ten["tracks"][k]
        ten["tracks"][k] = []
        for i in range(10):
            m = json.loads(json.dumps(b8[i % 8]))
            m["measure"], m["section"] = i + 1, "S%d" % (i + 1)
            ten["tracks"][k].append(m)
    safe_pick(jbuf("ten.json", ten))
    try:
        page.wait_for_selector(".tp-m", timeout=5000)
    except Exception:
        pass
    page.wait_for_timeout(300)
    s0 = page.inner_text("#tpscene") if page.locator("#tpscene").count() else ""
    ok("A1 CLEAN" in s0 and "벌스 1" in s0, "W19 GPT T04 Scene line from the song's bar ranges (%r)" % s0)
    go(page, "#rig--YOU--cue")
    page.locator('[data-secedit="0"]').click()
    page.fill("#se-name", "고친 벌스")
    page.select_option("#se-scene", "A3 LEAD")
    page.locator("[data-secsave]").click()
    page.wait_for_timeout(100)
    go(page, "#tab--YOU")
    try:
        page.wait_for_selector(".tp-m", timeout=5000)
    except Exception:
        pass
    page.wait_for_timeout(300)
    s1 = page.inner_text("#tpscene") if page.locator("#tpscene").count() else ""
    ok("A3 LEAD" in s1 and "고친 벌스" in s1 and "벌스 1" not in s1, "W19 GPT T04 Scene line follows the edited play order (%r, before %r)" % (s1, s0))
    ok(not errs, "W19 GPT T04 page errors: %s" % errs[:3])
    ctx.close()


def w19_gpt3(browser, kw):
    """v0.24.1 (GPT review v0.3.0 T07-T10 and the section notes' bar-range forms). w19_xml_bodies: a score whose part
    list names two parts but holds fewer part bodies than the JSON's tracks is not drawn ('악보에 파트 본문이 모자람'),
    a normal two-part score and a two-staff (notation + TAB) score still are. w19_timeline_validate: bar start times
    with a bar outside 0.2-30 s, a first bar before -10 s or a last bar ending by 0 s (the player starts at 0 s: such a
    song overflowed the play loop) play on the tempo grid with one note, the file still loads, no page error; rubato
    (bars of 0.8-3 s) and a pickup bar keep the timeline. w19_preserve_sub: a section renamed on the rig page
    keeps its bar range and Roman numerals, and the Scene line keeps its bars (YOU: 96 bars, the transcription's one
    Interlude split into two song sections by the bar ranges alone). w14_perf_migrate: an imported record, and the
    same record read back after a reload, keep 'sub' and 'roman' (strings, up to 300 characters). w19_sub_format: the
    'm1~5 · 0:00' form (LEMON) maps bars like the '1–8마디 · 0:01' form (YOU)."""
    import io
    import zipfile

    def pick(page, files):
        if page.locator("#tpjson").count():
            page.set_input_files("#tpjson", files=files)
        else:
            page.click("[data-tp=sheet]")
            page.wait_for_timeout(150)
            page.set_input_files("#tpjson2", files=files)

    def jbuf(name, data):
        return [{"name": name, "mimeType": "application/json", "buffer": json.dumps(data).encode("utf-8")}]

    def zbuf(name, entries):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            for n, t in entries:
                z.writestr(n, t if isinstance(t, str) else json.dumps(t))
        return [{"name": name, "mimeType": "application/zip", "buffer": buf.getvalue()}]

    def fresh(rig):
        ctx = browser.new_context(**kw)
        page = ctx.new_page()
        page.set_default_timeout(8000)
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(URL)
        go(page, "#tab--" + rig)
        page.wait_for_selector("#tpjson", state="attached", timeout=5000)
        return ctx, page, errs

    def msg_now(page):
        return page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""

    def load(page, files, bars):
        pick(page, files)
        try:
            page.wait_for_function("n => document.querySelectorAll('.tp-m').length === n", arg=bars, timeout=6000)
        except Exception:
            pass
        page.wait_for_timeout(400)

    def time_line(page):
        # the settings sheet names the clock the tab plays on: "마디별 시각" (timeline) or "고정 템포" (tempo grid)
        page.click("[data-tp=sheet]")
        page.wait_for_timeout(150)
        t = page.inner_text("#sheet")
        page.keyboard.press("Escape")
        page.wait_for_timeout(100)
        return "timeline" if "시간 마디별 시각" in t else ("grid" if "시간 고정 템포" in t else "?")

    def scene_at(page, mi):
        page.click("[data-tp=seek][data-a='%d']" % mi)
        page.wait_for_timeout(250)
        return (page.inner_text("#tpscene") if page.locator("#tpscene").count() else ""), page.inner_text("#tppos")

    def plain_bars(sections, fret):
        # one bar a (measure, section): four quarter notes on string 6
        return [{"measure": no, "section": sec, "events": [{"duration_eighths": 2, "notes": [{"string": 6, "fret": fret}]} for _ in range(4)]}
                for no, sec in sections]

    # ---- w19_xml_bodies (T07): two parts named, one body (or an empty one) for a JSON of two tracks
    ctx, page, errs = fresh("YOU")
    full = tab_sample_xml()
    p2 = full.index('<part id="P2">')
    for label, xml in (("one body", full[:p2] + "</score-partwise>"), ("an empty second body", full[:p2] + '<part id="P2"></part></score-partwise>')):
        load(page, zbuf("b.zip", [("s/sample_v0.2.0.json", tab_sample()), ("s/sample_v0.2.0.musicxml", xml)]), 8)
        page.wait_for_timeout(1500)
        msg = msg_now(page)
        ok(page.locator("#tpat").count() == 0 and page.locator(".tp-m").count() == 8 and "악보에 파트 본문이 모자람 (JSON 2, 악보 1)" in msg,
           "W19 GPT3 T07 two parts named, %s: the score is not drawn, the simple tab and the reason (%r)" % (label, msg[:200]))

    def two_staff(data):
        # a notation + TAB export: staves 1 and 2 in each part, every note once a staff (staff 2 after a <backup>)
        tuning = "".join('<staff-tuning line="%d"><tuning-step>%s</tuning-step><tuning-octave>%d</tuning-octave></staff-tuning>' % (i + 1, st, o)
                         for i, (st, o) in enumerate([("E", 2), ("A", 2), ("D", 3), ("G", 3), ("B", 3), ("E", 4)]))

        def staff(m, sn, voice):
            return "".join('<note><pitch><step>E</step><octave>2</octave></pitch><duration>2</duration><voice>%d</voice><type>quarter</type><staff>%d</staff>%s</note>'
                           % (voice, sn, '<notations><technical><string>6</string><fret>%d</fret></technical></notations>' % e["notes"][0]["fret"] if sn == 2 else "")
                           for e in m["events"])

        def part(pid, bars):
            out = []
            for i, m in enumerate(bars):
                attrs = ('<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves>'
                         '<clef number="1"><sign>G</sign><line>2</line><clef-octave-change>-1</clef-octave-change></clef>'
                         '<clef number="2"><sign>TAB</sign><line>5</line></clef><staff-details number="2"><staff-lines>6</staff-lines>%s</staff-details></attributes>'
                         '<sound tempo="120"/>' % tuning) if i == 0 else ""
                out.append('<measure number="%d">%s%s<backup><duration>8</duration></backup>%s</measure>' % (i + 1, attrs, staff(m, 1, 1), staff(m, 2, 5)))
            return '<part id="%s">%s</part>' % (pid, "".join(out))
        return ('<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list>'
                '<score-part id="P1"><part-name>Lead Guitar</part-name></score-part><score-part id="P2"><part-name>Rhythm Guitar</part-name></score-part>'
                '</part-list>' + part("P1", data["tracks"]["Lead"]) + part("P2", data["tracks"]["Rhythm"]) + '</score-partwise>')

    for label, xml in (("a normal two-part score", full), ("a two-staff score", two_staff(tab_sample()))):
        pick(page, zbuf("g.zip", [("s/sample_v0.2.0.json", tab_sample()), ("s/sample_v0.2.0.musicxml", xml)]))
        try:
            page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface > *').length > 0", timeout=15000)
        except Exception:
            pass
        page.wait_for_timeout(500)
        msg = msg_now(page)
        ok(page.locator("#tpat .at-surface > *").count() > 0 and "모자람" not in msg and "맞지 않아" not in msg, "W19 GPT3 T07 %s is still drawn (%r)" % (label, msg[:200]))
    ok(not errs, "W19 GPT3 T07 page errors: %s" % errs[:3])
    ctx.close()

    # ---- w19_timeline_validate (T08): bar start times out of common sense play on the tempo grid, with one note
    ctx, page, errs = fresh("YOU")
    NOTE = "마디별 시각을 쓰지 않음"
    for label, field, val, want in (("first bar at -100 s", "measure_start_seconds", [-100 + 2 * i for i in range(8)], "-100초"),
                                    ("a bar at 700000 s", "measure_start_seconds", [0, 2, 4, 700000, 700002, 700004, 700006, 700008], "0.2~30초"),
                                    ("the reviewer's start_sec -100 and 700000", "start_sec", [-100, 700000, 700002, 700004, 700006, 700008, 700010, 700012], "-100초"),
                                    # v0.24.1 review: the first bar may be a short pickup, so the short bar sits in the middle
                                    ("a bar of 0.1 s", "measure_start_seconds", [0, 2, 4, 4.1, 6.1, 8.1, 10.1, 12.1], "0.2~30초"),
                                    ("a bar going back in time", "measure_start_seconds", [0, 2, 4, 3, 6, 8, 10, 12], "0.2~30초"),
                                    ("bars ending before 0 s", "measure_start_seconds", [-10 + 0.25 * i for i in range(8)], "0초보다 앞")):
        d = tab_sample()
        if field == "start_sec":
            for i, m in enumerate(d["tracks"]["Lead"]):
                m["start_sec"] = val[i]
        else:
            d[field] = val
        load(page, jbuf("tl.json", d), 8)
        msg = msg_now(page)
        ok(page.locator(".tp-m").count() == 8 and "채보를 쓸 수 없음" not in msg and msg.count(NOTE) == 1 and want in msg and "고정 템포로 재생" in msg,
           "W19 GPT3 T08 %s: the file loads, one note (%r)" % (label, msg[:200]))
        ok(time_line(page) == "grid", "W19 GPT3 T08 %s: plays on the tempo grid" % label)
    # rubato (0.8-3 s a bar) and a pickup bar (half a second, starting at -0.5 s) keep the bar timeline, no note
    rub = tab_sample(); rub["measure_start_seconds"] = [0, 0.8, 3.8, 5.0, 8.0, 9.5, 10.3, 13.3]
    pk = tab_sample()
    for k in pk["tracks"]:
        for i, m in enumerate(pk["tracks"][k]):
            m["measure"] = i
        pk["tracks"][k][0]["events"] = pk["tracks"][k][0]["events"][:1]
    pk["measure_start_seconds"] = [-0.5, 0, 2, 4, 6, 8, 10, 12]
    for label, d in (("rubato", rub), ("a pickup bar", pk)):
        load(page, jbuf("ok.json", d), 8)
        msg = msg_now(page)
        ok(page.locator(".tp-m").count() == 8 and NOTE not in msg and "채보를 쓸 수 없음" not in msg, "W19 GPT3 T08 %s: no note (%r)" % (label, msg[:200]))
        ok(time_line(page) == "timeline", "W19 GPT3 T08 %s keeps the bar timeline" % label)
    ok(not errs, "W19 GPT3 T08 page errors: %s" % errs[:3])
    ctx.close()

    # ---- w19_preserve_sub (T09) on YOU's real layout: the transcription (v0.1.9) has one Interlude for bars 55-70, the
    # song has two sections there (간주 앞 55–62 A1 CLEAN, 간주 뒤 63–70 A2 DRIVE): only the bar ranges split them
    you_secs = [("Verse", 1, 8), ("Pre-Chorus", 9, 16), ("Chorus", 17, 28), ("Verse 2", 29, 36), ("Pre-Chorus 2", 37, 44), ("Chorus 2", 45, 54),
                ("Interlude", 55, 70), ("Solo", 71, 78), ("Hook", 79, 96)]
    lay = [(no, s) for s, a, b in you_secs for no in range(a, b + 1)]
    you = {"tempo_bpm": 110, "time_signature": [4, 4], "tracks": {"Lead": plain_bars(lay, 7), "Rhythm": plain_bars(lay, 0)}}
    ctx, page, errs = fresh("YOU")
    load(page, jbuf("you.json", you), 96)
    s55, s63 = scene_at(page, 54)[0], scene_at(page, 62)
    ok("간주 앞" in s55 and "A1 CLEAN" in s55 and "간주 뒤" in s63[0] and "A2 DRIVE" in s63[0] and s63[1].startswith("63/96"),
       "W19 GPT3 sub YOU's '1–8마디 · 0:01' bar ranges place the Scene line (bar 55 %r, bar 63 %r)" % (s55, s63))
    song = page.evaluate("() => window.FLEXAPP.RIG.YOU.perform.sections.map(x => [x.sub || null, x.roman || null])")
    go(page, "#rig--YOU--cue")
    page.locator('[data-secedit="0"]').click()
    page.fill("#se-name", "벌스 하나")
    page.locator("[data-secsave]").click()
    page.wait_for_timeout(150)
    st = page.evaluate("() => (window.FLEXAPP.REC().perf.YOU || {s: []}).s.map(x => [x.name, x.sub || null, x.roman || null])")
    ok(len(st) == 10 and st[0] == ["벌스 하나", "1–8마디 · 0:01", "I | v | IV | iv"] and [x[1:] for x in st] == song,
       "W19 GPT3 T09 renamed section keeps its bar range and Roman numerals, the others too (%s)" % st[:2])
    row = page.inner_text(".secs li >> nth=0")
    ok("벌스 하나" in row and "1–8마디 · 0:01" in row, "W19 GPT3 T09 the play order row shows the kept bar range (%r)" % row)
    go(page, "#tab--YOU")
    try:
        page.wait_for_function("() => document.querySelectorAll('.tp-m').length === 96", timeout=6000)
    except Exception:
        pass
    page.wait_for_timeout(300)
    a1, a63 = scene_at(page, 0)[0], scene_at(page, 62)[0]
    ok("벌스 하나" in a1 and "A1 CLEAN" in a1 and "간주 뒤" in a63 and "A2 DRIVE" in a63,
       "W19 GPT3 T09 after the rename the Scene line keeps its bars (bar 1 %r, bar 63 %r)" % (a1, a63))
    ok(not errs, "W19 GPT3 T09 page errors: %s" % errs[:3])
    ctx.close()

    # ---- w14_perf_migrate (T10): import, then the stored record read back on reload, keep sub and roman
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    long_roman = "I V vi IV | " * 40
    rec = {"v": 3, "env": {}, "tut": {}, "steps": {}, "chk": {}, "diag": {}, "lvl": {}, "bpm": {}, "ui": {}, "prac": {}, "ts": {},
           "perf": {"YOU": {"t": "2099-01-01 00:00:00", "s": [{"name": "Verse", "scene": "A1 CLEAN", "sub": "1–8마디 · 0:01", "roman": "I | v | IV | iv"},
                                                             {"name": "Long", "scene": "A2 DRIVE", "sub": "m9~16 · 0:18", "roman": long_roman},
                                                             {"name": "Odd", "scene": "A2 DRIVE", "sub": 17, "roman": ["I"]}]}}}
    go(page, "#diag--records")
    page.fill("#importbox", json.dumps({"app": "flexrig", "schema": "flexrig-records/3", "data": rec}, ensure_ascii=False))
    page.locator("[data-importtxt]").click()
    page.wait_for_timeout(150)
    want = [["1–8마디 · 0:01", "I | v | IV | iv"], ["m9~16 · 0:18", long_roman[:300]], [None, None]]
    got = page.evaluate("() => ((window.FLEXAPP.REC().perf.YOU || {}).s || []).map(x => [x.sub === undefined ? null : x.sub, x.roman === undefined ? null : x.roman])")
    ok(got == want, "W19 GPT3 T10 an imported record keeps sub and roman (strings, 300 characters), drops other types (%s)" % [g[:1] for g in got])
    page.reload()
    page.wait_for_timeout(300)
    got = page.evaluate("() => ((window.FLEXAPP.REC().perf.YOU || {}).s || []).map(x => [x.sub === undefined ? null : x.sub, x.roman === undefined ? null : x.roman])")
    ok(got == want, "W19 GPT3 T10 the stored record read back on reload keeps them (%s)" % [g[:1] for g in got])
    ok(not errs, "W19 GPT3 T10 page errors: %s" % errs[:3])
    ctx.close()

    # ---- w19_sub_format: LEMON writes its bar ranges as 'm1~5 · 0:00'. A transcription whose sections do not match the
    # song's in number (the two bridge sections as one) gets a Scene line only from those ranges
    ctx, page, errs = fresh("LEMON")
    page_secs = page.evaluate("() => window.FLEXAPP.RIG.LEMON.perform.sections.map(x => [x.name, x.scene, x.sub])")
    secs = []
    for j, (nm, sc, sub) in enumerate(page_secs):
        a, b = [int(x) for x in sub.split(" ")[0][1:].split("~")]
        secs += [(no, "Bridge" if j in (9, 10) else "S%d" % j) for no in range(a, b + 1)]
    lemon = {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"Lead": plain_bars(secs, 5)}}
    ok(len(secs) == 92 and page_secs[0][2].startswith("m1~5"), "W19 GPT3 sub LEMON's section notes are in the 'm1~5 · 0:00' form (%r)" % page_secs[0][2])
    load(page, jbuf("lemon.json", lemon), 92)
    b1, b60, b68 = scene_at(page, 0)[0], scene_at(page, 59)[0], scene_at(page, 67)[0]
    ok("인트로" in b1 and "A1 ARP" in b1 and "브리지 앞" in b60 and "A2 LEAD" in b60 and "브리지 솔로" in b68 and "A3 SOLO" in b68,
       "W19 GPT3 sub LEMON's 'm1~5' bar ranges place the Scene line (bar 1 %r, bar 60 %r, bar 68 %r)" % (b1, b60, b68))
    ok(not errs, "W19 GPT3 sub page errors: %s" % errs[:3])
    ctx.close()


def w19_origin(browser, kw):
    """v0.24.1 (found while fixing T08): a grid origin that puts the whole song before 0 s (original_audio_review.
    grid_origin_seconds_approx -100 on 16 s of bars) passed the -3600..3600 check and then the playback loop seeked to
    0 s, still past the end, forever (stack overflow). Now the file is refused with the reason, and the loop never
    recurses at the end of a song."""
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)[:200]))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    d = tab_sample()
    d["original_audio_review"] = {"grid_origin_seconds_approx": -100}
    page.set_input_files("#tpjson", files=[{"name": "neg.json", "mimeType": "application/json", "buffer": json.dumps(d).encode()}])
    page.wait_for_timeout(700)
    msg = page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""
    ok("음원 시작 위치" in msg and "곡 끝" in msg, "W19 origin a grid origin past the song's end is refused with the reason (%r)" % msg[:120])
    # a negative origin inside the song (a pickup before the audio starts) still loads
    d = tab_sample()
    d["original_audio_review"] = {"grid_origin_seconds_approx": -3}
    page.set_input_files("#tpjson", files=[{"name": "pick.json", "mimeType": "application/json", "buffer": json.dumps(d).encode()}])
    page.wait_for_timeout(700)
    ok(page.locator(".tp-m").count() > 0 and "곡 끝" not in page.inner_text("#tpmsg"), "W19 origin -3 s (inside the song) still loads")
    ok(not [e for e in errs if "stack" in e.lower()], "W19 origin no stack overflow (%r)" % errs[:2])
    ok(not errs, "W19 origin page errors: %s" % errs[:3])
    ctx.close()


def w19_review(browser, kw):
    """v0.24.1 final review (TAB): a short pickup bar (one 16th, 0.125 s) keeps the bar timeline; a stored transcription
    whose timeline is not used says so when it opens again (not only on import); a grid origin past the song's end
    does not refuse a file whose bar timeline is used (the origin is not read then)."""
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)[:200]))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    note = "마디별 시각을 쓰지 않음"

    def put(d, name):
        # the loader picker, or "채보 바꾸기" in the settings once a transcription is loaded
        f = [{"name": name, "mimeType": "application/json", "buffer": json.dumps(d).encode()}]
        if page.locator("#tpjson").count():
            page.set_input_files("#tpjson", files=f)
        else:
            page.click("[data-tp=sheet]")
            page.wait_for_timeout(150)
            page.set_input_files("#tpjson2", files=f)
            page.keyboard.press("Escape")
        page.wait_for_timeout(700)
        return page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""

    d = tab_sample()
    d["measure_start_seconds"] = [0, 0.125] + [0.125 + 2 * i for i in range(1, len(d["tracks"][list(d["tracks"])[0]]) - 1)]
    msg = put(d, "pickup.json")
    ok(note not in msg and page.locator(".tp-m").count() > 0, "W19 review a 0.125 s pickup bar keeps the bar timeline (%r)" % msg[:120])
    # a bar of 0.1 s in the middle: the timeline is not used, said on import and again when the stored file opens
    d = tab_sample()
    n = len(d["tracks"][list(d["tracks"])[0]])
    d["measure_start_seconds"] = [2 * i for i in range(3)] + [4.1] + [4.1 + 2 * i for i in range(1, n - 3)]
    msg = put(d, "short.json")
    ok(note in msg, "W19 review a 0.1 s middle bar: the note on import (%r)" % msg[:120])
    go(page, "#tab--LEMON")
    page.wait_for_timeout(400)
    go(page, "#tab--YOU")
    page.wait_for_timeout(900)
    ok(note in page.inner_text("#tpmsg"), "W19 review the stored file says it again when it opens (%r)" % page.inner_text("#tpmsg")[:120])
    # a grid origin past the end with a usable bar timeline: loads (the origin is not used)
    d = tab_sample()
    d["measure_start_seconds"] = [2 * i for i in range(n)]
    d["original_audio_review"] = {"grid_origin_seconds_approx": -100}
    msg = put(d, "tlorigin.json")
    ok("곡 끝" not in msg and page.locator(".tp-m").count() > 0, "W19 review a bar timeline wins over a bad grid origin (%r)" % msg[:120])
    ok(not errs, "W19 review page errors: %s" % errs[:3])
    ctx.close()


def w20(browser, kw):
    """v0.11.0 practice integration: Scene line from the rig's song sections, A-B loop from the settings, timeline strip
    (bars without a song file, waveform with one), tap the strip to go there."""
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "sample.json", "mimeType": "application/json", "buffer": json.dumps(tab_sample()).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    page.wait_for_timeout(200)
    ok("A1 CLEAN" in page.inner_text("#tpscene"), "W20 Scene line from YOU sections (bars 1-8 = A1 CLEAN): %r" % page.inner_text("#tpscene"))
    ok(page.locator("#tpwave line.wl").count() == 1 and page.locator("#tpwave line.ws").count() == 3, "W20 bar timeline with 3 section ticks")
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.fill("#tpla", "3")
    page.fill("#tplb", "4")
    page.click("[data-tp=abloop]")
    page.wait_for_timeout(300)
    ok(page.inner_text("#tppos").startswith("3/8마디") and page.get_attribute("[data-tp=loop]", "aria-pressed") == "true", "W20 A-B loop 3~4 (%r)" % page.inner_text("#tppos"))
    ok(page.locator("#tpwave rect.wlp").count() == 1, "W20 loop drawn on the strip")
    page.click("[data-tp=sheet]"); page.wait_for_timeout(100)
    if page.get_attribute("[data-tp=count]", "aria-pressed") == "true":
        page.click("[data-tp=count]")
    page.keyboard.press("Escape")
    page.click("[data-tp=play]")
    page.wait_for_timeout(4600)
    pos = page.inner_text("#tppos")
    ok(pos.startswith(("3/8", "4/8")), "W20 A-B loop holds while playing (%r)" % pos)
    page.click("[data-tp=play]")
    bb = page.locator("#tpwave").bounding_box()
    page.mouse.click(bb["x"] + bb["width"] * 0.95, bb["y"] + bb["height"] / 2)
    page.wait_for_timeout(300)
    ok(page.inner_text("#tppos").startswith("8/8마디") and page.get_attribute("[data-tp=loop]", "aria-pressed") == "false", "W20 tap the strip: bar 8, loop dropped (%r)" % page.inner_text("#tppos"))
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.set_input_files("#tpaud2", files=[{"name": "silence.wav", "mimeType": "audio/wav", "buffer": silent_wav(18)}])
    try:
        page.wait_for_selector("#tpwave path.wv", timeout=8000)
    except Exception:
        pass
    ok(page.locator("#tpwave path.wv").count() == 1, "W20 waveform drawn from the song file")
    ok(not errs, "W20 page errors: %s" % errs[:3])
    ctx.close()


def w21(browser, kw):
    """v0.12.0 effect pictures: every demo card has a picture, and moving a slider redraws it."""
    L = json.load(open(os.path.join(ROOT, "data", "param_glossary.json"), encoding="utf-8"))["lessons"]
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    missing = []
    for c in L["order"]:
        go(page, "#learn--fx--" + c)
        if page.locator(".fx-viz svg").count() != page.locator(".fx-demo").count():
            missing.append(c)
    ok(not missing, "W21 every demo has a picture: missing %s" % missing)
    go(page, "#learn--fx--delay")
    page.locator("[data-fxs=time_ms] >> nth=0").fill("545")
    page.wait_for_timeout(100)
    ok("545 ms" in page.inner_text(".fx-viz >> nth=0") and "@83 BPM" in page.inner_text(".fx-viz >> nth=0"), "W21 delay picture follows the slider (545 ms = dotted 8th at 83 BPM)")
    go(page, "#learn--fx--eq")
    page.locator("[data-fxs=low] >> nth=0").fill("100")
    page.wait_for_timeout(100)
    ok("저음 12.0 dB" in page.inner_text(".fx-viz >> nth=0"), "W21 EQ picture follows the slider")
    ok(not errs, "W21 page errors: %s" % errs[:3])
    ctx.close()


def w22(browser, kw):
    """v0.13.0 transcription review: a made-up *_checked.json (audio_check on notes) shows a review chip, coloured
    notes, strip marks, a list with suggestions; decisions are kept and exported."""
    d = tab_sample()
    lead = d["tracks"]["Lead"]
    for mi, m in enumerate(lead):
        for ei, e in enumerate(m["events"]):
            for n in e["notes"]:
                n["audio_check"] = {"status": "ok", "alt_midi": None, "gap_m_db": 0.4, "gap_s_db": 0.2, "source": "sw_guitar", "section_trust": "높음", "tool": "tab_check 0.1.0"}
    lead[2]["events"][1]["notes"][0]["audio_check"].update({"status": "alt", "alt_midi": 48, "gap_m_db": 7.2, "gap_s_db": 6.8})
    lead[5]["events"][0]["notes"][0]["audio_check"].update({"status": "doubt", "gap_m_db": 5.1, "gap_s_db": 4.0, "section_trust": "낮음"})
    ctx = browser.new_context(accept_downloads=True, **kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "sample_checked.json", "mimeType": "application/json", "buffer": json.dumps(d).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    ok(page.inner_text(".tp-rvchip") == "검토 2", "W22 review chip counts alt + doubt (%r)" % page.inner_text(".tp-rvchip"))
    ok(page.locator('.tp-m text[style*="#ff8a3d"]').count() == 1 and page.locator('.tp-m text[style*="#f3b23b"]').count() == 1, "W22 suggestion and doubt coloured on the tab")
    ok(page.locator("#tpwave rect[style]").count() == 2, "W22 strip marks the two bars")
    page.click(".tp-rvchip")
    page.wait_for_timeout(200)
    ok(page.locator(".rv-list li").count() == 2, "W22 list shows the two notes")
    first = page.inner_text(".rv-list li >> nth=0")
    ok("3마디" in first and "→ C3" in first and "6현 8" in first, "W22 suggestion with its fingering (%r)" % first.replace("\n", " ")[:120])
    page.click("[data-tp=rvf][data-a=high]")
    page.wait_for_timeout(100)
    ok(page.locator(".rv-list li").count() == 1, "W22 high-trust filter")
    page.click("[data-tp=rvf][data-a=high]")
    page.click(".rv-list li >> nth=0 >> [data-tp=rvset] >> nth=1")
    page.wait_for_timeout(200)
    ok(page.locator('.tp-m text[style*="#ff6b5e"]').count() == 1, "W22 'fix' decision recolours the note")
    ok(page.inner_text(".tp-rvchip") == "검토 1", "W22 chip counts what is still undecided (%r)" % page.inner_text(".tp-rvchip"))
    ok(page.evaluate("() => { const a = document.activeElement; return !!a && a.getAttribute('data-tp') === 'rvset' && /#fix$/.test(a.getAttribute('data-a')); }"), "W22 focus stays on the pressed decision button")
    with page.expect_download() as dl:
        page.click("[data-tp=rvexport]")
    out = json.load(open(dl.value.path(), encoding="utf-8"))
    ok(len(out["decisions"]) == 1 and out["decisions"][0]["decision"] == "fix" and out["decisions"][0]["measure"] == 3 and out["decisions"][0]["bar_index"] == 2, "W22 decisions exported")
    page.wait_for_timeout(200)
    ok(page.inner_text("#rvmsg").strip() != "", "W22 export result shown inside the sheet (%r)" % page.inner_text("#rvmsg"))
    page.click(".rv-list li >> nth=0 >> [data-tp=rvgo]")
    page.wait_for_timeout(200)
    ok(page.inner_text("#tppos").startswith("3/8마디"), "W22 go to the note's bar (%r)" % page.inner_text("#tppos"))
    page.reload()
    go(page, "#tab--YOU")
    page.wait_for_selector(".tp-m", timeout=5000)
    ok(page.locator('.tp-m text[style*="#ff6b5e"]').count() == 1, "W22 decision kept after reload")
    # a corrected transcription (that note now on another fret): the old decision is dropped, not moved to another note
    d["tracks"]["Lead"][2]["events"][1]["notes"][0]["fret"] = 8
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.set_input_files("#tpjson2", files=[{"name": "sample_v2_checked.json", "mimeType": "application/json", "buffer": json.dumps(d).encode("utf-8")}])
    page.wait_for_timeout(600)
    ok(page.locator('.tp-m text[style*="#ff6b5e"]').count() == 0 and "검토 결정 1개" in page.inner_text("#tpmsg"), "W22 decision dropped for a changed note (%r)" % page.inner_text("#tpmsg"))
    ok(page.inner_text(".tp-rvchip") == "검토 2", "W22 chip back to 2 after the drop")
    ok(not errs, "W22 page errors: %s" % errs[:3])
    ctx.close()
    # alphaTab: four equal notes in a bar, only the 4th checked: the 4th is the one coloured
    import io
    import zipfile
    d2 = tab_sample()
    d2["tracks"]["Lead"][2]["events"][3]["notes"][0]["audio_check"] = {"status": "alt", "alt_midi": 48, "gap_m_db": 7.0, "gap_s_db": None, "source": "sw_guitar", "section_trust": "높음", "tool": "tab_check 0.1.0"}
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("s/s_checked.json", json.dumps(d2))
        z.writestr("s/s.musicxml", tab_sample_xml())
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "s.zip", "mimeType": "application/zip", "buffer": buf.getvalue()}])
    page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface text').length > 0", timeout=15000)
    page.wait_for_timeout(800)
    r = page.evaluate("""() => { const t = [...document.querySelectorAll('#tpat .at-surface text')].filter(x => x.textContent.trim() === '7')
        .map(x => { const b = x.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), /ff8a3d/i.test((x.getAttribute('fill') || '') + (x.getAttribute('style') || ''))]; });
      const c = t.filter(x => x[2]); if (c.length !== 1) return 'coloured ' + c.length;
      return t.filter(x => x[1] === c[0][1]).every(x => x[0] <= c[0][0]) ? 'last' : 'not last'; }""")
    ok(r == "last", "W22 alphaTab colours the checked 4th note, not the first equal one (%s)" % r)
    page.click(".tp-rvchip")
    page.wait_for_timeout(200)
    ok("S ?" in page.inner_text(".rv-list li >> nth=0") and "null" not in page.inner_text(".rv-list li >> nth=0"), "W22 missing score gap shown as ?")
    ok(not errs, "W22 alphaTab page errors: %s" % errs[:3])
    ctx.close()


def pluck_wav(seconds=4, rate=22050, junk=0):
    """Made-up guitar-like notes (decaying sines, a new note every 0.5 s) as 16-bit WAV."""
    import math
    import struct
    out = []
    for k in range(int(seconds * 2)):
        f = [82.4, 110.0, 146.8, 196.0][k % 4]
        for i in range(rate // 2):
            t = i / rate
            out.append(int(16000 * math.exp(-t * 4) * math.sin(2 * math.pi * f * t)))
    data = struct.pack("<%dh" % len(out), *out)
    pad = (b"JUNK" + struct.pack("<I", junk) + b"\0" * junk) if junk else b""
    return b"RIFF" + struct.pack("<I", 36 + len(pad) + len(data)) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 1, 1, rate, rate * 2, 2, 16) + pad + b"data" + struct.pack("<I", len(data)) + data


def w23(browser, kw):
    """v0.14.0 Tone Lab: blocks in order, split in two lanes, heard with a level readout and a spectrum; presets from the
    chain course; the user's own file; settings kept; the demo cards keep working after the engine change."""
    ctx = browser.new_context(accept_downloads=True, **kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#learn--fx")
    ok(page.locator('a.fx-chainlink[href="#learn--fx--lab"]').count() == 1, "W23 effects course links Tone Lab")
    go(page, "#learn--fx--lab")
    blocks = lambda: page.locator("#tlchain .tl-b:not(.add)").all_inner_texts()
    ok(blocks() == ["컴프", "오버드라이브", "앰프", "캐비닛", "코러스", "딜레이", "리버브"], "W23 default chain (%s)" % blocks())
    ok("Straight" in page.inner_text(".tl-flex summary"), "W23 Flex Prime path for a series chain")
    page.click("[data-fx=play][data-k=tonelab]")
    page.wait_for_timeout(1200)
    lv = page.inner_text("#tllv")
    ok("원래" in lv and "체인" in lv and "맞춤" in lv and "dB" in lv, "W23 level readout while playing (%r)" % lv)
    ok(len(page.get_attribute("#tlsw", "d") or "") > 200 and len(page.get_attribute("#tlsd", "d") or "") > 200, "W23 spectrum drawn for original and chain")
    page.click("#tlchain .tl-b >> text=앰프")
    page.click("[data-tl=mv][data-a='-1']")
    try:  # v0.19.0: the block move animates; a busy WebKit run needed more than a fixed 200 ms once
        page.wait_for_function("() => [...document.querySelectorAll('#tlchain .tl-b:not(.add)')].slice(0, 3).map(b => b.innerText.trim()).join() === '컴프,앰프,오버드라이브'", timeout=3000)
    except Exception:
        pass
    ok(blocks()[:3] == ["컴프", "앰프", "오버드라이브"], "W23 move a block forward (%s)" % blocks()[:3])
    ok(page.evaluate("document.activeElement && document.activeElement.getAttribute('data-tl')") == "mv", "W23 focus stays on the move button")
    page.click("[data-tl=par]")
    page.wait_for_timeout(200)
    ok(page.locator(".tl-lane").count() == 4 and page.locator(".fx-split .tl-lane").count() == 2, "W23 parallel: front, A, B, back")
    page.click("[data-tl=add][data-a=b]")
    page.wait_for_timeout(200)
    page.click("#sheet [data-tl=put][data-a='b:fuzz']")
    page.wait_for_timeout(300)
    ok("퍼즈" in page.inner_text(".fx-split .tl-lane >> nth=1"), "W23 block added to lane B")
    ok(page.evaluate("document.activeElement && document.activeElement.getAttribute('data-tl')") == "sel", "W23 focus on the new block after adding")
    page.click("[data-tl=preset][data-a='3']")
    page.wait_for_timeout(800)
    ok("병렬: 클린 + 퍼즈" in page.inner_text("#tlmsg") and "분기 경로" in page.inner_text(".tl-flex summary"), "W23 parallel preset loads with a split path")
    ok(blocks() == ["컴프", "앰프", "캐비닛", "퍼즈", "앰프", "캐비닛", "테이프 에코", "리버브"], "W23 preset blocks (%s)" % blocks())
    page.click("[data-tl=par]")
    page.wait_for_timeout(200)
    ok(blocks() == ["컴프", "테이프 에코", "리버브"], "W23 series view keeps the back lane after the front (%s)" % blocks())
    page.click("[data-tl=par]")
    page.wait_for_timeout(200)
    ok(blocks() == ["컴프", "앰프", "캐비닛", "퍼즈", "앰프", "캐비닛", "테이프 에코", "리버브"], "W23 parallel off and on keeps the order (%s)" % blocks())
    page.click("[data-tl=match]")
    page.wait_for_timeout(400)
    ok("맞춤 꺼짐" in page.inner_text("#tllv"), "W23 level match can be turned off")
    page.click("[data-tl=match]")
    page.set_input_files("#tldi", files=[{"name": "my_di.wav", "mimeType": "audio/wav", "buffer": pluck_wav()}])
    page.wait_for_function("() => document.querySelector('[data-tl=src][data-a=di]') && document.querySelector('[data-tl=src][data-a=di]').getAttribute('aria-pressed') === 'true'", timeout=5000)
    txt = page.inner_text("#tlplay")
    ok("my_di.wav" in txt and "음 시작 8곳" in txt, "W23 own file read, note starts found (%r)" % [x for x in txt.split("\n") if "내 파일" in x])
    page.set_input_files("#tldi", files=[{"name": "long_di.wav", "mimeType": "audio/wav", "buffer": pluck_wav(40)}])
    page.wait_for_function("() => /내 파일: long_di\\.wav/.test(document.getElementById('tlplay').innerText)", timeout=8000)
    ok("30.0초" in page.inner_text("#tlplay"), "W23 a long WAV is cut to 30 s before decoding")
    page.set_input_files("#tldi", files=[{"name": "meta_di.wav", "mimeType": "audio/wav", "buffer": pluck_wav(3, junk=200000)}])
    page.wait_for_function("() => /내 파일: meta_di\\.wav/.test(document.getElementById('tlplay').innerText)", timeout=8000)
    ok("3.0초" in page.inner_text("#tlplay"), "W23 a WAV with a large metadata chunk before the samples is read")
    page.set_input_files("#tldi", files=[{"name": "big.mp3", "mimeType": "audio/mpeg", "buffer": b"\xff\xfb" * (1800 * 1024)}])
    page.wait_for_timeout(500)
    ok("3 MB까지" in page.inner_text("#tlmsg"), "W23 a large non-WAV file is refused (%r)" % page.inner_text("#tlmsg"))
    with page.expect_download() as dl:
        page.click("[data-tl=export]")
    out = json.load(open(dl.value.path(), encoding="utf-8"))
    ok(out["par"] is True and [b["id"] for b in out["b"]] == ["fuzz", "amp", "cab"] and out["src"] == "di", "W23 chain exported")
    page.reload()
    go(page, "#learn--fx--lab")
    page.wait_for_timeout(800)
    ok(blocks()[3] == "퍼즈" and page.get_attribute("[data-tl=src][data-a=di]", "aria-pressed") == "true", "W23 chain and own file kept after reload")
    page.click("[data-tl=src][data-a=riff]")
    page.reload()
    go(page, "#learn--fx--lab")
    page.wait_for_timeout(1000)
    ok(page.get_attribute("[data-tl=src][data-a=di]", "disabled") is None and page.get_attribute("[data-tl=src][data-a=riff]", "aria-pressed") == "true", "W23 own file read back while another source is chosen")
    page.click("[data-fx=play][data-k=tonelab]")
    page.wait_for_timeout(600)
    page.click("[data-fx=play][data-k=tonelab]")
    page.wait_for_timeout(200)
    ok("듣기를 누르면" in page.inner_text("#tllv"), "W23 stop resets the level line (%r)" % page.inner_text("#tllv"))
    page.click("[data-fx=play][data-k=tonelab]")
    page.wait_for_timeout(300)
    go(page, "#learn--fx")
    go(page, "#learn--fx--lab")
    ok("듣기" in page.inner_text("[data-fx=play][data-k=tonelab]"), "W23 leaving the page stops the lab")
    # the demo cards after the engine change (notes per block): gate, auto wah, octave down, cabinet
    for route, n in (("#learn--fx--dyn", 1), ("#learn--fx--wah", 1), ("#learn--fx--pitch", 0), ("#learn--fx--cab", 0)):
        go(page, route)
        if n:
            page.click("[data-fxd='%d']" % n)  # the second demo is behind its switch (v0.15.2)
        page.click("[data-fx=play] >> nth=%d" % n)
        page.wait_for_timeout(300)
        ok(page.get_attribute("[data-fx=play] >> nth=%d" % n, "aria-pressed") == "true", "W23 demo still plays: %s" % route)
    ok(not errs, "W23 page errors: %s" % errs[:3])
    ctx.close()


def w24(browser, kw):
    """v0.15.0 fretboard and theory: general theory checked against known answers (A minor pentatonic, C major
    diatonic sevenths, A harmonic minor, chord shapes, Drop D power chord)."""
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#learn")
    ok(page.locator('[data-go="#learn--fb"]').count() == 1, "W24 learn tabs link the fretboard")
    go(page, "#learn--fb")
    tones = lambda: " ".join(page.inner_text(".fb-tones").split())
    ok(tones() == "A R C ♭3 D 4 E 5 G ♭7", "W24 A minor pentatonic spelled (%s)" % tones())
    ok(page.locator(".fb-nt").count() == 42 and page.locator(".fb-nt.r").count() == 8, "W24 notes on frets 0-15: 42, roots 8 (%d)" % page.locator(".fb-nt").count())
    page.click(".fb-nt.r >> nth=0")
    ok(page.inner_text("#fbinfo").startswith("A") and "R" in page.inner_text("#fbinfo"), "W24 tapping a note names it (%r)" % page.inner_text("#fbinfo"))
    page.select_option("#fbkind", "maj")
    page.click("[data-fb=root][data-a='0']")
    dia = " ".join(page.inner_text(".fb-dia-chips").split())
    ok(dia == "I Cmaj7 ii Dm7 iii Em7 IV Fmaj7 V G7 vi Am7 vii° Bm7♭5", "W24 C major diatonic sevenths (%s)" % dia)
    page.select_option("#fbkind", "hmin")
    page.click("[data-fb=root][data-a='9']")
    ok(tones() == "A R B 2 C ♭3 D 4 E 5 F ♭6 G♯ 7", "W24 A harmonic minor spelled with G♯ (%s)" % tones())
    ok("V E7" in " ".join(page.inner_text(".fb-dia-chips").split()), "W24 harmonic minor V is E7")
    page.click("[data-fb=go][data-a^='chord:9:min:']")
    shapes = lambda: [" ".join(x.split()) for x in page.locator(".fb-dia p").all_inner_texts()]
    ok(shapes() == ["6번 현 근음 (E 모양) 5 7 7 5 5 5", "5번 현 근음 (A 모양) × 0 2 2 1 0"], "W24 Am shapes (%s)" % shapes())
    page.select_option("#fbkind", "5")
    page.click("[data-fb=root][data-a='2']")
    page.select_option("#fbtun", "dropd")
    ok(shapes()[0].endswith("0 0 0 × × ×"), "W24 Drop D: D5 open on the low three strings (%s)" % shapes()[0])
    ok(page.text_content(".fb-neck text.fb-sn >> nth=0") == "D", "W24 tuning shown on the neck")
    page.select_option("#fbtun", "std")
    page.select_option("#fbkind", "m7b5")
    page.click("[data-fb=root][data-a='11']")
    ok(page.locator("[data-fb=go]").all_inner_texts() == ["C 메이저 (이오니안)", "A 내추럴 마이너 (에올리안)"], "W24 scales over Bm7♭5")
    page.click("[data-fb=win][data-a=all]")
    page.click("[data-fb=win][data-a='1']")
    ok(page.inner_text(".fb-wl") == "1~5프렛" and page.locator(".fb-nt.out").count() > 0, "W24 a five-fret window dims the rest")
    page.click("[data-fb=lab][data-a=nn]")
    ok("B" in page.text_content(".fb-nt.r >> nth=0"), "W24 note names instead of intervals")
    page.click("[data-fb=hear]")
    page.click("[data-fb=strum] >> nth=0")
    page.reload()
    go(page, "#learn--fb")
    ok(page.inner_text(".fb-head").startswith("Bm7♭5") and page.inner_text(".fb-wl") == "1~5프렛", "W24 choices kept after reload")
    # review fixes: spelled roots kept through chips, octave of a spelled note, flats for open strings, tone buttons
    page.click("[data-fb=win][data-a=all]")
    page.click("[data-fb=mode][data-a=scale]")
    page.select_option("#fbkind", "maj")
    page.click("[data-fb=root][data-a='6']")
    page.click("[data-fb=go][data-a^='chord:1:7']")
    ok(page.inner_text(".fb-head").startswith("C♯7") and " ".join(page.inner_text(".fb-tones").split()).startswith("C♯ R E♯ 3"), "W24 V of F♯ major opens as C♯7 (%r)" % page.inner_text(".fb-head"))
    page.click("[data-fb=mode][data-a=scale]")
    page.select_option("#fbkind", "min")
    page.click("[data-fb=root][data-a='3']")
    page.click(".fb-tones [data-fb=tone][data-a='8']")
    ok(page.inner_text("#fbinfo").startswith("C♭3 · ♭6"), "W24 a spelled note keeps its octave: C♭3 is B2 (%r)" % page.inner_text("#fbinfo"))
    page.click("[data-fb=root][data-a='4']")
    ok(page.inner_text("#fbinfo") == "음을 누르면 소리와 자리", "W24 the note readout clears when the root changes")
    page.select_option("#fbtun", "half")
    ok("E♭ A♭ D♭ G♭ B♭ E♭" in page.inner_text(".fb-card"), "W24 half step down strings named with flats")
    page.select_option("#fbtun", "std")
    # Tone Lab: a saved file that no longer decodes leaves the lab on a demo phrase
    page.evaluate("""() => new Promise(res => { const rq = indexedDB.open('flexrig-files', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('f'); rq.onerror = () => res(false); rq.onsuccess = () => { const tx = rq.result.transaction('f', 'readwrite');
      tx.objectStore('f').put({ name: 'broken.wav', blob: new Blob(['not audio'], { type: 'audio/wav' }) }, 'tonelab:di'); tx.oncomplete = () => { rq.result.close(); res(true); }; tx.onerror = () => res(false); }; })""")
    page.evaluate("() => { const s = JSON.parse(localStorage.getItem('flexrig.tonelab') || '{}'); s.src = 'di'; localStorage.setItem('flexrig.tonelab', JSON.stringify(s)); }")
    page.reload()
    go(page, "#learn--fx--lab")
    page.wait_for_timeout(1200)
    ok(page.get_attribute("[data-tl=src][data-a=riff]", "aria-pressed") == "true" and "broken.wav" in page.inner_text("#tlmsg"), "W24 broken saved file: back to a phrase, said why (%r)" % page.inner_text("#tlmsg"))
    ok(not errs, "W24 page errors: %s" % errs[:3])
    ctx.close()


CONTRAST_JS = """() => {
  const rgb = s => { const m = String(s).match(/[\\d.]+/g); return m ? m.map(Number) : null; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const hex = h => { h = h.trim().replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const out = [];
  // block tiles: colour under a black layer of --tdim (0.3 by default); text with its alpha over that
  document.querySelectorAll('.tile').forEach(t => {
    const cs = getComputedStyle(t), kc = cs.getPropertyValue('--kc'); if (!kc) return;
    const dim = Number(cs.getPropertyValue('--tdim') || 0.3), bg = hex(kc).map(v => v * (1 - dim));
    t.querySelectorAll('.nm, .sub, .st').forEach(e => { const c = rgb(getComputedStyle(e).color), a = c.length > 3 ? c[3] : 1; out.push([cr(c.slice(0, 3).map((v, k) => v * a + bg[k] * (1 - a)), bg), 'tile ' + e.className + ' ' + e.textContent.trim().slice(0, 12)]); });
  });
  // scene buttons: colour mixed with black (68 %) unless lit
  document.querySelectorAll('.scb a, .scn .tape').forEach(e => {
    const host = e.closest('[style*="--fc"]') || e, fc = getComputedStyle(host).getPropertyValue('--fc'); if (!fc || !/^\\s*#/.test(fc)) return;
    const lit = e.classList.contains('lit') || (e.closest('button') && e.closest('button').getAttribute('aria-pressed') === 'true');
    const bg = hex(fc).map(v => v * (lit ? 1 : 0.68)), c = rgb(getComputedStyle(e).color);
    out.push([cr(c, bg), 'scene ' + (lit ? 'lit ' : '') + e.textContent.trim().slice(0, 12)]);
  });
  // the stage strip: the current scene is its colour mixed 58 % with #151412, the next one is the full colour
  document.querySelectorAll('.press .fsr i.cur, .press .fsr i.go').forEach(e => {
    const fc = getComputedStyle(e).getPropertyValue('--fc'); if (!fc || !/^\\s*#/.test(fc)) return;
    const cur = e.classList.contains('cur'), base = [21, 20, 18], bg = hex(fc).map((v, k) => cur ? v * 0.58 + base[k] * 0.42 : v);
    out.push([cr(rgb(getComputedStyle(e).color), bg), 'stage ' + (cur ? 'cur ' : 'go ') + e.textContent.trim().slice(0, 12)]);
  });
  return out.filter(x => x[0] < 4.5).map(x => x[0].toFixed(2) + ' ' + x[1]);
}"""


def w25(browser, kw):
    """v0.15.1 rhythm strokes (teaching patterns) and the design checks of the same version."""
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#learn--fb")
    ok(page.locator('[data-go="#learn--rhythm"]').count() == 1, "W25 learn tabs link the rhythm page")
    go(page, "#learn--rhythm")
    pats = page.eval_on_selector_all("#rhpat option", "o => o.map(x => x.value)")
    ok(len(pats) == 7, "W25 seven patterns (%s)" % pats)
    for pid in pats:
        page.select_option("#rhpat", pid)
        page.wait_for_timeout(60)
        dirs = page.eval_on_selector_all(".rh-grid .rh-a", "a => a.map(p => { const m = p.getAttribute('d').match(/M[\\d.]+ (\\d+)L[\\d.]+ (\\d+)/); return Number(m[1]) < Number(m[2]) ? 'D' : 'U'; })")
        n = len(dirs)
        ok(n in (8, 16) and page.locator(".rh-c").count() == n, "W25 %s: one arrow per subdivision (%d)" % (pid, n))
        if pid != "rock8":
            ok(all(d == ("D" if i % 2 == 0 else "U") for i, d in enumerate(dirs)), "W25 %s: down on the beat side, up between (%s)" % (pid, "".join(dirs)))
        else:
            ok(set(dirs) == {"D"}, "W25 rock8: all downstrokes")
    page.select_option("#rhpat", "funk2")
    page.wait_for_timeout(100)
    ok(page.locator(".rh-grid .rh-a.ghost").count() == 6 and page.locator(".rh-grid .rh-a.mute").count() == 4 and page.locator(".rh-grid .rh-a.strong").count() == 2, "W25 funk2: ghosts, mutes, accents")
    ok(page.evaluate("() => getComputedStyle(document.querySelector('.rh-grid .rh-a.strong')).display") != "none", "W25 accent arrows are drawn")
    page.click("[data-fx=play][data-k=rhythm]")
    page.wait_for_timeout(1300)
    ok("멈춤" in page.inner_text("[data-k=rhythm]") and page.locator(".rh-c.on").count() == 1, "W25 play head on one subdivision")
    page.locator("[data-rh=bpm]").fill("120")
    page.click("[data-rh=ch][data-a=E9]")
    page.wait_for_timeout(300)
    ok(page.inner_text("#rhbpm") == "120" and page.get_attribute("[data-rh=ch][data-a=E9]", "aria-pressed") == "true", "W25 tempo and chord")
    go(page, "#learn--fb")
    go(page, "#learn--rhythm")
    ok("듣기" in page.inner_text("[data-k=rhythm]"), "W25 leaving the page stops the pattern")
    page.reload()
    go(page, "#learn--rhythm")
    ok(page.input_value("#rhpat") == "funk2" and page.inner_text("#rhbpm") == "120", "W25 choices kept after reload")
    # design: text on coloured boxes (rig tiles, scene buttons) at 4.5:1 or more
    low = []
    for r in ("#home", "#rig--YOU", "#rig--LEMON", "#rig--HYSTERIA", "#rig--HYSTERIA--blocks", "#rig--MASTER-D", "#play--MASTER-D", "#play--YOU", "#play--ANNIE", "#play--HYSTERIA"):
        go(page, r)
        page.wait_for_timeout(80)
        low += [r + " " + x for x in page.evaluate(CONTRAST_JS)]
    ok(not low, "W25 text on coloured boxes under 4.5:1: %s" % low[:4])
    heads = []
    for r in ("#learn--sound", "#tab--YOU", "#learn--fb", "#learn--rhythm", "#learn--fx--lab"):
        go(page, r)
        page.wait_for_timeout(80)
        heads += page.evaluate("() => { let last = 1, bad = []; document.querySelectorAll('#view h1,#view h2,#view h3,#view h4').forEach(h => { const n = Number(h.tagName[1]); if (n > last + 1) bad.push(h.tagName + ' ' + h.textContent.trim().slice(0, 20)); last = n; }); return bad; }")
    ok(not heads, "W25 headings without skipped levels: %s" % heads[:3])
    ok(not errs, "W25 page errors: %s" % errs[:3])
    ctx.close()


def w26(browser, kw):
    """v0.15.2: app-like screen, shorter pages, pictures in place of text, transcription marks and their trust."""
    import io
    import zipfile
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    ok("user-scalable=no" in page.get_attribute("meta[name=viewport]", "content") and page.locator("meta[name=apple-mobile-web-app-capable]").count() == 1, "W26 viewport fixed, home-screen app metas")
    ok(page.evaluate("getComputedStyle(document.documentElement).touchAction") == "pan-x pan-y", "W26 no pinch or double-tap zoom (touch-action)")
    go(page, "#home")
    page.click("[data-uiz='1.25']")
    page.wait_for_timeout(100)
    ok(page.evaluate("document.documentElement.scrollWidth") <= 391 and page.get_attribute("[data-uiz='1.25']", "aria-pressed") == "true", "W26 text size: larger, no sideways scroll")
    page.reload()
    go(page, "#home")
    ok(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--uiz').trim()") == "1.25", "W26 text size kept")
    page.click("[data-uiz='1']")
    go(page, "#learn--fx--delay")
    ok(page.evaluate("document.documentElement.scrollHeight") < 844 * 2.5, "W26 a lesson fits in about two screens")
    page.click("[data-fxtab=knob]")
    ok(page.is_visible(".fx-pane[data-pane=knob]") and not page.is_visible(".fx-pane[data-pane=how]"), "W26 lesson tabs switch in place")
    page.click("[data-fxd='1']")
    ok(page.is_visible(".fx-dw[data-dk='1']") and not page.is_visible(".fx-dw[data-dk='0']"), "W26 demo switch")
    go(page, "#learn--fx--chain")
    ok(page.locator("[data-fxcv]").count() == 4, "W26 chain page in four tabs")
    ok(page.locator(".fx-ladder li").count() == 9 and page.locator(".fx-posl .chainstrip li.on").count() == 8, "W26 order ladder and position strips")
    page.click("[data-fxcv='1']")
    ok(page.locator(".fx-pane[data-cvp='1'] .fx-path svg").count() == 5 and "Middle Split 3-4-3: 앞 3" not in page.inner_text(".fx-pane[data-cvp='1']"), "W26 five signal paths drawn (text not repeated)")
    go(page, "#learn--effects")
    n0 = page.locator("#view ul.list > li").count()
    page.click("[data-mmore]")
    page.wait_for_timeout(100)
    ok(n0 == 40 and page.locator("#view ul.list > li").count() == 120, "W26 dictionary 40 at a time (%d)" % n0)
    go(page, "#rig--HYSTERIA--blocks")
    ok(page.locator("details.blk-p").count() >= 8 and page.locator("details.blk-p[open]").count() == 0, "W26 block values folded")
    go(page, "#learn--map")
    ok(page.locator("details.mapch").count() >= 4 and page.locator("details.mapch[open]").count() == 1, "W26 manual map one chapter open")
    # transcription marks: palm mute, let ring and pick direction drawn from the JSON on the simple tab
    d = tab_sample()
    for e in d["tracks"]["Lead"][0]["events"]:
        e["palm_mute"] = True; e["stroke"] = "down"
    for e in d["tracks"]["Lead"][1]["events"]:
        e["let_ring"] = True; e["stroke"] = "up"
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "marks.json", "mimeType": "application/json", "buffer": json.dumps(d).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    pm = page.evaluate("() => [...document.querySelectorAll('.tp-m')[0].querySelectorAll('text.pm')].map(t => t.textContent)")
    ok(pm == ["P.M."] and page.evaluate("document.querySelectorAll('.tp-m')[0].querySelectorAll('line.pml').length") == 1, "W26 palm mute label and its span on the simple tab")
    ok(page.evaluate("[...document.querySelectorAll('.tp-m')[1].querySelectorAll('text.pm')].map(t => t.textContent).join()") == "let ring", "W26 let ring span")
    ok(page.evaluate("[...document.querySelectorAll('.tp-m')[0].querySelectorAll('text.sk')].map(t => t.textContent).join('')") == "↓↓↓↓" and page.evaluate("[...document.querySelectorAll('.tp-m')[1].querySelectorAll('text.sk')].map(t => t.textContent).join('')") == "↑↑↑↑", "W26 pick direction under the strings")
    # the score view: palm mute put onto the alphaTab notes; one changed note in the JSON is reported
    d["tracks"]["Lead"][2]["events"][0]["notes"][0]["fret"] = 9
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("s/s.json", json.dumps(d))
        z.writestr("s/s.musicxml", tab_sample_xml())
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.set_input_files("#tpjson2", files=[{"name": "s.zip", "mimeType": "application/zip", "buffer": buf.getvalue()}])
    page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface text').length > 0", timeout=15000)
    page.wait_for_timeout(800)
    ok("P.M." in page.evaluate("[...document.querySelectorAll('#tpat .at-surface text')].map(t => t.textContent).join(' ')"), "W26 palm mute shown on the score (not in the MusicXML)")
    ok("다른 마디: 리드 3" in page.inner_text("#tpmsg"), "W26 bars where JSON and score disagree (%r)" % page.inner_text("#tpmsg")[:120])
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    ok("팜 뮤트 4" in page.inner_text("#sheet") and "리드 3" in page.inner_text("#sheet"), "W26 marks and disagreements listed in the settings")
    page.click("[data-tp=plain]")
    page.wait_for_selector(".tp-m", timeout=5000)
    ok(page.locator("#tpat").count() == 0, "W26 plain JSON tab instead of the score")
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    ok("JSON 그대로를 골랐음" in page.inner_text("#sheet") and page.locator("[data-tp=atretry]").count() == 0, "W26 plain tab is a choice, not a failed score")
    page.click("[data-tp=plain]")
    ok(not errs, "W26 page errors: %s" % errs[:3])
    ctx.close()


def w27(browser, kw):
    """v0.15.3 ties in the simple tab and its pluck sound (no song file, click and count-in off)."""
    ctx = browser.new_context(**kw)
    ctx.add_init_script("""(() => {
      try { localStorage.setItem('flexrig.tp', JSON.stringify({ click: false, count: false, pluck: true, follow: true, std: false, plain: true })); } catch (e) {}
      window.__osc = 0;
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) { const o = C.prototype.createOscillator; C.prototype.createOscillator = function () { window.__osc++; return o.apply(this, arguments); }; }
    })()""")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    d = tab_sample()
    ev = d["tracks"]["Lead"][0]["events"]
    ev[0]["tie"] = "start"            # struck, rings into the next
    ev[1]["continuation"] = True      # held
    ev[2]["tie"] = "stop"             # held
    ev[3]["notes"] = [{"string": 5, "fret": 7}, {"string": 6, "fret": 7}]
    ev[3]["tie_in_strings"] = [6]     # string 6 held, string 5 struck
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "ties.json", "mimeType": "application/json", "buffer": json.dumps(d).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    fr = page.evaluate("() => [...document.querySelectorAll('.tp-m')[0].querySelectorAll('text.fn')].map(t => t.textContent)")
    ok(fr == ["7", "(7)", "(7)", "7", "(7)"], "W27 tie start plain, held notes bracketed, partial tie per string (%s)" % fr)
    page.click("[data-tp=play]")
    page.wait_for_timeout(1250)
    first = page.evaluate("window.__osc")
    page.wait_for_timeout(500)  # after the chord at 1.5 s, before the next bar at 2.0 s
    second = page.evaluate("window.__osc")
    page.click("[data-tp=play]")
    ok(first == 1, "W27 the tie start sounds, the held notes after it do not (%d plucks by 1.2 s)" % first)
    ok(second == 2, "W27 the partly tied chord strikes only its new string (%d plucks by 1.75 s)" % second)
    # type (same version): flats in the text face on chord lines, roman numerals on their own line, list notes not grey,
    # smallest notes 14px, a reading measure on wide screens
    go(page, "#rig--YOU--cue")
    ok(page.locator(".secs .ch .flat").count() > 0 and page.locator(".secs .ch .rom").count() > 0, "W27 chord line: flats in the text face, numerals below")
    go(page, "#learn--tones")
    ok(page.evaluate("getComputedStyle(document.querySelector('.list .grow .small.mut')).color") == "rgb(216, 211, 201)", "W27 list notes in the secondary ink (--ink2), not grey")
    go(page, "#learn--model--k-drive")
    ok(page.evaluate("Math.min(...[...document.querySelectorAll('#view .pl-r')].map(e => parseFloat(getComputedStyle(e).fontSize)))") >= 14, "W27 parameter notes at least 14px")
    page.set_viewport_size({"width": 820, "height": 1180})
    go(page, "#learn--tut--F07")
    ok(page.evaluate("getComputedStyle(document.querySelector('#view p')).maxWidth") not in ("none", ""), "W27 paragraphs keep a reading measure on wide screens")
    page.set_viewport_size({"width": 390, "height": 844})
    # review fixes: text size reaches the stage, the sticky tab bar stays under the header, a WAV without its size reads
    go(page, "#home")
    page.click("[data-uiz='1.25']")
    go(page, "#play--YOU")
    page.wait_for_timeout(150)
    ok(page.evaluate("getComputedStyle(document.querySelector('.stage .now')).zoom") == "1.25", "W27 text size reaches the stage view")
    go(page, "#learn--fx--comp")
    top = page.evaluate("parseFloat(getComputedStyle(document.querySelector('.fx-tabs')).top)")
    ok(abs(top - 56 / 1.25) < 0.6, "W27 sticky tabs offset divided by the text size (%.1f)" % top)
    go(page, "#home")
    page.click("[data-uiz='1']")
    wav = bytearray(pluck_wav(2))
    wav[40:44] = b"\0\0\0\0"  # data size never written (a recorder that was not stopped cleanly)
    go(page, "#learn--fx--lab")
    page.set_input_files("#tldi", files=[{"name": "nosize.wav", "mimeType": "audio/wav", "buffer": bytes(wav)}])
    page.wait_for_function("() => /내 파일: nosize\\.wav/.test(document.getElementById('tlplay').innerText)", timeout=8000)
    ok("2.0초" in page.inner_text("#tlplay"), "W27 a WAV with no data size reads to the end of the file")
    ok(not errs, "W27 page errors: %s" % errs[:3])
    ctx.close()


def w28(browser, kw):
    """v0.15.4: stage without chords; a cursor that moves through rests and long notes."""
    import io
    import zipfile
    ctx = browser.new_context(**kw)
    ctx.add_init_script("""(() => { try { localStorage.setItem('flexrig.tp', JSON.stringify({ click: false, count: false, pluck: false, follow: true, std: false, plain: false })); } catch (e) {} })()""")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#play--YOU")
    page.wait_for_timeout(150)
    ok(page.locator(".stage .chords, .stage .roman").count() == 0, "W28 the stage shows no chord line")
    go(page, "#rig--YOU--cue")
    ok(page.locator(".secs .ch").count() > 0, "W28 the section list keeps its chords")
    # simple tab: one note held for the whole first bar; the cursor still travels across the bar
    d = tab_sample()
    d["tracks"]["Lead"][0]["events"] = [{"duration_eighths": 8, "notes": [{"string": 6, "fret": 7}]}]
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "long.json", "mimeType": "application/json", "buffer": json.dumps(d).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    page.click("[data-tp=play]")
    page.wait_for_timeout(500)
    xa = page.evaluate("Number(document.querySelector('.tp-m .cur').getAttribute('x'))")
    page.wait_for_timeout(700)
    xb = page.evaluate("Number(document.querySelector('.tp-m .cur').getAttribute('x'))")
    page.click("[data-tp=play]")
    ok(xb > xa + 40, "W28 simple tab: the cursor moves through a held note (%.0f -> %.0f)" % (xa, xb))
    # the score: quarter notes; between two notes the cursor moves on
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("s/s.json", json.dumps(tab_sample()))
        z.writestr("s/s.musicxml", tab_sample_xml())
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.set_input_files("#tpjson2", files=[{"name": "s.zip", "mimeType": "application/zip", "buffer": buf.getvalue()}])
    page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface text').length > 0", timeout=15000)
    page.wait_for_timeout(800)
    page.click("[data-tp=play]")
    page.wait_for_function("() => { const c = document.getElementById('tpcur'); return c && !c.hidden; }", timeout=5000)
    page.wait_for_timeout(120)
    pts = []
    for _ in range(4):
        pts.append(page.evaluate("parseFloat(document.getElementById('tpcur').style.left)"))
        page.wait_for_timeout(110)
    page.click("[data-tp=play]")
    ok(len(set(round(p) for p in pts)) >= 3 and pts[-1] > pts[0], "W28 score: the cursor moves between notes too (%s)" % [round(p) for p in pts])
    ok(not errs, "W28 page errors: %s" % errs[:3])
    ctx.close()


def w29(browser, kw):
    """v0.15.5 Motion animations and their clean-up."""
    import io
    import zipfile
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    ok(page.evaluate("typeof (window.Motion || {}).animate") == "function", "W29 Motion bundle in the page")
    go(page, "#learn")
    go(page, "#learn--fx")
    ok(page.evaluate("document.getElementById('view').getAnimations().length") >= 1, "W29 a deeper screen enters with movement")
    page.wait_for_timeout(400)
    ok(page.evaluate("document.getElementById('view').getAttribute('style') || ''") == "", "W29 no inline style left on #view after the enter")
    # quick hops (each cuts the last one short), then the full-screen score must render
    for r in ("#learn--fx--delay", "#learn--fx--chain", "#learn--effects", "#rig--HYSTERIA--blocks", "#learn--map"):
        go(page, r)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("s/s.json", json.dumps(tab_sample()))
        z.writestr("s/s.musicxml", tab_sample_xml())
    page.set_input_files("#tpjson", files=[{"name": "s.zip", "mimeType": "application/zip", "buffer": buf.getvalue()}])
    page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface text').length > 0", timeout=15000)
    ok(page.evaluate("getComputedStyle(document.getElementById('view')).transform") == "none" and page.evaluate("document.getElementById('tabp').getBoundingClientRect().height") > 800, "W29 tab practice full screen after interrupted enters")
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(30)
    ok(page.evaluate("document.querySelector('#sheet .pn').getAnimations().length") >= 1, "W29 the sheet slides up")
    page.wait_for_timeout(500)
    page.keyboard.press("Escape")
    page.wait_for_timeout(400)
    ok("open" not in page.evaluate("document.getElementById('sheet').className") and page.evaluate("document.querySelector('#sheet .pn').getAttribute('style') || ''") == "", "W29 the sheet slides away and leaves no style")
    go(page, "#learn--fx--lab")
    page.click("#tlchain .tl-b >> text=앰프")
    page.click("[data-tl=mv][data-a='-1']")
    page.wait_for_timeout(20)
    ok(page.evaluate("[...document.querySelectorAll('#tlchain .tl-b')].filter(b => b.getAnimations().length).length") == 2, "W29 moved blocks travel (FLIP)")
    page.emulate_media(reduced_motion="reduce")
    go(page, "#learn--fx")
    ok(page.evaluate("document.getElementById('view').getAnimations().length") == 0, "W29 nothing moves under reduced motion")
    ok(not errs, "W29 page errors: %s" % errs[:3])
    ctx.close()


def w8(browser, name, shots):
    sizes = [(320, 640), (375, 667), (375, 812), (390, 844), (430, 932), (812, 375), (844, 390), (1024, 768)]
    for w, h in sizes:
        # the layout at rest: screen-enter movement (v0.15.5) would catch controls mid-slide at fractional sizes
        ctx = browser.new_context(viewport={"width": w, "height": h}, has_touch=True, reduced_motion="reduce")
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


def w30(browser, kw):
    """v0.15.6: findings of the external review (Investing_HTML_Review v0.1.0) that held up on v0.15.5."""
    import io
    import zipfile
    # v0.23.2 (U01): the stage follows the switch settings the person confirmed on the unit (home 장비 상태, REC.env),
    # no longer the virtual device's own global settings (ui.devg): the same On Press / Bank A/B / Tuner now sits in env
    v3 = {"v": 3, "env": {"fsFn": "On Press", "fs2": "Bank A/B", "fs3": "Tuner"}, "tut": {}, "steps": {}, "chk": {"H-02": {"st": "fail", "t": "2026-12-01 10:00:00", "note": "=HYPERLINK(1)", "meas": "-18"}}, "diag": {}, "lvl": {}, "bpm": {},
          "ui": {}, "perf": {}, "prac": {}, "ts": {}}
    ctx = browser.new_context(**kw)
    ctx.add_init_script("try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('flexrig.v3', %s);localStorage.setItem('flexrig.tp', '{\"count\":false,\"click\":false}')}}catch(e){}" % json.dumps(json.dumps(v3)))
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    # A02: block sheet from the keyboard
    go(page, "#rig--LEMON")
    page.focus("[data-block] >> nth=0")
    page.keyboard.press("Enter")
    page.wait_for_timeout(400)
    inside = "() => document.getElementById('sheet').contains(document.activeElement)"
    ok(page.evaluate(inside), "W30 sheet takes the focus")
    ok(page.evaluate("document.getElementById('view').hasAttribute('inert')"), "W30 page behind the sheet is inert")
    for _ in range(3):
        page.keyboard.press("Shift+Tab")
    ok(page.evaluate(inside), "W30 Shift+Tab stays inside the sheet")
    for _ in range(12):
        page.keyboard.press("Tab")
    ok(page.evaluate(inside), "W30 Tab stays inside the sheet")
    page.keyboard.press("Escape")
    page.wait_for_timeout(400)
    ok(page.evaluate("() => !!document.activeElement.closest('[data-block]') && !document.getElementById('view').hasAttribute('inert')"),
       "W30 Escape gives the focus back to the block that opened the sheet (%s)" % page.evaluate("document.activeElement.outerHTML.slice(0, 60)"))
    # P01: the person's unit set to On Press (v0.23.2: confirmed in 장비 상태, was the virtual device): the timing words follow it, and the stage says so
    go(page, "#play--LEMON")
    # v0.15.7 (review v0.2.0 6.4): said next to the advice, not in the one-line header
    words = []
    for _ in range(5):  # v0.21.0: Lemon's first switch press is the chorus (step 5)
        page.click("[data-pnext]")
        words.append(page.inner_text("#stage .press"))
    pos = " ".join(words)
    ok("내가 확인한 설정 (On Press) 기준" in pos and "내가 확인" not in page.inner_text("#stage .pos"), "W30 stage names the switch settings in use (%r)" % pos)
    go(page, "#play--YOU")
    go(page, "#play--LEMON")
    words = []
    for _ in range(12):
        words.append(page.inner_text("#stage .press"))
        if page.locator("[data-pnext]").is_disabled():
            break
        page.click("[data-pnext]")
    allw = " ".join(words)
    ok("뗄 때" not in allw and "밟는 순간" in allw, "W30 press rows say On Press timing, not the rig design's On Release")
    # A03 + P03: keyboard on the stage (another rig first: the stage starts again at the first section)
    go(page, "#play--YOU")
    go(page, "#play--LEMON")
    page.focus("[data-pnext]")
    page.keyboard.press("Enter")
    page.wait_for_timeout(150)
    ok(page.evaluate("document.activeElement.hasAttribute('data-pnext')"), "W30 focus stays on 다음 after the stage redraws (%s)" % page.evaluate("document.activeElement.tagName"))
    p0 = page.inner_text("#stage .pos").split(" / ")[0]
    page.evaluate("document.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', repeat: true, bubbles: true}))")
    page.wait_for_timeout(100)
    ok(page.inner_text("#stage .pos").split(" / ")[0] == p0, "W30 a held (repeating) key does not step")
    # T01: malformed tab JSON is a message, the loaded tab stays
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "sample.json", "mimeType": "application/json", "buffer": json.dumps(tab_sample()).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    bad = tab_sample()
    bad["tracks"]["Lead"][1]["events"][0]["notes"] = {"string": 6, "fret": 0}
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(200)
    page.set_input_files("#tpjson2", files=[{"name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(bad).encode("utf-8")}])
    page.wait_for_timeout(400)
    msg = page.inner_text("#tpmsg")
    ok("notes" in msg and "2마디" in msg and "이전 채보 그대로" in msg, "W30 notes that are not a list: message with bar and field (%r)" % msg)
    ok(page.locator(".tp-m").count() > 0, "W30 the loaded tab stays on screen")
    ok(not errs, "W30 no exception from the malformed JSON: %s" % errs[:2])
    # T03: zip with a good JSON + score, then a zip with a bad JSON + another score: the first score stays stored
    def zipped(j, xname):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("pkg/song.json", json.dumps(j))
            z.writestr("pkg/" + xname, tab_sample_xml())
        return buf.getvalue()
    go(page, "#tab")
    go(page, "#tab--ANNIE")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "a.zip", "mimeType": "application/zip", "buffer": zipped(tab_sample(), "first.musicxml")}])
    page.wait_for_selector(".tp-m, #tpat", timeout=8000)
    page.wait_for_timeout(500)
    ok("first.musicxml" in page.inner_text("#tpmsg"), "W30 the message names the files taken from the zip (%r)" % page.inner_text("#tpmsg"))
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(200)
    page.set_input_files("#tpjson2", files=[{"name": "b.zip", "mimeType": "application/zip", "buffer": zipped(bad, "second.musicxml")}])
    page.wait_for_timeout(600)
    go(page, "#tab")
    go(page, "#tab--ANNIE")
    page.wait_for_timeout(600)
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(200)
    sh = page.inner_text("#sheet")
    ok("first.musicxml" in sh and "second.musicxml" not in sh, "W30 a zip whose JSON fails leaves the stored score alone (%r)" % sh[:120])
    page.keyboard.press("Escape")
    # loop longer than the audio: two bars at 120 BPM = 4 s, audio 3.7 s, loop the section
    two = {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"Lead": [{"measure": i + 1, "section": "Intro", "events": [{"duration_eighths": 8, "notes": [{"string": 6, "fret": 0}]}]} for i in range(2)]}}
    go(page, "#tab")
    go(page, "#tab--HYSTERIA")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "two.json", "mimeType": "application/json", "buffer": json.dumps(two).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(200)
    page.set_input_files("#tpaud2", files=[{"name": "short.wav", "mimeType": "audio/wav", "buffer": silent_wav(3.7)}])
    page.wait_for_selector(".tp-m", timeout=5000)
    page.wait_for_timeout(500)
    page.click("[data-tp=loop]")
    page.click("[data-tp=play]")
    page.wait_for_timeout(4800)
    st = page.evaluate("() => { const a = document.getElementById('tpaudio'); return [a.paused, a.currentTime, document.getElementById('tpmsg').textContent]; }")
    ok(st[0] is False and st[1] < 2.5 and "음원이 반복 구간" in st[2], "W30 loop longer than the audio goes round at the audio end (%s)" % st)
    page.click("[data-tp=play]")
    # S01: everyday words
    go(page, "#find")
    page.fill("#q", "소리가 안 나요")
    page.wait_for_timeout(200)
    n1 = page.locator("#results li").count()
    page.fill("#q", "무음")
    page.wait_for_timeout(200)
    n2 = page.locator("#results li").count()
    ok(n1 > 0 and n1 == n2, "W30 '소리가 안 나요' finds what '무음' finds (%d, %d)" % (n1, n2))
    page.fill("#q", "와미")
    page.wait_for_timeout(200)
    w1_ = page.locator("#results li").count()
    page.fill("#q", "wham")
    page.wait_for_timeout(200)
    ok(w1_ == page.locator("#results li").count() and w1_ > 0, "W30 와미 and Wham find the same (%d)" % w1_)
    page.fill("#q", "zzqq 없는말")
    page.wait_for_timeout(200)
    ok("증상은 짧게" in page.inner_text("#results"), "W30 no result suggests shorter words")
    # A01: zoom option
    go(page, "#home")
    page.click("[data-zoom]")
    ok("user-scalable=no" not in page.get_attribute("meta[name=viewport]", "content") and page.evaluate("document.documentElement.classList.contains('zoomok')"),
       "W30 the zoom option lifts the viewport lock")
    page.click("[data-zoom]")
    ok("user-scalable=no" in page.get_attribute("meta[name=viewport]", "content"), "W30 and puts it back")
    # fretboard: harmonic minor vii is a diminished seventh
    go(page, "#learn--fb")
    page.select_option("#fbkind", "hmin")
    page.click("[data-fb=root][data-a='9']")
    dia = " ".join(page.inner_text(".fb-dia-chips").split())
    ok("vii° G♯dim7" in dia, "W30 A harmonic minor vii = G♯dim7 (%s)" % dia)
    page.click("[data-fb=go][data-a^='chord:8:dim7:']")
    tones = " ".join(page.inner_text(".fb-tones").split())
    ok(tones == "G♯ R B ♭3 D ♭5 F ♭♭7", "W30 G♯dim7 spelled with F (%s)" % tones)
    # D01 + CSV
    go(page, "#diag--records")
    txt = page.inner_text("#view")
    ok("빠짐:" in txt and "남음:" in txt, "W30 backup and reset say what they leave out")
    page.click("[data-export=csv]")
    ok("\"'=HYPERLINK(1)\"" in page.input_value("#exportbox"), "W30 a CSV cell that starts with = is kept as text")
    ok("\"-18\"" in page.input_value("#exportbox"), "W30 a negative number stays a number")
    # contrast of the current footswitch name on the stage
    go(page, "#play--LEMON")
    ok(page.evaluate("getComputedStyle(document.querySelector('.press .fsr i.cur b, .press .fsr i.go b')).opacity") == "1", "W30 current/next switch label at full strength")
    ok(not errs, "W30 page errors: %s" % errs[:3])
    ctx.close()
    w30_u01(browser, kw)


def w30_u01(browser, kw):
    """v0.23.2 (GPT v0.2.0 U01): the stage's switch advice follows the settings the person confirmed on the unit
    (home 장비 상태: Footswitch Function, FS2 길게, FS3 길게), else the rig design. The virtual device's own
    global settings (ui.devg) stay with the virtual device; someone who had changed them is told once on the stage."""
    old = {"v": 3, "env": {}, "tut": {}, "steps": {}, "chk": {}, "diag": {}, "lvl": {}, "bpm": {}, "ui": {"devg": "P|B|T|1|0"}, "perf": {}, "prac": {}, "ts": {}}
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    # v0.25.2 (GPT review v0.6.0 W40R): seeded once after the first boot (which stores nothing), then one reload, so the
    # reload below keeps what the page stored (the init script seeding while no record was found could reseed on it)
    page.evaluate("v => localStorage.setItem('flexrig.v3', v)", json.dumps(old))
    page.reload()
    note = "스위치 설정: 설계값 기준 · 장비 상태에서 내 기기 설정 고르기"

    def stored():
        return json.loads(page.evaluate("localStorage.getItem('flexrig.v3')"))

    def rows(rig):
        # every press row from the first section (another rig's stage first: the stage starts again at section 1)
        go(page, "#play--" + ("YOU" if rig != "YOU" else "LEMON"))
        go(page, "#play--" + rig)
        out, bad = [], 0
        for _ in range(16):
            out.append(page.inner_text("#stage .press"))
            bad += page.locator("#stage .press.bad").count()
            if page.locator("[data-pnext]").is_disabled():
                break
            page.click("[data-pnext]")
        return " ".join(out), bad

    def env_pick(k, v):
        go(page, "#home")
        if not page.evaluate("document.querySelector('.envc').open"):
            page.click(".envc summary")
        if page.locator("#env-" + k).count():  # (before v0.23.2 there is no such field: the checks below fail, not time out)
            page.select_option("#env-" + k, v)
            page.wait_for_timeout(100)

    # 2a: only the virtual device was set (On Press): the rig page shows no banner, the stage keeps the design (On Release)
    go(page, "#rig--LEMON--cue")
    ok("스위치 안내 기준" not in page.inner_text("#view"), "W30 U01 virtual device settings only: no switch-settings banner on the rig page")
    # 2c: the first stage says once that the advice follows the design now, next to the advice (not in the header line)
    go(page, "#play--LEMON")
    ok(page.locator("#stage .now .fsn").count() == 1 and page.inner_text("#stage .now .fsn") == note,
       "W30 U01 first stage after the rule change: one-time note (%r)" % (page.inner_text("#stage .now .fsn") if page.locator("#stage .now .fsn").count() else ""))
    ok("설계값" not in page.inner_text("#stage .pos"), "W30 U01 the note is not in the header line")
    txt = []
    for _ in range(16):
        txt.append(page.inner_text("#stage .press"))
        if page.locator("[data-pnext]").is_disabled():
            break
        page.click("[data-pnext]")
    txt = " ".join(txt)
    ok("뗄 때" in txt and "밟는 순간" not in txt and "내가 확인한 설정" not in txt and "가상 기기" not in txt,
       "W30 U01 virtual On Press does not change the stage: On Release timing from the design (%r)" % txt[:160])
    go(page, "#rig--LEMON")
    go(page, "#play--LEMON")
    ok(page.locator("#stage .fsn").count() == 0, "W30 U01 the note is shown once, not on the next stage visit")
    st = stored()
    ok(st["ui"].get("fsnote") and st["ui"].get("devg") == "P|B|T|1|0" and "fsFn" not in st["env"],
       "W30 U01 note remembered, virtual setting kept, nothing copied into the confirmed settings (%s, %s)" % (st["ui"], st["env"]))
    page.reload()
    go(page, "#play--LEMON")
    ok(page.locator("#stage .fsn").count() == 0, "W30 U01 and not again after a reload")
    # 2a, the GPT counterexample as it stands: a bank change the design allows keeps its cue (FS2 길게 → Bank B, FS1)
    t, bad = rows("MOTP")
    ok("FS2 길게 → Bank B, FS1" in t and bad == 0, "W30 U01 MOTP bank change cue from the design, not made impossible by the virtual On Press (%d bad, %r)" % (bad, t[:160]))
    # 2d: the virtual device's Global Settings screen reads and writes ui.devg as before
    go(page, "#dev--LEMON")
    dvc(page, "menu")
    dvc(page, "menugo", "global")
    g = dv(page)["g"]
    ok(g["fn"] == "On Press" and g["fs2"] == "Bank A/B" and g["fs3"] == "Tuner", "W30 U01 virtual Global Settings read ui.devg (%s)" % g)
    dvc(page, "gset", "fn", "On Release")
    st = stored()
    ok(st["ui"]["devg"].startswith("R|") and "fsFn" not in st["env"], "W30 U01 virtual Global Settings write ui.devg only (%s)" % st["ui"]["devg"])
    dvc(page, "gset", "fn", "On Press")
    ok(stored()["ui"]["devg"] == "P|B|T|1|0", "W30 U01 and back to On Press")
    dvc(page, "back")
    dvc(page, "back")
    t, bad = rows("MOTP")
    ok("FS2 길게 → Bank B, FS1" in t and bad == 0, "W30 U01 a virtual Global Settings change leaves the stage alone")
    # 2e: an older records file (flexrig-records/3 without the switch fields) imports without errors; the fields stay 미확인
    oldfile = {"app": "flexrig", "schema": "flexrig-records/3", "manual": "0.23.1", "exported": "2026-12-01 10:00:00",
               "data": {"v": 3, "env": {"fw": "5.2.0"}, "tut": {}, "steps": {}, "chk": {}, "diag": {}, "lvl": {}, "bpm": {}, "ui": {"devg": "P|L|T|1|0"},
                        "perf": {}, "prac": {}, "ts": {"env.fw": "2026-12-01 10:00:00"}}}
    go(page, "#diag--records")
    page.fill("#importbox", json.dumps(oldfile, ensure_ascii=False))
    page.click("[data-importtxt]")
    page.wait_for_timeout(150)
    ok("가져옴" in page.inner_text("#importmsg") and "실패" not in page.inner_text("#importmsg"), "W30 U01 older records file imports (%r)" % page.inner_text("#importmsg"))
    go(page, "#home")
    page.click(".envc summary")
    vals = [page.input_value("#env-" + k) if page.locator("#env-" + k).count() else None for k in ("fw", "fsFn", "fs2", "fs3")]
    ok(vals == ["5.2.0", "미확인", "미확인", "미확인"], "W30 U01 home 장비 상태: switch fields 미확인 after the old file (%s)" % vals)
    fs2opts = page.evaluate("[...document.querySelectorAll('#env-fs2 option')].map(o => o.textContent)") if page.locator("#env-fs2").count() else []
    ok(fs2opts == ["미확인", "Looper", "Bank A/B", "Drum Machine", "Practice Tool"], "W30 U01 FS2 길게 choices are the unit's (%s)" % fs2opts)
    t, bad = rows("MOTP")
    ok("FS2 길게 → Bank B, FS1" in t and bad == 0, "W30 U01 the imported virtual setting does not become the confirmed one")
    # 2b: On Press confirmed in 장비 상태: the stage says 밟는 순간 and whose settings it follows; the rig page shows the banner
    env_pick("fsFn", "On Press")
    ok(stored()["env"].get("fsFn") == "On Press", "W30 U01 the choice is stored in the records (env.fsFn)")
    t, bad = rows("LEMON")
    ok("밟는 순간" in t and "뗄 때" not in t and "내가 확인한 설정 (On Press) 기준" in t, "W30 U01 confirmed On Press: timing and source on the stage (%r)" % t[:200])
    go(page, "#rig--LEMON--cue")
    v = page.inner_text("#view")
    ok("스위치 안내 기준: 내가 확인한 설정 (On Press" in v and "Rig 설계 가정 On Release" in v, "W30 U01 rig page banner names the confirmed settings and the design")
    go(page, "#play--LEMON")
    ok(page.locator("#stage .fsn").count() == 0, "W30 U01 no design note once settings are confirmed")
    # 미확인 again = not confirmed: back to the design
    env_pick("fsFn", "미확인")
    t, bad = rows("LEMON")
    ok("뗄 때" in t and "내가 확인한 설정" not in t, "W30 U01 미확인 = back to the design (%r)" % t[:120])
    # one field confirmed, the others 미확인: those come from the design, and the banner says so
    env_pick("fs2", "Looper")
    t, bad = rows("MOTP")
    ok(bad > 0 and "못 감" in t, "W30 U01 FS2 길게 = Looper confirmed (FS3 = Tuner from the design): MOTP bank change impossible (%d)" % bad)
    # v0.23.2 review: the press timing still comes from the design here, so the stage does not call it the confirmed one
    ok("내가 확인한 설정 (On Release) 기준" not in t and "설계값 (On Release) 기준" in t,
       "W30 U01 a partly confirmed set: the stage names the design's On Release as the design's (%r)" % t[:240])
    go(page, "#rig--MOTP--cue")
    v = page.inner_text("#view")
    ok("내가 확인한 설정 (On Release, FS2 길게 Looper, FS3 길게 Tuner)" in v and "미확인 칸은 설계값" in v, "W30 U01 a partly confirmed set: banner says the rest is the design (%r)" % v[v.find("스위치 안내"):][:140])
    ok(not errs, "W30 U01 page errors: %s" % errs[:3])
    ctx.close()


def w31(browser, kw):
    """v0.15.7: findings of the external review (Investing_HTML_Review v0.2.0) that held up on v0.15.6."""
    import io
    import zipfile
    # v0.23.2 (U01): On Press as the person's confirmed unit setting (env), not the virtual device's (ui.devg)
    v3 = {"v": 3, "env": {"fsFn": "On Press", "fs2": "Bank A/B", "fs3": "Tuner"}, "tut": {}, "steps": {}, "chk": {}, "diag": {}, "lvl": {}, "bpm": {}, "ui": {}, "perf": {}, "prac": {}, "ts": {}}
    ctx = browser.new_context(**kw)
    # a wake lock whose answers the test releases one by one; setInterval delays recorded; zoom setting cannot be stored;
    # the Tone Lab remembers a DI that is not in the browser
    ctx.add_init_script("""
      try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('flexrig.v3', %s);
        localStorage.setItem('flexrig.tp', '{"count":false,"click":false}');localStorage.setItem('flexrig.tonelab', '{"src":"di"}')}}catch(e){}
      window.__wl = [];
      try { Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: function () {
        var res, lock = { released: false, release: function () { this.released = true; return Promise.resolve(); }, addEventListener: function () {} };
        var p = new Promise(function (r) { res = r; }); window.__wl.push({ go: function () { res(lock); }, lock: lock }); return p; } } }); } catch (e) {}
      window.__iv = []; var si = window.setInterval; window.setInterval = function (f, d) { window.__iv.push(d); return si.apply(window, arguments); };
      var ss = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'flexrig.zoom') throw new Error('QuotaExceededError'); return ss.call(this, k, v); };
    """ % json.dumps(json.dumps(v3)))
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    # R03: an older wake-lock answer does not clear the newer request's wait
    go(page, "#play--LEMON")
    go(page, "#rig--LEMON")
    go(page, "#play--LEMON")
    page.evaluate("window.__wl[0].go()")
    page.wait_for_timeout(100)
    page.click("[data-pnext]")
    page.wait_for_timeout(100)
    n = page.evaluate("window.__wl.length")
    ok(n == 2, "W31 no third wake-lock request while the second is on its way (%d)" % n)
    page.evaluate("window.__wl[1].go()")
    page.wait_for_timeout(100)
    ok(page.evaluate("window.__wl[0].lock.released && !window.__wl[1].lock.released") and page.inner_text("#wake") == "화면 켜짐 유지", "W31 the old lock is let go, the new one kept")
    # R05: the beat follows the next song's tempo; a step inside the song keeps the same interval (lock held)
    page.evaluate("window.__wl.forEach(w => w.go())")
    page.wait_for_timeout(100)
    page.click("[data-pbeat]")
    bpm = lambda: int(re.search(r"♩ (\d+)", page.inner_text("#stage .t")).group(1))
    b1 = bpm()
    ok(abs(page.evaluate("window.__iv[window.__iv.length - 1]") - 60000 / b1) < 0.01, "W31 beat at %d BPM" % b1)
    k = page.evaluate("window.__iv.length")
    page.click("[data-pnext]")
    page.wait_for_timeout(100)
    ok(page.evaluate("window.__iv.length") == k, "W31 a step in the same song keeps the beat's phase")
    go(page, "#play--YOU")
    b2 = bpm()
    ok(b2 != b1 and abs(page.evaluate("window.__iv[window.__iv.length - 1]") - 60000 / b2) < 0.01, "W31 next song: beat at %d BPM, not %d" % (b2, b1))
    # 6.3: a bank change the switch settings cannot make is not lit as the switch to press
    # (v0.21.0: Lemon stays in bank A; v0.21.6: You too, so MOTP's B1 FUZZ-SYNTH is the bank change)
    go(page, "#rig--MOTP")
    go(page, "#play--MOTP")
    seen = 0
    for _ in range(10):
        if page.locator("#stage .press.bad").count():
            seen += 1
            ok(page.locator("#stage .press .fsr i.go").count() == 0 and "못 감" in page.inner_text("#stage .press"), "W31 impossible bank change: no lit switch, says why")
        if page.locator("[data-pnext]").is_disabled():
            break
        page.click("[data-pnext]")
    ok(seen > 0, "W31 the On Press setting makes MOTP's bank change impossible (%d rows)" % seen)
    # R06: the sheet is out of reach from the first frame of closing; a quick reopen stays open
    go(page, "#rig--LEMON")
    page.focus("[data-block] >> nth=0")
    page.keyboard.press("Enter")
    page.wait_for_timeout(400)
    page.keyboard.press("Escape")
    st = page.evaluate("() => { const s = document.getElementById('sheet'); return [s.classList.contains('closing'), s.hasAttribute('inert')]; }")
    page.keyboard.press("Tab")
    ok(st[1] and not page.evaluate("document.getElementById('sheet').contains(document.activeElement)"), "W31 a closing sheet is inert and Tab does not enter it (%s)" % st)
    page.wait_for_timeout(400)
    page.focus("[data-block] >> nth=0")
    page.keyboard.press("Enter")
    page.wait_for_timeout(30)
    page.keyboard.press("Escape")
    page.wait_for_timeout(30)
    page.focus("[data-block] >> nth=0")
    page.keyboard.press("Enter")
    page.wait_for_timeout(600)
    ok(page.evaluate("() => { const s = document.getElementById('sheet'); return s.classList.contains('open') && !s.hasAttribute('inert') && s.contains(document.activeElement); }"),
       "W31 a sheet opened again during the close animation stays open")
    page.keyboard.press("Escape")
    page.wait_for_timeout(400)
    # R07: zoom setting that cannot be stored: one state for the page, the button and the gestures
    go(page, "#home")
    page.click("[data-zoom]")
    gest = "() => { const e = new Event('gesturestart', {cancelable: true}); document.dispatchEvent(e); return e.defaultPrevented; }"
    ok(page.get_attribute("[data-zoom]", "aria-pressed") == "true" and "user-scalable=no" not in page.get_attribute("meta[name=viewport]", "content") and not page.evaluate(gest),
       "W31 zoom on without storage: viewport, button and gestures agree")
    ok(page.locator("[data-zoomnote]").count() == 1 and "이 화면에서만" in page.inner_text("[data-zoomnote]"), "W31 and it says the setting is for this screen only")
    page.click("[data-zoom]")
    ok(page.get_attribute("[data-zoom]", "aria-pressed") == "false" and "user-scalable=no" in page.get_attribute("meta[name=viewport]", "content") and page.evaluate(gest),
       "W31 and off again")
    # R08: what each export format carries
    go(page, "#diag--records")
    sc = {}
    for f in ("csv", "md", "json"):
        page.click("[data-export=%s]" % f)
        sc[f] = page.inner_text("#expscope") if page.locator("#expscope").count() else ""
    ok("체크 기록만" in sc["csv"] and "읽기용" in sc["md"] and "복원용" in sc["json"] and len(set(sc.values())) == 3, "W31 the export note changes with the format")
    # search: phrases
    go(page, "#find")
    def cnt(q):
        page.fill("#q", q)
        page.wait_for_timeout(150)
        return page.locator("#results li").count()
    m = cnt("무음")
    ok(cnt("소리는 안 나요") == m and cnt("소리가 없어요") == m and m > 0, "W31 '소리는 안 나요', '소리가 없어요' = 무음 (%d)" % m)
    cnt("소리가 안 나요")
    ok("‘무음’으로 찾음" in page.inner_text("#results p >> nth=0"), "W31 the screen says '소리가 안 나요' was read as 무음")
    cnt("소리가 안 끊겨요")
    ok("무음" not in page.inner_text("#results p >> nth=0"), "W31 '소리가 안 끊겨요' is not read as 무음 (%r)" % page.inner_text("#results p >> nth=0"))
    ok(cnt("Auto Swell") > 0 and cnt("볼륨 스웰") > 0, "W31 two-word names find the block")
    cnt("Tone Lab")
    ok(page.get_attribute("#results li a >> nth=0", "href") == "#learn--fx--lab", "W31 'Tone Lab' opens the tool first")
    cnt("지판")
    ok(page.get_attribute("#results li a >> nth=0", "href") == "#learn--fb", "W31 '지판' opens the fretboard first")
    # label in name: the spoken name starts with (slots) or holds (tiles) the words on the button
    go(page, "#dev")
    # spaces are left out of the comparison: WebKit's innerText drops the gap before the clipped name span (v0.19.0)
    bad = page.evaluate("() => [...document.querySelectorAll('[data-dslot]:not(.empty)')].filter(b => !b.getAttribute('aria-label').replace(/\\s+/g, '').startsWith(b.innerText.replace(/\\s+/g, ''))).map(b => b.getAttribute('aria-label'))")
    ok(not bad and page.locator("[data-dslot]").count() == 14, "W31 device slots: name starts with the pedal's words %s" % bad[:2])
    go(page, "#rig--LEMON")
    bad = page.evaluate("() => [...document.querySelectorAll('.tile')].filter(b => !b.getAttribute('aria-label').includes(b.innerText.replace(/\\s+/g, ' ').trim())).length")
    ok(bad == 0 and not page.locator("[data-scene][aria-label]").count(), "W31 rig tiles and scene switches: visible words in the name (%d)" % bad)
    # Tone Lab: a DI remembered but not in the browser is explained
    go(page, "#learn--fx--lab")
    page.wait_for_timeout(300)
    ok("DI 파일이 이 브라우저에 남아 있지 않음" in page.inner_text("#tlmsg"), "W31 missing DI after reload is explained (%r)" % page.inner_text("#tlmsg"))
    # R01: back from a song to the #tab list stops the sound
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "you.json", "mimeType": "application/json", "buffer": json.dumps(tab_sample()).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(200)
    page.set_input_files("#tpaud2", files=[{"name": "ten.wav", "mimeType": "audio/wav", "buffer": silent_wav(10)}])
    page.wait_for_selector(".tp-m", timeout=5000)
    page.wait_for_timeout(400)
    page.click("[data-tp=play]")
    page.wait_for_timeout(600)
    playing = page.evaluate("!document.getElementById('tpaudio').paused")
    go(page, "#tab")
    page.wait_for_timeout(300)
    ok(playing and page.evaluate("document.getElementById('tpaudio').paused"), "W31 back to the #tab list stops the sound")
    # R02-a: of two files picked one after the other, the last one stays even when the first is read last
    page.evaluate("""() => { const rt = FileReader.prototype.readAsText, ra = FileReader.prototype.readAsArrayBuffer;
      FileReader.prototype.readAsText = function (f) { const me = this; if (/^slow/.test(f.name)) setTimeout(() => rt.call(me, f), 700); else rt.call(me, f); };
      FileReader.prototype.readAsArrayBuffer = function (f) { const me = this; if (/^slow/.test(f.name)) setTimeout(() => ra.call(me, f), 700); else ra.call(me, f); }; }""")
    go(page, "#tab--ANNIE")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "slow-first.json", "mimeType": "application/json", "buffer": json.dumps(tab_sample()).encode("utf-8")}])
    page.set_input_files("#tpjson", files=[{"name": "second.json", "mimeType": "application/json", "buffer": json.dumps(tab_sample()).encode("utf-8")}])
    page.wait_for_timeout(1200)
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(200)
    ok("second.json" in page.inner_text("#sheet") and "slow-first" not in page.inner_text("#sheet"), "W31 the file picked last stays")
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)
    # R02-b: a slow file for one song does not stop another song that is playing
    go(page, "#tab--HYSTERIA")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "slow-h.json", "mimeType": "application/json", "buffer": json.dumps(tab_sample()).encode("utf-8")}])
    go(page, "#tab--YOU")
    page.wait_for_selector(".tp-m", timeout=5000)
    page.click("[data-tp=play]")
    page.wait_for_timeout(1100)
    ok(page.evaluate("location.hash") == "#tab--YOU" and not page.evaluate("document.getElementById('tpaudio').paused"), "W31 the other song keeps playing while the slow file lands")
    page.click("[data-tp=play]")
    go(page, "#tab")
    go(page, "#tab--HYSTERIA")
    page.wait_for_selector(".tp-m", timeout=5000)
    ok(page.locator(".tp-m").count() > 0, "W31 and the slow file is stored for its own song")
    # R04: a zip whose JSON cannot be stored leaves no new MusicXML in the browser either
    def zipped(j, xname):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("pkg/song.json", json.dumps(j))
            z.writestr("pkg/" + xname, tab_sample_xml())
        return buf.getvalue()
    page.evaluate("""() => { const p = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) {
      if (/^LEMON:json$/.test(k)) throw new DOMException('test', 'DataCloneError'); return p.call(this, v, k); }; }""")
    go(page, "#tab")
    go(page, "#tab--LEMON")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "pair.zip", "mimeType": "application/zip", "buffer": zipped(tab_sample(), "pair.musicxml")}])
    page.wait_for_timeout(1200)
    stored = page.evaluate("""() => new Promise(r => { const q = indexedDB.open('flexrig-files', 1); q.onsuccess = () => {
      const g = q.result.transaction('f').objectStore('f'), a = g.get('LEMON:xml'), b = g.get('LEMON:json');
      b.onsuccess = () => r([!!a.result, !!b.result]); }; })""")
    ok(stored == [False, False], "W31 the zip's JSON and MusicXML are stored together or not at all (%s)" % stored)
    ok("저장하지 못함" in page.inner_text("#tpmsg"), "W31 and the screen says it was not stored")
    # 4.1: a zip with a score but no transcription JSON says what it holds
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("Lemon/Lemon.musicxml", tab_sample_xml())
        z.writestr("Lemon/Lemon_lead.pdf", "%PDF-1.4")
    go(page, "#tab")
    go(page, "#tab--MOTP")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "score.zip", "mimeType": "application/zip", "buffer": buf.getvalue()}])
    page.wait_for_timeout(600)
    msg = page.inner_text("#tpmsg")
    ok("Lemon.musicxml" in msg and "Lemon_lead.pdf" in msg and "MusicXML만으로는" in msg, "W31 a zip without the JSON lists its files (%r)" % msg)
    ok(not errs, "W31 page errors: %s" % errs[:3])
    ctx.close()


def rig_open(text):
    """v0.16.0: a .rig the web writer saved, opened the way 22 doc 2.1 describes: one sorted compact JSON line,
    content = another such line, each footswitch scene = qCompress(14 x (int32 LE state + 32-byte name))."""
    import base64
    import struct
    import zlib
    o = json.loads(text)
    c = json.loads(o["content"])
    canon = lambda x: json.dumps(x, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    fs = c["FootSwitch"]["data"]["FootSwitch"]
    patch = c["data"]["Patch"]
    chain = [patch["children"]["Chain"]["children"]["ModuleType%d" % i]["string"] for i in range(1, 15)]
    scenes = {}
    for n in range(1, 7):
        raw = base64.b64decode(fs["children"]["Scene%d" % n]["state"])
        body = zlib.decompress(raw[4:])
        rows = [(struct.unpack("<i", body[i * 36:i * 36 + 4])[0], body[i * 36 + 4:i * 36 + 36].split(b"\0")[0].decode("ascii")) for i in range(14)]
        scenes[n] = {"len": struct.unpack(">I", raw[:4])[0], "body": len(body), "rows": rows,
                     "mode": fs["children"]["ModeNew%d" % n]["string"], "text": fs["children"]["UserFootSwitchText%d" % n]["string"]}
    return {"outer": o, "content": c, "canonical": canon(o) == text and canon(c) == o["content"], "fs": fs, "patch": patch,
            "chain": chain, "scenes": scenes}


def rig_matches(f, d, catalog):
    """What a saved .rig must say for design d: slots, scene states per switch, block On from the saved scene."""
    bad = []
    blocks = {b["slot"]: b for b in d["blocks"]}
    for q in range(1, 15):
        b = blocks.get(q)
        known = b is not None and norm_name(b["block"]) in catalog
        if (f["chain"][q - 1] != "Empty Slot") != known:
            bad.append("slot %d %s" % (q, f["chain"][q - 1]))
    insts = [x for x in f["chain"] if x != "Empty Slot"]
    if len(set(insts)) != len(insts) or sorted(insts) != sorted(f["patch"]["childorder"][5:]):
        bad.append("instances %s" % insts)
    want = {}
    for name, st in (d.get("scenes") or {}).items():
        m = re.match(r"([AB])([1-3])(\s|$)", name)
        want[(0 if m.group(1) == "A" else 3) + int(m.group(2))] = st
    for n, s in f["scenes"].items():
        if s["len"] != 504 or s["body"] != 504 or [r[1] for r in s["rows"]] != f["chain"]:
            bad.append("switch %d table" % n)
        st = want.get(n)
        exp = [0] * 14 if st is None else [({"O": 1, "X": 2}.get(st.get(str(q)), 0) if f["chain"][q - 1] != "Empty Slot" else 0) for q in range(1, 15)]
        if [r[0] for r in s["rows"]] != exp or s["mode"] != ("Scene" if st else "Toggle"):
            bad.append("switch %d states %s" % (n, [r[0] for r in s["rows"]]))
    saved = (d.get("scenes") or {}).get(d.get("savedScene")) or {}
    for q, b in blocks.items():
        inst = f["chain"][q - 1]
        if inst == "Empty Slot":
            continue
        on = b.get("control", "scene") != "auto-engage" and saved.get(str(q)) == "O"
        if f["patch"]["children"][inst]["children"]["On"]["state"] != on:
            bad.append("slot %d On" % q)
    return bad


def norm_name(s):
    """Block name as the app's alias table reads it (tools/validate_rigdesign.py norm + CATALOG_ALIAS)."""
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import validate_rigdesign as VR
    n = VR.norm(s)
    return VR.CATALOG_ALIAS.get(n, n)


def w32(browser, kw, R):
    """v0.16.0: the .rig writer (22 doc 2.1) and the AI tone screen. The file is opened here the way the device
    would read it; the device loads such files (user, 2026-12-07), values are still to be compared (22 doc 4.1)."""
    params = json.load(open(os.path.join(ROOT, "data", "block_params_community.json"), encoding="utf-8"))
    catalog = {norm_name(b["block"]) for b in params["blocks"]}
    ctx = browser.new_context(accept_downloads=True, **kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_timeout(200)
    for rid in sorted(R):
        go(page, "#send--" + rid)
        page.evaluate("document.querySelector('#view details.snd').open = true")
        with page.expect_download() as dl:
            page.click("[data-rigsave]")
        text = open(dl.value.path(), encoding="utf-8").read()
        f = rig_open(text)
        o, c = f["outer"], f["content"]
        ok(f["canonical"] and "\n" not in text, "W32 %s: one sorted compact JSON line, content too" % rid)
        ok(sorted(o) == ["author", "color", "content", "id", "order", "prog_num", "readonly"] and o["prog_num"] == -1 and o["readonly"] is False,
           "W32 %s: outer keys as a Prime rig" % rid)
        ok(sorted(c) == ["FootSwitch", "Pedal1", "Pedal2", "data", "info"] and c["info"] == {"version": "8.0.2"},
           "W32 %s: content keys and version" % rid)
        ok(len(f["fs"]["childorder"]) == 6 * 43 + 8 and "Scene7" not in f["fs"]["children"] and set(f["fs"]["childorder"]) == set(f["fs"]["children"]),
           "W32 %s: six footswitches, 43 keys each + 8 shared" % rid)
        ok(f["patch"]["childorder"][:5] == ["Chain", "Rig", "Input", "Output", "Mix"] and "type" not in f["patch"],
           "W32 %s: patch starts with Chain, Rig, Input, Output, Mix" % rid)
        bad = rig_matches(f, R[rid], catalog)
        ok(not bad, "W32 %s: chain, scene states and On match the design %s" % (rid, bad[:3]))
        # v0.21.5: each scene's amp/cab side goes into SceneDoubleSwitchN ("A"/"B" [추론]), scenes without one stay No Change
        dsw = []
        for sn, sv in R[rid]["scenes"].items():
            i = (0 if sn[0] == "A" else 3) + int(sn[1])
            want = sv.get("doubling") or "No Change"
            got = f["fs"]["children"].get("SceneDoubleSwitch%d" % i, {}).get("string")
            if got != want:
                dsw.append("%s: %r" % (sn, got))
        ok(not dsw, "W32 %s: scene doubling written per switch %s" % (rid, dsw))
        # v0.18.0: the amp Gain knob (design key unconfirmed) is written as GainA / GainA2 [추론], not left at the device default
        gx = []
        for b in R[rid]["blocks"]:
            for st in b.get("settings") or []:
                if st.get("label") == "Gain" and st.get("key") is None and st.get("value") is not None:
                    k = "GainA" + ("2" if st.get("side") == "B" else "")
                    node = f["patch"]["children"].get(f["chain"][b["slot"] - 1], {}).get("children", {})
                    if node.get(k) != {"type": 0, "value": st["value"]}:
                        gx.append("slot %d %s %r" % (b["slot"], k, node.get(k)))
        ok(not gx, "W32 %s: amp Gain written as GainA / GainA2 %s" % (rid, gx))
        # a B-side setting of a switch-doubled block lands on its ...2 key, whether the design names Bass or Bass2
        bx = []
        for b in R[rid]["blocks"]:
            for st in b.get("settings") or []:
                if st.get("key") and st.get("side") == "B" and b.get("doubling") == "switch" and isinstance(st.get("value"), (int, float)):
                    k = st["key"] if st["key"].endswith("2") else st["key"] + "2"
                    node = f["patch"]["children"].get(f["chain"][b["slot"] - 1], {}).get("children", {})
                    if node.get(k) != {"type": 0, "value": st["value"]}:
                        bx.append("slot %d %s %r" % (b["slot"], k, node.get(k)))
        ok(not bx, "W32 %s: B-side settings written to the B keys %s" % (rid, bx))
        # v0.23.2: the volume pedal of the four song rigs keeps 40 % at the heel (Pedal1 Min = heel %, Max = toe %)
        if rid in ("YOU", "ANNIE", "LEMON", "LEMON-DT"):
            p1 = c["Pedal1"]["data"]["Pedal1"]["children"]
            vslot = [b["slot"] for b in R[rid]["blocks"] if b["block"] == "Volume"][0]
            vi = [i for i in range(1, 5) if p1.get("Param%d" % i, {}).get("string") == "Volume"
                  and p1.get("Module%d" % i, {}).get("string") == f["chain"][vslot - 1]]
            ok(len(vi) == 1 and p1["Min%d" % vi[0]] == {"type": 0, "value": 40} and p1["Max%d" % vi[0]] == {"type": 0, "value": 100},
               "W32 %s: Pedal1 volume target Min 40 / Max 100 (%r)" % (rid, [(p1.get("Min%d" % i), p1.get("Max%d" % i)) for i in vi]))
        ok(dl.value.suggested_filename == f["patch"]["children"]["Rig"]["children"]["PresetName"]["string"].replace(" ", "_") + ".rig",
           "W32 %s: file name from the rig name (%s)" % (rid, dl.value.suggested_filename))
    # a repo design may name a key the Core catalog lacks: the file is still made, the key goes to the hand list
    go(page, "#send--YOU")
    sv = page.locator("#view details.snd").text_content()
    ok("블록 목록에 없는 키" in sv and "Mode" in sv and "Delay_Synced" in sv and "[추론]" in sv,
       "W32 YOU: BBD Delay Mode left for the device, the synced delay listed as a guess")
    ok("Amp: Gain 30 → GainA" in sv and "Gain 30 (내부 키 미확인)" not in sv,
       "W32 YOU: the amp Gain is written as GainA and listed as a guess, not left for the device")
    # AI tone: request with the catalog, a wrong answer lists what to fix, a fenced answer is saved and written
    go(page, "#rig")
    ok(page.locator("#view a[href='#ai']").count() == 1, "W32 rig list links to the AI tone screen")
    go(page, "#ai")
    page.fill("#aiwish", "따뜻한 재즈 클린")
    page.click("[data-aicopy]")
    page.wait_for_timeout(300)
    req = page.input_value("#aireq")
    ok("따뜻한 재즈 클린" in req and "\nGray Comp (Compressor): Sustain 0~100" in req and "\nVocal" not in req and "\nIR (1024)" not in req and "In-Bus" not in req,
       "W32 the request carries the wish and the block list (no vocal, IR or In-Bus) (%d chars)" % len(req))
    ok(page.inner_text("#aicopymsg").strip() != "", "W32 the copy says what happened (%r)" % page.inner_text("#aicopymsg"))
    ex = json.loads(req[req.index("형식 예\n") + 5:req.index("\n\n블록 목록")])
    wrong = json.loads(json.dumps(ex))
    wrong["blocks"][1]["params"]["Type"] = "Fake Amp"
    wrong["blocks"][0]["params"]["Bogus"] = 3
    wrong["scenes"]["C1 X"] = {"1": "O"}
    page.fill("#aibox", "설명만 있고 JSON 없음")
    page.click("[data-aicheck]")
    ok("JSON을 찾지 못함" in page.inner_text("#aimsg") and page.input_value("#aibox") == "설명만 있고 JSON 없음",
       "W32 no JSON: says so and keeps the pasted text")
    page.fill("#aibox", json.dumps(wrong, ensure_ascii=False))
    page.click("[data-aicheck]")
    msg = page.inner_text("#aimsg")
    ok("고칠 것 3건" in msg and "Fake Amp" in msg and "Bogus" in msg and "C1 X" in msg, "W32 a wrong answer lists what to fix (%r)" % msg[:120])
    ok("Bogus" in page.input_value("#aifix") and page.evaluate("location.hash") == "#ai", "W32 and the fix list is ready to send back, nothing saved")
    ok(page.evaluate("localStorage.getItem('flexrig.aitones')") is None, "W32 nothing stored for a wrong answer")
    bad2 = json.loads(json.dumps(ex))
    bad2["expression"] = {"mode": "Classic", "pedals": {"A": {"targets": [None, {"slot": 6, "param": "GainA"}, {"slot": 6, "param": "Type", "heel": 0, "toe": 100}]}}}
    bad2["tempo"] = {"mode": "Fixed", "bpm": 900}
    page.fill("#aibox", json.dumps(bad2, ensure_ascii=False))
    page.click("[data-aicheck]")
    msg = page.inner_text("#aimsg")
    ok("tempo.bpm" in msg, "W32 a tempo out of range stops the file (%r)" % msg[:80])
    bad2["tempo"] = {"mode": "Current"}
    page.fill("#aibox", json.dumps(bad2, ensure_ascii=False))
    page.click("[data-aicheck]")
    msg = page.inner_text("#aimsg")
    # GPT review V02: a Classic pedal takes one target (16 doc, validator E-EXP); three were written as given
    ok("고칠 것 4건" in msg and "대상 1" in msg and "heel·toe" in msg and "숫자 범위 파라미터가 아님" in msg and "대상 3개 (Classic 최대 1개)" in msg,
       "W32 pedal targets are checked: count for the mode, object, heel/toe, numeric parameter (%r)" % msg[:200])
    # v0.18.0 review: a Gain setting that is not a number goes to the hand list (no GainA error blocking the file)
    g3 = json.loads(json.dumps(ex))
    amp_i = [i for i, b in enumerate(g3["blocks"]) if b.get("block") == "Amp"][0]
    g3["blocks"][amp_i]["settings"] = [{"label": "Gain", "value": "3 oclock"}]
    page.fill("#aibox", json.dumps(g3, ensure_ascii=False))
    page.click("[data-aicheck]")
    page.wait_for_timeout(200)
    msg = page.inner_text("#aimsg") if page.locator("#aimsg").count() else ""
    ok("GainA" not in msg and page.evaluate("location.hash").startswith("#ai--T"),
       "W32 a text Gain setting does not block the file (%r)" % msg[:120])
    page.click("[data-aidel]")
    page.click("[data-aidel]")
    page.wait_for_timeout(150)
    ok(page.evaluate("localStorage.getItem('flexrig.aitones')") in (None, "[]"), "W32 the text-Gain tone is deleted again")
    go(page, "#ai")
    # v0.20.1 (deferred since v0.18.0): a B-side Gain on an amp without doubling never lands on the A key, it is
    # listed for the device; with switch doubling the same setting goes to GainA2
    for dbl in (False, True):
        g4 = json.loads(json.dumps(ex))
        g4["rig"] = "B GAIN %d" % dbl
        a4 = g4["blocks"][amp_i]
        a4["params"] = {k: v for k, v in (a4.get("params") or {}).items() if k != "GainA"}
        # B first: with A first, "the design set this key itself" would hide a B value written to GainA
        a4["settings"] = [{"label": "Gain", "side": "B", "value": 70}, {"label": "Gain", "value": 40}]
        if dbl:
            a4["doubling"] = "switch"
        else:
            a4.pop("doubling", None)
        page.fill("#aibox", json.dumps(g4, ensure_ascii=False))
        page.click("[data-aicheck]")
        page.wait_for_timeout(200)
        v4 = page.inner_text("#view")
        ok(page.evaluate("location.hash").startswith("#ai--T"), "W32 B-side Gain tone (doubling %s) is saved: %r" % (dbl, page.inner_text("#aimsg")[:120] if page.locator("#aimsg").count() else ""))
        with page.expect_download() as dl:
            page.click("[data-rigsave]")
        amp4 = rig_open(open(dl.value.path(), encoding="utf-8").read())["patch"]["children"]["Amp"]["children"]
        if dbl:
            ok(amp4.get("GainA") == {"type": 0, "value": 40} and amp4.get("GainA2") == {"type": 0, "value": 70},
               "W32 switch doubling: Gain 40 → GainA, B-side Gain 70 → GainA2 (%r %r)" % (amp4.get("GainA"), amp4.get("GainA2")))
        else:
            ok(amp4.get("GainA") == {"type": 0, "value": 40} and "GainA2" not in amp4 and "B쪽 Gain 70" in v4 and "내부 키 미확인" in v4,
               "W32 no doubling: B-side Gain 70 stays off GainA (%r) and is listed for the device" % amp4.get("GainA"))
        page.click("[data-aidel]")
        page.click("[data-aidel]")
        page.wait_for_timeout(150)
        go(page, "#ai")
    # an explicit GainA beats the guessed Gain setting: the final AI tone below carries both (30 kept)
    ex["blocks"][amp_i]["settings"] = [{"label": "Gain", "value": 40}]
    ex["rig"] = "따뜻한 톤"
    page.fill("#aibox", "신호 흐름:\n```\nComp > Amp > Cab > Reverb\n```\n이렇게 설계했어요.\n```json\n" + json.dumps(ex, ensure_ascii=False, indent=1) + "\n```\n즐거운 연주!")
    page.click("[data-aicheck]")
    page.wait_for_timeout(200)
    ok(page.evaluate("location.hash").startswith("#ai--T"), "W32 the ```json fence is found after another fence, saved and opened")
    v = page.inner_text("#view")
    ok("AI TONE" in v and "영문·숫자 24자" in v and "Spring Reverb" in v and "A2 DRY" in v, "W32 detail: ASCII name with the reason, blocks, scenes")
    with page.expect_download() as dl:
        page.click("[data-rigsave]")
    f = rig_open(open(dl.value.path(), encoding="utf-8").read())
    ex["rig"] = "AI TONE"
    ok(f["canonical"] and not rig_matches(f, ex, catalog) and f["scenes"][1]["text"] == "CLEAN" and f["scenes"][2]["text"] == "DRY",
       "W32 the AI tone's .rig matches its design %s" % rig_matches(f, ex, catalog)[:3])
    amp = f["patch"]["children"]["Amp"]["children"]
    ok(amp["Type"] == {"string": "65 Black SR", "type": 4} and amp["GainA"] == {"type": 0, "value": 30} and "Bright" not in amp,
       "W32 option as its label, number in screen units, unset keys left out")
    ok(len(json.loads(page.evaluate("localStorage.getItem('flexrig.aitones')"))) == 1, "W32 one AI tone stored")
    page.click("[data-aidel]")
    ok("한 번 더" in page.inner_text("[data-aidel]"), "W32 delete asks once more")
    page.click("[data-aidel]")
    page.wait_for_timeout(200)
    ok(page.evaluate("location.hash") == "#ai" and json.loads(page.evaluate("localStorage.getItem('flexrig.aitones')")) == [], "W32 deleted")
    ok(not errs, "W32 page errors: %s" % errs[:3])
    ctx.close()
    w32_gpt(browser, kw, R)


def w32_gpt(browser, kw, R):
    """GPT review of v0.23.0, V01/V02: an AI design is checked strictly before it is stored or written. An unknown
    block, a block outside the request's list, a scene that leaves a block slot out, an unknown tempo, control or
    pedal mode, and more pedal targets than the mode allows stop the file (no silent drop or default); "-" written
    in a scene stays allowed on a manual or auto-engage block and is shown (v0.23.2 V03: not on a block the scenes
    switch). The repository rigs keep their hand list (w32 above).
    Round 2 (review of those fixes): a scene and a savedScene are required, the Off Pos option is written as matched,
    a pedal mode must be text, every error is listed in one pass, unknown settings/Advanced/io/scene path are errors."""
    ctx = browser.new_context(accept_downloads=True, **kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_timeout(200)
    go(page, "#ai")
    req = page.input_value("#aireq")
    ok("빠짐없이" in req and "Classic 1개" in req and "Advanced 4개" in req,
       "W32 GPT the request says every block slot goes in each scene and how many pedal targets a mode takes")
    ex = json.loads(req[req.index("형식 예\n") + 5:req.index("\n\n블록 목록")])
    none_stored = lambda: page.evaluate("localStorage.getItem('flexrig.aitones')") in (None, "[]")

    def refused(d, label, *want):
        page.fill("#aibox", json.dumps(d, ensure_ascii=False))
        page.click("[data-aicheck]")
        page.wait_for_timeout(150)
        h = page.evaluate("location.hash")
        msg = page.inner_text("#aimsg") if page.locator("#aimsg").count() else ""
        ok(h == "#ai" and "고칠 것" in msg and all(w in msg for w in want) and none_stored(),
           "W32 GPT %s: not stored, listed to fix (%s %r)" % (label, h, msg[:240]))
        if h != "#ai":
            page.click("[data-aidel]")
            page.click("[data-aidel]")
            page.wait_for_timeout(150)
            go(page, "#ai")
        return msg

    def copy(**k):
        d = json.loads(json.dumps(ex))
        d.update(k)
        return d

    # V01 (GPT counterexample): a design whose only block is not in the block list made an empty .rig and was stored
    v01 = {"rig": "REVIEW", "path": "Straight", "tempo": {"mode": "Current"}, "blocks": [{"slot": 1, "block": "Totally Not A Block", "params": {"test": 1}}],
           "scenes": {"A1 CLEAN": {"1": "O"}}, "savedScene": "A1 CLEAN"}
    refused(v01, "V01 unknown block only", "Totally Not A Block", "블록 목록에 없는 이름")
    # the same name next to real blocks went to the hand list and the file was made without it
    d = copy()
    d["blocks"].append({"slot": 3, "block": "Totally Not A Block"})
    for st in d["scenes"].values():
        st["3"] = "O"
    refused(d, "V01 unknown block among real ones", "슬롯 3 Totally Not A Block")
    # a block the request leaves out (file-backed IR, clones, vocal)
    d = copy()
    d["blocks"].append({"slot": 4, "block": "IR", "params": {"Mix": 50}})
    for st in d["scenes"].values():
        st["4"] = "O"
    refused(d, "block outside the request's list", "슬롯 4 IR", "요청문 목록 밖")
    refused(copy(blocks=[]), "no blocks", "blocks 목록이 없음")
    # unknown preset, model field on a block without that choice: no silent "values only" / "pick on the device"
    d = copy()
    d["blocks"][0]["preset"] = "NO SUCH PRESET"
    d["blocks"][3]["model"] = "65 Black SR"
    refused(d, "unknown preset, model on a reverb", "NO SUCH PRESET", "슬롯 12 Spring Reverb: model")
    # V02 (GPT counterexample): unknown tempo mode and a scene that states no slot made a file
    v02 = {"rig": "REVIEW", "path": "Straight", "tempo": {"mode": "UNKNOWN"}, "blocks": [{"slot": 1, "block": "Amp", "params": {"Type": "65 Black SR"}}],
           "scenes": {"A1 CLEAN": {}}, "savedScene": "A1 CLEAN"}
    refused(v02, "V02 unknown tempo mode, empty scene", "tempo.mode", "UNKNOWN", 'Scene "A1 CLEAN": 슬롯 1 누락')
    d = copy()
    del d["tempo"]
    refused(d, "no tempo", "tempo가 없음")
    # a slot left out of a scene that is not the saved one was written as No Change without a word
    d = copy()
    del d["scenes"]["A2 DRY"]["12"]
    del d["scenes"]["A2 DRY"]["7"]
    refused(d, "slots left out of a scene", 'Scene "A2 DRY": 슬롯 7, 12 누락')
    d = copy()
    d["scenes"]["A1 CLEAN"]["9"] = "O"
    d["scenes"]["A1 CLEAN"]["solo"] = "X"
    refused(d, "scene keys without a block", 'Scene "A1 CLEAN" 키 "9"', '키 "solo"')
    d = copy()
    d["blocks"][0]["control"] = "latch"
    refused(d, "unknown control", "latch", "scene·manual·auto-engage")
    # expression: the writer kept 4 targets and dropped the rest; the mode was written as given
    tg = [{"slot": 6, "param": k, "heel": 0, "toe": 100} for k in ("Bass", "Mid", "Treble", "Master", "Presence")]
    refused(copy(expression={"mode": "Advanced", "pedals": {"A": {"targets": tg}}}), "five Advanced targets", "페달 A: 대상 5개 (Advanced 최대 4개)")
    refused(copy(expression={"mode": "Classic", "pedals": {"A": {"targets": tg[:2]}}}), "two Classic targets", "페달 A: 대상 2개 (Classic 최대 1개)")
    refused(copy(expression={"mode": "Banana", "pedals": {"A": {"targets": tg[:1]}}}), "unknown pedal mode", "Banana", "Classic·Advanced·Auto-Engage")
    refused(copy(expression={"mode": "Advanced", "savedPedal": "Z", "pedals": {"C": {"targets": tg[:1]}, "A": {"targets": [{"slot": 9, "param": "Mix", "heel": 0, "toe": 100}]}}}),
            "pedal keys, savedPedal, target slot without a block", "savedPedal", "페달 C", "페달 A: 슬롯 9에 블록이 없음")
    refused(copy(expression={"mode": "Auto-Engage", "pedals": {"A": {"offPos": "Sideways", "offDelay_ms": 99999, "targets": tg[:1]}, "B": {"targets": tg[1:2]}}}),
            "Auto-Engage Off Pos and Off Delay", "Sideways", "Toe Up·Toe Down·Stop", "페달 A: offDelay_ms", "페달 B: offPos")
    refused(copy(expression="Classic"), "expression not an object", "expression은 객체")
    # names that are also built-in object keys were read as catalog entries: a page error, or a key written as given
    d = copy()
    d["blocks"].append({"slot": 5, "block": "constructor"})
    d["blocks"][0]["params"]["toString"] = 1
    for st in d["scenes"].values():
        st["5"] = "X"
    refused(d, "built-in names as block and key", "슬롯 5 constructor", "toString")
    refused(copy(savedScene="toString"), "built-in name as savedScene", 'savedScene "toString"')
    refused(copy(expression={"mode": "Advanced", "pedals": {"A": {"targets": [{"slot": "constructor", "param": "Mix", "heel": 0, "toe": 100}]}}}),
            "built-in name as pedal target slot", "슬롯 constructor에 블록이 없음")
    # "-" written in a scene stays allowed: saved, shown as kept, written as No Change (0). v0.23.2 V03: only on a
    # block the scenes do not switch (here manual); on a scene block it is an error (4a below)
    d = copy(rig="KEEP DASH")
    d["blocks"][3]["control"] = "manual"
    d["scenes"]["A2 DRY"]["12"] = "-"
    page.fill("#aibox", json.dumps(d, ensure_ascii=False))
    page.click("[data-aicheck]")
    page.wait_for_timeout(200)
    ok(page.evaluate("location.hash").startswith("#ai--T"), "W32 GPT a written '-' is accepted (%r)" % (page.inner_text("#aimsg")[:160] if page.locator("#aimsg").count() else ""))
    row = page.evaluate("""() => { var r = Array.from(document.querySelectorAll('#view table.tbl tbody tr')).filter(function (x) { return x.innerText.indexOf('A2 DRY') >= 0; })[0];
        return r ? Array.from(r.querySelectorAll('td')).map(function (c) { return c.innerText.trim(); }) : null; }""")
    ok(row is not None and len(row) == 5 and row[4] == "−" and row[3] == "O", "W32 GPT the scene table shows the '-' as kept (%r)" % row)
    with page.expect_download() as dl:
        page.click("[data-rigsave]")
    f = rig_open(open(dl.value.path(), encoding="utf-8").read())
    ok([r[0] for r in f["scenes"][2]["rows"]][:12] == [1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0], "W32 GPT A2 DRY slot 12 written as No Change (%r)" % [r[0] for r in f["scenes"][2]["rows"]])
    page.click("[data-aidel]")
    page.click("[data-aidel]")
    page.wait_for_timeout(150)
    go(page, "#ai")
    # round 2, finding 1: no scenes (key left out, or {}) made a file with every block Off and six Toggle switches;
    # an AI design needs a scene and a savedScene that is one of them (validator E-TOP-MISSING, W-NOSCENE, W-R5, E-R5)
    ns = {"rig": "NO SCENES", "path": "Straight", "tempo": {"mode": "Current"},
          "blocks": [{"slot": 1, "block": "Gray Comp", "params": {"Sustain": 40}}, {"slot": 6, "block": "Amp", "params": {"Type": "65 Black SR", "GainA": 30}}]}
    refused(ns, "no scenes key (reviewer case)", "Scene이 없음", "savedScene이 없음")
    d = copy(scenes={})
    del d["savedScene"]
    refused(d, "scenes {}", "Scene이 없음")
    d = copy()
    del d["savedScene"]
    refused(d, "no savedScene", "savedScene이 없음")
    refused(copy(savedScene=""), "empty savedScene", "savedScene이 없음")
    refused(copy(savedScene=["A1 CLEAN"]), "savedScene not text", 'savedScene ["A1 CLEAN"]')
    # round 2, finding 2: Off Pos is matched loosely (case, spaces, underscores) but was written as typed, upper-cased
    # ("TOE_DOWN"); the file gets the option the check matched
    d = copy(rig="AUTO WAH")
    d["blocks"].append({"slot": 2, "block": "Bud Wah", "control": "auto-engage", "params": {"Pedal": 50}})
    for st in d["scenes"].values():
        st["2"] = "X"
    d["expression"] = {"mode": "Auto-Engage", "savedPedal": "A",
                       "pedals": {"A": {"offPos": "toe_down", "offDelay_ms": 300, "targets": [{"slot": 2, "param": "Pedal", "heel": 0, "toe": 100}]}}}
    page.fill("#aibox", json.dumps(d, ensure_ascii=False))
    page.click("[data-aicheck]")
    page.wait_for_timeout(200)
    ok(page.evaluate("location.hash").startswith("#ai--T"), "W32 GPT an Auto-Engage wah is saved (%r)" % (page.inner_text("#aimsg")[:160] if page.locator("#aimsg").count() else ""))
    if page.locator("[data-rigsave]").count():
        v = page.inner_text("#view")
        with page.expect_download() as dl:
            page.click("[data-rigsave]")
        p1 = rig_open(open(dl.value.path(), encoding="utf-8").read())["content"]["Pedal1"]["data"]["Pedal1"]["children"]
        ok(p1.get("AutoEngageMode") == {"string": "TOE DOWN", "type": 4} and p1.get("PedalMode") == {"string": "Auto-Engage", "type": 4}
           and "Off Pos Toe Down" in v and "Off Pos toe_down" not in v,
           "W32 GPT offPos 'toe_down' written as the option TOE DOWN (%r) and shown as Toe Down" % p1.get("AutoEngageMode"))
        page.click("[data-aidel]")
        page.click("[data-aidel]")
        page.wait_for_timeout(150)
        go(page, "#ai")
    # round 2, finding 3: a mode that is not text (["Classic"]) passed the own-key check and was written as PedalMode;
    # ["Auto-Engage"] also skipped the Off Pos / Off Delay rule
    refused(copy(expression={"mode": ["Classic"], "pedals": {"A": {"targets": tg[:1]}}}), "pedal mode not text", '페달 모드 ["Classic"]', "Classic·Advanced·Auto-Engage")
    refused(copy(expression={"mode": ["Auto-Engage"], "pedals": {"A": {"targets": tg[:1]}}}), "Auto-Engage mode not text", '페달 모드 ["Auto-Engage"]')
    # round 2, finding 5: every error in one pass, so one AI round trip can fix them all (the bpm and expression errors
    # were listed only once the block and scene errors were gone)
    d = copy(expression={"mode": "Banana", "savedPedal": "Z", "pedals": {"C": {}}})
    d["scenes"]["A1 CLEAN"]["9"] = "O"
    m = refused(d, "a scene key and pedal errors together", 'Scene "A1 CLEAN" 키 "9"', "Banana", "savedPedal", "페달 C")
    ok("고칠 것 4건" in m, "W32 GPT one pass: four to fix (%r)" % m[:60])
    refused(copy(tempo={"mode": "Fixed", "bpm": 999}, expression={"mode": "Classic", "pedals": {"A": {"targets": tg[:2]}}}),
            "bpm and Classic targets together", "tempo.bpm", "페달 A: 대상 2개 (Classic 최대 1개)")
    d = copy(expression={"mode": "Classic", "pedals": {"A": {"targets": [{"slot": 6, "param": "Nonesuch", "heel": 0, "toe": 100}]}}})
    d["blocks"].append({"slot": 3, "block": "Totally Not A Block"})
    for st in d["scenes"].values():
        st["3"] = "O"
    refused(d, "an unknown block and pedal target together", "슬롯 3 Totally Not A Block", "슬롯 6 Nonesuch")
    # round 2, finding 6: in an AI design, a settings key or label the writer does not know, an Advanced key other than
    # the two gains, an input/output label and a scene path went to the hand list; now they are listed to fix. A known
    # label the writer cannot place (a text Gain, a B-side Gain without doubling) stays on the hand list (w32 above)
    d = copy()
    d["blocks"][0]["settings"] = [{"label": "Foo", "key": "Bogus", "value": 3}, {"label": "Totally", "value": 4}]
    d["blocks"][0]["advanced"] = {"Wat": 3}
    d["io"] = {"input": [{"label": "Bogus In", "value": 3}]}
    d["scenes"]["A1 CLEAN"]["path"] = "A"
    m = refused(d, "unknown settings, Advanced key, io label, scene path", "settings 키 Bogus", "settings Totally", "Advanced Wat", '입출력 "Bogus In"', 'Scene "A1 CLEAN": path')
    ok("고칠 것 5건" in m, "W32 GPT five to fix (%r)" % m[:60])
    # a tone stored by v0.23.0 or earlier with an unknown block next to real ones (the file was made without it): its
    # page lists the problem and cannot write the file. Only the strict read refuses this design, so the page and the
    # save handler must both read a stored "ai:" tone strictly (round 2, finding 4: v01 failed on '파일에 넣을 블록이 없음' too)
    old = copy(rig="OLD PARTIAL")
    old["blocks"].append({"slot": 3, "block": "Totally Not A Block"})
    for st in old["scenes"].values():
        st["3"] = "O"
    page.evaluate("t => { localStorage.setItem('flexrig.aitones', JSON.stringify([t])); }",
                  {"id": "Told", "name": "OLD PARTIAL", "t": "2026-12-09T00:00", "d": old})
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#ai--Told")
    v = page.inner_text("#view")
    ok(page.locator("[data-rigsave]").is_disabled() and "파일로 못 만듦" in v and "Totally Not A Block" in v and "기기에서 직접 넣을 것" not in v,
       "W32 GPT a stored tone with an unknown block among real ones: file blocked, reason shown (%r)" % v[:200])
    dls = []
    page.on("download", lambda x: dls.append(x))
    page.evaluate("document.querySelector('[data-rigsave]').disabled = false")
    page.click("[data-rigsave]")
    page.wait_for_timeout(400)
    ok(not dls and "파일로 못 만듦" in page.inner_text("#rigmsg"), "W32 GPT the save handler reads the stored tone strictly too (%d files, %r)" % (len(dls), page.inner_text("#rigmsg")))
    page.evaluate("localStorage.removeItem('flexrig.aitones')")
    # repository rigs keep their hand list (an input/output label the writer cannot place)
    go(page, "#send--HYSTERIA")
    sv = page.locator("#view details.snd").text_content()
    ok("입출력 Rig Vol 0 dB" in sv and "파일로 못 만듦" not in sv, "W32 GPT HYSTERIA: io labels stay on the hand list, the file is made")
    # v0.23.2 4a, V03 (GPT counterexample, user decision 2026-12-11): in an AI design a block the scenes switch
    # (control "scene" or none) is O or X in every scene, as the validator's E-R2. "-" was written as No Change and the
    # block, Off in the saved scene, was saved with only a guess line. Reloaded first: the page still holds the tone
    # removed from storage above
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#ai")
    ok('"-"는 control "manual"' in page.input_value("#aireq"), "W32 GPT V03 the request says '-' is for blocks the scenes do not switch")
    v03 = {"rig": "REVIEW", "path": "Straight", "tempo": {"mode": "Current"}, "blocks": [{"slot": 1, "block": "Amp", "params": {"Type": "65 Black SR"}, "control": "scene"}],
           "scenes": {"A1 CLEAN": {"1": "-"}}, "savedScene": "A1 CLEAN"}
    refused(v03, "4a V03 '-' on a scene block", 'Scene "A1 CLEAN" 슬롯 1: Scene으로 켜고 끄는 블록은 O 또는 X')
    d = copy()
    d["scenes"]["A2 DRY"]["12"] = "-"
    refused(d, "4a '-' on a block without control", 'Scene "A2 DRY" 슬롯 12: Scene으로 켜고 끄는 블록은 O 또는 X')
    # 4b: "-" on an auto-engage block stays allowed (the manual case is KEEP DASH above), written as No Change; a
    # field given as null counts as left out
    d = copy(rig="AUTO DASH")
    d["blocks"].append({"slot": 2, "block": "Bud Wah", "control": "auto-engage", "params": {"Pedal": 50}, "settings": None, "advanced": None})
    d["scenes"]["A1 CLEAN"]["2"] = "X"
    d["scenes"]["A2 DRY"]["2"] = "-"
    # v0.24.1 V08: an auto-engage block needs an Auto-Engage pedal target (validator E-EXP), so the case carries one
    d["expression"] = {"mode": "Auto-Engage", "pedals": {"A": {"offPos": "Toe Up", "offDelay_ms": 0, "targets": [{"slot": 2, "param": "Pedal", "heel": 0, "toe": 100}]}}}
    page.fill("#aibox", json.dumps(d, ensure_ascii=False))
    page.click("[data-aicheck]")
    page.wait_for_timeout(200)
    ok(page.evaluate("location.hash").startswith("#ai--T"), "W32 GPT 4b '-' on an auto-engage block is accepted (%r)" % (page.inner_text("#aimsg")[:160] if page.locator("#aimsg").count() else ""))
    if page.locator("[data-rigsave]").count():
        with page.expect_download() as dl:
            page.click("[data-rigsave]")
        f = rig_open(open(dl.value.path(), encoding="utf-8").read())
        ok([r[0] for r in f["scenes"][2]["rows"]][:2] == [1, 0] and [r[0] for r in f["scenes"][1]["rows"]][:2] == [1, 2],
           "W32 GPT 4b A2 DRY auto-engage slot 2 written as No Change, A1 CLEAN as Off (%r)" % [r[0] for r in f["scenes"][2]["rows"]][:2])
        page.click("[data-aidel]")
        page.click("[data-aidel]")
        page.wait_for_timeout(150)
        go(page, "#ai")
    # 4c, V04 (GPT counterexample): params given as a list was read as {} and the file made without its values; a
    # params, settings or advanced field of the wrong shape is an error in an AI design (left out stays allowed)
    v04 = json.loads(json.dumps(v03))
    v04["blocks"][0]["params"] = []
    v04["scenes"]["A1 CLEAN"]["1"] = "O"
    refused(v04, "4c V04 params as a list", "슬롯 1 Amp: params는 객체여야 함")
    d = copy()
    d["blocks"][0]["settings"] = {"Sustain": 40}
    d["blocks"][1]["advanced"] = [3]
    d["blocks"][2]["params"] = "CabType 2x12"
    m = refused(d, "4c settings, advanced, params of the wrong shape", "슬롯 1 Gray Comp: settings는 목록이어야 함",
                "슬롯 6 Amp: advanced는 객체여야 함", "슬롯 7 Cab: params는 객체여야 함")
    ok("고칠 것 3건" in m, "W32 GPT 4c three to fix (%r)" % m[:60])
    # 4c: a repository design with the same shapes, and "-" on a scene block, keeps its file and lists them by hand
    page.evaluate("""() => { var d = window.FLEX.rigfile.designs.YOU, by = {};
        d.blocks.forEach(function (b) { by[b.slot] = b; });
        by[6].params = []; by[4].settings = { Gain: 30 }; by[9].advanced = [1]; d.scenes['A2 DRIVE']['1'] = '-'; }""")
    go(page, "#send--YOU")
    sv = page.locator("#view details.snd").text_content()
    ok("파일로 못 만듦" not in sv and not page.locator("[data-rigsave]").is_disabled()
       and all(w in sv for w in ("슬롯 6 C2 Chorus: params는 객체여야 함", "슬롯 4 Amp: settings는 목록이어야 함", "슬롯 9 BBD Delay: advanced는 객체여야 함",
                                 'Scene "A2 DRIVE" 슬롯 1: Scene으로 켜고 끄는 블록은 O 또는 X')),
       "W32 GPT 4c a repository design keeps its file and lists the wrong shapes and the '-' by hand (%r)"
       % [x for x in sv.split("\n") if "여야 함" in x or "O 또는 X" in x][:4])
    page.reload()
    page.wait_for_timeout(200)
    # 4d: a tone stored before v0.23.2 with "-" on a scene block: the list and its page open without an error, the
    # file button is off with the reason, and the save handler refuses it too
    old = copy(rig="OLD DASH")
    old["scenes"]["A2 DRY"]["12"] = "-"
    page.evaluate("t => { localStorage.setItem('flexrig.aitones', JSON.stringify([t])); }",
                  {"id": "Tdash", "name": "OLD DASH", "t": "2026-12-10T00:00", "d": old})
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#ai")
    ok("OLD DASH" in page.inner_text("#view"), "W32 GPT 4d the stored tone is listed")
    go(page, "#ai--Tdash")
    v = page.inner_text("#view")
    ok(page.locator("[data-rigsave]").is_disabled() and "파일로 못 만듦" in v and 'Scene "A2 DRY" 슬롯 12: Scene으로 켜고 끄는 블록은 O 또는 X' in v
       and page.locator("#view table.tbl").count() == 1,
       "W32 GPT 4d a stored tone with '-' on a scene block: page and scene table shown, file blocked with the reason (%r)" % v[:200])
    n0 = len(dls)
    page.evaluate("document.querySelector('[data-rigsave]').disabled = false")
    page.click("[data-rigsave]")
    page.wait_for_timeout(400)
    ok(len(dls) == n0 and "파일로 못 만듦" in page.inner_text("#rigmsg"), "W32 GPT 4d the save handler refuses it (%d files, %r)" % (len(dls) - n0, page.inner_text("#rigmsg")))
    page.evaluate("localStorage.removeItem('flexrig.aitones')")
    ok(not errs, "W32 GPT page errors: %s" % errs[:3])
    ctx.close()


def w32_gpt3(browser, kw):
    """v0.24.1, GPT review v0.3.0 V05~V08 (plan B1): the nested parts of a design are checked, not dropped or misplaced.
    shape_nested: a settings item that is not an object, io given as a list, io.input / io.output not lists: an AI design
    is refused with the slot or field named; a repository design keeps its file and lists them by hand ([] and kind
    "default" pass). io_scope: an io.output entry is never written to the input node (an output "Input Gain" 999 was),
    an input value is a number; no range check (no source for the device's Input Gain range). auto_engage: an
    auto-engage block O in a scene (validator E-R6) or without an Auto-Engage pedal target (E-EXP) is refused, X and
    '-' stay allowed (user decision, V03). 7.5: the validator runs on the same repository cases. volume_override
    (deferred since v0.23.2): YOU's .rig has Graphic EQ Gain 1, the four song rigs' Pedal1 volume Min 40."""
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import validate_rigdesign as VR
    db = VR.load_db(ROOT)
    R = rigs()
    ctx = browser.new_context(accept_downloads=True, **kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_timeout(200)
    none_stored = lambda: page.evaluate("localStorage.getItem('flexrig.aitones')") in (None, "[]")

    def answer(d):
        page.fill("#aibox", json.dumps(d, ensure_ascii=False))
        page.click("[data-aicheck]")
        page.wait_for_timeout(150)
        return page.evaluate("location.hash"), (page.inner_text("#aimsg") if page.locator("#aimsg").count() else "")

    def drop():
        page.click("[data-aidel]")
        page.click("[data-aidel]")
        page.wait_for_timeout(150)
        go(page, "#ai")

    def refused(d, label, n, *want):
        h, msg = answer(d)
        ok(h == "#ai" and ("고칠 것 %d건" % n) in msg and all(w in msg for w in want) and none_stored(),
           "W32 GPT3 %s: not stored, %d to fix (%s %r)" % (label, n, h, msg[:300]))
        if h != "#ai":
            drop()

    def accepted(d, label):
        h, msg = answer(d)
        ok(h.startswith("#ai--T"), "W32 GPT3 %s: saved (%s %r)" % (label, h, msg[:300]))
        if not h.startswith("#ai--T"):
            return None
        with page.expect_download() as dl:
            page.click("[data-rigsave]")
        f = rig_open(open(dl.value.path(), encoding="utf-8").read())
        drop()
        return f

    def repo(rid, d=None):
        """a repository rig's send page (its design replaced in the page when d is given): hand list text and .rig"""
        if d is not None:
            page.evaluate("([id, d]) => { window.FLEX.rigfile.designs[id] = d; }", [rid, d])
        go(page, "#send--" + rid)
        page.evaluate("document.querySelector('#view details.snd').open = true")
        sv = page.locator("#view details.snd").text_content()
        if "파일로 못 만듦" in sv or page.locator("[data-rigsave]").is_disabled():
            return sv, None
        with page.expect_download() as dl:
            page.click("[data-rigsave]")
        return sv, rig_open(open(dl.value.path(), encoding="utf-8").read())

    def pycodes(d):
        """error codes of tools/validate_rigdesign.py for the same design (7.5: both checks on the same cases)"""
        tmp = tempfile.mkdtemp()
        try:
            p = os.path.join(tmp, "case.rigdesign.json")
            with open(p, "w", encoding="utf-8") as fh:
                json.dump(d, fh, ensure_ascii=False)
            return [i["code"] for i in VR.validate(p, db)[1].items if i["level"] == "ERROR"]
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    # w32_volume_override: the lead level and the volume pedal heel as the designs set them (v0.23.2)
    for rid in ("YOU", "ANNIE", "LEMON", "LEMON-DT"):
        sv, f = repo(rid)
        p1 = f["content"]["Pedal1"]["data"]["Pedal1"]["children"] if f else {}
        vslot = [b["slot"] for b in R[rid]["blocks"] if b["block"] == "Volume"][0]
        vi = [i for i in range(1, 5) if f and p1.get("Param%d" % i, {}).get("string") == "Volume"
              and p1.get("Module%d" % i, {}).get("string") == f["chain"][vslot - 1]]
        ok(len(vi) == 1 and p1["Min%d" % vi[0]] == {"type": 0, "value": 40},
           "W32 GPT3 volume_override %s: Pedal1 volume Min 40 (%r)" % (rid, [p1.get("Min%d" % i) for i in vi]))
        if rid == "YOU":
            geq = f["patch"]["children"].get("Graphic EQ", {}).get("children", {}).get("Gain") if f else None
            ok(geq == {"type": 0, "value": 1}, "W32 GPT3 volume_override YOU: Graphic EQ Gain 1 in the .rig (%r)" % geq)
    go(page, "#ai")
    req = page.input_value("#aireq")
    ok('"O" 안 됨' in req and '"Auto-Engage" 페달' in req and "Auto-Engage 2개" in req and "output 값은 파일에 못 넣음" in req
       and '"-"는 control "manual"' in req,
       "W32 GPT3 the request says how auto-engage blocks, settings and io are written")
    good = lambda: {"rig": "REVIEW", "path": "Straight", "tempo": {"mode": "Current"}, "savedScene": "A1 CLEAN",
                    "blocks": [{"slot": 1, "block": "Amp", "params": {"Type": "65 Black SR"}, "control": "scene"}], "scenes": {"A1 CLEAN": {"1": "O"}}}
    # w32_shape_nested, V05 (GPT case): numbers and null in settings were skipped without a word
    d = good()
    d["blocks"][0]["settings"] = [42, None]
    refused(d, "shape_nested V05 settings [42, null]", 2, "슬롯 1 Amp: settings[0] = 42: 객체여야 함", "슬롯 1 Amp: settings[1] = null: 객체여야 함")
    # V06 (GPT case): io [] was read as {} and the file made
    d = good()
    d["io"] = []
    refused(d, "shape_nested V06 io []", 1, "io = []", "객체여야 함")
    d = good()
    d["io"] = {"input": {"label": "Input Gain", "value": 3}, "output": "Rig Vol 0"}
    refused(d, "shape_nested io.input / io.output not lists", 2, "io.input = ", 'io.output = "Rig Vol 0"', "목록이어야 함")
    d = good()
    d["io"] = {"input": [5, None]}
    refused(d, "shape_nested io entries not objects", 2, "io.input[0] = 5: 객체여야 함", "io.input[1] = null: 객체여야 함")
    d = good()
    d["rig"] = "EMPTY LISTS"
    d["blocks"][0]["settings"] = []
    d["io"] = {"input": [], "output": []}
    accepted(d, "shape_nested settings [] and empty io lists")
    d = good()
    d["rig"] = "DEFAULT SET"
    d["blocks"][0]["settings"] = [{"label": "Gain", "kind": "default", "value": None}]
    accepted(d, "shape_nested a kind default setting")
    # w32_io_scope, V07 (GPT case): io.input and io.output were mixed and an output "Input Gain" written to the input node
    d = good()
    d["io"] = {"output": [{"label": "Input Gain", "value": 999, "unit": "dB"}]}
    refused(d, "io_scope V07 output Input Gain 999", 1, 'io.output[0] "Input Gain": 출력 값은 파일에 넣지 못함')
    d = good()
    d["io"] = {"input": [{"label": "Input Gain", "value": "3", "unit": "dB"}, {"label": "Gate Thrsh", "value": True}]}
    refused(d, "io_scope input values not numbers", 2, 'io.input[0] Input Gain = "3": 숫자여야 함', "io.input[1] Gate Thrsh = true: 숫자여야 함")
    d = good()
    d["io"] = {"input": [{"label": ["Input Gain"], "value": 2}]}
    refused(d, "io_scope a label that is not text", 1, '입출력 ["Input Gain"]')
    d = good()
    d["rig"] = "INPUT GAIN"
    d["io"] = {"input": [{"label": "Input Gain", "value": 2, "unit": "dB"}]}
    f = accepted(d, "io_scope input Input Gain 2")
    ok(f is not None and f["patch"]["children"]["Input"]["children"].get("InputGain") == {"type": 0, "value": 2},
       "W32 GPT3 io_scope an input Input Gain is written to the input node (%r)" % (f and f["patch"]["children"]["Input"]["children"]))

    # w32_auto_engage, V08: an auto-engage block was written O in a scene, or with no pedal to switch it
    def ae(a1, a2, mode="Auto-Engage"):
        d = good()
        d["rig"] = "AUTO WAH"
        d["blocks"].append({"slot": 2, "block": "Bud Wah", "control": "auto-engage", "params": {"Pedal": 50}})
        d["scenes"] = {"A1 CLEAN": {"1": "O", "2": a1}, "A2 LEAD": {"1": "O", "2": a2}}
        tg = [{"slot": 2, "param": "Pedal", "heel": 0, "toe": 100}]
        if mode == "Auto-Engage":
            d["expression"] = {"mode": mode, "savedPedal": "A", "pedals": {"A": {"offPos": "Toe Up", "offDelay_ms": 200, "targets": tg}}}
        elif mode:
            d["expression"] = {"mode": mode, "pedals": {"A": {"targets": tg}}}
        return d
    refused(ae("O", "X"), "auto_engage O in a scene", 1, 'Scene "A1 CLEAN" 슬롯 2: auto-engage 블록은 X 또는 -')
    f = accepted(ae("X", "-"), "auto_engage X and '-' stay allowed")
    ok(f is not None and [r[0] for r in f["scenes"][1]["rows"]][:2] == [1, 2] and [r[0] for r in f["scenes"][2]["rows"]][:2] == [1, 0]
       and f["patch"]["children"]["Bud Wah"]["children"]["On"]["state"] is False,
       "W32 GPT3 auto_engage X written Off, '-' as No Change, the block saved Off")
    refused(ae("X", "X", None), "auto_engage without a pedal", 1, "슬롯 2 Bud Wah: auto-engage 블록은 Auto-Engage 페달 대상")
    refused(ae("X", "X", "Classic"), "auto_engage on a Classic pedal", 1, "슬롯 2 Bud Wah: auto-engage 블록은 Auto-Engage 페달 대상")
    d = good()
    d["blocks"][0]["control"] = "auto-engage"
    refused(d, "auto_engage GPT V08 case (Amp auto-engage, O, no pedal)", 2, 'Scene "A1 CLEAN" 슬롯 1: auto-engage', "슬롯 1 Amp: auto-engage 블록은 Auto-Engage 페달 대상")

    # repository designs: the same shapes keep the file and go to the hand list; the validator gives the matching codes
    page.reload()
    page.wait_for_timeout(200)
    cp = lambda rid: json.loads(json.dumps(R[rid]))
    for rid in ("YOU", "ANNIE", "ASSASSIN", "MOTP"):
        ok(not pycodes(R[rid]), "W32 GPT3 validator: stock %s has no error (%r)" % (rid, pycodes(R[rid])))
    d = cp("YOU")
    [b for b in d["blocks"] if b["slot"] == 4][0]["settings"] = [42, None]
    d["io"] = []
    sv, f = repo("YOU", d)
    ok(f is not None and all(w in sv for w in ("슬롯 4 Amp: settings[0] = 42: 객체여야 함", "슬롯 4 Amp: settings[1] = null: 객체여야 함", "io = []")),
       "W32 GPT3 shape_nested repository YOU: file made, settings items and io listed by hand (%r)" % [x for x in sv.split("\n") if "여야 함" in x][:3])
    pc = pycodes(d)
    ok(pc.count("E-SETTING") == 2 and "E-TOP-TYPE" in pc, "W32 GPT3 validator on the same YOU case: E-SETTING x2, E-TOP-TYPE (%r)" % pc)
    # the validator checks only the shape of io (7.5, a known difference): the app keeps the output list off the input node
    d = cp("ANNIE")
    d["io"] = {"input": [{"label": "Input Gain", "value": 2, "unit": "dB"}], "output": [{"label": "Input Gain", "value": 999, "unit": "dB"}]}
    sv, f = repo("ANNIE", d)
    ok(f is not None and f["patch"]["children"]["Input"]["children"].get("InputGain") == {"type": 0, "value": 2} and "입출력 Input Gain 999 dB" in sv,
       "W32 GPT3 io_scope repository ANNIE: input 2 written, output 999 only on the hand list (%r)" % (f and f["patch"]["children"]["Input"]["children"].get("InputGain")))
    d = cp("ASSASSIN")
    d["scenes"]["A1 RIFF"]["1"] = "O"
    sv, f = repo("ASSASSIN", d)
    ok(f is not None and 'Scene "A1 RIFF" 슬롯 1: auto-engage 블록은 X 또는 -' in sv and [r[0] for r in f["scenes"][1]["rows"]][0] == 1,
       "W32 GPT3 auto_engage repository ASSASSIN: O kept in the file and listed by hand")
    ok("E-R6" in pycodes(d), "W32 GPT3 validator on the same ASSASSIN case: E-R6 (%r)" % pycodes(d))
    d = cp("MOTP")
    del d["expression"]
    sv, f = repo("MOTP", d)
    ok(f is not None and "슬롯 4 Wham: auto-engage 블록에 Auto-Engage 페달이 없음" in sv,
       "W32 GPT3 auto_engage repository MOTP without a pedal: file made, listed by hand")
    ok("E-EXP" in pycodes(d), "W32 GPT3 validator on the same MOTP case: E-EXP (%r)" % pycodes(d))
    ok(not errs, "W32 GPT3 page errors: %s" % errs[:3])
    ctx.close()


class SafariLike:
    """v0.19.0: a Playwright WebKit context behaves like a private Safari tab (IndexedDB refuses Blobs), so saved song
    and DI files failed only in the test run. Each context here gets its own profile folder, like a normal Safari tab
    on an iPhone; the refused-storage case is checked on purpose in W34."""
    def __init__(self, p, browser, root):
        self.p, self.b, self.root, self.version = p, browser, root, browser.version

    def new_context(self, **k):
        return self.p.webkit.launch_persistent_context(tempfile.mkdtemp(dir=self.root), **k)

    def close(self):
        self.b.close()
        shutil.rmtree(self.root, ignore_errors=True)


TONE_BANDS = [80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000]
_TONE = {}


def w32_review(browser, kw):
    """v0.24.1 final review (AI tones): a tone saved before the stricter checks (here HYSTERIA's design with a Classic
    pedal on its auto-engage wah) cannot make a .rig now; its page gives the text to send back to the AI (the problems
    and the design) with a copy button, and the saved list marks it. The request names offPos and offDelay_ms as
    needed for an auto-engage pedal."""
    R = rigs()
    d = json.loads(json.dumps(R["HYSTERIA"]))
    d["expression"]["mode"] = "Classic"
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)[:200]))
    page.goto(URL)
    page.evaluate("t => { localStorage.setItem('flexrig.aitones', JSON.stringify([t])); }",
                  {"id": "Tcls", "name": "OLD WAH", "t": "2026-12-10T00:00", "d": d})
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#ai--Tcls")
    v = page.inner_text("#view")
    fix = page.input_value("#aifix") if page.locator("#aifix").count() else ""
    ok(page.locator("[data-rigsave]").is_disabled() and "Auto-Engage" in fix and '"rig"' in fix and page.locator("[data-aifix]").count() == 1,
       "W32 review an old tone that fails the stricter checks gives the text to send back with its design (%r)" % fix[:140])
    go(page, "#ai")
    card = page.locator('#view a[href="#ai--Tcls"]')
    ok(card.count() == 1 and "고칠 것" in card.inner_text(), "W32 review the saved list marks the tone (%r)" % (card.inner_text() if card.count() else ""))
    req = page.input_value("#aireq") if page.locator("#aireq").count() else ""
    ok("offPos" in req and "offDelay_ms" in req and "필수" in req, "W32 review the request says offPos and offDelay_ms are needed")
    ok(not errs, "W32 review page errors: %s" % errs[:3])
    ctx.close()


def tone_wav(name, gains_db, secs=5.0, rate=22050, seed=1):
    """One sine per 1/3-octave band at the given level (dB), random phases, slow level movement; mono 16-bit WAV."""
    if name in _TONE:
        return _TONE[name]
    import math, random, struct, io, wave
    rnd = random.Random(seed)
    tones = [(f, 10 ** (g / 20.0), rnd.random() * 2 * math.pi) for f, g in zip(TONE_BANDS, gains_db) if f < rate / 2]
    peak = sum(a for _, a, _ in tones)
    out = bytearray()
    for i in range(int(secs * rate)):
        t = i / rate
        v = sum(a * math.sin(2 * math.pi * f * t + p) for f, a, p in tones) / peak * 0.8 * (0.6 + 0.4 * math.sin(3 * math.pi * t) ** 2)
        out += struct.pack("<h", int(max(-1.0, min(1.0, v)) * 32000))
    b = io.BytesIO()
    w = wave.open(b, "wb")
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(rate)
    w.writeframes(bytes(out))
    w.close()
    _TONE[name] = b.getvalue()
    return _TONE[name]


def w35(browser, kw):
    """v0.19.0 tone compare (Rig > 점검): a 2 kHz boost in the original comes back as an end-EQ band 3 peak near 2 kHz,
    a brighter original as a band 4 shelf and '원곡이 밝음'; a file picked while the other one still decodes counts."""
    import math
    bell = lambda f: 6.0 / (1 + (math.log2(f / 2000.0) / 0.7) ** 2)
    flat = tone_wav("flat", [0] * len(TONE_BANDS), seed=1)
    peak = tone_wav("peak", [bell(f) for f in TONE_BANDS], seed=2)
    bright = tone_wav("bright", [max(0.0, 3 * math.log2(f / 1000.0)) for f in TONE_BANDS], seed=3)
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#rig--LEMON--check")
    page.wait_for_selector("#tca", state="attached", timeout=5000)
    page.set_input_files("#tca", files=[{"name": "peak.wav", "mimeType": "audio/wav", "buffer": peak}])
    page.set_input_files("#tcb", files=[{"name": "mine.wav", "mimeType": "audio/wav", "buffer": flat}])  # before the first is read
    page.wait_for_selector("#tcout", state="attached", timeout=15000)
    out = page.input_value("#tcout")
    m = re.search(r"밴드 3: Freq3 (\d+) Hz, Gain3 \+([\d.]+) dB", out)
    ok(bool(m) and 1600 <= int(m.group(1)) <= 2500 and 3.5 <= float(m.group(2)) <= 6, "W35 a 2 kHz boost in the original: band 3 peak near 2 kHz (%r)" % [x for x in out.split("\n") if "밴드" in x])
    ok("14번 Para EQ (ROOM-THR)" in out and "고역: 비슷함" in out, "W35 LEMON end EQ named, highs alike (%r)" % out.split("\n")[2:5])
    page.set_input_files("#tca", files=[{"name": "bright.wav", "mimeType": "audio/wav", "buffer": bright}])
    page.wait_for_function("() => /bright\\.wav/.test((document.getElementById('tcout') || {}).value || '')", timeout=15000)
    out = page.input_value("#tcout")
    ok("원곡이 밝음" in out and bool(re.search(r"밴드 4 \(Type4 Shelf\): Freq4 2500 Hz, Gain4 \+[4-6]", out)), "W35 a brighter original: band 4 shelf (%r)" % [x for x in out.split("\n") if "고역" in x or "밴드" in x])
    ok(page.locator("#tcres svg").count() == 1 and not errs, "W35 chart drawn, page errors: %s" % errs[:3])
    ctx.close()


def dull_wav(secs=10.0, rate=44100):
    """v0.22.1: a dark mono take (plucked notes, harmonics falling as 1/h^2) for a 'the original is brighter' verdict."""
    import io, wave, struct, math
    key = ("dull", secs, rate)
    if key in _TONE:
        return _TONE[key]
    n = int(secs * rate)
    L = [0.0] * n
    for k in range(int(secs / 0.4)):
        i0, f0 = int(k * 0.4 * rate), (220, 247, 262, 294, 330)[k % 5]
        for i in range(i0, min(n, i0 + int(0.38 * rate))):
            t = (i - i0) / rate
            env = min(1, (i - i0) / 80) * 10 ** (-t)
            L[i] += 0.2 * env * sum(math.sin(2 * math.pi * f0 * h * t) / (h * h) for h in range(1, 25))
    m = max(abs(v) for v in L) or 1
    b = io.BytesIO()
    w = wave.open(b, "wb")
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(rate)
    w.writeframes(b"".join(struct.pack("<h", int(v / m * 30000)) for v in L))
    w.close()
    _TONE[key] = b.getvalue()
    return _TONE[key]


def synth_wav(name, secs=8.0, rate=44100, notes=None, attack_ms=2.0, decay_db=30.0, stereo=None, lead=0.0, trem=0.0, seed=1):
    """v0.21.0 synthetic takes for the tone analyzer: plucked notes (3 harmonics, linear attack, exponential decay
    in dB/s) at the given start times, or a steady tone with tremolo depth trem (dB); stereo: None = mono,
    'wide' = independent noise-like detune per side, 'narrow' = the same sound with 2 % on the side; lead = silence first."""
    key = (name, secs, rate, tuple(notes or ()), attack_ms, decay_db, stereo, lead, trem, seed)
    if key in _TONE:
        return _TONE[key]
    import math, random, struct, io, wave
    rnd = random.Random(seed)
    n = int(secs * rate)
    L = [0.0] * n
    R = [0.0] * n if stereo else None
    if notes:
        for k, t0 in enumerate(notes):
            f0 = [220.0, 247.0, 262.0, 294.0, 330.0, 349.0, 392.0][k % 7]
            ph = [rnd.random() * 6.283 for _ in range(6)]
            a = max(1, int(attack_ms / 1000.0 * rate))
            i0 = int(t0 * rate)
            for i in range(i0, min(n, i0 + int(3.0 * rate))):
                t = (i - i0) / rate
                env = (min(1.0, (i - i0) / a)) * 10 ** (-decay_db * t / 20.0)
                if env < 1e-4 and i - i0 > a:
                    break
                v = sum(math.sin(2 * math.pi * f0 * h * t + ph[h - 1]) / h for h in (1, 2, 3))
                L[i] += 0.3 * env * v
                if R is not None:
                    if stereo == "wide":
                        w = sum(math.sin(2 * math.pi * f0 * h * 1.003 * t + ph[h + 2]) / h for h in (1, 2, 3))
                    elif stereo == "narrow":
                        w = v * 0.98 + 0.02 * math.sin(2 * math.pi * 1500 * t)
                    else:
                        w = v
                    R[i] += 0.3 * env * w
    else:
        for i in range(n):
            t = i / rate
            g = 10 ** ((trem / 2.0) * math.sin(2 * math.pi * 3.0 * t) / 20.0)
            L[i] = 0.25 * g * sum(math.sin(2 * math.pi * 330.0 * h * t) / h for h in (1, 2, 3))
    pad = int(lead * rate)
    if pad:
        L = [0.0] * pad + L
        R = [0.0] * pad + R if R is not None else None
    out = bytearray()
    for i in range(len(L)):
        out += struct.pack("<h", int(max(-1.0, min(1.0, L[i])) * 32000))
        if R is not None:
            out += struct.pack("<h", int(max(-1.0, min(1.0, R[i])) * 32000))
    b = io.BytesIO()
    w = wave.open(b, "wb")
    w.setnchannels(2 if R is not None else 1)
    w.setsampwidth(2)
    w.setframerate(rate)
    w.writeframes(bytes(out))
    w.close()
    _TONE[key] = b.getvalue()
    return _TONE[key]


def w37(browser, kw):
    """v0.21.0 tone analyzer: measures on synthetic takes through FLEXAPP.tone (the card's own code), then the card on
    LEMON: lining up, candidates by scene and strength, rigpatch JSON, TST-LEMON.rig, targets, start time, failures."""
    import base64
    import random
    rnd = random.Random(7)
    times = []
    t = 0.3
    while t < 7.2:
        times.append(round(t, 3))
        t += rnd.choice([0.35, 0.45, 0.55, 0.7])
    gappy = [0.3, 1.5, 2.7, 3.9, 5.1, 6.3]
    ctx = browser.new_context(accept_downloads=True, **kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_function("() => window.FLEXAPP && window.FLEXAPP.tone")
    def spec(buf):
        return page.evaluate("""async (b64) => {
          const buf = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
          const ab = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(buf);
          const chs = []; for (let c = 0; c < ab.numberOfChannels; c++) chs.push(new Float32Array(ab.getChannelData(c)));
          if (chs.length === 2) { let same = true; for (let i = 0; i < chs[0].length; i += 97) if (chs[0][i] !== chs[1][i]) { same = false; break; } if (same) chs.pop(); }
          const S = FLEXAPP.tone.spec(chs, ab.sampleRate);
          return { f: S.f, ch: S.ch, os: S.os };
        }""", base64.b64encode(buf).decode())
    fast = spec(synth_wav("fast", notes=times, attack_ms=2, decay_db=30))
    slow = spec(synth_wav("slow", notes=times, attack_ms=40, decay_db=30))
    fa, sa = fast["f"]["attack"], slow["f"]["attack"]
    ok(fa is not None and sa is not None and fa < 12 and 20 <= sa <= 45 and sa > 2 * fa, "W37 attack: 2 ms ramp %.1f ms, 40 ms ramp %.1f ms" % (fa or -1, sa or -1))
    ok(fast["f"]["notes"] >= len(times) - 2, "W37 note starts found %d of %d" % (fast["f"]["notes"], len(times)))
    dec = fast["f"]["decay"]
    ok(dec is not None and 22 <= dec <= 38, "W37 decay of a 30 dB/s note: %.1f dB/s" % (dec or -1))
    t10 = spec(synth_wav("tail10", notes=gappy, attack_ms=2, decay_db=10))["f"]["tail"]
    t40 = spec(synth_wav("tail40", notes=gappy, attack_ms=2, decay_db=40))["f"]["tail"]
    ok(t10 is not None and t40 is not None and 7 <= t10 <= 13 and 30 <= t40 <= 50, "W37 tail slope with gaps: 10 dB/s → %.1f, 40 dB/s → %.1f" % (t10 or -1, t40 or -1))
    e1 = spec(synth_wav("trem1", trem=1.0))["f"]["even"]
    e6 = spec(synth_wav("trem6", trem=6.0))["f"]["even"]
    ok(e1 is not None and e6 is not None and e6 > e1 + 1.0, "W37 evenness: tremolo 1 dB → %.2f, 6 dB → %.2f" % (e1 or -1, e6 or -1))
    wide = spec(synth_wav("wide", notes=times, stereo="wide"))
    narrow = spec(synth_wav("narrow", notes=times, stereo="narrow"))
    mono2 = spec(synth_wav("mono2", notes=times, stereo="same"))
    ok(wide["ch"] == 2 and wide["f"]["width"] > -6 and abs(wide["f"]["corr"]) < 0.5, "W37 wide stereo: width %.1f dB, corr %.2f" % (wide["f"]["width"], wide["f"]["corr"]))
    ok(narrow["ch"] == 2 and narrow["f"]["width"] < -20 and narrow["f"]["corr"] > 0.95, "W37 narrow stereo: width %.1f dB, corr %.2f" % (narrow["f"]["width"], narrow["f"]["corr"]))
    ok(mono2["ch"] == 1 and mono2["f"]["width"] is None, "W37 the same sound on both sides counts as mono")
    g = page.evaluate("([a, b]) => FLEXAPP.tone.align({ os: a }, { os: b })", [fast["os"], spec(synth_wav("late", notes=times, attack_ms=2, decay_db=30, lead=1.3))["os"]])
    ok(abs(g["lag"] + 1.3) <= 0.02 and g["score"] >= 0.8, "W37 a take 1.3 s late lines up: lag %.2f s, score %.2f" % (g["lag"], g["score"]))
    rnd2 = random.Random(99)
    other = sorted(round(rnd2.uniform(0.2, 7.5), 3) for _ in range(len(times)))
    g2 = page.evaluate("([a, b]) => FLEXAPP.tone.align({ os: a }, { os: b })", [fast["os"], spec(synth_wav("other", notes=other, attack_ms=2, decay_db=30))["os"]])
    ok(g2["score"] < 0.5, "W37 a different passage scores low (%.2f)" % g2["score"])
    # the card on LEMON: the original is wide and sustains (10 dB/s), my take is narrow, dies sooner (40 dB/s), 0.7 s late
    orig = synth_wav("orig", notes=times, attack_ms=2, decay_db=10, stereo="wide")
    mine = synth_wav("mine", notes=times, attack_ms=2, decay_db=40, stereo="narrow", lead=0.7)
    go(page, "#rig--LEMON--check")
    page.wait_for_selector("#tca", state="attached", timeout=5000)
    page.set_input_files("#tca", files=[{"name": "orig.wav", "mimeType": "audio/wav", "buffer": orig}])
    page.set_input_files("#tcb", files=[{"name": "mine.wav", "mimeType": "audio/wav", "buffer": mine}])
    page.wait_for_selector("#tcout", state="attached", timeout=30000)
    out = page.input_value("#tcout")
    ok("정렬: 내 녹음 0.70초 지점이 원곡 파일 시작과 맞음" in out, "W37 card lines the late take up (%r)" % [x for x in out.split("\n") if "정렬" in x])
    ok("9 Stereo Doubler: A1 ARP에서 X → O" in out, "W37 A1 ARP: the doubler that is off here is offered on (%r)" % [x for x in out.split("\n") if "Doubler" in x])
    ok("2 Gray Comp Sustain 40 → 45" in out and "모든 Scene" in out, "W37 A1 ARP at 50 %%: Gray Comp Sustain 40 → 45, shared by every scene (%r)" % [x for x in out.split("\n") if "Gray" in x])
    page.select_option("#tcst", "1")
    page.wait_for_function("() => /Sustain 40 → 50/.test((document.getElementById('tcout') || {}).value || '')", timeout=5000)
    ok(True, "W37 strength 100 %: Sustain 40 → 50")
    page.select_option("#tcsc", "A2 LEAD")
    page.wait_for_function("() => /A2 LEAD/.test((document.getElementById('tcout') || {}).value || '')", timeout=5000)
    out = page.input_value("#tcout")
    ok("9 Stereo Doubler Width 70 → 80" in out and "다른 Scene에도 걸림: A3 SOLO" in out, "W37 A2 LEAD: the doubler is on, its Width moves, A3 SOLO shares it (%r)" % [x for x in out.split("\n") if "Doubler" in x])
    page.select_option("#tcst", "0.5")
    page.wait_for_timeout(100)
    tc_confirm(page)  # external review round 2: a file comparison exports only after the user confirms the passage
    P = json.loads(page.input_value("#tcpatch"))
    ch = [c for c in P["changes"] if c.get("param") == "Sustain"]
    ok(P["schema"] == "rigpatch/0.1" and P["rig"] == "LEMON" and P["scene"] == "A2 LEAD" and P["strength"] == 0.5 and P["status"] == "HARDWARE TEST REQUIRED",
       "W37 rigpatch head %r" % {k: P.get(k) for k in ("schema", "rig", "scene", "strength", "status")})
    ok(ch and ch[0]["from"] == 40 and ch[0]["to"] == 45 and ch[0]["slot"] == 2 and ch[0]["verification"] == "UNVERIFIED" and ch[0]["affectsScenes"] == ["모든 Scene"],
       "W37 rigpatch Gray Comp change %r" % ch)
    ok(abs(P["basis"]["align"]["lag"] + 0.7) <= 0.02 and P["basis"]["recording"]["channels"] == 2, "W37 rigpatch basis keeps the lag and channels")
    with page.expect_download() as dl:
        page.click("[data-tcrig]")
    ok(dl.value.suggested_filename == "TST-LEMON.rig", "W37 the .rig is named TST-LEMON.rig (%s)" % dl.value.suggested_filename)
    f = rig_open(open(dl.value.path(), encoding="utf-8").read())
    gc = f["patch"]["children"].get(f["chain"][1], {}).get("children", {})
    sdw = f["patch"]["children"].get(f["chain"][8], {}).get("children", {})
    ok(f["chain"][1] == "Gray Comp" and gc.get("Sustain", {}).get("value") == 45 and sdw.get("Width", {}).get("value") == 75,
       "W37 TST-LEMON.rig carries Sustain 45 and Width 75 (%r, %r)" % (gc.get("Sustain"), sdw.get("Width")))
    ok("TST-LEMON" in json.dumps(f["patch"], ensure_ascii=False), "W37 the patch inside the file is named TST-LEMON")
    # the song target for A2 LEAD: strings, so no spectrum rows, stereo and dynamics only
    page.select_option("#tcref", "target")
    page.wait_for_function("() => /곡 목표값 A2 LEAD/.test((document.getElementById('tcout') || {}).value || '')", timeout=8000)
    out = page.input_value("#tcout")
    ok("좌우 폭" in out and "밝기" not in out and "주파수별 차이" not in out and page.locator("#tcres svg").count() == 0, "W37 A2 LEAD target: stereo and dynamics only, no spectrum")
    ok(page.locator("#tca").count() == 0, "W37 target mode hides the original-file picker")
    # start time: 6 s of silence before the take, start at 6 s
    page.select_option("#tcref", "file")
    page.wait_for_selector("#tca", state="attached", timeout=5000)
    page.set_input_files("#tca", files=[{"name": "orig.wav", "mimeType": "audio/wav", "buffer": orig}])
    page.fill("#tcb0", "6")
    page.dispatch_event("#tcb0", "change")
    page.set_input_files("#tcb", files=[{"name": "padded.wav", "mimeType": "audio/wav", "buffer": synth_wav("padded", notes=times, attack_ms=2, decay_db=40, stereo="narrow", lead=6.0)}])
    page.wait_for_function("() => /padded\\.wav · 6초부터/.test((document.getElementById('tcbn') || {}).textContent || '')", timeout=30000)
    page.wait_for_selector("#tcout", state="attached", timeout=30000)
    ok("겹친" in page.input_value("#tcout") and "0.00초" in page.input_value("#tcout"), "W37 start 6 s skips the silence: lined up at once (%r)" % [x for x in page.input_value("#tcout").split("\n") if "정렬" in x])
    # a file that does not decode clears the old result
    page.set_input_files("#tcb", files=[{"name": "bad.wav", "mimeType": "audio/wav", "buffer": b"RIFF0000WAVEnot really"}])
    page.wait_for_function("() => /bad\\.wav/.test((document.getElementById('tcmsg') || {}).textContent || '')", timeout=15000)
    ok(page.locator("#tcout").count() == 0 and page.inner_text("#tcbn") == "없음", "W37 a failed file leaves no old result (%r)" % page.inner_text("#tcmsg"))
    # v0.21.1: ANNIE's end EQ band 4 is a 12dB low-pass at 4.5 kHz: the card moves its corner, it never turns it into a shelf
    go(page, "#rig--ANNIE--check")
    page.wait_for_selector("#tcref", state="attached", timeout=5000)
    page.select_option("#tcref", "target")
    page.wait_for_timeout(150)
    page.select_option("#tcsc", "A1 MAIN")
    page.wait_for_timeout(150)
    page.set_input_files("#tcb", files=[{"name": "annie_mine.wav", "mimeType": "audio/wav", "buffer": synth_wav("annie_mine", secs=10.0)}])
    page.wait_for_timeout(1500)
    out = page.input_value("#tcout")
    ok("밴드 4는 고역 차단(Type4 12dB): Freq4 4500 →" in out and "Freq4 4500 Hz →" in out and "Type4 Shelf" not in out and "Type4 Peak" not in out,
       "W37 ANNIE low-pass band 4 stays a filter, only its corner moves: %r" % [l for l in out.splitlines() if "Freq4" in l or "Type4" in l])
    # v0.22.1 (merge review): YOU A2 DRIVE plays the amp's B side (82 LEAD 800): the Treble candidate starts from B's 55,
    # says B, touches only the scenes on B (A3 LEAD), and the TST .rig changes Treble2 while the clean A side stays 45
    go(page, "#rig--YOU--check")
    page.wait_for_selector("#tcref", state="attached", timeout=5000)
    page.select_option("#tcref", "target")
    page.wait_for_timeout(150)
    page.select_option("#tcsc", "A2 DRIVE")
    page.wait_for_timeout(150)
    page.select_option("#tcst", "1")
    page.wait_for_timeout(100)
    page.set_input_files("#tcb", files=[{"name": "you_dull.wav", "mimeType": "audio/wav", "buffer": dull_wav()}])
    page.wait_for_selector("#tcout", state="attached", timeout=30000)
    page.wait_for_function("() => /Treble/.test((document.getElementById('tcout') || {}).value || '')", timeout=15000)
    out = page.input_value("#tcout")
    tl = [l for l in out.splitlines() if "Treble" in l]
    ok(any("4 Amp B쪽 Treble 55 → 65" in l and "다른 Scene에도 걸림: A3 LEAD" in l for l in tl) and not any("Treble 45" in l for l in tl),
       "W37 YOU A2 DRIVE (amp B): Treble 55 → 65 on the B side, shared with A3 LEAD only (%r)" % tl)
    P = json.loads(page.input_value("#tcpatch"))
    ch = [c for c in P["changes"] if c.get("param") == "Treble"]
    ok(ch and ch[0]["from"] == 55 and ch[0]["to"] == 65 and ch[0].get("side") == "B" and ch[0]["affectsScenes"] == ["A3 LEAD"],
       "W37 rigpatch Treble change carries side B, from 55, A3 LEAD (%r)" % ch)
    with page.expect_download() as dl:
        page.click("[data-tcrig]")
    f = rig_open(open(dl.value.path(), encoding="utf-8").read())
    amp = f["patch"]["children"].get(f["chain"][3], {}).get("children", {})
    ok(f["chain"][3] == "Amp" and amp.get("Treble", {}).get("value") == 45 and amp.get("Treble2", {}).get("value") == 65,
       "W37 TST-YOU.rig: A Treble stays 45, B Treble2 becomes 65 (%r, %r)" % (amp.get("Treble"), amp.get("Treble2")))
    ok(not errs, "W37 page errors: %s" % errs[:3])
    ctx.close()
    w37_gpt(browser, kw)


def tc_confirm(page):
    """External review round 2: the note-start score lines two files up but cannot tell the same passage from
    another one at the same tempo, so a file comparison gives a rigpatch and a TST file only after the user presses
    '같은 구간 (귀로 확인)'. A no-op when the control is missing or already pressed."""
    b = page.locator("[data-tcsame]")
    if b.count() and b.get_attribute("aria-pressed") != "true":
        b.click()
        page.wait_for_timeout(60)


def anti_wav(mono):
    """A stereo 16-bit WAV whose right side is the left side upside down (L = -R): silent when summed to mono."""
    import io, wave, struct
    r = wave.open(io.BytesIO(mono), "rb")
    n, rate, raw = r.getnframes(), r.getframerate(), r.readframes(r.getnframes())
    v = struct.unpack("<%dh" % n, raw)
    b = io.BytesIO()
    w = wave.open(b, "wb")
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(rate)
    w.writeframes(b"".join(struct.pack("<hh", x, -x) for x in v))
    w.close()
    return b.getvalue()


def odd_chunk_wav(mono):
    """The same WAV with a 3-byte LIST chunk (and its pad byte) between fmt and data."""
    import struct
    p = mono.index(b"data")
    body = mono[12:p] + b"LIST" + struct.pack("<I", 3) + b"abc\x00" + mono[p:]
    return b"RIFF" + struct.pack("<I", 4 + len(body)) + b"WAVE" + body


def w37_gpt(browser, kw):
    """External review A01-A05 (tone analyzer, synthetic takes only): the lining-up score is a correlation over
    the overlap alone (-1~1, overlap at least 60 % of the shorter take, a tie goes to the smaller shift); the compared
    length is what both sides were analysed on, a short overlap says whole files; a different passage gives no rigpatch
    or TST file; a new pick clears the old result; a take whose sides cancel is analysed and its mono loss shown; a start
    past the end of a WAV says so; a scene state '-' is uncertain; the patch says it starts from the repository design."""
    import base64
    import random
    rnd = random.Random(7)
    times = []
    t = 0.3
    while t < 7.2:
        times.append(round(t, 3))
        t += rnd.choice([0.35, 0.45, 0.55, 0.7])
    ctx = browser.new_context(accept_downloads=True, **kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_function("() => window.FLEXAPP && window.FLEXAPP.tone")
    al = lambda a, b: page.evaluate("([a, b]) => FLEXAPP.tone.align({ os: a }, { os: b })", [a, b])
    def spec(buf):
        return page.evaluate("""async (b64) => {
          const buf = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
          const ab = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(buf);
          const chs = []; for (let c = 0; c < ab.numberOfChannels; c++) chs.push(new Float32Array(ab.getChannelData(c)));
          const S = FLEXAPP.tone.spec(chs, ab.sampleRate);
          return S ? { f: S.f, ch: S.ch, os: S.os, sec: S.sec, one: S.one } : null;
        }""", base64.b64encode(buf).decode())
    def inr(g):
        return g["score"] is not None and -1 - 1e-9 <= g["score"] <= 1 + 1e-9
    # ---- A01: the score is Pearson's r over the overlapping part, -1~1; at least 3 s and 60 % of the shorter curve
    a, b = [0] * 1200, [0] * 1200
    for j in range(850, 1200, 17):
        a[j] = 3
    for j in range(0, 350, 17):
        b[j] = 3
    g = al(a, b)
    ok(inr(g) and g["score"] < 0.3, "W37 A01 (review) pulses shared only by the last 3.5 s of one curve and the first of the other: score in -1~1, under 0.3 (%r)" % g)
    rp = random.Random(5)
    q = [0.0] * 1500
    for j in sorted(rp.sample(range(20, 1480), 40)):
        q[j] = round(rp.uniform(1, 3), 3)
    g = al(q, [0.0] * 100 + q[:1400])
    ok(abs(g["lag"] + 1.0) < 1e-9 and g["score"] > 0.99 and inr(g), "W37 A01 a curve 1 s late: lag -1.00, score near 1 and not above (%r)" % g)
    g = al(q, q[100:])
    ok(abs(g["lag"] - 1.0) < 1e-9 and g["score"] > 0.99 and inr(g), "W37 A01 a curve 1 s early: lag +1.00, score near 1 (%r)" % g)
    steady = [3 if j % 50 == 0 else 0 for j in range(1200)]
    g = al(steady, steady)
    ok(g["lag"] == 0 and abs(g["score"] - 1) < 1e-9, "W37 A01 a steady pulse against itself: a tie goes to lag 0, score 1 (%r)" % g)
    g0, gc, gs = al([0] * 1000, q[:1000]), al([1.5] * 1000, q[:1000]), al(q[:250], q[:250])
    ok(g0["score"] is None and gc["score"] is None and gs["score"] is None, "W37 A01 silence, a flat curve or 2.5 s: no score (%r, %r, %r)" % (g0, gc, gs))
    fast = spec(synth_wav("fast", notes=times, attack_ms=2, decay_db=30))
    g = al(fast["os"], spec(synth_wav("late", notes=times, attack_ms=2, decay_db=30, lead=1.3))["os"])
    ok(abs(g["lag"] + 1.3) <= 0.02 and g["score"] >= 0.8 and inr(g), "W37 A01 the W37 take 1.3 s late: score within 0.8~1 (%r)" % g)
    g = al(fast["os"], spec(synth_wav("padded", notes=times, attack_ms=2, decay_db=40, stereo="narrow", lead=6.0))["os"])
    ok(abs(g["lag"] + 6.0) <= 0.02 and inr(g), "W37 A01 8 s against 14 s (6 s silence first): lag -6.00, score within -1~1 (%r)" % g)
    rnd2 = random.Random(99)
    other = sorted(round(rnd2.uniform(0.2, 7.5), 3) for _ in range(len(times)))
    g = al(fast["os"], spec(synth_wav("other", notes=other, attack_ms=2, decay_db=30))["os"])
    ok(g["score"] < 0.3, "W37 A01 the W37 different passage stays under the 0.3 threshold (%r)" % g)
    # ---- A03: L = -R (the reviewer's 440 Hz, 4 s) is sound, not silence; mono loss = side level over mid level
    g = page.evaluate("""() => { const sr = 44100, L = new Float32Array(sr * 4), R = new Float32Array(sr * 4);
      for (let i = 0; i < L.length; i++) { L[i] = Math.sin(2 * Math.PI * 440 * i / sr) * 0.5; R[i] = -L[i]; }
      const S = FLEXAPP.tone.spec([L, R], sr); return S ? { sec: S.sec, mono: S.f.mono, one: S.one, ch: S.ch } : null; }""")
    ok(g is not None and g["sec"] >= 3 and g["mono"] >= 10 and g["one"] in ("L", "R") and g["ch"] == 2, "W37 A03 (review) L = -R 440 Hz 4 s: analysed from one side, mono loss %r" % g)
    wide = spec(synth_wav("wide", notes=times, stereo="wide"))
    narrow = spec(synth_wav("narrow", notes=times, stereo="narrow"))
    ok(narrow["f"].get("mono") is not None and abs(narrow["f"]["mono"]) < 1 and narrow["one"] is None and 1.5 < (wide["f"].get("mono") or 0) < 6 and wide["one"] is None,
       "W37 A03 mono loss: narrow %r dB, wide %r dB, both analysed on the mid" % (narrow["f"].get("mono"), wide["f"].get("mono")))
    # ---- the card on LEMON
    orig = synth_wav("orig", notes=times, attack_ms=2, decay_db=10, stereo="wide")
    mine = synth_wav("mine", notes=times, attack_ms=2, decay_db=40, stereo="narrow", lead=0.7)
    go(page, "#rig--LEMON--check")
    page.wait_for_selector("#tca", state="attached", timeout=5000)
    def pick(a, b):
        if a:
            page.set_input_files("#tca", files=[{"name": a[0], "mimeType": "audio/wav", "buffer": a[1]}])
        page.set_input_files("#tcb", files=[{"name": b[0], "mimeType": "audio/wav", "buffer": b[1]}])
        try:
            page.wait_for_function("(n) => ((document.getElementById('tcout') || {}).value || '').indexOf('내 녹음: ' + n) >= 0", arg=b[0], timeout=20000)
        except Exception:
            pass
        return page.input_value("#tcout") if page.locator("#tcout").count() else ""
    def line(out, s):
        return [x for x in out.splitlines() if x.startswith(s)]
    def txt(sel):
        return page.inner_text(sel) if page.locator(sel).count() else ""
    # A02 (review): same start, 6 s against 10 s: both analysed on the same 6 s
    ref6 = ("ref6.wav", synth_wav("a02_ref6", secs=6.0, notes=[x for x in times if x < 5.6], attack_ms=2, decay_db=20))
    out = pick(ref6, ("mine10.wav", synth_wav("a02_mine10", secs=10.0, notes=times + [7.6, 8.1, 8.5, 9.0, 9.4], attack_ms=2, decay_db=20)))
    m = re.search(r"내 녹음: mine10\.wav \((\d+)초\)", out)
    ok("겹친 6초로 비교" in out and m and int(m.group(1)) <= 6, "W37 A02 (review) same start, 6 s and 10 s: both analysed on the 6 s overlap (%r)" % (line(out, "원곡:") + line(out, "정렬")))
    # A02: lined up, but only 4.5 s overlap: whole files, said so
    out = pick(None, ("short.wav", synth_wav("a02_short", secs=4.5, notes=[x for x in times if x < 4.3], attack_ms=2, decay_db=20, lead=1.5)))
    al2 = line(out, "정렬")
    ok(al2 and "1.50초" in al2[0] and "5초 미만" in al2[0] and "두 파일 전체로 비교" in al2[0] and "겹친 4초로" not in al2[0] and "겹친 5초로" not in al2[0],
       "W37 A02 a 4.5 s overlap: the line says whole files (%r)" % al2)
    # A02: a different passage (W37's orig against random note starts, old score 0.34): no rigpatch, no TST file, why
    ro = random.Random(1010)
    out = pick(("orig.wav", orig), ("other10.wav", synth_wav("other10", notes=sorted(round(ro.uniform(0.2, 7.5), 3) for _ in range(len(times))), attack_ms=2, decay_db=30)))
    lk = txt("#tclock")
    ok(page.locator("[data-tcrig]").count() == 0 and page.locator("[data-tcpatch]").count() == 0 and page.locator("#tcpatch").count() == 0 and "같은 구간" in lk and "두 파일 전체로 비교" in "".join(line(out, "정렬")),
       "W37 A02 a different passage: no rigpatch/TST export, reason shown (%r, %r)" % (lk, line(out, "정렬")))
    ok("같은 구간" in out and "보정안" in out, "W37 A02 the copied result says why there is no patch")
    # A02: a new pick clears the old result at once (no export of the old comparison while the new file decodes)
    page.evaluate("""() => { window.__tcseen = []; new MutationObserver(() => window.__tcseen.push(!!document.getElementById('tcout'))).observe(document.getElementById('tcres'), { childList: true }); }""")
    out = pick(None, ("mine.wav", mine))
    seen = page.evaluate("() => window.__tcseen")
    ok(False in seen and seen[-1] is True, "W37 A02 picking a file clears the old result first (%r)" % seen)
    # A05: the patch and the TST file start from the repository design, not the device (round 2: after the user
    # confirms the passage; before that the lock line stands where the disclaimer goes)
    tc_confirm(page)
    out = page.input_value("#tcout") if page.locator("#tcout").count() else ""
    # v0.23.2: the version is read from the design (LEMON 0.4.0 -> 0.4.1 with the volume heel), not written here
    lv = "저장소 설계 v%s 기준" % rigs()["LEMON"]["version"]
    ok(page.locator("[data-tcrig]").count() == 1 and lv in txt("#tcbase") and lv in out,
       "W37 A05 the export says it starts from the repository design (%s: %r)" % (lv, txt("#tcbase")))
    # A03: a take whose sides cancel is analysed, named and its mono loss shown
    out = pick(None, ("anti.wav", anti_wav(synth_wav("fast", notes=times, attack_ms=2, decay_db=30))))
    ok("좌우 상쇄" in page.inner_text("#tcbn") and "좌우 상쇄" in out and "모노 손실" in out, "W37 A03 an L = -R take: compared, sides cancel named, mono loss row (%r, %r)" % (page.inner_text("#tcbn"), page.inner_text("#tcmsg")))
    # A03 (tlWavCut): a start past the end of a WAV says so; a chunk with a pad byte before the samples still reads
    page.fill("#tcb0", "60")
    page.dispatch_event("#tcb0", "change")
    try:
        # v0.25.1: wait for this message itself (the earlier line also named anti.wav, so under load the check read it)
        page.wait_for_function("() => /시작 시각이 파일 길이를 넘음/.test((document.getElementById('tcmsg') || {}).textContent || '')", timeout=15000)
    except Exception:
        pass
    ok("시작 시각이 파일 길이를 넘음" in page.inner_text("#tcmsg"), "W37 A03 start 60 s on an 8 s WAV: %r" % page.inner_text("#tcmsg"))
    page.fill("#tcb0", "0")
    page.dispatch_event("#tcb0", "change")
    out = pick(None, ("odd.wav", odd_chunk_wav(synth_wav("fast", notes=times, attack_ms=2, decay_db=30))))
    ok("odd.wav" in page.inner_text("#tcbn") and line(out, "정렬"), "W37 A03 a 3-byte chunk and its pad byte before the samples: read")
    # A04: scene state '-' (No Change) is uncertain, never on or off: A3 SOLO keeps Gray Comp, A1 ARP keeps the doubler
    page.evaluate("""() => { const s = window.FLEX.rigfile.designs.LEMON.scenes; s['A3 SOLO']['2'] = '-'; s['A1 ARP']['9'] = '-'; }""")
    page.select_option("#tcsc", "A1 ARP")
    out = pick(None, ("mine.wav", synth_wav("mine", notes=times, attack_ms=2, decay_db=40, stereo="narrow", lead=0.7)))
    gl = [x for x in out.splitlines() if "Gray Comp" in x]
    dl = [x for x in out.splitlines() if "Stereo Doubler" in x]
    ok(gl and "다른 Scene에도 걸림: A2 LEAD" in gl[0] and "불확실: A3 SOLO" in gl[0] and "모든 Scene" not in gl[0], "W37 A04 Gray Comp kept (-) in A3 SOLO: A3 SOLO uncertain, not left out (%r)" % gl)
    # v0.24.1 review A06: a doubler kept (-) is no longer offered on from 유지(-); a note says its state is unknown
    ok(dl and not [x for x in dl if x.startswith("- ")] and any(x.startswith("참고") and "켜짐을 모름" in x for x in dl), "W37 A04 the doubler kept (-) in A1 ARP: no candidate, a note (%r)" % dl)
    tc_confirm(page)
    P = json.loads(page.input_value("#tcpatch")) if page.locator("#tcpatch").count() else {"changes": []}
    cs = [c for c in P["changes"] if c.get("param") == "Sustain"]
    sd = [c for c in P["changes"] if c.get("state")]
    # v0.24.1 review A06: no state change for the doubler kept (-)
    ok(cs and cs[0]["affectsScenes"] == ["A2 LEAD"] and cs[0].get("affectsScenesUncertain") == ["A3 SOLO"] and not sd,
       "W37 A04 rigpatch: uncertain scenes apart, no state change for the doubler kept (-) (%r, %r)" % (cs, sd))
    page.evaluate("""() => { window.FLEX.rigfile.designs.LEMON.scenes['A2 LEAD']['2'] = '-'; }""")
    page.select_option("#tcsc", "A2 LEAD")
    try:
        page.wait_for_function("() => /A2 LEAD/.test((document.getElementById('tcout') || {}).value || '')", timeout=5000)
    except Exception:
        pass
    out = page.input_value("#tcout") if page.locator("#tcout").count() else ""
    ok(out and "Sustain" not in out and any("2 Gray Comp" in x and "유지(-)" in x for x in out.splitlines() if x.startswith("참고")),
       "W37 A04 Gray Comp kept (-) in the chosen scene: no candidate, a note says why (%r)" % [x for x in out.splitlines() if x.startswith("참고")])
    ok(not errs, "W37 A0x page errors: %s" % errs[:3])
    w37_gpt2(page, errs, times, orig, mine, pick, line, txt)
    ctx.close()


def w37_gpt2(page, errs, times, orig, mine, pick, line, txt):
    """External review round 2 (tone analyzer, synthetic takes only). #1 the lining-up score measured on takes made
    in the page: the same notes with 15 ms timing spread or 1 % slower line up, 2 % slower do not, and a different
    passage at the same tempo scores as high as the same notes, so no score proves the same passage: a file
    comparison gives no rigpatch and no TST file until the user presses '같은 구간 (귀로 확인)' (basis.align.confirmed
    = 'user'), and a confirmed pair is never blocked; #2 a lined-up pair compared as whole files (overlap under 5 s)
    says so and waits for the same confirmation; #3 a take whose sides cancel proposes no width change and says mono
    loss; #4 while locked the candidates are marked reference only; #5 a new pick clears that side at once, so the
    other side never meets the old file; #6 a score below zero uses the app's minus; #7 the '유지(-)' note only when a
    candidate was really left out (CORE-ALT-LITE)."""
    import base64
    import math
    import random
    page.reload()
    page.wait_for_function("() => window.FLEXAPP && window.FLEXAPP.tone")
    syn = """const syn = (notes, secs, decay, lead) => { const sr = 44100, n = Math.round(secs * sr), x = new Float32Array(n);
          notes.forEach(([t, f, amp]) => { const s0 = Math.round((t + lead) * sr);
            for (let i = 0; i < Math.round(1.2 * sr) && s0 + i < n; i++) { if (s0 + i < 0) continue; const tt = i / sr, env = Math.min(1, tt / 0.003) * Math.exp(-tt * decay);
              x[s0 + i] += amp * env * (Math.sin(2 * Math.PI * f * tt) + 0.5 * Math.sin(4 * Math.PI * f * tt) + 0.25 * Math.sin(6 * Math.PI * f * tt)); } });
          return x; };"""

    def take_wav(notes, secs, decay, lead):
        """A mono 16-bit 44.1 kHz WAV of plucked notes [t, Hz, level], made in the page (fast) and handed back."""
        b64 = page.evaluate("(a) => { " + syn + """ const x = syn(a[0], a[1], a[2], a[3]), n = x.length, v = new DataView(new ArrayBuffer(44 + 2 * n));
          const s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
          s(0, 'RIFF'); v.setUint32(4, 36 + 2 * n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
          v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, 2 * n, true);
          let pk = 1e-9; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(x[i]));
          for (let i = 0; i < n; i++) v.setInt16(44 + 2 * i, Math.round(x[i] / pk * 30000), true);
          const u = new Uint8Array(v.buffer); let str = ''; for (let i = 0; i < u.length; i += 32768) str += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
          return btoa(str); }""", [notes, secs, decay, lead])
        return base64.b64decode(b64)

    def riff(rnd, secs, p):
        """A riff on a 120 BPM eighth-note grid: each eighth played with chance p, random pitch and accent."""
        o, t = [], 0.3
        while t < secs - 0.3:
            if rnd.random() < p:
                o.append([round(t, 4), round(110 * 2 ** (rnd.randrange(15) / 12.0), 2), round(0.25 + 0.25 * rnd.random(), 3)])
            t += 0.25
        return o

    def exports():
        return page.locator("[data-tcrig]").count() + page.locator("[data-tcpatch]").count() + page.locator("#tcpatch").count()

    def same():
        return page.locator("[data-tcsame]")

    def patch():
        return json.loads(page.input_value("#tcpatch")) if page.locator("#tcpatch").count() else {}

    # ---- #1 measure first: a 12 s riff and four takes 0.6 s late (score, lag) through FLEXAPP.tone (the card's code)
    rr = random.Random(2)
    secs, lead = 12.0, 0.6
    ref = riff(rr, secs, 0.7)
    takes = {"j15": [[t + rr.gauss(0, 0.015), f, a] for t, f, a in ref], "slow1": [[t * 1.01, f, a] for t, f, a in ref],
             "slow2": [[t * 1.02, f, a] for t, f, a in ref]}
    takes["even"] = [[0.3 + 0.25 * k, round(110 * 2 ** (rr.randrange(15) / 12.0), 2), 0.4] for k in range(int((secs - 0.6) / 0.25))]
    takes["other"] = riff(rr, secs, 0.7)
    G = page.evaluate("(a) => { " + syn + """ const [ref, takes, secs, lead] = a, A = FLEXAPP.tone.spec([syn(ref, secs, 4, 0)], 44100), o = {};
          for (const k in takes) o[k] = FLEXAPP.tone.align(A, FLEXAPP.tone.spec([syn(takes[k], secs, 9, lead)], 44100));
          return o; }""", [ref, takes, secs, lead])
    sc = {k: (None if v["score"] is None else round(v["score"], 2), round(v["lag"], 2)) for k, v in G.items()}
    lined = lambda g: g["score"] is not None and g["score"] >= 0.5
    ok(lined(G["j15"]) and abs(G["j15"]["lag"] + lead) <= 0.03, "W37 R2-1 measure: the same notes with 15 ms timing spread line up at the right lag (%r)" % sc)
    ok(lined(G["slow1"]) and abs(G["slow1"]["lag"] + lead) <= 0.15, "W37 R2-1 measure: the same notes 1 %% slower line up near the right lag (%r)" % sc)
    ok(not lined(G["slow2"]), "W37 R2-1 measure: the same notes 2 %% slower do not line up, so whole files (%r)" % sc)
    ok(lined(G["even"]) and lined(G["other"]) and min(G["even"]["score"], G["other"]["score"]) >= G["slow1"]["score"],
       "W37 R2-1 measure: a different passage at the same tempo (even eighths, another riff) scores as high as the same notes: the score lines up, it does not prove the passage (%r)" % sc)
    # ---- #1 the card: a different passage at the same tempo waits for the user; the same notes 2 % slower open on confirm
    go(page, "#rig--LEMON--check")
    page.wait_for_selector("#tca", state="attached", timeout=5000)
    refw = take_wav(ref, secs, 4, 0)
    out = pick(("ref12.wav", refw), ("even12.wav", take_wav(takes["even"], secs, 9, lead)))
    ok(out and exports() == 0 and same().count() == 1 and "같은 구간인지" in txt("#tclock") and same().inner_text().strip() == "같은 구간 (귀로 확인)",
       "W37 R2-1 a different passage at the same tempo (score %r): no rigpatch/TST until confirmed, the control offered (%r)" % (sc["even"], txt("#tclock")))
    # #4: while locked the candidates are reference only, in the card and in the copied text
    heads = page.evaluate("() => Array.from(document.querySelectorAll('#tcres h4')).map(h => h.textContent)")
    ok(heads and all("참고용" in h for h in heads) and line(out, "파라미터 후보 (참고용") and line(out, "조정 시작값 (참고용"),
       "W37 R2-4 locked: candidates and start values marked reference only (%r, %r)" % (heads, [x for x in out.splitlines() if "후보" in x or "시작값" in x]))
    out = pick(None, ("slow2.wav", take_wav(takes["slow2"], secs, 9, lead)))
    al = line(out, "정렬")
    ok(out and exports() == 0 and same().count() == 1 and al and "두 파일 전체로 비교" in al[0], "W37 R2-1 the same notes 2 %% slower: whole files, locked, the control offered (%r, %r)" % (al, txt("#tclock")))
    if same().count():
        same().click()
        page.wait_for_timeout(80)
    out = page.input_value("#tcout") if page.locator("#tcout").count() else ""
    al = (patch().get("basis") or {}).get("align") or {}
    ok(page.locator("[data-tcrig]").count() == 1 and page.locator("[data-tcpatch]").count() == 1 and al.get("confirmed") == "user" and al.get("used") is None
       and same().count() == 1 and same().get_attribute("aria-pressed") == "true" and page.locator("#tclock").count() == 0,
       "W37 R2-1 confirmed by the user: rigpatch and TST offered, basis.align.confirmed = user (%r)" % al)
    heads = page.evaluate("() => Array.from(document.querySelectorAll('#tcres h4')).map(h => h.textContent)")
    ok(out and not any("참고용" in h for h in heads) and "참고용" not in out and "같은 구간: 귀로 확인함" in out, "W37 R2-4 confirmed: no reference-only mark, the text says who confirmed (%r)" % heads)
    if page.locator("[data-tcrig]").count():
        with page.expect_download() as dl:
            page.click("[data-tcrig]")
        ok(dl.value.suggested_filename == "TST-LEMON.rig", "W37 R2-1 a confirmed pair is not blocked: TST-LEMON.rig saved")
    else:
        ok(False, "W37 R2-1 a confirmed pair is not blocked: no TST button")
    if same().count():
        same().click()
        page.wait_for_timeout(80)
    ok(exports() == 0 and page.locator("#tclock").count() == 1, "W37 R2-1 pressed again: locked again")
    tc_confirm(page)
    out = pick(None, ("slow2b.wav", take_wav(takes["slow2"], secs, 9, lead)))
    ok(out and exports() == 0 and same().count() == 1 and same().get_attribute("aria-pressed") == "false", "W37 R2-1 a new pick needs a new confirmation")
    # ---- #2 lined up but only 4.5 s overlap: whole files, said in the lock line, locked until confirmed
    ref6 = ("ref6.wav", synth_wav("a02_ref6", secs=6.0, notes=[x for x in times if x < 5.6], attack_ms=2, decay_db=20))
    out = pick(ref6, ("short.wav", synth_wav("a02_short", secs=4.5, notes=[x for x in times if x < 4.3], attack_ms=2, decay_db=20, lead=1.5)))
    lk = txt("#tclock")
    ok(out and "1.50초" in "".join(line(out, "정렬")) and exports() == 0 and same().count() == 1 and "겹친 부분 5초 미만" in lk and "두 파일 전체로 비교" in lk and "한쪽에만 있는 부분" in lk,
       "W37 R2-2 lined up, overlap under 5 s: whole files, locked until confirmed, said so (%r)" % lk)
    tc_confirm(page)
    al = (patch().get("basis") or {}).get("align") or {}
    ok(al.get("confirmed") == "user" and al.get("used") is None and al.get("whole") == "겹친 부분 5초 미만" and page.locator("[data-tcrig]").count() == 1,
       "W37 R2-2 confirmed: the patch records whole files and why (%r)" % al)
    # ---- #3 a take whose sides cancel in A3 SOLO (Stereo Doubler on): no Width move, mono loss said instead
    page.select_option("#tcsc", "A3 SOLO")
    out = pick(("orig.wav", orig), ("anti.wav", anti_wav(synth_wav("fast", notes=times, attack_ms=2, decay_db=30))))
    tips = line(out, "참고")
    ok(out and not [x for x in out.splitlines() if "Stereo Doubler" in x] and not line(out, "좌우 폭") and not line(out, "좌우 상관")
       and any("모노 손실" in x and "좌우 폭 후보 없음" in x for x in tips) and line(out, "모노 손실"),
       "W37 R2-3 L = -R take in A3 SOLO: no Stereo Doubler candidate, no width/correlation verdict, mono loss said (%r)" % ([x for x in out.splitlines() if "Doubler" in x or "좌우" in x] + tips))
    page.select_option("#tcsc", "A1 ARP")
    # ---- #5 a new 원곡 pick clears that side at once: 내 녹음 decoding meanwhile does not meet the old 원곡
    page.evaluate("""() => { const P = OfflineAudioContext.prototype, d = P.decodeAudioData; window.__tcq = []; window.__tchold = false;
      P.decodeAudioData = function (buf, ok, err) { if (window.__tchold) { const me = this; window.__tcq.push(() => { const p = d.call(me, buf, ok, err); if (p && p.catch) p.catch(() => {}); }); return undefined; }
        return d.call(this, buf, ok, err); }; }""")
    out = pick(("orig.wav", orig), ("mine.wav", mine))
    page.evaluate("() => { window.__tchold = true; }")
    page.set_input_files("#tca", files=[{"name": "orig2.wav", "mimeType": "audio/wav", "buffer": orig}])
    page.wait_for_function("() => window.__tcq.length === 1", timeout=10000)
    page.evaluate("() => { window.__tchold = false; }")
    page.dispatch_event("#tcb0", "change")
    try:
        page.wait_for_function("() => document.getElementById('tcout') || /orig2\\.wav/.test((document.getElementById('tcmsg') || {}).textContent || '')", timeout=15000)
    except Exception:
        pass
    an = page.inner_text("#tcan")
    ok(page.locator("#tcout").count() == 0 and exports() == 0 and "orig.wav" not in an.replace("orig2.wav", ""),
       "W37 R2-5 while the new 원곡 decodes, 내 녹음 is not compared with the old one (%r, %r)" % (an, page.inner_text("#tcmsg")))
    page.evaluate("() => window.__tcq.splice(0).forEach(f => f())")
    try:
        page.wait_for_function("() => /원곡: orig2\\.wav/.test((document.getElementById('tcout') || {}).value || '')", timeout=15000)
    except Exception:
        pass
    ok("원곡: orig2.wav" in (page.input_value("#tcout") if page.locator("#tcout").count() else ""), "W37 R2-5 the new 원곡 compared once it lands")
    # ---- #6 a best score below zero (notes only at the end of one file, only at the start of the other)
    early = [[round(0.3 + 0.35 * k, 3), round(220.0 * 2 ** ((k * 5 % 12) / 12.0), 2), 0.4] for k in range(9)]
    late = [[round(t + 8.4, 3), f, a] for t, f, a in early]
    out = pick(("late12.wav", take_wav(late, 12.0, 4, 0)), ("early12.wav", take_wav(early, 12.0, 4, 0)))
    al = line(out, "정렬")
    ok(al and "점수 " in al[0] and not re.search(r"-\d", al[0]) and not re.search(r"점수 -", out),
       "W37 R2-6 a score below zero is written with the app's minus, never '-0.00' (%r, %r)" % (al, txt("#tclock")))
    # ---- #7 CORE-ALT-LITE keeps its Para EQs (slots 3 and 12) as '-' in every scene: the note only when it costs a candidate
    go(page, "#rig--CORE-ALT-LITE--check")
    page.wait_for_selector("#tca", state="attached", timeout=5000)
    flat = tone_wav("flat", [0] * len(TONE_BANDS), seed=1)
    out = pick(("flat_a.wav", flat), ("flat_b.wav", flat))
    ok(out and not [x for x in out.splitlines() if "유지(-)" in x], "W37 R2-7 CORE-ALT-LITE, two equal takes: nothing to propose, no '유지(-)' note (%r)" % line(out, "참고"))
    bell = lambda f: 6.0 / (1 + (math.log2(f / 2000.0) / 0.7) ** 2)
    out = pick(("peak.wav", tone_wav("peak", [bell(f) for f in TONE_BANDS], seed=2)), ("flat_b.wav", flat))
    ok(any("유지(-)" in x and "12 Para EQ" in x for x in line(out, "참고")), "W37 R2-7 CORE-ALT-LITE, a 2 kHz difference: the end EQ kept (-) is named as left out (%r)" % line(out, "참고"))
    ok(not errs, "W37 R2 page errors: %s" % errs[:3])


def w37_gpt3(browser, kw):
    """v0.24.1 external review round 3. A06 (tone analyzer, synthetic takes): a Stereo Doubler kept '-' in the chosen
    scene may be on or off, so a wider original gives no '켜기' candidate and no Width move there, only one note that
    its state is unknown ('유지(-)라 … 켜짐을 모름'), and the rigpatch carries no state change from '-'; an explicit X
    gives the 켜기 candidate, O the Width candidate. 6.2: a block card that names its preset also names the values the
    block changes (YOU 8 LEAD+3 with Gain 1, not the preset's 3; ANNIE 11 ROOM-THR with Type4 and Freq4), in the
    scene tile, the block sheet and the device entry sheet; a block that changes nothing names the preset alone."""
    import random
    rnd = random.Random(7)
    times = []
    t = 0.3
    while t < 7.2:
        times.append(round(t, 3))
        t += rnd.choice([0.35, 0.45, 0.55, 0.7])
    ctx = browser.new_context(accept_downloads=True, **kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_function("() => window.FLEXAPP && window.FLEXAPP.tone")
    orig = synth_wav("orig", notes=times, attack_ms=2, decay_db=10, stereo="wide")
    mine = synth_wav("mine", notes=times, attack_ms=2, decay_db=40, stereo="narrow", lead=0.7)

    def out_now():
        return page.input_value("#tcout") if page.locator("#tcout").count() else ""

    def scene(n):
        page.select_option("#tcsc", n)
        try:
            page.wait_for_function("(n) => ((document.getElementById('tcout') || {}).value || '').indexOf('· ' + n + ' · 강도') >= 0", arg=n, timeout=5000)
        except Exception:
            pass
        return out_now()

    def dbl(out):
        return [x for x in out.splitlines() if "Stereo Doubler" in x]
    # ---- A06 on LEMON (slot 9 Stereo Doubler: A1 ARP X, A2 LEAD O, A3 SOLO O); the original is wider than my take
    go(page, "#rig--LEMON--check")
    page.wait_for_selector("#tca", state="attached", timeout=5000)
    page.set_input_files("#tca", files=[{"name": "orig.wav", "mimeType": "audio/wav", "buffer": orig}])
    page.set_input_files("#tcb", files=[{"name": "mine.wav", "mimeType": "audio/wav", "buffer": mine}])
    page.wait_for_selector("#tcout", state="attached", timeout=30000)
    out = scene("A1 ARP")
    ok("9 Stereo Doubler: A1 ARP에서 X → O" in out and not [x for x in dbl(out) if "켜짐을 모름" in x],
       "W37 A06 explicit X in A1 ARP: the 켜기 candidate, no unknown-state note (%r)" % dbl(out))
    out = scene("A2 LEAD")
    ok([x for x in dbl(out) if x.startswith("- 9 Stereo Doubler Width 70 → ")] and not [x for x in dbl(out) if "A2 LEAD에서" in x],
       "W37 A06 O in A2 LEAD: the Width candidate, no 켜기 candidate (%r)" % dbl(out))
    page.evaluate("""() => { window.FLEX.rigfile.designs.LEMON.scenes['A1 ARP']['9'] = '-'; }""")
    out = scene("A1 ARP")
    notes = [x for x in dbl(out) if x.startswith("참고")]
    ok(out and not [x for x in dbl(out) if x.startswith("- ")], "W37 A06 kept (-) in A1 ARP: no 켜기 and no Width candidate for the doubler (%r)" % dbl(out))
    ok(len(notes) == 1 and "9 Stereo Doubler" in notes[0] and "유지(-)" in notes[0] and "켜짐을 모름" in notes[0],
       "W37 A06 kept (-) in A1 ARP: one note that its state is unknown (%r)" % notes)
    tc_confirm(page)
    P = json.loads(page.input_value("#tcpatch")) if page.locator("#tcpatch").count() else {"changes": None, "notes": []}
    ok(P["changes"] is not None and not [c for c in P["changes"] if c.get("state") or c.get("slot") == 9] and any("켜짐을 모름" in n for n in P.get("notes") or []),
       "W37 A06 rigpatch: no state change from '-', the note carried (%r, %r)" % ([c for c in P["changes"] or [] if c.get("slot") == 9], P.get("notes")))
    page.evaluate("""() => { window.FLEX.rigfile.designs.LEMON.scenes['A1 ARP']['9'] = 'X'; }""")
    # ---- 6.2 the preset named on the rig page says what the block changes
    open_scene(page, "YOU", "A3 LEAD")
    ts = {x["slot"]: x["text"] for x in tiles(page)}
    t8, t1 = ts.get(8, ""), ts.get(1, "")
    ok("LEAD+3" in t8 and "Gain 1" in t8 and "Gain 3" not in t8, "W37 6.2 YOU slot 8 tile: preset LEAD+3 with the changed Gain 1 (%r)" % t8)
    ok("COMP-ROSS" in t1 and "변경" not in t1, "W37 6.2 YOU slot 1 tile: a preset used as it is names the preset alone (%r)" % t1)
    lab = page.locator('.chain .tile[data-block="8"]').get_attribute("aria-label") or ""
    ok("LEAD+3" in lab and "Gain 1" in lab, "W37 6.2 YOU slot 8 tile: the spoken name carries the change too (%r)" % lab)
    page.locator('.chain .tile[data-block="8"]').click()
    page.wait_for_timeout(60)
    sh = page.inner_text("#sheetbody") if page.locator("#sheetbody").count() else ""
    pre = [x for x in sh.splitlines() if x.startswith("LEAD+3") or "프리셋 LEAD+3" in x]
    ok(len(pre) >= 2 and all("Gain 1" in x for x in pre), "W37 6.2 YOU slot 8 sheet: the block preset and the start values both say Gain 1 with LEAD+3 (%r)" % pre)
    page.locator("#sheet [data-close]").last.click()
    page.wait_for_timeout(60)
    # the device entry sheet spells the preset out: the changed value shows the block's value next to the preset's
    go(page, "#send--YOU")
    e8 = [x for x in (page.input_value("#exportbox") if page.locator("#exportbox").count() else "").splitlines() if x.startswith("8 Graphic EQ")]
    ok(e8 and "LEAD+3 (변경: Gain 1)" in e8[0] and "Gain 3 → 1" in e8[0] and not re.search(r"Gain 3(?! → 1)", e8[0]),
       "W37 6.2 YOU entry sheet slot 8: the preset's Gain 3 is shown changed to 1, never alone (%r)" % e8)
    open_scene(page, "ANNIE", "A1 MAIN")
    t11 = {x["slot"]: x["text"] for x in tiles(page)}.get(11, "")
    ok("ROOM-THR" in t11 and "Type4 12dB" in t11 and "Freq4 4500" in t11, "W37 6.2 ANNIE slot 11 tile: ROOM-THR with the changed Type4 and Freq4 (%r)" % t11)
    ok(not errs, "W37 A06/6.2 page errors: %s" % errs[:3])
    ctx.close()


def w34(browser, kw):
    """v0.19.0: storage refused (Safari private mode, full disk): the song still opens for this visit, the page says
    it was not kept, a tap while the song reloads throws nothing, and the song file plays from memory."""
    ctx = browser.new_context(**kw)
    ctx.add_init_script("IDBObjectStore.prototype.put = function () { throw new DOMException('refused', 'DataCloneError'); };")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    go(page, "#tab--YOU")
    page.wait_for_selector("#tpjson", state="attached", timeout=5000)
    page.set_input_files("#tpjson", files=[{"name": "sample.json", "mimeType": "application/json", "buffer": json.dumps(tab_sample()).encode("utf-8")}])
    page.wait_for_selector(".tp-m", timeout=5000)
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.set_input_files("#tpaud2", files=[{"name": "silence.wav", "mimeType": "audio/wav", "buffer": silent_wav(20)}])
    page.evaluate("() => { const b = document.querySelector('[data-tp=play]'); if (b) b.click(); }")  # while it reloads
    page.wait_for_selector(".tp-m", timeout=5000)
    try:  # v0.21.4: wait for the message instead of a fixed 600 ms (failed twice under a busy machine)
        page.wait_for_function("() => (document.getElementById('tpmsg') || {}).textContent.indexOf('저장하지 못함') >= 0", timeout=6000)
    except Exception:
        pass
    page.wait_for_timeout(200)
    ok("저장하지 못함" in page.inner_text("#tpmsg"), "W34 refused storage: the page says the files were not kept (%r)" % page.inner_text("#tpmsg"))
    # v0.25.2 (GPT review v0.6.0 QA): the play button says whether the early tap started anything (playing, or counting in
    # with the audio still paused: 준비 · 한 마디); one tap stops it, one tap starts
    if page.get_attribute("[data-tp=play]", "aria-pressed") == "true":
        page.click("[data-tp=play]")
        try:
            page.wait_for_function("() => document.querySelector('[data-tp=play]').getAttribute('aria-pressed') !== 'true'", timeout=3000)
        except Exception:
            pass
    page.click("[data-tp=play]")
    try:
        page.wait_for_function("() => document.getElementById('tpaudio').currentTime > 0.5", timeout=8000)
    except Exception:
        pass
    ct = page.evaluate("document.getElementById('tpaudio').currentTime")
    ok(ct > 0.5, "W34 refused storage: the song file plays from memory (%.2f s)" % ct)
    # v0.21.6: starting playback no longer clears the warning (a tap right after it appeared used to wipe it)
    ok("저장하지 못함" in page.inner_text("#tpmsg"), "W34 the not-kept warning stays while it plays (%r)" % page.inner_text("#tpmsg"))
    ok(not errs, "W34 page errors: %s" % errs[:3])
    ctx.close()


DEV = "http://headrushflexprime.local"
REMOTE_FILE = os.path.join(ROOT, "web", "flexrig.user.js")


def dev_num(lo, hi, grid=None, algo=None, unit=None):
    """A number key as the device's object-meta schema gives it (S166: minimum/maximum, x-options normalizeAlgo/grid;
    the unit field name is a guess, the remote shows it only when present)."""
    xo = {}
    if grid is not None:
        xo["grid"] = grid
    if algo is not None:
        xo["normalizeAlgo"] = algo
    if unit:
        xo["unit"] = unit
    return {"type": "number", "minimum": lo, "maximum": hi, "x-options": xo}


DEV_BOOL = {"type": "boolean"}
DEV_TYPES = ["Empty Slot", "Noise Gate", "Amp", "Cab", "Multi Chorus", "AIR Delay", "AIR Reverb", "ReValver Amp 2", "Tri Fuzz", "Sher'ff"]
DEV_BLOCKS = {
    # type name: (schema properties, default 0~1 values)
    "Noise Gate": ({"On": DEV_BOOL, "Threshold": dev_num(-80, 0, 0.5, 0, "dB"), "Release": dev_num(1, 500, 1, 7, "ms")},
                   {"On": True, "Threshold": 0.5, "Release": 0.5}),
    "Amp": ({"On": DEV_BOOL, "Type": {"type": "integer", "minimum": 0, "maximum": 2, "x-options": {"strings": ["US Double Nrm", "Brit 800", "Jimmy OD"]}},
             "GainA": dev_num(0, 100, 1), "Bass": dev_num(0, 100, 1), "Bright": DEV_BOOL, "PresetName": {"type": "string"}},
            {"On": True, "Type": 1, "GainA": 0.3, "Bass": 0.6, "Bright": False, "PresetName": "Brit 800"}),
    "Cab": ({"On": DEV_BOOL, "Type": {"type": "integer", "minimum": 0, "maximum": 1, "x-options": {"strings": ["1x12 Blue", "4x12 Green"]}}, "LowCut": dev_num(20, 2000, 1, 6, "Hz")},
            {"On": True, "Type": 0, "LowCut": 0.2}),
    "Multi Chorus": ({"On": DEV_BOOL, "Rate": dev_num(0.1, 10, 0.01, 6, "Hz"), "Depth": dev_num(0, 100, 1), "Mix": dev_num(0, 100, 1), "Width": dev_num(0, 10, None, 6)},
                     {"On": False, "Rate": 0.5, "Depth": 0.4, "Mix": 0.35, "Width": 0.5}),
    "AIR Delay": ({"On": DEV_BOOL, "Delay": dev_num(1, 4000, 1, 0, "ms"), "Feedback": dev_num(0, 100, 1), "Mix": dev_num(0, 100, 1)},
                  {"On": True, "Delay": 0.095, "Feedback": 0.3, "Mix": 0.25}),
    "AIR Reverb": ({"On": DEV_BOOL, "Time": dev_num(0.45, 100, 0.1, 10, "s"), "Mix": dev_num(0, 100, 1)},
                   {"On": True, "Time": 0.3, "Mix": 0.2}),
    # Tri Fuzz as the device lists it (H-16, firmware not read): SltPhase and SltPhaseR come before the block's own keys
    "Tri Fuzz": ({"On": DEV_BOOL, "SltPhase": DEV_BOOL, "SltPhaseR": DEV_BOOL, "Sustain": dev_num(0, 100, 1),
                  "PreGain": dev_num(-12, 12, 0.1, 0, "dB"), "PostGain": dev_num(-12, 12, 0.1, 0, "dB"), "SltEQOn": DEV_BOOL, "SltMix": dev_num(0, 100, 1)},
                 {"On": True, "SltPhase": False, "SltPhaseR": False, "Sustain": 0.5, "PreGain": 0.5, "PostGain": 0.5, "SltEQOn": False, "SltMix": 1.0}),
    "Sher'ff": ({"On": DEV_BOOL, "Drive": dev_num(0, 100, 1)}, {"On": True, "Drive": 0.5}),
    "Wah #1?": ({"On": DEV_BOOL, "Depth": dev_num(0, 100, 1)}, {"On": True, "Depth": 0.4}),
    # "ReValver Amp 2" is in ModuleTypes but has no object (S166: 404; writing it stopped the audio engine on a Core)
}


def dev_obj_name(chain, slot, types=None):
    """Object name of the block in a chain slot: the type name, and "<name> 2" for its second copy (22 doc 2.1)."""
    t = (types or DEV_TYPES)[chain[slot - 1]]
    n = sum(1 for i in range(slot) if chain[i] == chain[slot - 1])
    return t if n == 1 else "%s %d" % (t, n)


def dev_state(rig="LEMON", names=None, chain=None):
    chain = chain or [1, 2, 3, 4, 5, 6, 5, 0, 0, 0, 0, 0, 0, 0]
    st = {"gui": {"AppVersion": "5.2.0.2a405ee", "DeviceName": "FLEX <i>PRIME</i>"},
          "rigs": {"loadedID": 7, "loadedName": rig, "dirty": False, "rigNames": names if names is not None else ["CLEAN-01", rig, "YOU"]},
          "chain": chain, "objs": {}, "log": [], "status": 200, "rename": None}
    for s in range(1, 15):
        dev_make(st, s)
    return st


def dev_make(st, slot):
    """A block object with its default values for what the chain holds at that slot (a block put in resets to defaults)."""
    types = st.get("types") or DEV_TYPES
    t = types[st["chain"][slot - 1]]
    if t in DEV_BLOCKS:
        meta, props = DEV_BLOCKS[t]
        st["objs"][dev_obj_name(st["chain"], slot, types).replace(" ", "_")] = {"meta": {"type": "object", "properties": json.loads(json.dumps(meta))}, "props": dict(props)}


def dev_fs(st, scenes, last=0, base=0, modes=None, effects=True, two=(), dbl=None, presets=None):
    """/Evil/Engine/FootSwitch as S166 describes it for Flex Prime 5.2 (v0.23.0): switch n = 1~6, ModeNew<n> 2 = Scene,
    UserFootSwitchText<n>, per-slot Scene<n>_<i>_Mode (0 no change, 1 on, 2 off) and the read-only _Effect name
    (index from `base`: the doc does not say 0 or 1), SceneDoubleSwitch<n> (0/1/2 = no change/A/B),
    Scene<n>Slot<k>Preset, LastScene (0-based). `scenes` maps switch → text; `modes` maps switch → {slot: mode}."""
    p = {"LastScene": last, "LastSceneState": 0, "AnySwitchDoubling": False}
    for n in range(1, 7):
        p["ModeNew%d" % n] = 2 if n in scenes else 0
        p["UserFootSwitchText%d" % n] = scenes.get(n, "FS%d" % n)
        p["SceneNumberOfStates%d" % n] = 2 if n in two else 1
        p["SceneState%d" % n] = 0
        p["SceneDoubleSwitch%d" % n] = (dbl or {}).get(n, 0)
        p["ScenePathSwitch%d" % n] = 0
        p["Module%d" % n] = 0
        p["Operation%d" % n] = 0
        for s in range(1, 15):
            p["Scene%d_%d_Mode" % (n, s - 1 + base)] = (modes or {}).get(n, {}).get(s, 0)
            p["State2Scene%d_%d_Mode" % (n, s - 1 + base)] = 0
            p["Scene%dSlot%dPreset" % (n, s)] = (presets or {}).get((n, s), "No Preset")
    st["fs"] = {"props": p, "base": base, "effects": effects}
    return st


def dev_fs_props(st):
    """FootSwitch values as the device would answer now: the _Effect names follow the chain."""
    fs = st["fs"]
    p = dict(fs["props"])
    types = st.get("types") or DEV_TYPES
    if fs["effects"]:
        for n in range(1, 7):
            for s in range(1, 15):
                p["Scene%d_%d_Effect" % (n, s - 1 + fs["base"])] = fs["effects"](s) if callable(fs["effects"]) else types[st["chain"][s - 1]]
    return p


def dev_fire(st, n):
    """SceneActive<n> = true: the scene's slot states go onto the blocks, LastScene follows (S166)."""
    fs = st["fs"]
    for s in range(1, 15):
        m = fs["props"]["Scene%d_%d_Mode" % (n, s - 1 + fs["base"])]
        obj = st["objs"].get(dev_obj_name(st["chain"], s, st.get("types")).replace(" ", "_"))
        if obj and m in (1, 2):
            obj["props"]["On"] = m == 1
    fs["props"]["LastScene"] = n - 1


def dev_rigset(st, *others, more=()):
    """v0.26.0: several rigs on one mock device. /Evil/API/Rigs in the device's own shape (H-16) for st's rig, each other
    state's rig and the names in `more`: RigNames/AllRigNames sorted case-insensitively, RigIds/AllRigIds uuids in that
    order, colours, loadedID of st's rig, product. st["rigset"][name] keeps the saved chain, blocks and FootSwitch of st
    and of each other state (a name in `more` has none: it opens as 14 empty slots without FootSwitch; one already there
    is listed twice). mock_dev then opens a rig on loadRigConfirm and stores the live one on saveRig/saveRigAs. Returns st."""
    types = st.get("types") or DEV_TYPES
    assert all((o.get("types") or DEV_TYPES) == types for o in others), "dev_rigset: every state needs the same block list (types)"
    own = [st] + list(others)
    rig = st["rigs"]["loadedName"]
    names = sorted([s["rigs"]["loadedName"] for s in own] + list(more), key=lambda x: x.lower())
    assert len(set(s["rigs"]["loadedName"] for s in own)) == len(own), "dev_rigset: two states with one rig name"
    ids = ["00000000-0000-4000-8000-%012d" % (i + 1) for i in range(len(names))]
    st["rigset"] = {s["rigs"]["loadedName"]: dev_snap(s) for s in own}
    st["rigs"] = {"AllRigColors": [2] * len(names), "AllRigIds": list(ids), "AllRigNames": list(names), "RigColors": [2] * len(names),
                  "RigIds": list(ids), "RigNames": list(names), "dirty": st["rigs"].get("dirty", False), "loadedID": ids[names.index(rig)],
                  "loadedName": rig, "product": "HG12"}
    return st


def dev_load(st, name):
    """v0.26.0: the mock device opens rig `name` as it was saved (st["rigset"]; what was not saved is gone): chain, blocks
    and FootSwitch copied in, loadedName and loadedID (from the list) follow, dirty off. A name without a stored rig
    opens as 14 empty slots without FootSwitch."""
    s = dev_snap(st["rigset"].get(name) or {"chain": [0] * 14, "objs": {}, "fs": None})
    st["chain"], st["objs"] = s["chain"], s["objs"]
    if s["fs"]:
        st["fs"] = s["fs"]
    else:
        st.pop("fs", None)
    r = st["rigs"]
    names, ids = r.get("RigNames") or [], r.get("RigIds") or []
    r["loadedName"] = name
    if name in names and len(ids) == len(names):
        r["loadedID"] = ids[names.index(name)]
    r["dirty"] = False
    return st


def dev_snap(s):
    """v0.26.0: a copy of a rig's chain, blocks and FootSwitch (dev_rigset, dev_load, a save on a mock with a rigset)."""
    fs = s.get("fs")
    return {"chain": list(s["chain"]), "objs": json.loads(json.dumps(s["objs"])), "fs": dict(fs, props=dict(fs["props"])) if fs else None}


def mock_dev(ctx, st):
    """A stand-in for the Flex Prime's Remote API (S166 docs/api.md, MIT; Flex Prime 5.2): object-properties GET/PUT,
    object-meta GET, object-method POST, no auth, no CORS. It keeps state, so a value written is read back."""
    import urllib.parse as up
    pre = {"/api/v1/object-properties": "props", "/api/v1/object-meta": "meta"}

    def handle(route):
        req = route.request
        u = up.urlsplit(req.url)
        path = up.unquote(u.path)
        body = req.post_data if req.method in ("PUT", "POST") else None
        st["log"].append((req.method, path, body))
        js = lambda o, code=200: route.fulfill(status=code, content_type="application/json", body=json.dumps(o))
        if path in ("/api/v1", "/api/v1/"):
            # the device answers its API root itself with 404 JSON (H-16); the remote runs on it
            return js({"desc": "Not found", "reason": "Not Found", "status": 404}, 404)
        if path == "/":
            return route.fulfill(status=200, content_type="text/html", body="<!doctype html><html><head><meta charset='utf-8'><title>HeadRush Remote</title></head><body><div id='app'>Mock Editor</div></body></html>")
        if not path.startswith("/api/v1/"):
            return route.fulfill(status=404, body="not found")
        if st["status"] == 403:
            return js({"desc": "DataModel: Web access temporarily disabled"}, 403)
        if st["status"] == 401:
            return js({"pairState": 0, "pairPin": "", "pairError": ""}, 401)
        for p, kind in pre.items():
            if path.startswith(p + "/"):
                obj = path[len(p):]
                if req.method == "GET" and kind == "props":
                    # v0.24.1: a read that fails (fail_get), one read the device has not answered yet (hold_get, once; the
                    # test answers it with what it wants), an answer with a body of its own (blank: '' empty, '{}', 'null')
                    if st.get("fail_get") and re.search(st["fail_get"], obj):
                        return route.abort("failed")
                    if st.get("hold_get") and re.search(st["hold_get"], obj):
                        st["hold_get"] = None
                        st.setdefault("held_get", []).append(route)
                        return None
                    if obj in st.get("blank", {}):
                        return route.fulfill(status=200, content_type="application/json", body=st["blank"][obj])
                # v0.26.0: a meta answer of the test's own for any object (st["meta"]); objects the mock does not
                # otherwise have (st["extra"][obj] = {"meta", "props"}), read only: a write there is 405
                if req.method == "GET" and kind == "meta" and obj in st.get("meta", {}):
                    return js(st["meta"][obj])
                if obj in st.get("extra", {}):
                    if req.method != "GET":
                        return js({"desc": "bad method"}, 405)
                    if kind not in st["extra"][obj]:
                        return js({"desc": "no object " + obj}, 404)
                    return js(st["extra"][obj][kind])
                if obj == "/Evil/Gui":
                    target = {"props": st["gui"], "meta": {"type": "object", "properties": {}}}
                elif obj == "/Evil/API/Rigs":
                    target = {"props": st["rigs"], "meta": {"type": "object", "properties": {}}}
                elif obj == "/Evil/API/Blocks" and not st.get("noblocks"):
                    target = {"props": {"ModuleTypes": st["types"] if "types" in st else DEV_TYPES}, "meta": {"type": "object", "properties": {}}}
                elif obj == "/Evil/Engine/Patch/Chain":
                    props = {"ModuleType%d" % (i + 1): v for i, v in enumerate(st["chain"])}
                    props["Routing"] = "S"
                    target = {"props": props, "meta": {"type": "object", "properties": {}}}
                elif obj == "/Evil/Engine/FootSwitch" and st.get("fs"):
                    if req.method == "PUT" and kind == "props":
                        vals = json.loads(body or "{}")
                        for k, v in vals.items():
                            m = re.match(r"^SceneActive([1-6])$", k)
                            if m and v is True:
                                dev_fire(st, int(m.group(1)))
                            elif not m:
                                st["fs"]["props"][k] = v
                        return js({})
                    target = {"props": dev_fs_props(st), "meta": {"type": "object", "properties": {}}}
                elif obj.startswith("/Evil/Engine/Patch/") and obj[len("/Evil/Engine/Patch/"):] in st["objs"]:
                    target = st["objs"][obj[len("/Evil/Engine/Patch/"):]]
                else:
                    return js({"desc": "no object " + obj}, 404)
                if req.method == "GET":
                    return js(target[kind])
                if req.method == "PUT" and kind == "props" and st.get("hold_put") and obj != "/Evil/Engine/Patch/Chain":
                    # a value write the device has not answered yet (released by the test)
                    st.setdefault("held", []).append(route)
                    return None
                if req.method == "PUT" and kind == "props":
                    vals = json.loads(body or "{}")
                    if obj == "/Evil/Engine/Patch/Chain":
                        for k, v in vals.items():
                            if k.startswith("ModuleType"):
                                st["chain"][int(k[10:]) - 1] = int(v)
                                dev_make(st, int(k[10:]))
                    else:
                        target["props"].update(vals)
                        st["rigs"]["dirty"] = True
                    return js({})
                return js({"desc": "bad method"}, 405)
        if path.startswith("/api/v1/object-method/") and req.method == "POST":
            obj, _, meth = path[len("/api/v1/object-method"):].rpartition("/")
            args = json.loads(body or "{}").get("arguments", [])
            if obj == "/Evil/API/Rigs" and meth == "saveRigAs":
                name = st["rename"] or args[0]
                r = st["rigs"]
                if name.lower() in [x.lower() for x in (r.get("rigNames") or r.get("RigNames") or [])]:
                    st.setdefault("dup", []).append(name)
                if "rigNames" in r:
                    r["rigNames"].append(name)
                    # a new rig has an id of its own (v0.24.1: the remote tells rigs apart by name and id)
                    if "loadedID" in r and not st.get("stay"):
                        r["loadedID"] = 100 + len(r["rigNames"])
                else:
                    # the device's own shape (H-16): name lists sorted, ids in the same order, loadedID a uuid string
                    rid = "00000000-0000-4000-8000-%012d" % (len(r["RigIds"]) + 1)
                    pairs = sorted(zip(r.get("RigNames", []) + [name], r["RigIds"][:len(r.get("RigNames", []))] + [rid]), key=lambda x: x[0].lower())
                    r["RigNames"] = r["AllRigNames"] = [a for a, b in pairs]
                    r["RigIds"] = r["AllRigIds"] = [b for a, b in pairs]
                    r["AllRigColors"] = r["RigColors"] = [2] * len(pairs)
                    if not st.get("stay"):
                        r["loadedID"] = rid
                if not st.get("stay"):
                    st["rigs"]["loadedName"] = name
                st["rigs"]["dirty"] = False
                if "rigset" in st:
                    st["rigset"][name] = dev_snap(st)  # v0.26.0: the live rig is now saved under the new name
                if st.get("on_save"):
                    st["on_save"](st)
                return js({"methodReturnValue": True})
            if obj == "/Evil/API/Rigs" and meth == "saveRig":
                st["rigs"]["dirty"] = False
                if "rigset" in st:
                    st["rigset"][st["rigs"]["loadedName"]] = dev_snap(st)  # v0.26.0: the live rig is now the saved one
                # v0.24.1: what the device does right after a save (load another rig, change the id, fail the next read)
                if st.get("on_save"):
                    st["on_save"](st)
                return js({"methodReturnValue": True})
            if obj == "/Evil/API/Rigs" and meth == "loadRigConfirm" and "rigset" in st:
                # v0.26.0: one argument, the rig's id (RigIds) or, with st["load_form"] = "name", its name (RigNames); the
                # docs do not give the form (H-45), anything else is 504. st["on_load"](st, name) says what the device
                # opens (None: it keeps its rig); what was not saved is gone (dev_load)
                r = st["rigs"]
                names = r.get("RigNames") or []
                pick = {"id": r.get("RigIds") or [], "name": names}.get(st.get("load_form", "id"), [])
                if not isinstance(args, list) or len(args) != 1 or args[0] not in pick or len(pick) != len(names):
                    return js({"desc": "bad arguments"}, 504)
                name = names[pick.index(args[0])]
                if st.get("on_load"):
                    name = st["on_load"](st, name)
                if name is not None:
                    dev_load(st, name)
                return js({"methodReturnValue": True})
            return js({"desc": "no method"}, 404)
        if path.startswith("/api/v1/subtree/") and req.method == "GET" and path[len("/api/v1/subtree"):] in st.get("tree", {}):
            # v0.26.0: GET /subtree (Core docs [S12]) for the paths the test gives (st["tree"]); any other is 404 as before
            return js(st["tree"][path[len("/api/v1/subtree"):]])
        return js({"desc": "not found"}, 404)

    st["_handle"] = handle
    ctx.route(re.compile(r"^http://headrushflexprime\.local/"), handle)


def remote_open(ctx, path="/api/v1", wait=True, tab="edit"):
    """Open a device page and run the remote file in it, as the Userscripts extension does. v0.26.0: the remote opens
    on the tab 연주; tab (default 편집, where the grid and its sheets are) is tapped right after the script runs, None
    stays on 연주. wait: slot 14 shown (편집) or, on another tab, there (the screen was read)."""
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(DEV + path)
    page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
    if tab:
        rtab(page, tab)
    if wait and tab == "edit":
        page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
    elif wait:
        page.wait_for_selector("#frr [data-slot='14']", state="attached", timeout=5000)
    return page, errs


def dev_writes(st):
    return [x for x in st["log"] if x[0] in ("PUT", "POST")]


def dev_set(page, k, pos, release=False):
    """Move a value row's slider to pos (0~1000) the way a finger does: input, then change on release."""
    page.locator("#frr [data-k='%s'] input[type=range]" % k).evaluate(
        "(e, a) => { e.value = a[0]; e.dispatchEvent(new Event('input', {bubbles: true})); if (a[1]) e.dispatchEvent(new Event('change', {bubbles: true})); }", [pos, release])


def dev_methods(st):
    return [(x[1].rsplit("/", 1)[1], json.loads(x[2] or "{}").get("arguments")) for x in st["log"] if x[0] == "POST"]


def rclose(page, sel=None):
    """v0.25.0 remote: a block, scene, add or menu sheet covers the grid and the header (one level): close the open
    sheet with its 닫기, then tap sel (a selector inside #frr) when given. The bottom bar stays above a sheet."""
    sh = page.locator("#frr-sh")
    if sh.count() and sh.is_visible():
        page.locator("#frr-sh [data-a='shut']").first.click()
    if sel:
        page.locator("#frr " + sel).first.click()


def rslot(page, n):
    """v0.25.0: a tap on slot n of the grid (a block name or an empty slot's +n) after closing an open sheet."""
    rclose(page, "[data-slot='%d']" % n)


def rscene(page, n):
    """v0.25.0: a tap on the header of scene switch n after closing an open sheet (with more than three scenes the
    header shows one bank: its A/B button first)."""
    rclose(page)
    # v0.26.0 the 연주 pad has Bank A / B too (bankBtn); this is the grid's in its header row (#frr-sc)
    if not page.locator("#frr [data-scene='%d']" % n).count() and page.locator("#frr-sc [data-a='bank']").count():
        page.locator("#frr-sc [data-a='bank'][data-v='%s']" % ("A" if n <= 3 else "B")).click()
    page.locator("#frr [data-scene='%d']" % n).click()


def rmenu(page, a=None):
    """v0.25.0: open the remote's menu (새 이름으로 저장, 기록, 매뉴얼, 리모컨 닫기), then tap [data-a=a] in it when given."""
    rclose(page, "[data-a='menu']")
    if a:
        page.locator("#frr-pn [data-a='%s']" % a).click()


def rtab(page, key="edit"):
    """v0.26.0: a tap on the remote's bottom tab key (play 연주, edit 편집, rig Rig, dev 기기); it works while the panel
    is hidden (over the official editor, before 리모컨) and does nothing where there are no tabs."""
    l = page.locator("#frr-tabs [data-a='tab'][data-v='%s']" % key)
    if l.count():
        l.dispatch_event("click")


# v0.25.0: a YOU-shaped rig (rigs/YOU.rigdesign.json: 11 blocks, Para EQ twice, slots 12~14 empty) on the mock device
YOU_TYPES = ["Empty Slot", "Gray Comp", "Para EQ", "Palace OD", "Amp", "Cab", "C2 Chorus", "Volume", "Graphic EQ", "BBD Delay", "AIR Reverb", "Tri Fuzz", "ReValver Amp 2"]
YOU_CHAIN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 2, 0, 0, 0]
YOU_MODES = {1: {1: 1, 2: 1, 3: 2, 4: 1, 5: 1, 6: 1, 7: 0, 8: 2, 9: 2, 10: 1, 11: 1},
             2: {1: 1, 2: 1, 3: 2, 4: 1, 5: 1, 6: 2, 7: 0, 8: 2, 9: 2, 10: 1, 11: 1},
             3: {1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 2, 7: 0, 8: 1, 9: 1, 10: 1, 11: 1}}
DEV_BLOCKS.update({
    "Gray Comp": ({"On": DEV_BOOL, "Sustain": dev_num(0, 100, 1), "Level": dev_num(0, 100, 1)}, {"On": True, "Sustain": 0.4, "Level": 0.5}),
    "Para EQ": ({"On": DEV_BOOL, "Gain1": dev_num(-12, 12, 0.1, 0, "dB"), "Freq1": dev_num(20, 20000, 1, 6, "Hz")}, {"On": True, "Gain1": 0.5, "Freq1": 0.4}),
    "Palace OD": ({"On": DEV_BOOL, "Drive": dev_num(0, 100, 1), "Tone": dev_num(0, 100, 1), "Level": dev_num(0, 100, 1)}, {"On": False, "Drive": 0.6, "Tone": 0.5, "Level": 0.5}),
    "C2 Chorus": ({"On": DEV_BOOL, "Rate": dev_num(0.1, 10, 0.01, 6, "Hz"), "Depth": dev_num(0, 100, 1), "Mix": dev_num(0, 100, 1)}, {"On": True, "Rate": 0.4, "Depth": 0.5, "Mix": 0.3}),
    "Volume": ({"On": DEV_BOOL, "Volume": dev_num(0, 100, 1)}, {"On": True, "Volume": 1.0}),
    "Graphic EQ": ({"On": DEV_BOOL, "Gain": dev_num(-12, 12, 0.1, 0, "dB"), "MidGain": dev_num(-12, 12, 0.1, 0, "dB"), "HiMidGain": dev_num(-12, 12, 0.1, 0, "dB")},
                   {"On": False, "Gain": 0.5417, "MidGain": 0.5833, "HiMidGain": 0.5625}),
    "BBD Delay": ({"On": DEV_BOOL, "Delay": dev_num(20, 1200, 1, 0, "ms"), "Feedback": dev_num(0, 100, 1), "Mix": dev_num(0, 100, 1)}, {"On": False, "Delay": 0.3, "Feedback": 0.3, "Mix": 0.25}),
})


def dev_you(rig="TST-YOU", names=None, **fs):
    """A YOU-shaped rig with the scenes A1 CLEAN, A2 DRIVE, A3 LEAD (A3 now, amp A/B/B) unless fs says otherwise."""
    st = dev_state(rig, names if names is not None else ["CLEAN-01", "YOU", "TST-YOU"])
    st["types"] = YOU_TYPES
    st["chain"] = list(YOU_CHAIN)
    st["objs"] = {}
    for s in range(1, 15):
        dev_make(st, s)
    a = dict(scenes={1: "CLEAN", 2: "DRIVE", 3: "LEAD"}, last=2, modes=YOU_MODES, dbl={1: 1, 2: 2, 3: 2})
    a.update(fs)
    return dev_fs(st, **a)


def w44_mock(browser, kw):
    """v0.26.0: the mock device holds several rigs (dev_rigset) and loads one by loadRigConfirm (the id, or the name with
    load_form "name"; 504 for a wrong argument; on_load decides what opens), drops what was not saved, keeps what
    saveRig/saveRigAs saved, and answers extra objects, replaced metas and subtree reads. Requests by fetch from a
    device page, without the remote."""
    st = dev_rigset(dev_you("YOU"), dev_you("TST-YOU", last=0), dev_you("LEMON", scenes={1: "INTRO", 2: "SOLO"}, last=1), more=["CLEAN-01"])
    ids = ["00000000-0000-4000-8000-%012d" % i for i in range(1, 6)]
    ret = {"methodReturnValue": True}
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(DEV + "/api/v1")

    def rq(method, path, body=None, pg=None):
        """One same-origin request as the remote sends it: [status, parsed JSON or None]."""
        return (pg or page).evaluate("""async (a) => {
          const o = {method: a[0]};
          if (a[2] !== null) { o.body = a[2]; o.headers = {'Content-Type': 'application/json'}; }
          const r = await fetch(a[1], o), t = await r.text();
          let j = null; try { j = JSON.parse(t); } catch (e) {}
          return [r.status, j]; }""", [method, path, None if body is None else json.dumps(body)])

    def get(obj, kind="properties", pg=None):
        return rq("GET", "/api/v1/object-%s%s" % (kind, obj), pg=pg)

    def put(obj, vals):
        return rq("PUT", "/api/v1/object-properties" + obj, vals)

    def call(meth, args, pg=None):
        return rq("POST", "/api/v1/object-method/Evil/API/Rigs/" + meth, {"arguments": args}, pg)

    def rig():
        r = get("/Evil/API/Rigs")[1] or {}
        return (r.get("loadedName"), r.get("loadedID"), r.get("dirty"))

    def val(obj, k):
        return (get(obj)[1] or {}).get(k)

    # the list in the device's own shape (H-16), sorted case-insensitively, ids in that order; CLEAN-01 has no stored rig
    r = get("/Evil/API/Rigs")[1] or {}
    ok(r.get("RigNames") == ["CLEAN-01", "LEMON", "TST-YOU", "YOU"] and r.get("AllRigNames") == r.get("RigNames")
       and r.get("RigIds") == ids[:4] and r.get("AllRigIds") == ids[:4] and len(r.get("RigColors") or []) == 4 and len(r.get("AllRigColors") or []) == 4
       and r["RigIds"][3] == r.get("loadedID") == "00000000-0000-4000-8000-000000000004" and r.get("loadedName") == "YOU" and r.get("dirty") is False
       and r.get("product") == "HG12" and "rigNames" not in r and sorted(st.get("rigset") or {}) == ["LEMON", "TST-YOU", "YOU"],
       "W44 mock dev_rigset: RigNames/RigIds in the device's shape, YOU loaded as ...0004, stored rigs LEMON, TST-YOU, YOU: %s" % r)
    try:
        dev_rigset(dev_you("YOU"), dev_state("LEMON"))
        mixed = "accepted"
    except AssertionError:
        mixed = "refused"
    ok(mixed == "refused", "W44 mock dev_rigset refuses states whose block lists differ (%s)" % mixed)
    two = dev_rigset(dev_you("YOU"), more=["LEMON", "YOU"])["rigs"]
    ok(two["RigNames"] == ["LEMON", "YOU", "YOU"] and two["loadedID"] == ids[1], "W44 mock dev_rigset: a name in more that is there already is listed twice: %s" % two["RigNames"])

    # the default form is the id: a name or an id not in the list is 504 and nothing changes
    a1 = call("loadRigConfirm", ["LEMON"])
    a2 = call("loadRigConfirm", ["00000000-0000-4000-8000-000000000009"])
    ok(a1 == [504, {"desc": "bad arguments"}] and a2[0] == 504 and rig() == ("YOU", ids[3], False),
       "W44 mock loadRigConfirm by name with the id form, or an unknown id: 504 and YOU stays: %s %s" % (a1, a2))
    a = call("loadRigConfirm", [ids[1]])
    fs = get("/Evil/Engine/FootSwitch")[1] or {}
    ok(a == [200, ret] and rig() == ("LEMON", ids[1], False) and fs.get("UserFootSwitchText1") == "INTRO" and fs.get("UserFootSwitchText2") == "SOLO"
       and fs.get("ModeNew3") == 0 and fs.get("LastScene") == 1,
       "W44 mock loadRigConfirm [LEMON's id] opens LEMON with its scenes (INTRO, SOLO, LastScene 1): %s %s %s" % (a, rig(), [fs.get(k) for k in ("UserFootSwitchText1", "LastScene")]))
    st["load_form"] = "name"
    a1 = call("loadRigConfirm", [ids[2]])
    a2 = call("loadRigConfirm", ["TST-YOU"])
    fs = get("/Evil/Engine/FootSwitch")[1] or {}
    ok(a1[0] == 504 and a2 == [200, ret] and rig() == ("TST-YOU", ids[2], False) and fs.get("UserFootSwitchText1") == "CLEAN" and fs.get("LastScene") == 0,
       "W44 mock load_form 'name': an id is 504, the name opens TST-YOU (LastScene 0): %s %s %s" % (a1, a2, rig()))
    del st["load_form"]
    a1 = call("loadRigConfirm", [])
    a2 = call("loadRigConfirm", [ids[3], ids[1]])
    ok(a1[0] == 504 and a2[0] == 504 and rig()[0] == "TST-YOU", "W44 mock loadRigConfirm with no argument or two: 504, TST-YOU stays: %s %s" % (a1, a2))
    ok(dev_methods(st)[-3:] == [("loadRigConfirm", ["TST-YOU"]), ("loadRigConfirm", []), ("loadRigConfirm", [ids[3], ids[1]])],
       "W44 mock every load request is in the log with its arguments: %s" % dev_methods(st)[-3:])

    # what was not saved is dropped by a load; saveRig and saveRigAs keep the live rig under its name
    call("loadRigConfirm", [ids[3]])
    put("/Evil/Engine/Patch/Gray_Comp", {"Sustain": 0.9})
    put("/Evil/Engine/FootSwitch", {"SceneActive1": True})
    d1, l1 = rig()[2], val("/Evil/Engine/FootSwitch", "LastScene")
    call("loadRigConfirm", [ids[1]])
    call("loadRigConfirm", [ids[3]])
    s1, l2 = val("/Evil/Engine/Patch/Gray_Comp", "Sustain"), val("/Evil/Engine/FootSwitch", "LastScene")
    ok(d1 is True and l1 == 0 and s1 == 0.4 and l2 == 2 and rig() == ("YOU", ids[3], False),
       "W44 mock unsaved Sustain 0.9 and the scene recalled are gone after LEMON and back to YOU: %s %s %s %s %s" % (d1, l1, s1, l2, rig()))
    put("/Evil/Engine/Patch/Gray_Comp", {"Sustain": 0.9})
    sv = call("saveRig", [])
    call("loadRigConfirm", [ids[1]])
    s_lemon = val("/Evil/Engine/Patch/Gray_Comp", "Sustain")
    call("loadRigConfirm", [ids[3]])
    s1 = val("/Evil/Engine/Patch/Gray_Comp", "Sustain")
    ok(sv == [200, ret] and s_lemon == 0.4 and s1 == 0.9, "W44 mock saveRig keeps Sustain 0.9 on YOU only (LEMON %s, YOU %s)" % (s_lemon, s1))
    put("/Evil/Engine/Patch/Gray_Comp", {"Sustain": 0.7})
    sv = call("saveRigAs", ["TST-NEW", -1])
    r = get("/Evil/API/Rigs")[1] or {}
    call("loadRigConfirm", [ids[3]])
    s1 = val("/Evil/Engine/Patch/Gray_Comp", "Sustain")
    call("loadRigConfirm", [ids[4]])
    s2, r2 = val("/Evil/Engine/Patch/Gray_Comp", "Sustain"), rig()
    ok(sv == [200, ret] and r.get("loadedName") == "TST-NEW" and r.get("loadedID") == ids[4] and r.get("RigNames") == ["CLEAN-01", "LEMON", "TST-NEW", "TST-YOU", "YOU"]
       and s1 == 0.9 and s2 == 0.7 and r2 == ("TST-NEW", ids[4], False),
       "W44 mock saveRigAs TST-NEW keeps 0.7 there and YOU keeps 0.9: %s %s %s %s" % (r.get("RigNames"), s1, s2, r2))

    # on_load decides what the device opens: None keeps the rig (and its unsaved value), a name opens that rig
    call("loadRigConfirm", [ids[3]])
    put("/Evil/Engine/Patch/Gray_Comp", {"Sustain": 0.5})
    seen = []
    st["on_load"] = lambda s, n: seen.append(n)
    a = call("loadRigConfirm", [ids[1]])
    ok(a == [200, ret] and seen == ["LEMON"] and rig() == ("YOU", ids[3], True) and val("/Evil/Engine/Patch/Gray_Comp", "Sustain") == 0.5,
       "W44 mock on_load None: 200, the device keeps YOU and its unsaved value: %s %s %s" % (a, seen, rig()))
    st["on_load"] = lambda s, n: "CLEAN-01"
    a = call("loadRigConfirm", [ids[1]])
    ch = get("/Evil/Engine/Patch/Chain")[1] or {}
    f404, g404 = get("/Evil/Engine/FootSwitch")[0], get("/Evil/Engine/Patch/Gray_Comp")[0]
    ok(a == [200, ret] and rig() == ("CLEAN-01", ids[0], False) and [ch.get("ModuleType%d" % i) for i in range(1, 15)] == [0] * 14 and f404 == 404 and g404 == 404,
       "W44 mock on_load 'CLEAN-01': a rig without a stored state opens as 14 empty slots without FootSwitch: %s %s %s" % (rig(), f404, g404))
    del st["on_load"]
    a = call("loadRigConfirm", [ids[3]])
    ch = get("/Evil/Engine/Patch/Chain")[1] or {}
    fs = get("/Evil/Engine/FootSwitch")[1] or {}
    ok(a == [200, ret] and [ch.get("ModuleType%d" % i) for i in range(1, 15)] == YOU_CHAIN and fs.get("UserFootSwitchText1") == "CLEAN" and fs.get("LastScene") == 2
       and val("/Evil/Engine/Patch/Gray_Comp", "Sustain") == 0.9, "W44 mock YOU opens again with its chain, scenes and saved value")

    # extra objects, replaced metas, subtree
    tm = {"type": "object", "properties": {"Active": {"type": "boolean"}, "Reference": {"type": "number", "minimum": 430, "maximum": 450}}}
    tp = {"Active": False, "Reference": 440}
    st["extra"] = {"/Evil/Engine/Tuner": {"meta": tm, "props": dict(tp)}}
    rm = {"type": "object", "properties": {"loadedName": {"type": "string"}}, "methods": {"loadRigConfirm": {"arguments": [{"type": "string"}]}}}
    st["meta"] = {"/Evil/API/Rigs": rm}
    tree = {"Rigs": {"RigNames": ["x"], "loadedName": "YOU"}, "Count": 2}
    st["tree"] = {"/Evil/API": tree}
    m, p, w = get("/Evil/Engine/Tuner", "meta"), get("/Evil/Engine/Tuner"), put("/Evil/Engine/Tuner", {"Active": True})
    ok(m == [200, tm] and p == [200, tp] and w[0] == 405 and get("/Evil/Engine/Tuner") == [200, tp] and rig()[2] is False,
       "W44 mock an extra object answers its meta and values, a write is 405 and changes nothing: %s %s %s" % (m[0], p, w))
    m, p, g = get("/Evil/API/Rigs", "meta"), get("/Evil/API/Rigs"), get("/Evil/Gui", "meta")
    ok(m == [200, rm] and (p[1] or {}).get("loadedName") == "YOU" and g == [200, {"type": "object", "properties": {}}] and get("/Evil/Engine/Looper", "meta")[0] == 404,
       "W44 mock st['meta'] replaces the Rigs meta only (values as before, Gui meta as before, Looper 404): %s %s" % (m, g))
    n0 = len(st["log"])
    t1, t2 = rq("GET", "/api/v1/subtree/Evil/API"), rq("GET", "/api/v1/subtree/Evil/Gui")
    ok(t1 == [200, tree] and t2[0] == 404 and [x[:2] for x in st["log"][n0:]] == [("GET", "/api/v1/subtree/Evil/API"), ("GET", "/api/v1/subtree/Evil/Gui")],
       "W44 mock subtree: /Evil/API answers st['tree'], /Evil/Gui 404: %s %s" % (t1[0], t2[0]))
    ok(not errs, "W44 mock page errors: %s" % errs[:3])
    ctx.close()

    # a state without rigset, extra, meta or tree answers as before
    st2 = dev_you("YOU")
    ctx2 = browser.new_context(**kw)
    mock_dev(ctx2, st2)
    page2 = ctx2.new_page()
    page2.goto(DEV + "/api/v1")
    a = call("loadRigConfirm", [ids[3]], page2)
    ok(a == [404, {"desc": "no method"}] and get("/Evil/Engine/Tuner", "meta", page2)[0] == 404 and get("/Evil/API/Rigs", "meta", page2) == [200, {"type": "object", "properties": {}}]
       and rq("GET", "/api/v1/subtree/Evil/API", pg=page2) == [404, {"desc": "not found"}] and st2["rigs"]["loadedName"] == "YOU" and "rigset" not in st2,
       "W44 mock without rigset: loadRigConfirm 404 'no method', no Tuner, the old Rigs meta, subtree 404: %s" % a)
    ctx2.close()


def w36_write(browser, kw):
    """v0.20.0 Task 2: writes go only to a TST- rig the remote copied (or the device already had loaded); one value
    request in flight per key, the newest wins, the device value is read back; save asks first."""
    def opened(st, slot=5):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx)
        rslot(page, slot)
        page.wait_for_selector("#frr [data-k]", timeout=5000)
        page.wait_for_timeout(100)
        return ctx, page, errs

    # a song rig: everything that writes is shut, even when forced
    st = dev_state(names=["CLEAN-01", "LEMON", "TST-LEMON"])
    ctx, page, errs = opened(st)
    lk = page.locator("#frr-lk").inner_text()
    ok("곡 Rig" in lk and page.locator("#frr [data-a='copy']").is_enabled() and not page.locator("#frr [data-a='save']").is_visible()
       and page.locator("#frr [data-k='Delay'] input[type=range]").is_disabled(),
       "W36 a song rig is read only: the lock line offers 복사본 만들기, no 저장, the sliders are off: %r" % lk)
    dev_set(page, "Delay", 700, True)
    page.locator("#frr [data-a='on']").evaluate("e => e.dispatchEvent(new MouseEvent('click', {bubbles: true}))")
    forced = page.evaluate("""() => { var a = window.__flexrigRemote.api, out = [];
      function t(p) { return p.then(function () { return 'sent'; }, function () { return 'blocked'; }); }
      return Promise.all([t(a.put('/Evil/Engine/Patch/AIR_Delay', {Mix: 1})), t(a.call('/Evil/API/Rigs', 'saveRig', [])),
        t(a.call('/Evil/API/Rigs', 'saveRigAs', ['LEMON', -1])), t(a.call('/Evil/API/Rigs', 'loadRigConfirm', [1])),
        t(a.call('/Evil/API/Rigs', 'saveRigAs', ['TST-OK', 3]))]); }""")
    page.wait_for_timeout(300)
    ok(forced == ["blocked"] * 5 and not dev_writes(st), "W36 on a song rig a slider, the On switch and direct API calls send nothing: %s %s" % (forced, dev_writes(st)[:2]))

    # copy: a cancelled question sends nothing; then TST-LEMON exists, so the copy is TST-LEMON-2
    page.once("dialog", lambda d: d.dismiss())
    page.locator("#frr [data-a='copy']").click()
    page.wait_for_timeout(300)
    ok(not dev_writes(st), "W36 a cancelled copy question sends nothing")
    asked = []
    page.once("dialog", lambda d: (asked.append(d.default_value), d.accept(d.default_value)))
    page.locator("#frr [data-a='copy']").click()
    page.wait_for_selector("#frr [data-a='save']", timeout=5000)
    page.wait_for_timeout(200)
    ok(dev_methods(st) == [("saveRigAs", ["TST-LEMON-2", -1])] and st["rigs"]["loadedName"] == "TST-LEMON-2" and asked and "TST-LEMON-2" in asked[0],
       "W36 the copy is saved as TST-LEMON-2 (TST-LEMON was taken) after one question: %s" % dev_methods(st))
    ok(page.locator("#frr-lk").count() == 0 or not page.locator("#frr-lk").is_visible(), "W36 after the copy the lock line is gone")
    ok(not page.locator("#frr [data-k='Delay'] input[type=range]").is_disabled(), "W36 after the copy the sliders work")
    ok(not errs, "W36 no page errors (song rig, copy): %s" % errs[:3])
    ctx.close()

    # the device saved under another name: stay locked even though it starts with TST-
    st = dev_state()
    st["rename"] = "TST-LEMON X"
    ctx, page, errs = opened(st)
    page.once("dialog", lambda d: d.accept(d.default_value))
    page.locator("#frr [data-a='copy']").click()
    page.wait_for_function("() => { var b = document.querySelector('#__flexrig_remote').shadowRoot.querySelector('#frr-lk'); return b && !b.hidden && b.textContent.indexOf('잠금 유지') >= 0; }", timeout=5000)
    dev_set(page, "Delay", 700, True)
    page.wait_for_timeout(300)
    ok([x[0] for x in dev_writes(st)] == ["POST"] and not page.locator("#frr [data-a='save']").is_visible(),
       "W36 a copy that comes back under another name keeps the lock: %s" % dev_writes(st))
    ctx.close()

    # no rig list: no copy
    st = dev_state(names=[])
    ctx, page, errs = opened(st)
    ok(page.locator("#frr [data-a='copy']").is_disabled() and "Rig 목록" in page.locator("#frr-lk").inner_text(),
       "W36 without a rig list the copy is shut (the name check cannot run)")
    ctx.close()

    # a TST rig: values go out with few requests, the device value comes back
    st = dev_state(rig="TST-LEMON")
    ctx, page, errs = opened(st)
    n0 = len(dev_writes(st))
    page.locator("#frr [data-k='Delay'] input[type=range]").evaluate("""e => { for (var i = 1; i <= 20; i++) { e.value = 100 + i * 20; e.dispatchEvent(new Event('input', {bubbles: true})); }
      e.dispatchEvent(new Event('change', {bubbles: true})); }""")
    page.wait_for_timeout(800)
    puts = [x for x in dev_writes(st)[n0:] if x[0] == "PUT"]
    want = int(1 + 3999 * 0.5 + 0.5)  # 2000.5 ms on a 1 ms grid: JavaScript rounds half up
    got = 1 + 3999 * st["objs"]["AIR_Delay"]["props"]["Delay"]
    ok(1 <= len(puts) <= 4 and abs(got - want) <= 1 and "%d ms" % round(got) in page.locator("#frr [data-k='Delay']").inner_text(),
       "W36 20 slider moves send %d PUTs, the last value lands on the device on the grid (%.2f ms) and shows" % (len(puts), got))
    ok(all(x[1] == "/api/v1/object-properties/Evil/Engine/Patch/AIR_Delay" and list(json.loads(x[2])) == ["Delay"] for x in puts),
       "W36 each PUT carries only the key moved, to the block's path")
    # a late read-back does not undo a newer value
    page.evaluate("""() => { var f = window.__fetch0 = window.fetch; window.fetch = function (u, o) { var p = f.apply(this, arguments);
      if (/Patch\\/AIR_Delay$/.test(String(u)) && !(o && o.method && o.method !== 'GET')) return p.then(function (r) { return new Promise(function (res) { setTimeout(function () { res(r); }, 500); }); });
      return p; }; }""")
    dev_set(page, "Mix", 600, True)
    page.wait_for_timeout(150)
    dev_set(page, "Mix", 900, False)
    page.wait_for_timeout(1200)
    ok("90" in page.locator("#frr [data-k='Mix'] output").inner_text() and abs(st["objs"]["AIR_Delay"]["props"]["Mix"] - 0.9) < 1e-6,
       "W36 a read-back that answers after a newer move is ignored: %r" % page.locator("#frr [data-k='Mix'] output").inner_text())
    page.evaluate("() => { window.fetch = window.__fetch0; }")
    # − / + one grid step, number entry
    before = st["objs"]["AIR_Delay"]["props"]["Feedback"]
    page.locator("#frr [data-k='Feedback'] [data-a='up']").click()
    page.wait_for_timeout(400)
    ok(abs((st["objs"]["AIR_Delay"]["props"]["Feedback"] - before) * 100 - 1) < 1e-6, "W36 + moves one grid step (Feedback 30 → 31)")
    page.once("dialog", lambda d: d.accept("500"))
    page.locator("#frr [data-k='Delay'] [data-a='num']").click()
    page.wait_for_timeout(500)
    ok(abs(1 + 3999 * st["objs"]["AIR_Delay"]["props"]["Delay"] - 500) < 1e-6 and "500 ms" in page.locator("#frr [data-k='Delay']").inner_text(),
       "W36 typing 500 sets Delay to 500 ms")
    # On and a named switch
    page.locator("#frr [data-a='on']").click()
    page.wait_for_timeout(400)
    ok(st["objs"]["AIR_Delay"]["props"]["On"] is False and "꺼짐" in page.locator("#frr [data-a='on']").inner_text(), "W36 the On switch turns the block off on the device")
    rslot(page, 2)
    page.wait_for_selector("#frr [data-k='Bright']", timeout=5000)
    page.locator("#frr [data-k='Bright'] button").click()
    page.wait_for_timeout(400)
    ok(st["objs"]["Amp"]["props"]["Bright"] is True and "켜짐" in page.locator("#frr [data-k='Bright']").inner_text(), "W36 Amp Bright turns on")
    # save: asks, then one saveRig
    n0 = len(dev_methods(st))
    page.once("dialog", lambda d: d.dismiss())
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(300)
    page.once("dialog", lambda d: d.accept())
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(500)
    ok(dev_methods(st)[n0:] == [("saveRig", [])] and "저장" in page.locator("#frr-st").inner_text(), "W36 저장 asks first, then sends one saveRig: %s" % dev_methods(st)[n0:])
    # the rig changed on the device: the next write checks and stops
    st["rigs"]["loadedName"] = "LEMON"
    page.wait_for_timeout(2100)
    n0 = len(dev_writes(st))
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    page.wait_for_timeout(500)
    ok(len(dev_writes(st)) == n0 and "곡 Rig" in page.locator("#frr-lk").inner_text(), "W36 after the device loaded a song rig, the next write stops at the check")
    ok(all(m in ("saveRigAs", "saveRig") for m, a in dev_methods(st)), "W36 only saveRigAs and saveRig are ever called")
    ok(not errs, "W36 no page errors (TST rig): %s" % errs[:3])
    ctx.close()


def w36_blocks(browser, kw):
    """v0.20.0 Task 3: on a TST rig, an empty slot offers the device's block list (no empty names, no blocks without
    an object) with a search; putting one in is one Chain PUT, read again 1.5 s later; 빼기 asks, then puts the
    empty slot number; a model is the Type list; a slot that filled up meanwhile takes nothing."""
    st = dev_state(rig="TST-LEMON")
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx)
    chain_puts = lambda: [json.loads(x[2]) for x in st["log"] if x[0] == "PUT" and x[1].endswith("/Patch/Chain")]
    rslot(page, 8)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    names = page.locator("#frr [data-add]").all_inner_texts()
    ok("Tri Fuzz" in names and "Sher'ff" in names and "Empty Slot" not in names and "ReValver Amp 2" not in names and names == sorted(names, key=str.lower),
       "W36 an empty slot lists the device's blocks A~Z without the empty name and ReValver Amp 2: %s" % names)
    page.locator("#frr #frr-q").fill("FUZZ")
    vis = [b.inner_text() for b in page.locator("#frr [data-add]").all() if b.is_visible()]
    ok(vis == ["Tri Fuzz"], "W36 the search narrows the list: %s" % vis)
    page.locator("#frr [data-add]", has_text="Tri Fuzz").click()
    page.wait_for_timeout(600)
    ok(chain_puts() == [{"ModuleType8": 8}], "W36 putting Tri Fuzz in slot 8 is one Chain PUT: %s" % chain_puts())
    page.wait_for_function("() => { var r = document.querySelector('#__flexrig_remote').shadowRoot; var b = r.querySelector(\"[data-slot='8']\"); return b && b.textContent === 'Tri Fuzz' && r.querySelector(\"[data-k='Sustain']\"); }", timeout=5000)
    ok(True, "W36 1.5 s later the chain is read again: slot 8 shows Tri Fuzz with its values")
    rslot(page, 2)
    page.wait_for_selector("#frr [data-k='Type']", timeout=5000)
    ok(page.locator("#frr [data-add]").count() == 0 and page.locator("#frr [data-a='rm']").is_visible(), "W36 a full slot offers 빼기, no block list")
    # a model is the Type list
    page.locator("#frr [data-k='Type'] select").select_option("2")
    page.wait_for_timeout(600)
    ok(st["objs"]["Amp"]["props"]["Type"] == 2 and page.locator("#frr [data-k='Type'] select").input_value() == "2", "W36 picking Jimmy OD puts Type 2 and reads the block again")
    # names with a quote go to their own path
    rslot(page, 9)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    page.locator("#frr [data-add]", has_text="Sher'ff").click()
    page.wait_for_function("() => { var r = document.querySelector('#__flexrig_remote').shadowRoot; return r.querySelector(\"[data-k='Drive']\"); }", timeout=5000)
    ok(any(x[1] == "/api/v1/object-properties/Evil/Engine/Patch/Sher'ff" for x in st["log"]), "W36 Sher'ff is read from /Evil/Engine/Patch/Sher'ff")
    # a slot that filled on the device meanwhile takes nothing
    rslot(page, 10)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    st["chain"][9] = 3
    dev_make(st, 10)
    n0 = len(chain_puts())
    page.locator("#frr [data-add]", has_text="Tri Fuzz").click()
    page.wait_for_timeout(800)
    ok(len(chain_puts()) == n0 and "비어 있지 않음" in page.locator("#frr-st").inner_text(), "W36 a slot filled on the device meanwhile takes nothing: %s" % page.locator("#frr-st").inner_text())
    # remove: asks, then the empty number
    rslot(page, 8)
    page.wait_for_selector("#frr [data-a='rm']", timeout=5000)
    page.once("dialog", lambda d: d.dismiss())
    page.locator("#frr [data-a='rm']").click()
    page.wait_for_timeout(300)
    n0 = len(chain_puts())
    ok(n0 == 2, "W36 a cancelled 빼기 sends nothing")
    page.once("dialog", lambda d: d.accept())
    page.locator("#frr [data-a='rm']").click()
    page.wait_for_function("() => { var b = document.querySelector('#__flexrig_remote').shadowRoot.querySelector(\"[data-slot='8']\"); return b && b.textContent === '+'; }", timeout=5000)
    ok(chain_puts()[n0:] == [{"ModuleType8": 0}], "W36 빼기 puts the empty slot number in slot 8: %s" % chain_puts()[n0:])
    blocked = page.evaluate("""() => { var a = window.__flexrigRemote.api;
      function t(p) { return p.then(function () { return 'sent'; }, function () { return 'blocked'; }); }
      return Promise.all([t(a.put('/Evil/Engine/Patch/Chain', {Routing: 'P'})), t(a.put('/Evil/Engine/Patch/Chain', {ModuleType8: 7})),
        t(a.put('/Evil/Engine/Patch/Chain', {ModuleType15: 8})), t(a.put('/Evil/Engine/Patch/Chain', {ModuleType8: 8, ModuleType9: 8})), t(a.put('/Evil/Engine/Patch/Rig', {Tempo: 0.5}))]); }""")
    ok(blocked == ["blocked"] * 5, "W36 the chain takes one known slot and block only, never ReValver Amp 2, routing or the rig object: %s" % blocked)
    ok(not errs, "W36 no page errors (blocks): %s" % errs[:3])
    ctx.close()

    # a song rig: the empty slot says where blocks go in, no list
    st = dev_state()
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx)
    rslot(page, 8)
    page.wait_for_timeout(300)
    # v0.25.0 the add sheet's reason is whyNot('edit'): '곡 Rig는 읽기만 · 바꾸려면 복사본에서'
    ok(page.locator("#frr [data-add]").count() == 0 and "복사본에서" in page.locator("#frr-pn").inner_text() and page.locator("#frr [data-slot='2']").count() == 1,
       "W36 on a song rig an empty slot shows no block list")
    rslot(page, 2)
    page.wait_for_selector("#frr [data-k='Type']", timeout=5000)
    ok(page.locator("#frr [data-a='rm']").is_disabled() and page.locator("#frr [data-k='Type'] select").is_disabled() and not dev_writes(st),
       "W36 on a song rig 빼기 and the model list are off")
    ctx.close()


def w36_web(browser, kw):
    """v0.20.0 Task 4: the manual's #remote page sets the remote up (Userscripts in four steps, daily use, a folded
    bookmark for a phone without the extension, safety); the Wi-Fi probe and its bookmarks are gone."""
    import urllib.parse as up
    import importlib.util
    spec = importlib.util.spec_from_file_location("flexbuild36w", os.path.join(ROOT, "tools", "build.py"))
    B = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(B)
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL + "#remote")
    page.wait_for_timeout(200)
    vt = page.inner_text("#view")
    ok("폰 리모컨" in page.inner_text("#view > h2"), "W36 #remote is titled 폰 리모컨")
    steps = ["App Store", "Safari", "설치 링크", "허용"]
    # v0.24.1 the setup card is no longer first (앱 안에서 열었을 때 and 새 판 come before it): the order is the card's own
    sv = page.locator("#view .card", has=page.locator("h3", has_text="한 번만: 설정")).inner_text()
    pos = [sv.find(x) for x in steps]
    ok(all(p >= 0 for p in pos) and pos == sorted(pos) and "Userscripts" in vt, "W36 the setup has four steps in order: %s" % pos)
    ok(page.locator("#view a[href='%s']" % B.REMOTE_URL).count() == 1 and B.REMOTE_URL.endswith("/web/flexrig.user.js"),
       "W36 the install link is the userscript on GitHub Pages")
    ok(all(x in vt for x in ("headrushflexprime.local/api/v1", "즐겨찾기", "복사본 만들기", "TST-", "곡 Rig")),
       "W36 daily use (the light address as a favourite) and the TST copy rule are on the page")
    daily = page.locator("#view .card", has_text="매일 쓰기").locator("li").all_inner_texts()
    ok(len(daily) >= 2 and "리모컨" in daily[1] and "headrushflexprime.local" in daily[1] and "단추" in daily[1],
       "W36 daily step 2 says where the 리모컨 button is when the light address shows nothing: %r" % (daily[1:2],))
    ok("IP 주소" in vt and "책갈피" in vt[vt.find("IP 주소") - 80:vt.find("IP 주소") + 120],
       "W36 the page says that by IP address only the bookmark works")
    ok("http://headrushflexprime.local/api/v1" in vt and "https" in vt,
       "W36 the page gives the address with http:// and says Safari may try https first")
    html = page.inner_html("#view")
    ok("점검 시작" not in vt and "TST-PROBE" not in html and "flexrig-probe" not in html and page.locator("#remlong").count() == 0,
       "W36 nothing of the Wi-Fi probe is left on the page")
    det = page.locator("#view details.rembm")
    ok(det.count() == 1 and not det.evaluate("d => d.open"), "W36 the bookmark way is folded")
    short = page.input_value("#remshort")
    ok(short.startswith("javascript:") and ("flexrig.user.js?v=" + B.VERSION) in up.unquote(short) and all(ord(c) < 128 for c in short) and "#" not in short,
       "W36 the bookmark is an ASCII javascript: URL that loads flexrig.user.js?v=%s" % B.VERSION)
    ok(page.evaluate("c => { try { new Function(c); return true; } catch (e) { return e.message; } }", up.unquote(short[11:])) is True,
       "W36 the bookmark decodes to valid JavaScript")
    js = "/* head */\nvar a = '100% #1 한글 \\'q\\' \"w\"';\n  // note: 50% off #x\nwindow.__bmk = a + '|' + (1 + 1); // tail"
    bm = B.bookmarklet(js)
    page.evaluate(up.unquote(bm[11:]))
    ok(bm.startswith("javascript:") and all(ord(c) < 128 for c in bm) and "#" not in bm and "\n" not in bm and " " not in bm
       and page.evaluate("window.__bmk") == "100% #1 한글 'q' \"w\"|2",
       "W36 bookmark encoding round trip: %%, #, Korean, quotes, comment lines (%r)" % page.evaluate("window.__bmk"))
    page.locator("#view details.rembm > summary").click()
    page.click("[data-remcopy=short]")
    page.wait_for_timeout(200)
    ok(page.inner_text("#remmsg-short").strip() != "", "W36 the bookmark copy button answers (%r)" % page.inner_text("#remmsg-short"))
    go(page, "#rig")
    ok(page.locator("#view a[href='#remote']").count() == 1 and "폰 리모컨" in page.inner_text("#view"), "W36 the rig list links to 폰 리모컨")
    ok(not errs, "W36 no page errors on #remote: %s" % errs[:3])
    ctx.close()
    ok(not os.path.exists(os.path.join(ROOT, "web", "flexrig-probe.js")) and not hasattr(B, "probe_text"), "W36 the probe file and its build step are gone")

    # the bookmark on the official editor opens the panel at once (no button step), from the GitHub Pages file
    st = dev_state()
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    ctx.route(re.compile(r"^https://kshc11-art\.github\.io/investing/web/flexrig\.user\.js"),
              lambda route: route.fulfill(status=200, content_type="application/javascript; charset=utf-8", body=open(REMOTE_FILE, encoding="utf-8").read()))
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(DEV + "/")
    page.evaluate(up.unquote(short[11:]))
    page.wait_for_selector("#frr [data-slot='14']", state="attached", timeout=5000)  # v0.26.0 the first tab is 연주; the grid is read, on 편집
    ok(page.locator("#frr").is_visible() and not page.locator("#frr-open").is_visible(), "W36 the bookmark opens the panel over the editor")
    rmenu(page, "close")
    page.evaluate(up.unquote(short[11:]))
    page.wait_for_timeout(300)
    ok(page.locator("#frr").is_visible() and page.locator("#__flexrig_remote").count() == 1, "W36 the bookmark a second time opens the same panel again")
    ok(not errs and not dev_writes(st), "W36 the bookmark run writes nothing and throws nothing: %s" % errs[:3])
    ctx.close()


def w36_fix(browser, kw):
    """v0.20.0 review: only a read of the rig renews the 2 s rig check (writes do not), 저장 always checks, a rig
    changed on the device reloads the screen (다시 읽기 too), a 404 re-reads before a block type is set aside, and a
    request that hangs ends with the Wi-Fi message."""
    def opened(st, slot=5):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx)
        rslot(page, slot)
        page.wait_for_selector("#frr [data-k]", timeout=5000)
        page.wait_for_timeout(100)
        return ctx, page, errs

    def up(page, k):
        """A tap on +; once the lock is on, the button is off and the tap does nothing."""
        page.locator("#frr [data-k='%s'] [data-a='up']" % k).click(force=True, timeout=3000)

    puts = lambda st: [x for x in dev_writes(st) if x[0] == "PUT"]

    # 1. tapping every 300 ms while the device loads a song rig: the writes stop within the 2 s check, not never
    st = dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON"])
    ctx, page, errs = opened(st)
    page.wait_for_timeout(2100)
    n_sw = None
    for i in range(12):
        up(page, "Feedback")
        page.wait_for_timeout(300)
        if i == 1:
            st["rigs"]["loadedName"] = "LEMON"
            n_sw = len(puts(st))
    after = len(puts(st)) - n_sw
    ok(after <= 6 and "곡 Rig" in page.locator("#frr-lk").inner_text(),
       "W36 writes do not renew the rig check: after the device loads a song rig, %d of 10 taps still write (≤6)" % after)
    ctx.close()

    # 2. 저장 checks the rig every time, even right after a write
    st = dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON"])
    ctx, page, errs = opened(st)
    up(page, "Feedback")
    page.wait_for_timeout(300)
    st["rigs"]["loadedName"] = "LEMON"
    page.once("dialog", lambda d: d.accept())
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(500)
    ok(not [m for m, a in dev_methods(st) if m == "saveRig"] and "곡 Rig" in page.locator("#frr-lk").inner_text(),
       "W36 저장 right after a write reads the rig first and sends no saveRig to a song rig: %s" % dev_methods(st))
    ctx.close()

    # 3. TST-LEMON → TST-B on the device: the screen reloads with the new values before anything is written
    st = dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON", "TST-B"])
    ctx, page, errs = opened(st)
    page.wait_for_timeout(2100)
    st["rigs"]["loadedName"] = "TST-B"
    st["objs"]["AIR_Delay"]["props"]["Feedback"] = 0.5
    n0 = len(puts(st))
    up(page, "Feedback")
    page.wait_for_timeout(600)
    stl = page.locator("#frr-st").inner_text()
    ok(len(puts(st)) == n0 and "TST-B" in stl and "곡 Rig" not in stl and "50" in page.locator("#frr [data-k='Feedback'] output").inner_text(),
       "W36 a rig changed to another TST rig stops the tap and shows the new rig's values: %r" % stl)
    up(page, "Feedback")
    page.wait_for_timeout(500)
    ok(abs(st["objs"]["AIR_Delay"]["props"]["Feedback"] - 0.51) < 1e-6,
       "W36 the next tap steps from the device's value (0.50 → 0.51), not the old screen value: %.2f" % st["objs"]["AIR_Delay"]["props"]["Feedback"])
    st["objs"]["AIR_Delay"]["props"]["Mix"] = 0.2
    n0 = sum(1 for x in st["log"] if x[0] == "GET" and x[1].endswith("/Patch/Chain"))
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_timeout(500)
    ok(sum(1 for x in st["log"] if x[0] == "GET" and x[1].endswith("/Patch/Chain")) > n0 and "20" in page.locator("#frr [data-k='Mix'] output").inner_text(),
       "W36 다시 읽기 reads the chain and the open block again")
    ok(not errs, "W36 no page errors (rig changes): %s" % errs[:3])
    ctx.close()

    # 4. a 404 after the rig changed re-reads first and does not set the block type aside
    st = dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON"])
    ctx, page, errs = opened(st, slot=2)
    st["chain"][4] = 0
    del st["objs"]["AIR_Delay"]
    rslot(page, 5)
    page.wait_for_timeout(600)
    pn = page.locator("#frr-pn").inner_text()
    ok(page.locator("#frr [data-slot='5']").inner_text().strip() == "+" and "API에 이 블록이 없음" not in pn
       and page.locator("#frr [data-add]", has_text=re.compile(r"^AIR Delay$")).count() == 1,
       "W36 a 404 on a block the device took out re-reads: slot 5 is empty and AIR Delay stays in the add list: %r" % pn[:80])
    # a block type that has no object (Tri Fuzz here) still gets the message after the re-read
    st = dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON"], chain=[1, 2, 3, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
    del st["objs"]["Tri_Fuzz"]
    ctx2 = browser.new_context(**kw)
    mock_dev(ctx2, st)
    page2, errs2 = remote_open(ctx2)
    rslot(page2, 4)
    page2.wait_for_timeout(600)
    ok("API에 이 블록이 없음" in page2.locator("#frr-pn").inner_text(), "W36 a block still in its slot that answers 404 says the API has no such block")
    rslot(page2, 5)
    page2.wait_for_timeout(200)
    ok(page2.locator("#frr [data-add]", has_text=re.compile(r"^Tri Fuzz$")).count() == 0, "W36 that block type is left out of the add list")
    ctx2.close()
    ctx.close()

    # 5. a request that never answers ends after 8 s with the Wi-Fi message; the key can send again afterwards
    st = dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON"])
    ctx, page, errs = opened(st)
    page.evaluate("""() => { var f = window.__fetch1 = window.fetch; window.fetch = function (u, o) {
      if (o && o.method === 'PUT') return new Promise(function () {}); return f.apply(this, arguments); }; }""")
    up(page, "Feedback")
    page.wait_for_timeout(8600)
    stl = page.locator("#frr-st").inner_text()
    ok("연결 안 됨" in stl, "W36 a PUT that never answers ends after 8 s with the Wi-Fi message: %r" % stl)
    page.evaluate("() => { window.fetch = window.__fetch1; }")
    n0 = len(puts(st))
    up(page, "Feedback")
    page.wait_for_timeout(500)
    ok(len(puts(st)) == n0 + 1, "W36 after the timeout the same key sends again")
    ok(not errs, "W36 no page errors (404, timeout): %s" % errs[:3])
    ctx.close()


def w36_more(browser, kw):
    """v0.20.1: the review's small points. A failed write reads the device value back, 저장 waits for values still
    going out, a failed re-read after a chain change is not called a DSP shortage, a missing block list or empty name
    is said, keys typed in the panel stay in it, a second copy of the script does not mount a second panel, a number
    out of range says so, '?' and '#' in a block name reach the block, an unsaved rig says why copy is shut, the phone
    viewport stays after closing on a page that had none."""
    def opened(st, slot=5, path="/api/v1"):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx, path)
        if slot:
            rslot(page, slot)
            page.wait_for_selector("#frr [data-k]", timeout=5000)
            page.wait_for_timeout(100)
        return ctx, page, errs

    tst = lambda **k: dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON"], **k)
    stl = lambda page: page.locator("#frr-st").inner_text()

    # a write the device refuses: the row shows the device value again, the status says why
    st = tst()
    ctx, page, errs = opened(st)
    page.evaluate("""() => { var f = window.__f0 = window.fetch; window.fetch = function (u, o) {
      if (o && o.method === 'PUT') return Promise.resolve(new Response('{}', {status: 500})); return f.apply(this, arguments); }; }""")
    page.locator("#frr [data-k='Feedback'] [data-a='up']").click()
    page.wait_for_timeout(600)
    ok(page.locator("#frr [data-k='Feedback'] output").inner_text().strip() == "30" and "500" in stl(page),
       "W36 a refused write shows the device value again (30) and the error: %r %r" % (page.locator("#frr [data-k='Feedback'] output").inner_text(), stl(page)))
    page.evaluate("() => { window.fetch = window.__f0; }")
    ctx.close()

    # 저장 waits for the values still going out
    st = tst()
    ctx, page, errs = opened(st)
    page.evaluate("""() => { var f = window.fetch; window.fetch = function (u, o) { var a = arguments, t = this;
      if (o && o.method === 'PUT') return new Promise(function (r) { setTimeout(r, 400); }).then(function () { return f.apply(t, a); });
      return f.apply(this, arguments); }; }""")
    dev_set(page, "Mix", 600)
    page.wait_for_timeout(30)
    dev_set(page, "Mix", 700, True)
    page.once("dialog", lambda d: d.accept())
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(2000)
    puts_i = [i for i, x in enumerate(st["log"]) if x[0] == "PUT"]
    save_i = [i for i, x in enumerate(st["log"]) if x[0] == "POST" and x[1].endswith("/saveRig")]
    ok(save_i and puts_i and max(puts_i) < save_i[0] and abs(st["objs"]["AIR_Delay"]["props"]["Mix"] - 0.7) < 1e-6,
       "W36 저장 goes out after the last value (PUT %s, saveRig %s)" % (puts_i, save_i))
    ctx.close()

    # the chain is read again after a block goes in; if that read fails, the status says the read failed
    st = tst()
    ctx, page, errs = opened(st, slot=0)
    rslot(page, 8)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    page.evaluate("""() => { var f = window.fetch; window.fetch = function (u, o) {
      if (/Patch\\/Chain$/.test(String(u)) && o && o.method === 'PUT') window.__put = 1;
      else if (window.__put && /Patch\\/Chain$/.test(String(u))) return Promise.resolve(new Response('{}', {status: 500}));
      return f.apply(this, arguments); }; }""")
    page.locator("#frr [data-add]", has_text=re.compile(r"^Tri Fuzz$")).click()
    page.wait_for_timeout(2600)
    ok("DSP" not in stl(page) and "500" in stl(page), "W36 a failed read after putting a block in is not called a DSP shortage: %r" % stl(page))
    ctx.close()

    # no block list: the slots are shown by number and nothing can be put in or taken out
    st = tst()
    st["noblocks"] = True
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx, wait=False)
    page.wait_for_timeout(1000)
    chips = [x.strip() for x in page.locator("#frr [data-slot]").all_inner_texts()]
    ok(len(chips) == 14 and "+" not in chips and "블록 목록" in stl(page),
       "W36 without the block list the 14 slots still show (by number, no +) and the status says why: %s %r" % (chips[:3], stl(page)))
    ctx.close()
    # no empty name in the list: 빼기 says it cannot, nothing asked or sent
    st = tst(chain=[1, 2, 3, 4, 5, 6, 5, 0, 0, 0, 0, 0, 0, 0])
    st["types"] = ["Bypass Slot"] + DEV_TYPES[1:]
    ctx, page, errs = opened(st, slot=2)
    asked = []
    page.on("dialog", lambda d: (asked.append(d.message), d.dismiss()))
    page.locator("#frr [data-a='rm']").click()
    page.wait_for_timeout(300)
    ok(not asked and not dev_writes(st) and "빈 칸" in stl(page), "W36 with no empty name in the block list, 빼기 says it cannot: %r" % stl(page))
    ctx.close()

    # keys typed in the panel do not reach the page under it (the official editor's shortcuts)
    st = tst()
    ctx, page, errs = opened(st, slot=0)
    page.evaluate("() => { window.__keys = 0; ['keydown', 'keyup', 'keypress'].forEach(function (t) { document.addEventListener(t, function () { window.__keys++; }); }); }")
    rslot(page, 8)
    page.wait_for_selector("#frr-q", timeout=5000)
    page.locator("#frr-q").press_sequentially("tri")
    page.wait_for_timeout(100)
    vis = [b for b in page.locator("#frr [data-add]").all() if b.is_visible()]
    ok(page.evaluate("window.__keys") == 0 and [b.inner_text() for b in vis] == ["Tri Fuzz"],
       "W36 typing in the block search stays in the panel (%d key events reached the page)" % page.evaluate("window.__keys"))
    ctx.close()

    # a second copy of the script (the extension in another world, then the bookmark) opens the same panel
    st = tst()
    ctx, page, errs = opened(st, slot=0)
    rmenu(page, "close")
    page.evaluate("""(src) => { delete window.__flexrigRemote; var s = document.createElement('script'); s.setAttribute('data-flexrig-open', '');
      s.textContent = src; document.head.appendChild(s); }""", open(REMOTE_FILE, encoding="utf-8").read())
    page.wait_for_timeout(500)
    ok(page.evaluate("document.querySelectorAll('#__flexrig_remote').length") == 1 and page.locator("#frr").is_visible(),
       "W36 a second copy of the script opens the panel that is there, no second panel")
    ctx.close()

    # a number out of range on an exponential key says so; '?' and '#' in a block name reach the block
    st = tst()
    st["types"] = DEV_TYPES + ["Wah #1?"]
    st["chain"][7] = len(DEV_TYPES)
    dev_make(st, 8)
    ctx, page, errs = opened(st, slot=4)
    page.once("dialog", lambda d: d.accept("0"))
    page.locator("#frr [data-k='Rate'] [data-a='num']").click()
    page.wait_for_timeout(300)
    ok(not dev_writes(st) and "0.1" in stl(page) and "10" in stl(page), "W36 0 Hz on an exponential key (0.1~10 Hz) says the range, sends nothing: %r" % stl(page))
    rslot(page, 8)
    page.wait_for_timeout(500)
    ok(page.locator("#frr [data-k='Depth']").count() == 1 and any(x[1] == "/api/v1/object-properties/Evil/Engine/Patch/Wah_#1?" for x in st["log"]),
       "W36 a block named 'Wah #1?' is read from its own path: %r" % page.locator("#frr-pn").inner_text()[:60])
    ok(not errs, "W36 no page errors (small points): %s" % errs[:3])
    ctx.close()

    # a loaded rig that is not in the device's list yet (new, unsaved): the copy is shut and the line says why
    st = dev_state(names=["CLEAN-01", "YOU"])
    ctx, page, errs = opened(st, slot=0)
    lk = page.locator("#frr-lk").inner_text()
    ok("목록에 없음" in lk and page.locator("#frr [data-a='copy']").is_disabled(), "W36 an unsaved rig: copy shut, the line says it is not in the list: %r" % lk)
    ctx.close()

    # v0.20.1 review: 저장 saves only the rig the user confirmed, even if a read during the wait shows another TST rig
    st = dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON", "TST-B"])
    ctx, page, errs = opened(st)
    page.evaluate("""() => { var f = window.fetch; window.fetch = function (u, o) { var a = arguments, t = this;
      if (o && o.method === 'PUT') return new Promise(function (r) { setTimeout(r, 600); }).then(function () { return f.apply(t, a); });
      return f.apply(this, arguments); }; }""")
    dev_set(page, "Mix", 600, True)
    page.once("dialog", lambda d: d.accept())
    page.locator("#frr [data-a='save']").click()
    ok("저장 중" in stl(page), "W36 저장 says it is saving while values still go out: %r" % stl(page))
    st["rigs"]["loadedName"] = "TST-B"
    page.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_timeout(1500)
    ok(not [m for m, a in dev_methods(st) if m == "saveRig"] and "TST-LEMON" in stl(page),
       "W36 저장 confirmed for TST-LEMON does not save TST-B loaded meanwhile: %s %r" % (dev_methods(st), stl(page)))
    ctx.close()

    # number entry: a linear key out of range (150, 101 on 0~100) and a position-only key (120 %) say the range
    st = tst()
    ctx, page, errs = opened(st)
    for x in ("150", "101"):
        page.once("dialog", lambda d, x=x: d.accept(x))
        page.locator("#frr [data-k='Feedback'] [data-a='num']").click()
        page.wait_for_timeout(250)
        ok(not dev_writes(st) and "범위 밖" in stl(page), "W36 %s on Feedback (0~100) says the range, sends nothing: %r" % (x, stl(page)))
    rslot(page, 4)
    page.wait_for_selector("#frr [data-k='Width']", timeout=5000)
    page.once("dialog", lambda d: d.accept("120"))
    page.locator("#frr [data-k='Width'] [data-a='num']").click()
    page.wait_for_timeout(250)
    ok(not dev_writes(st) and "0~100%" in stl(page), "W36 120 on a position-only key says 0~100%%: %r" % stl(page))
    # a model the device refuses: the list shows the device's model again
    rslot(page, 2)
    page.wait_for_selector("#frr [data-k='Type'] select", timeout=5000)
    page.evaluate("""() => { var f = window.fetch; window.fetch = function (u, o) {
      if (o && o.method === 'PUT') return Promise.resolve(new Response('{}', {status: 500})); return f.apply(this, arguments); }; }""")
    page.locator("#frr [data-k='Type'] select").select_option("2")
    page.wait_for_timeout(600)
    ok(page.locator("#frr [data-k='Type'] select").input_value() == "1" and st["objs"]["Amp"]["props"]["Type"] == 1,
       "W36 a refused model shows the device's model again (Brit 800)")
    ctx.close()

    # a block list that answers but is empty: slots by number; a numbered slot opens nothing and writes nothing
    st = tst()
    st["types"] = []
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx)
    rslot(page, 2)
    page.wait_for_timeout(300)
    ok(page.locator("#frr [data-slot='2']").inner_text().strip() == "#2" and "열 수 없음" in page.locator("#frr-pn").inner_text()
       and page.locator("#frr [data-k], #frr [data-a='rm'], #frr [data-add]").count() == 0 and not dev_writes(st) and "블록 목록" in stl(page),
       "W36 an empty block list: slot '#2' opens nothing, no 빼기, nothing written")
    ctx.close()

    # a second copy while the panel is open, and one without the bookmark's mark while it is closed: still one panel
    st = tst()
    ctx, page, errs = opened(st, slot=0)
    src = open(REMOTE_FILE, encoding="utf-8").read()
    add = """(a) => { delete window.__flexrigRemote; var s = document.createElement('script'); if (a[1]) s.setAttribute('data-flexrig-open', '');
      s.textContent = a[0]; document.head.appendChild(s); }"""
    page.evaluate(add, [src, True])
    page.wait_for_timeout(300)
    n1, open1 = page.evaluate("document.querySelectorAll('#__flexrig_remote').length"), page.locator("#frr").is_visible()
    rmenu(page, "close")
    page.evaluate(add, [src, False])
    page.wait_for_timeout(300)
    ok(n1 == 1 and open1 and page.evaluate("document.querySelectorAll('#__flexrig_remote').length") == 1 and not page.locator("#frr").is_visible(),
       "W36 a second copy keeps one panel: open stays open, closed stays closed without the bookmark's mark")
    ctx.close()

    # on a page with no viewport tag of its own, the phone width stays after closing (WebKit does not go back anyway)
    st = tst()
    ctx, page, errs = opened(st, slot=0)
    rmenu(page, "close")
    ok(page.evaluate("(document.querySelector('meta[name=viewport]') || {}).content || ''").startswith("width=device-width"),
       "W36 after closing on /api/v1 the phone-width viewport stays")
    ctx.close()


def w36(browser, kw):
    """v0.20.0: the iPhone remote (web/flexrig.user.js, 22 doc 3.2) against a mock Flex Prime that keeps state."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("flexbuild36", os.path.join(ROOT, "tools", "build.py"))
    B = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(B)
    src = open(REMOTE_FILE, encoding="utf-8").read()
    head = src.split("// ==/UserScript==")[0]
    ok(src.startswith("// ==UserScript==") and re.search(r"^// @match\s+http://headrushflexprime\.local/\*$", head, re.M)
       and re.search(r"^// @version\s+%s$" % re.escape(B.VERSION), head, re.M) and "var RV = '%s';" % B.VERSION in src,
       "W36 the file is a userscript for the device address with this build's version (%s)" % B.VERSION)
    ok(all(ord(c) < 128 for c in head), "W36 the userscript header is ASCII")
    ok(re.search(r"^// @match\s+https://headrushflexprime\.local/\*$", head, re.M),
       "W36 the userscript also matches https (Safari 18.2 tries https first on a .local name, S170)")
    meta = open(os.path.join(ROOT, "web", "flexrig.meta.js"), encoding="utf-8").read()
    ok(meta == head + "// ==/UserScript==\n" and "flexrig.meta.js" in head and re.search(r"^// @downloadURL\s+%s$" % re.escape(B.REMOTE_URL), head, re.M),
       "W36 the update file is the same header (@updateURL .meta.js, @downloadURL the script)")

    # read: rig, device, 14 slots, values in screen units, no writes
    st = dev_state()
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx)
    stl = page.locator("#frr-st").inner_text()
    ok("LEMON" in stl and "FLEX" in stl and "ms" in stl and page.locator("#frr i").count() == 0,
       "W36 the status line shows the rig, the device (as text) and the answer time: %r" % stl)
    ok(page.evaluate("window.__flexrigRemote && window.__flexrigRemote.version") == B.VERSION, "W36 the remote reports its version")
    chips = [page.locator("#frr [data-slot='%d']" % i).inner_text().strip() for i in range(1, 15)]
    ok(chips[:7] == ["Noise Gate", "Amp", "Cab", "Multi Chorus", "AIR Delay", "AIR Reverb", "AIR Delay 2"] and chips[7:] == ["+"] * 7,
       "W36 14 slots with block names, the second copy as '<name> 2', empty slots as +: %s" % chips)

    def open_slot(n):
        rslot(page, n)
        page.wait_for_selector("#frr [data-k]", timeout=5000)
        page.wait_for_timeout(100)

    def row(k):
        return page.locator("#frr [data-k='%s']" % k).inner_text()

    open_slot(5)
    ok("381 ms" in row("Delay") and "30" in row("Feedback"), "W36 AIR Delay: Delay 0.095 on 1~4000 ms reads 381 ms: %r" % row("Delay"))
    ok("원음과 효과음의 비율" in row("Mix"), "W36 a key shows its Korean meaning from the glossary: %r" % row("Mix"))
    ok(page.locator("#frr-pn").inner_text().count("켜짐") >= 1, "W36 the block's On state shows as 켜짐")
    open_slot(4)
    ok("1.00 Hz" in row("Rate"), "W36 Multi Chorus Rate (exponential 0.1~10, 0.5) reads 1.00 Hz: %r" % row("Rate"))
    ok("꺼짐" in page.locator("#frr-pn").inner_text(), "W36 a block that is off shows 꺼짐")
    open_slot(6)
    ok("1.1 s" in row("Time"), "W36 AIR Reverb Time (reverb curve, 0.3) reads 1.1 s: %r" % row("Time"))
    open_slot(2)
    ok(page.locator("#frr [data-k='Type'] select").input_value() == "1" and "Brit 800" in row("Type") and "Jimmy OD" in row("Type"),
       "W36 Amp Type is a list of model names with the device's choice selected")
    ok("꺼짐" in row("Bright") and "30" in row("GainA"), "W36 Amp Bright reads as off, GainA as 30: %r %r" % (row("Bright"), row("GainA")))
    ok(page.locator("#frr [data-k='PresetName']").count() == 0, "W36 the block's preset name is not a value row")
    open_slot(1)
    ok("50%" in row("Release") and "ms" not in row("Release") and "-40.0 dB" in row("Threshold"),
       "W36 an unknown curve shows position only (Release %r), a linear dB key its value (%r)" % (row("Release"), row("Threshold")))
    open_slot(7)
    ok(any(x[1] == "/api/v1/object-properties/Evil/Engine/Patch/AIR_Delay_2" for x in st["log"]),
       "W36 the second AIR Delay is read from AIR_Delay_2")
    ok(not dev_writes(st), "W36 reading sends no PUT or POST: %s" % dev_writes(st)[:3])

    # curves: screen value <-> 0~1 within one grid step, unknown curves give nothing
    rt = page.evaluate("""() => { var R = window.__flexrigRemote, out = [];
      function m(lo, hi, g, a) { return {type: 'number', minimum: lo, maximum: hi, 'x-options': {grid: g, normalizeAlgo: a}}; }
      [[m(1, 4000, 1, 0), 0.095], [m(0, 100, 1, 5), 0.5], [m(0.1, 10, 0.01, 6), 0.73], [m(0.45, 100, 0.1, 10), 0.6], [m(20, 2000, 1, 6), 0.2]].forEach(function (c) {
        var d = R.toDisp(c[0], c[1]); out.push(Math.abs(R.toDisp(c[0], R.toNorm(c[0], d)) - d) <= c[0]['x-options'].grid + 1e-9); });
      out.push(R.toDisp(m(0.45, 100, 0.1, 10), 0.995) === Infinity);
      out.push(R.toDisp(m(0, 10, 0.1, 6), 0.5) === null && R.toNorm(m(0, 10, 0.1, 6), 5) === null);
      out.push(R.toDisp(m(1, 500, 1, 7), 0.5) === null);
      out.push(Math.abs(R.toNorm(m(1, 4000, 1, 0), 381) - 0.0950237) < 1e-4);
      return out; }""")
    ok(all(x is True for x in rt), "W36 curves 0/5/6/10 go there and back within one step; exp from 0 and unknown curves give null: %s" % rt)

    # coming back to the page reads again (a change made on the device shows)
    st["chain"][7] = 8
    dev_make(st, 8)
    page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_function("() => { var b = document.querySelector('#__flexrig_remote'); b = b && (b.shadowRoot || b).querySelector(\"[data-slot='8']\"); return b && b.textContent.indexOf('Tri Fuzz') >= 0; }", timeout=5000)
    ok(True, "W36 back on the page, the chain is read again")
    ok(not errs, "W36 no page errors: %s" % errs[:3])
    ctx.close()

    # device answers: Remote off (403), PIN on (401)
    for code, word in ((403, "HeadRush Remote"), (401, "PIN")):
        st = dev_state()
        st["status"] = code
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx, wait=False)
        page.wait_for_function("w => { var b = document.querySelector('#__flexrig_remote'); b = b && (b.shadowRoot || b).querySelector('#frr-st'); return b && b.textContent.indexOf(w) >= 0; }", arg=word, timeout=5000)
        ok(not dev_writes(st) and not errs, "W36 a %d answer says '%s' and writes nothing" % (code, word))
        ctx.close()

    # over the official editor: a button, not the panel; the editor stays
    st = dev_state()
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx, "/", wait=False)
    page.wait_for_selector("#frr-open", timeout=5000)
    ok(page.locator("#frr").count() == 0 or not page.locator("#frr").is_visible(), "W36 on the official editor the remote waits behind a button")
    page.locator("#frr-open").click()
    page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
    ok("/api/v1" in page.locator("#frr").inner_text() and page.locator("#app").inner_text() == "Mock Editor",
       "W36 opened over the editor it points to the light address and leaves the editor in place")
    ok(page.evaluate("Object.keys(window).filter(function (k) { return /flexrig/i.test(k); })") == ["__flexrigRemote"],
       "W36 one global name only")
    ok(not errs, "W36 no page errors on the editor: %s" % errs[:3])
    ctx.close()
    w36_write(browser, kw)
    w36_blocks(browser, kw)
    w36_web(browser, kw)
    w36_fix(browser, kw)
    w36_more(browser, kw)
    w36_dev(browser, kw)
    w36_name(browser, kw)
    w36_name2(browser, kw)


def dev_state_real(rig, names):
    """dev_state with /Evil/API/Rigs in the device's own shape (H-16): RigNames/AllRigNames sorted, RigIds/AllRigIds in
    the same order, colours, loadedID a uuid string, product HG12."""
    st = dev_state(rig=rig)
    names = sorted(names, key=lambda x: x.lower())
    ids = ["00000000-0000-4000-8000-%012d" % (i + 1) for i in range(len(names))]
    st["rigs"] = {"AllRigColors": [2] * len(names), "AllRigIds": list(ids), "AllRigNames": list(names), "RigColors": [2] * len(names),
                  "RigIds": list(ids), "RigNames": list(names), "dirty": False, "loadedID": ids[names.index(rig)], "loadedName": rig, "product": "HG12"}
    return st


def w36_name(browser, kw):
    """v0.22.0 names: the copy asks for its name (TST- added, ASCII 20 after it, not a name in the list); on a TST rig
    '새 이름으로 저장' keeps the rig as a new TST- rig (values first, then saveRigAs), 저장 still overwrites the open one;
    the rig list in the device's own shape (RigNames, RigIds, uuid loadedID) works."""
    st = dev_state_real("Vibrato Surf Vibes", ["Classic 90 Lead", "Hot Fuzz Pie", "TST-Classic 90 Lead", "Vibrato Surf Vibes", "YOU"])
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx)
    ok("Vibrato Surf Vibes" in page.locator("#frr-st").inner_text() and page.locator("#frr [data-a='copy']").is_enabled(),
       "W36 the device's own rig list shape is read: copy is open on a song rig")
    seen = []
    page.once("dialog", lambda d: (seen.append((d.type, d.default_value, d.message)), d.dismiss()))
    page.locator("#frr [data-a='copy']").click()
    page.wait_for_timeout(300)
    ok(seen and seen[0][0] == "prompt" and seen[0][1] == "TST-Vibrato Surf Vibes" and "곡 Rig는 그대로" in seen[0][2] and not dev_methods(st),
       "W36 the copy asks for a name with TST-<rig> filled in; cancel sends nothing: %s" % seen)

    def named(btn, text):
        page.once("dialog", lambda d: d.accept(text))
        # v0.25.0 새 이름으로 저장 is in the menu
        rmenu(page, btn) if btn == "saveas" else page.locator("#frr [data-a='%s']" % btn).click()
        page.wait_for_timeout(500)
        return page.locator("#frr-st").inner_text()

    for bad, why in (("리드", "영문"), ("", "비어"), ("   ", "비어"), ("TST-Classic 90 Lead", "이미 있는"), ("tst-classic 90 lead", "이미 있는"), ("A" * 21, "20자")):
        msg = named("copy", bad)
        ok(not dev_methods(st) and why in msg, "W36 copy name %r is refused (%s): %r" % (bad, why, msg))
    msg = named("copy", "  Surf Lead ")
    ok(dev_methods(st) == [("saveRigAs", ["TST-Surf Lead", -1])] and st["rigs"]["loadedName"] == "TST-Surf Lead" and "TST-Surf Lead" in st["rigs"]["RigNames"],
       "W36 a name without TST- gets it, spaces trimmed: %s" % dev_methods(st))
    rmenu(page)  # v0.25.0 새 이름으로 저장 and the line about 저장 are in the menu
    page.wait_for_selector("#frr [data-a='saveas']", timeout=5000)
    sv = page.locator("#frr-sv").inner_text()
    ok(page.locator("#frr [data-a='save']").is_visible() and "덮어" in sv and "새 이름으로 저장" in sv,
       "W36 on a TST rig the line says 저장 overwrites this rig, beside 새 이름으로 저장: %r" % sv)
    rslot(page, 5)
    page.wait_for_selector("#frr [data-k='Mix']", timeout=5000)
    dev_set(page, "Mix", 900, release=True)
    seen.clear()
    page.once("dialog", lambda d: (seen.append(d.default_value), d.dismiss()))
    rmenu(page, "saveas")  # v0.25.0 in the menu
    page.wait_for_timeout(300)
    ok(seen == ["TST-Surf Lead-2"] and [m for m, a in dev_methods(st)].count("saveRigAs") == 1,
       "W36 새 이름으로 저장 offers TST-<name>-2; cancel sends nothing: %s" % seen)
    rslot(page, 5)  # v0.25.0 the menu took the place of the block sheet (one sheet at a time)
    page.wait_for_selector("#frr [data-k='Mix']", timeout=5000)
    dev_set(page, "Mix", 800, release=True)
    msg = named("saveas", "TST-Surf Lead B")
    log = [(x[0], x[1]) for x in st["log"] if x[0] in ("PUT", "POST")]
    last_put = max(i for i, x in enumerate(log) if x[0] == "PUT")
    sra = [i for i, x in enumerate(log) if x[1].endswith("/saveRigAs")]
    ok(dev_methods(st)[-1] == ("saveRigAs", ["TST-Surf Lead B", -1]) and sra[-1] > last_put and st["rigs"]["loadedName"] == "TST-Surf Lead B",
       "W36 새 이름으로 저장 sends the waiting value first, then saveRigAs to the new name: %s" % dev_methods(st)[-2:])
    ok("TST-Surf Lead B" in msg and "새 이름" in msg and page.locator("#frr [data-a='save']").is_visible(),
       "W36 after it the new rig is the open one and can be changed: %r" % msg)
    msg = named("saveas", "TST-Surf Lead")
    ok(dev_methods(st)[-1] == ("saveRigAs", ["TST-Surf Lead B", -1]) and "이미 있는" in msg,
       "W36 새 이름으로 저장 refuses a name in the list: %r" % msg)
    n0 = len(dev_methods(st))
    page.once("dialog", lambda d: d.accept())
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(500)
    ok(dev_methods(st)[n0:] == [("saveRig", [])], "W36 저장 still overwrites the open TST rig with one saveRig: %s" % dev_methods(st)[n0:])
    st["rigs"]["loadedName"] = "YOU"
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_timeout(500)
    ok(not page.locator("#frr-sv").is_visible() and page.locator("#frr [data-a='copy']").is_visible(),
       "W36 back on a song rig the save line is gone and copy is offered")
    ok(not errs, "W36 no page errors (names): %s" % errs[:3])
    page.goto(URL + "#remote")
    page.wait_for_timeout(200)
    daily = page.locator("#view .card", has_text="매일 쓰기").inner_text()
    safe = page.locator("#view .card", has_text="안전").inner_text()
    ok("이름" in daily[daily.find("복사본 만들기"):] and "덮어" in daily and "새 이름으로 저장" in daily and "이미 있는 이름" in safe,
       "W36 the manual says the copy asks for a name, 저장 overwrites the TST rig, 새 이름으로 저장 keeps it, a taken name is refused")
    ctx.close()


def w36_name2(browser, kw):
    """v0.22.0 review: 새 이름으로 저장 checks the fresh list after the wait (none read → nothing sent, a name taken in
    the meantime → nothing sent, copy too), sends after the value the device is still answering, stays usable when the
    device keeps the open rig, stops when the rig changed; default name from TST-2024; file-system characters refused."""
    names = ["Classic 90 Lead", "TST-2024", "TST-Classic 90 Lead", "TST-Surf Lead", "Vibrato Surf Vibes", "YOU"]

    def opened(rig="TST-Surf Lead", **opt):
        st = dev_state_real(rig, names)
        st.update(opt)
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx)
        return st, ctx, page, errs

    def ask(page, btn, text, before=None):
        seen = []

        def h(d):
            seen.append((d.default_value, d.message))
            if before:
                before()
            d.accept(text)
        page.once("dialog", h)
        # v0.25.0 새 이름으로 저장 is in the menu
        rmenu(page, btn) if btn == "saveas" else page.locator("#frr [data-a='%s']" % btn).click()
        page.wait_for_timeout(600)
        return seen, page.locator("#frr-st").inner_text()

    def sra(st):
        return [a for m, a in dev_methods(st) if m == "saveRigAs"]

    # the list cannot be read after the wait: nothing is sent
    st, ctx, page, errs = opened()
    def nolist():
        for k in ("RigNames", "AllRigNames"):
            st["rigs"].pop(k, None)
    seen, msg = ask(page, "saveas", "TST-New", nolist)
    ok(not sra(st) and "Rig 목록" in msg, "W36 새 이름으로 저장 sends nothing when the fresh rig list cannot be read: %r %s" % (msg, sra(st)))
    ok(seen and "영문·숫자 20자" in seen[0][1] and "그대로" not in seen[0][1], "W36 the save-as question names the rule and claims nothing about the old rig: %r" % (seen[:1],))
    ctx.close()
    # a name taken while the question was open: nothing is sent (save-as and copy)
    st, ctx, page, errs = opened()
    def take(n):
        def f():
            for k in ("RigNames", "AllRigNames"):
                st["rigs"][k] = sorted(st["rigs"][k] + [n], key=lambda x: x.lower())
        return f
    seen, msg = ask(page, "saveas", "TST-Fresh", take("TST-Fresh"))
    ok(not sra(st) and "이미 있는" in msg, "W36 새 이름으로 저장 checks the name again after the wait: %r" % msg)
    ctx.close()
    st, ctx, page, errs = opened("Vibrato Surf Vibes")
    seen, msg = ask(page, "copy", "TST-Copy", take("TST-Copy"))
    ok(not sra(st) and "이미 있는" in msg and "영문·숫자 20자" in seen[0][1], "W36 the copy checks the name again on the fresh list: %r" % msg)
    ctx.close()
    # the value the device is still answering goes first
    st, ctx, page, errs = opened(hold_put=True)
    rslot(page, 5)
    page.wait_for_selector("#frr [data-k='Mix']", timeout=5000)
    dev_set(page, "Mix", 700, release=True)
    page.wait_for_timeout(300)
    held = len(st.get("held", []))
    seen, msg = ask(page, "saveas", "TST-Held")
    early = list(sra(st))
    st["hold_put"] = False
    for r in st.pop("held", []):
        st["_handle"](r)
    page.wait_for_timeout(800)
    ok(held >= 1 and not early and sra(st) == [["TST-Held", -1]] and st["objs"]["AIR_Delay"]["props"]["Mix"] == 0.7,
       "W36 새 이름으로 저장 waits for the value the device has not answered, then saves: held %d, early %s, %s" % (held, early, sra(st)))
    ctx.close()
    # the device keeps the open rig: still usable, says so
    st, ctx, page, errs = opened(stay=True)
    seen, msg = ask(page, "saveas", "TST-Stay")
    ok(sra(st) == [["TST-Stay", -1]] and page.locator("#frr [data-a='save']").is_visible() and "열리지 않음" in msg and "목록에 있음" in msg,
       "W36 when the device keeps the open rig the remote stays usable and says the new rig did not open: %r" % msg)
    ctx.close()
    st, ctx, page, errs = opened("Vibrato Surf Vibes", stay=True)
    seen, msg = ask(page, "copy", "TST-Stay Copy")
    ok(sra(st) == [["TST-Stay Copy", -1]] and "열리지 않음" in msg and "목록에 있음" in msg and "이름이 다름" not in page.locator("#frr").inner_text(),
       "W36 a copy the device did not open says so (not 'name differs'): %r" % msg)
    ctx.close()
    # the rig changed while the question was open: nothing is sent
    st, ctx, page, errs = opened()
    def other():
        st["rigs"]["loadedName"] = "TST-Classic 90 Lead"
    seen, msg = ask(page, "saveas", "TST-Other", other)
    ok(not sra(st) and "바뀜" in msg, "W36 새 이름으로 저장 stops when the device loaded another rig: %r" % msg)
    ctx.close()
    # default name and characters
    st, ctx, page, errs = opened("TST-2024")
    page.once("dialog", lambda d: (seen.append(d.default_value), d.dismiss()))
    seen = []
    rmenu(page, "saveas")  # v0.25.0 in the menu
    page.wait_for_timeout(300)
    ok(seen == ["TST-2024-2"], "W36 on TST-2024 the next name is TST-2024-2: %s" % seen)
    seen, msg = ask(page, "saveas", "a/b")
    ok(not sra(st) and "/" in msg, "W36 a name with / is refused: %r" % msg)
    ok(not st.get("dup"), "W36 saveRigAs never got a name already in the list: %s" % st.get("dup"))
    ctx.close()


def w36_dev(browser, kw):
    """v0.20.2 first device run (H-16, iPhone Safari + Userscripts, Flex Prime): /api/v1 itself answers 404 JSON and
    the remote runs there; Tri Fuzz lists SltPhase and SltPhaseR before its own keys and the remote files them with
    the block's common settings (Advanced Block Edit); the setup page names Safari's page menu as the ≡ button."""
    ctx = browser.new_context(**kw)
    st = dev_state(rig="Hot Fuzz Pie", chain=[0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
    mock_dev(ctx, st)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    resp = page.goto(DEV + "/api/v1")
    ok(resp.status == 404 and '"Not found"' in page.inner_text("body"),
       "W36 the mock answers /api/v1 with the device's 404 JSON: %s" % resp.status)
    page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
    rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
    page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
    ok("Hot Fuzz Pie" in page.locator("#frr-st").inner_text(), "W36 the remote reads the rig on the 404 page")
    rslot(page, 2)
    page.wait_for_selector("#frr [data-k='Sustain']", timeout=5000)
    order = page.evaluate("""() => Array.from(document.querySelector('#__flexrig_remote').shadowRoot
        .querySelectorAll('#frr-pn [data-k], #frr-pn h3')).map(e => e.tagName === 'H3' ? '#' + e.textContent : e.dataset.k)""")
    h = order.index("#블록 공통") if "#블록 공통" in order else -1
    ok(h > order.index("Sustain") and all(order.index(k) > h for k in ("SltPhase", "SltPhaseR", "SltMix", "SltEQOn", "PreGain", "PostGain")),
       "W36 Slt keys and Pre/PostGain sit under 블록 공통, below the block's own keys: %s" % order)
    ok("위상" in page.locator("#frr [data-k='SltPhase']").inner_text() and "Block Mix" in page.locator("#frr [data-k='SltMix']").inner_text(),
       "W36 SltPhase and SltMix show their Korean meanings: %r" % page.locator("#frr [data-k='SltPhase']").inner_text())
    ok(not errs, "W36 no page errors on the 404 page: %s" % errs[:3])
    page.goto(URL + "#remote")
    page.wait_for_timeout(200)
    setup = page.locator("#view .card", has_text="한 번만").inner_text()
    ok("가가" not in setup.replace("가가로 보이는 Safari도 있음", "") and setup.count("≡") >= 2 and "확장 프로그램 관리" in setup,
       "W36 the setup names Safari's page menu as the ≡ button beside the address (가가 only as another look): %r" % setup[:200])
    ok("설정 → (앱 →) Safari → 확장 프로그램" in setup,
       "W36 the setup keeps the Settings path for both older and newer iOS: %r" % setup[:300])
    ctx.close()


FS_URL = "/api/v1/object-properties/Evil/Engine/FootSwitch"
FS_MODES = {1: {1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 1, 7: 2}, 2: {1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 0}, 3: {1: 1, 2: 1, 3: 1, 4: 2, 5: 1, 6: 1, 7: 1}}


def scene_state(rig="YOU", **kw):
    st = dev_state(rig)
    a = dict(scenes={1: "CLEAN", 2: "DRIVE", 3: "LEAD"}, last=1, modes=FS_MODES, dbl={2: 2}, presets={(2, 2): "Crunch"})
    a.update(kw)
    return dev_fs(st, **a)


def scene_open(browser, kw, st):
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx)
    return ctx, page, errs


def fs_puts(st):
    return [json.loads(x[2]) for x in st["log"] if x[0] == "PUT" and x[1] == FS_URL]


def scene_seg(page, slot):
    """The pressed button of a slot row in the scene table: 켬 / 끔 / 그대로 (or None)."""
    b = page.locator("#frr [data-ss='%d'] [data-a='sm'][aria-pressed='true']" % slot)
    return b.inner_text() if b.count() == 1 else None


def w38_read(browser, kw):
    """v0.23.0 scene panel, reading: scene switches as buttons with the current one marked, a scene's table (slot
    states, amp A/B, the preset it loads) read-only on a song rig, the scene line in a block panel, no writes."""
    st = scene_state()
    ctx, page, errs = scene_open(browser, kw, st)
    page.wait_for_selector("#frr [data-scene='1']", timeout=5000)
    sc = page.locator("#frr [data-scene]")
    # v0.25.0 a scene header shows A1 over CLEAN (and '지금'): its full name is the aria-label
    labels = [sc.nth(i).get_attribute("aria-label").replace(" (지금 Scene)", "").replace("Scene ", "", 1) for i in range(sc.count())]
    ok(labels == ["A1 CLEAN", "A2 DRIVE", "A3 LEAD"], "W38 scene switches only, bank and number with the switch text: %r" % labels)
    ok(page.locator("#frr [data-scene='2']").get_attribute("aria-current") == "true" and page.locator("#frr [data-scene='1']").get_attribute("aria-current") != "true",
       "W38 LastScene 1 marks A2 DRIVE as the scene now")
    ok(any(x[0] == "GET" and x[1] == FS_URL for x in st["log"]) and not dev_writes(st), "W38 the FootSwitch is read, nothing written")
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='4']", timeout=5000)
    pn = page.inner_text("#frr-pn")
    # v0.25.0 the reason line is whyNot('edit')
    ok("A1 CLEAN" in pn and "곡 Rig는 읽기만" in pn, "W38 a song rig's scene table is for looking (%r)" % pn[:120])
    ok(scene_seg(page, 4) == "끔" and scene_seg(page, 2) == "켬" and page.locator("#frr [data-ss='8']").count() == 0,
       "W38 A1 table: Multi Chorus off, Amp on, empty slots left out")
    ok(page.locator("#frr-pn button[data-a='sm']:not([disabled]), #frr-pn button[data-a='ab']:not([disabled]), #frr-pn [data-a='fire']").count() == 0,
       "W38 song rig: no enabled scene buttons, no 부르기")
    rscene(page, 2)
    page.wait_for_function("() => /A2 DRIVE/.test(document.getElementById('__flexrig_remote').shadowRoot.querySelector('#frr-pn').textContent)", timeout=5000)
    pn = page.inner_text("#frr-pn")
    ok("불러올 프리셋: Crunch" in page.inner_text("#frr [data-ss='2']") and scene_seg(page, 7) == "그대로", "W38 A2 table shows the Amp preset and a 그대로 slot (%r)" % pn[:200])
    ok(page.locator("#frr [data-ab] [data-a='ab'][aria-pressed='true']").inner_text() == "B", "W38 A2 amp side B")
    ok("그대로" in pn and "앞 Scene" in pn, "W38 the table explains 그대로 (follows the scene before)")
    ok(not dev_writes(st), "W38 looking at scenes writes nothing (%r)" % dev_writes(st))
    rslot(page, 4)
    page.wait_for_selector("#frr [data-k='Rate']", timeout=5000)
    bl = page.inner_text("#frr-pn")
    ok("Scene: A1 끔 · A2 켬 · A3 끔" in bl and "값은 모든 Scene에 같이 바뀜" in bl, "W38 the block panel's scene line (%r)" % [l for l in bl.splitlines() if "Scene" in l])
    ok(not errs, "W38 page errors: %s" % errs[:3])
    ctx.close()

    # slots counted from 1: the same table
    st = scene_state(base=1)
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='4']", timeout=5000)
    ok(scene_seg(page, 4) == "끔" and scene_seg(page, 5) == "끔" and scene_seg(page, 6) == "켬", "W38 slots counted from 1 map to the same blocks")
    ctx.close()

    # the slot names do not match the chain, there are none, or the states are text: look only
    for name, st in (("names off", scene_state(rig="TST-YOU", effects=lambda s: "Wah")), ("no names", scene_state(rig="TST-YOU", effects=False)),
                     ("text states", scene_state(rig="TST-YOU"))):
        if name == "text states":
            st["fs"]["props"]["Scene1_0_Mode"] = "On"
        ctx, page, errs = scene_open(browser, kw, st)
        rscene(page, 1)
        page.wait_for_function("() => /A1 CLEAN/.test(document.getElementById('__flexrig_remote').shadowRoot.querySelector('#frr-pn').textContent)", timeout=5000)
        pn = page.inner_text("#frr-pn")
        ok(("칸 대응 확인 못 함" in pn if name != "text states" else "형식" in pn) and page.locator("#frr-pn button[data-a='sm']:not([disabled])").count() == 0,
           "W38 %s: the table is read-only (%r)" % (name, pn[:120]))
        r = page.evaluate("() => window.__flexrigRemote.api.fs({Scene1_2_Mode: 2}).then(() => 'sent', e => e.message)")
        ok(r == "path" and not fs_puts(st), "W38 %s: a scene write is refused (%s)" % (name, r))
        ctx.close()

    # no FootSwitch object, no scene switch, a two-state scene
    st = dev_state("TST-YOU")
    ctx, page, errs = scene_open(browser, kw, st)
    ok(page.locator("#frr [data-scene]").count() == 0 and page.locator("#frr-sc").is_hidden() and page.locator("#frr [data-slot='2']").count() == 1,
       "W38 no FootSwitch object: no scene row, the chain as before")
    ok(not errs, "W38 no FootSwitch: page errors %s" % errs[:3])
    ctx.close()
    st = scene_state(rig="TST-YOU", scenes={})
    ctx, page, errs = scene_open(browser, kw, st)
    ok(page.locator("#frr [data-scene]").count() == 0 and "Scene 스위치 없음" in page.inner_text("#frr-sc"), "W38 no scene switch: one line says so")
    ctx.close()
    st = scene_state(rig="TST-YOU", two=(3,))
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 3)
    page.wait_for_selector("#frr [data-ss='4']", timeout=5000)
    ok("두 상태" in page.inner_text("#frr-pn") and page.locator("#frr-pn [data-a='fire']").count() == 0 and page.locator("#frr-pn button[data-a='sm']:not([disabled])").count() == 0,
       "W38 a two-state scene: first state shown, no 부르기, no edits")
    r = page.evaluate("() => window.__flexrigRemote.api.fs({SceneActive3: true}).then(() => 'sent', e => e.message)")
    ok(r == "path" and not fs_puts(st), "W38 a two-state scene is not fired through the API either (%s)" % r)
    ctx.close()


def w38_write(browser, kw):
    """v0.23.0 scene panel, writing on a TST rig: 부르기 fires the scene, 켬/끔/그대로 and amp A/B write one key after
    the chain and FootSwitch are read again, no automatic re-fire, the remote remembers unsaved scene changes until
    a save; the FootSwitch allow-list refuses everything else."""
    st = scene_state(rig="TST-YOU")
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='4']", timeout=5000)
    ok(not fs_puts(st), "W38 tapping a scene on a TST rig only shows it")
    page.click("#frr-pn [data-a='fire']")
    page.wait_for_function("() => document.getElementById('__flexrig_remote').shadowRoot.querySelector(\"[data-scene='1']\").getAttribute('aria-current') === 'true'", timeout=5000)
    ok(fs_puts(st) == [{"SceneActive1": True}] and st["fs"]["props"]["LastScene"] == 0 and st["objs"]["Multi_Chorus"]["props"]["On"] is False,
       "W38 부르기 writes SceneActive1 alone; the mock applies A1 (%r)" % fs_puts(st))
    n0 = len(st["log"])
    page.click("#frr [data-ss='3'] [data-a='sm'][data-v='2']")
    page.wait_for_function("() => { const b = document.getElementById('__flexrig_remote').shadowRoot.querySelector(\"[data-ss='3'] [data-a='sm'][aria-pressed='true']\"); return b && b.textContent === '끔'; }", timeout=5000)
    after = st["log"][n0:]
    put_i = [i for i, x in enumerate(after) if x[0] == "PUT"]
    ok(fs_puts(st)[1:] == [{"Scene1_2_Mode": 2}] and st["fs"]["props"]["Scene1_2_Mode"] == 2,
       "W38 끔 on slot 3 writes Scene1_2_Mode = 2 only, no re-fire (%r)" % fs_puts(st))
    ok(put_i and any(x[0] == "GET" and x[1].endswith("/Evil/Engine/Patch/Chain") for x in after[:put_i[0]]) and any(x[0] == "GET" and x[1] == FS_URL for x in after[:put_i[0]]),
       "W38 the chain and FootSwitch are read again before the write")
    ok("기기에 남기려면 저장" in page.inner_text("#frr-st"), "W38 status: save to keep it (%r)" % page.inner_text("#frr-st"))
    page.click("#frr [data-ab] [data-a='ab'][data-v='1']")
    page.wait_for_function("() => { const b = document.getElementById('__flexrig_remote').shadowRoot.querySelector(\"[data-ab] [aria-pressed='true']\"); return b && b.textContent === 'A'; }", timeout=5000)
    ok(fs_puts(st)[-1] == {"SceneDoubleSwitch1": 1}, "W38 amp A writes SceneDoubleSwitch1 = 1 (%r)" % fs_puts(st)[-1])
    rscene(page, 3)
    page.wait_for_selector("#frr [data-ss='4'] [data-a='sm'][aria-pressed='true']", timeout=5000)
    page.click("#frr [data-ss='4'] [data-a='sm'][data-v='1']")
    page.wait_for_function("() => { const b = document.getElementById('__flexrig_remote').shadowRoot.querySelector(\"[data-ss='4'] [data-a='sm'][aria-pressed='true']\"); return b && b.textContent === '켬'; }", timeout=5000)
    ok(fs_puts(st)[-1] == {"Scene3_3_Mode": 1} and not any("SceneActive3" in x for x in fs_puts(st)), "W38 a scene that is not playing: one key, not fired")
    page.click("#frr [data-a='reload']")
    page.wait_for_function("() => /다시 읽음 · .*연결됨/.test(document.getElementById('__flexrig_remote').shadowRoot.querySelector('#frr-st').textContent)", timeout=5000)
    ok("기기에 남기려면 저장" in page.inner_text("#frr-st"), "W38 the unsaved scene change is remembered across a reload")
    page.once("dialog", lambda d: d.accept())
    page.click("#frr [data-a='save']")
    page.wait_for_function("() => /저장함/.test(document.getElementById('__flexrig_remote').shadowRoot.querySelector('#frr-st').textContent)", timeout=8000)
    ok("기기에 남기려면 저장" not in page.inner_text("#frr-st"), "W38 a save clears it")

    # the slot changed on the device since the table was drawn: nothing is written, the table is read again
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='3']", timeout=5000)
    st["chain"][2] = 4
    dev_make(st, 3)
    k = len(fs_puts(st))
    page.click("#frr [data-ss='3'] [data-a='sm'][data-v='1']")
    try:
        page.wait_for_function("() => /칸이 바뀌어/.test(document.getElementById('__flexrig_remote').shadowRoot.querySelector('#frr-st').textContent)", timeout=5000)
    except Exception:
        pass
    ok(len(fs_puts(st)) == k and "칸이 바뀌어" in page.inner_text("#frr-st"), "W38 a slot that changed on the device is not written, the status says so (%r)" % fs_puts(st)[k:])

    # the allow-list
    bad = [{"ModeNew1": 0}, {"State2Scene1_0_Mode": 1}, {"UserFootSwitchText1": "X"}, {"Scene1_2_Mode": 3}, {"Scene1_2_Mode": "1"},
           {"SceneActive4": True}, {"Scene1_99_Mode": 1}, {"SceneActive1": True, "Scene1_2_Mode": 1}, {"Scene1Slot1Preset": "X"},
           {"LastScene": 0}, {"SceneActive1": False}, {"SceneDoubleSwitch1": 3}, {}, {"Scene4_0_Mode": 1}, {"SceneNumberOfStates1": 2}]
    k = len(fs_puts(st))
    r = page.evaluate("(bs) => Promise.all(bs.map(b => window.__flexrigRemote.api.fs(b).then(() => 'sent', e => e.message)))", bad)
    ok(r == ["path"] * len(bad) and len(fs_puts(st)) == k, "W38 FootSwitch allow-list refuses %r" % [b for b, x in zip(bad, r) if x != "path"])
    r = page.evaluate("() => window.__flexrigRemote.api.fs({Scene1_2_Mode: 1}).then(() => 'sent', e => e.message)")
    ok(r == "sent" and fs_puts(st)[-1] == {"Scene1_2_Mode": 1}, "W38 at the same moment a valid scene key goes through (%s)" % r)
    r = page.evaluate("() => window.__flexrigRemote.api.put('/Evil/Engine/FootSwitch', {Scene1_2_Mode: 1}).then(() => 'sent', e => e.message)")
    ok(r == "path", "W38 the block-value write path does not reach the FootSwitch (%s)" % r)
    ok(not errs, "W38 page errors: %s" % errs[:3])
    ctx.close()

    # a song rig: a valid scene key is locked
    st = scene_state()
    ctx, page, errs = scene_open(browser, kw, st)
    r = page.evaluate("() => Promise.all([window.__flexrigRemote.api.fs({SceneActive1: true}), window.__flexrigRemote.api.fs({Scene1_2_Mode: 2})].map(p => p.then(() => 'sent', e => e.message)))")
    # v0.26.0 scene recall is a play action, allowed on a song rig (user decision C)
    ok(r == ["sent", "lock"] and fs_puts(st) == [{"SceneActive1": True}], "W38 song rig: SceneActive1 goes out (Scene 부르기), a slot state is locked (%r, %r)" % (r, fs_puts(st)))
    ctx.close()


def w38_review(browser, kw):
    """v0.23.0 code review: the rig is checked again right before a scene write, a write whose read-back fails still
    asks for a save, anything but SceneNumberOfStates 1 is read-only, the table works again after a save, 부르기
    reads the switches first, slots counted from 1 are written to the right key."""
    st_ = "() => document.getElementById('__flexrig_remote').shadowRoot.querySelector('#frr-st').textContent"
    # 1. the device loads the song rig while the table's slot is being checked again
    st = scene_state(rig="TST-YOU")
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='3']", timeout=5000)
    page.evaluate("() => { const f = window.fetch; window.fetch = (u, o) => (/FootSwitch/.test(u) && (!o || !o.method || o.method === 'GET')) ? new Promise(r => setTimeout(r, 3000)).then(() => f(u, o)) : f(u, o); }")
    page.click("#frr [data-ss='3'] [data-a='sm'][data-v='2']")
    page.wait_for_timeout(500)
    st["rigs"]["loadedName"] = "YOU"
    page.wait_for_timeout(5000)
    ok(not fs_puts(st), "W38 review: no scene write after the device loaded the song rig (%r)" % fs_puts(st))
    ok("Rig가 바뀜" in page.evaluate(st_), "W38 review: the status says the rig changed (%r)" % page.evaluate(st_))
    ctx.close()
    # 2. the write goes out, the read after it fails: the reminder to save is still there
    st = scene_state(rig="TST-YOU")
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='3']", timeout=5000)
    page.evaluate("() => { const f = window.fetch; let put = false; window.fetch = (u, o) => { if (/FootSwitch/.test(u) && o && o.method === 'PUT') { put = true; return f(u, o); } if (/FootSwitch/.test(u) && put) return Promise.reject(new Error('x')); return f(u, o); }; }")
    page.click("#frr [data-ss='3'] [data-a='sm'][data-v='2']")
    page.wait_for_timeout(1500)
    ok(fs_puts(st) == [{"Scene1_2_Mode": 2}] and "기기에 남기려면 저장" in page.evaluate(st_), "W38 review: a write whose read-back fails still asks for a save (%r)" % page.evaluate(st_))
    ctx.close()
    # 3. two-state detection: only 1 is one state
    for v in (3, "2", None):
        st = scene_state(rig="TST-YOU")
        if v is None:
            del st["fs"]["props"]["SceneNumberOfStates1"]
        else:
            st["fs"]["props"]["SceneNumberOfStates1"] = v
        ctx, page, errs = scene_open(browser, kw, st)
        rscene(page, 1)
        page.wait_for_selector("#frr [data-ss='3']", timeout=5000)
        r = page.evaluate("() => window.__flexrigRemote.api.fs({SceneActive1: true}).then(() => 'sent', e => e.message)")
        ok(page.locator("#frr-pn [data-a='fire']").count() == 0 and page.locator("#frr-pn button[data-a='sm']:not([disabled])").count() == 0 and r == "path" and not fs_puts(st),
           "W38 review: SceneNumberOfStates %r is not treated as one state (%s)" % (v, r))
        ctx.close()
    # 4. a scene tapped while saving works again once the save is done
    st = scene_state(rig="TST-YOU")
    ctx, page, errs = scene_open(browser, kw, st)
    page.evaluate("() => { const f = window.fetch; window.fetch = (u, o) => (o && o.method === 'POST') ? new Promise(r => setTimeout(r, 1500)).then(() => f(u, o)) : f(u, o); }")
    page.once("dialog", lambda d: d.accept())
    page.click("#frr [data-a='save']")
    page.wait_for_timeout(300)
    rscene(page, 1)
    page.wait_for_function("() => /저장함/.test(document.getElementById('__flexrig_remote').shadowRoot.querySelector('#frr-st').textContent)", timeout=8000)
    ok(page.locator("#frr-pn button[data-a='sm']:not([disabled])").count() > 0 and page.locator("#frr-pn [data-a='fire']:not([disabled])").count() == 1,
       "W38 review: after the save the scene table works again")
    ctx.close()
    # 5. 부르기 reads the switches first: a switch made a toggle on the device is not fired
    st = scene_state(rig="TST-YOU")
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='3']", timeout=5000)
    st["fs"]["props"]["ModeNew1"] = 0
    page.click("#frr-pn [data-a='fire']")
    page.wait_for_timeout(1200)
    ok(not fs_puts(st) and page.locator("#frr [data-scene='1']").count() == 0, "W38 review: 부르기 does not fire a switch that is no longer a scene (%r)" % fs_puts(st))
    ctx.close()
    # 6. slots counted from 1: the write goes to the right key
    st = scene_state(rig="TST-YOU", base=1)
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='3']", timeout=5000)
    page.click("#frr [data-ss='3'] [data-a='sm'][data-v='2']")
    page.wait_for_timeout(1000)
    ok(fs_puts(st) == [{"Scene1_3_Mode": 2}], "W38 review: slots from 1: slot 3 is Scene1_3_Mode (%r)" % fs_puts(st))
    ok(not errs, "W38 review page errors: %s" % errs[:3])
    ctx.close()


def w38_web(browser, kw):
    """v0.23.0: the manual's #remote page tells how to use the scene row, what it writes, and links the device check."""
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL + "#remote")
    page.wait_for_timeout(200)
    daily = " ".join(page.locator("#view .card", has_text="매일 쓰기").locator("li").all_inner_texts())
    ok(all(x in daily for x in ("Scene", "부르기", "켬", "끔", "그대로", "앰프 A/B", "하나 더")),
       "W38 daily use explains the scene row (view, 부르기, 켬/끔/그대로, amp A/B, one more block for other values): %r" % daily[-300:])
    safe = page.locator("#view .card", has_text="안전").inner_text()
    ok("Scene 켬/끔" in safe and "스위치 모드" in safe and "블록 프리셋" in safe, "W38 safety lists the scene writes and what is never written")
    ok(page.locator("#view a[href='#diag--item--H-41']").count() == 1, "W38 the page links the scene device check H-41")
    page.goto(URL + "#diag--item--H-41")
    page.wait_for_timeout(200)
    ok("Scene" in page.inner_text("#view") and "부르기" in page.inner_text("#view"), "W38 H-41 is a scene check of the remote")
    ok(not errs, "W38 web page errors: %s" % errs[:3])
    ctx.close()


def w38_gpt(browser, kw):
    """External review of v0.23.0 (R01~R05, phone remote), ported counterexamples. A tap, a model, a chain write and a
    scene write read the loaded rig right before they go out (only a slider drag keeps the 2 s window); a failed or
    superseded read stops writing until a good read; 저장 waits for every write on the way and takes no new value
    meanwhile; a chain write checks the rig again after its chain read; a block number the list does not have is not
    an empty slot; a scene write keeps the chain it read; scene read-backs that differ say so; the 401 line and the
    manual's safety card claim no more than the remote does. All on the mock device."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    RIGS = "/api/v1/object-properties/Evil/API/Rigs"
    stx = lambda page: page.locator("#frr-st").inner_text()
    puts = lambda st, n0=0: [x for x in st["log"][n0:] if x[0] == "PUT"]
    tst = lambda: dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON"])
    # the device answers a rig read as it is when the request arrives; the answer reaches the page `ms` later
    slow_rigs = """(a) => { const f = window.fetch; let n = 0; window.fetch = (u, o) => { const p = f(u, o);
      if (/\\/Evil\\/API\\/Rigs$/.test(u) && (!o || !o.method || o.method === 'GET') && (!a[1] || n++ === 0)) return p.then(r => new Promise(res => setTimeout(() => res(r), a[0])));
      return p; }; }"""
    # rig reads in order from now: a[i] = [ms] answers `ms` late (the device answers when the request arrives), [ms, 1]
    # fails after `ms`, past the list as usual; window.__late counts the reads delivered or failed so far
    slow_nth = """(a) => { const f = window.fetch; let n = 0; window.__late = 0; window.fetch = (u, o) => {
      if (!/\\/Evil\\/API\\/Rigs$/.test(u) || (o && o.method && o.method !== 'GET')) return f(u, o);
      const s = a[n++];
      if (!s) return f(u, o);
      const p = s[1] ? null : f(u, o);
      return new Promise((res, rej) => setTimeout(() => { window.__late++; if (s[1]) rej(new TypeError('down')); else p.then(res, rej); }, s[0])); }; }"""
    song_lock = "() => { const l = %s.querySelector('#frr-lk'); return !l.hidden && /곡 Rig/.test(l.textContent); }" % SH
    lock_txt = lambda page: page.locator("#frr-lk").inner_text() if page.locator("#frr-lk").is_visible() else ""

    def opened(st, slot=2):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx)
        if slot:
            rslot(page, slot)
            page.wait_for_selector("#frr [data-k]", timeout=5000)
            page.wait_for_timeout(100)
        return ctx, page, errs

    def reload(page, st):
        """다시 읽기, then wait until the chain was read again and the screen settled."""
        chains = lambda: sum(1 for x in st["log"] if x[0] == "GET" and x[1].endswith("/Patch/Chain"))
        n = chains()
        page.locator("#frr [data-a='reload']").click()
        for _ in range(100):
            if chains() > n:
                break
            page.wait_for_timeout(20)
        page.wait_for_timeout(200)

    def unlocked(page):
        page.locator("#frr [data-a='save']").wait_for(state="visible", timeout=5000)

    # R01 (the review's counterexample): the remote has just read TST-LEMON, the device then loads the song rig LEMON;
    # a tap on GainA + within the old 2 s window went out as PUT Patch/Amp to LEMON. Now the tap reads the rig first.
    st = tst()
    ctx, page, errs = opened(st)
    reload(page, st)
    st["rigs"]["loadedName"] = "LEMON"
    n0 = len(st["log"])
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    page.wait_for_timeout(600)
    ok(not puts(st, n0) and any(x[0] == "GET" and x[1] == RIGS for x in st["log"][n0:]) and "곡 Rig" in page.locator("#frr-lk").inner_text()
       and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.3) < 1e-6,
       "W38 review R01 a tap right after the device loaded a song rig reads the rig and sends nothing (%r)" % puts(st, n0))
    # the model list, the same way
    st["rigs"]["loadedName"] = "TST-LEMON"
    reload(page, st)
    unlocked(page)
    page.wait_for_selector("#frr [data-k='Type'] select:not([disabled])", timeout=5000)
    st["rigs"]["loadedName"] = "LEMON"
    n0 = len(st["log"])
    page.locator("#frr [data-k='Type'] select").select_option("2")
    page.wait_for_timeout(600)
    ok(not puts(st, n0) and st["objs"]["Amp"]["props"]["Type"] == 1, "W38 review R01 a model picked right after the device loaded a song rig is not sent (%r)" % puts(st, n0))
    # a block put in, the same way
    st["rigs"]["loadedName"] = "TST-LEMON"
    rslot(page, 8)
    reload(page, st)
    unlocked(page)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    st["rigs"]["loadedName"] = "LEMON"
    n0 = len(st["log"])
    page.locator("#frr [data-add]", has_text=re.compile(r"^Tri Fuzz$")).click()
    page.wait_for_timeout(900)
    ok(not puts(st, n0) and st["chain"][7] == 0, "W38 review R01 a block put in right after the device loaded a song rig is not sent (%r)" % puts(st, n0))
    ok(not errs, "W38 review R01 page errors: %s" % errs[:3])
    ctx.close()

    # R01: a tap's PUT has a rig read right before it; a slider drag keeps the 2 s window (no rig read per value)
    st = tst()
    ctx, page, errs = opened(st, slot=5)
    reload(page, st)
    n0 = len(st["log"])
    page.locator("#frr [data-k='Feedback'] [data-a='up']").click()
    page.wait_for_timeout(500)
    after = st["log"][n0:]
    pi = [i for i, x in enumerate(after) if x[0] == "PUT"]
    ok(len(pi) == 1 and [x for x in after[:pi[0]] if x[0] == "GET"][-1:] == [("GET", RIGS, None)],
       "W38 review R01 a tap reads the loaded rig right before its PUT: %r" % [(x[0], x[1].rsplit("/", 1)[-1]) for x in after])
    n0 = len(st["log"])
    page.locator("#frr [data-k='Mix'] input[type=range]").evaluate("""e => { for (var i = 1; i <= 20; i++) { e.value = 100 + i * 30;
      e.dispatchEvent(new Event('input', {bubbles: true})); } }""")
    page.wait_for_timeout(600)
    after = st["log"][n0:]
    ok(sum(1 for x in after if x[0] == "GET" and x[1] == RIGS) <= 1 and 1 <= len([x for x in after if x[0] == "PUT"]) <= 3
       and abs(st["objs"]["AIR_Delay"]["props"]["Mix"] - 0.7) < 1e-6,
       "W38 review R01 a 20-step drag within 2 s of a read sends its values without a rig read per value (no flood): %r" % [(x[0], x[1].rsplit("/", 1)[-1]) for x in after])
    ctx.close()

    # R03 (the review's counterexample): a read of the screen that fails leaves no write authority until a good read
    st = tst()
    ctx, page, errs = opened(st, slot=5)
    page.evaluate("() => { const f = window.__gf = window.fetch; window.fetch = (u, o) => (!o || !o.method || o.method === 'GET') ? Promise.reject(new TypeError('down')) : f(u, o); }")
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_function("() => /연결 안 됨/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=5000)
    page.evaluate("() => { window.fetch = window.__gf; }")
    n0 = len(st["log"])
    page.locator("#frr [data-k='Feedback'] [data-a='up']").click(force=True)
    page.wait_for_timeout(500)
    lk = page.locator("#frr-lk").inner_text() if page.locator("#frr-lk").is_visible() else ""
    ok(not puts(st, n0) and "다시 읽기" in lk and not page.locator("#frr [data-a='save']").is_visible() and page.locator("#frr [data-k='Feedback'] [data-a='up']").is_disabled(),
       "W38 review R03 after a failed read the TST rig is locked until 다시 읽기 (lock %r, sent %r)" % (lk, puts(st, n0)))
    reload(page, st)
    unlocked(page)
    n0 = len(st["log"])
    page.locator("#frr [data-k='Feedback'] [data-a='up']").click()
    page.wait_for_timeout(500)
    ok(len(puts(st, n0)) == 1, "W38 review R03 a good read opens writing again")
    # the rig read right before a write fails: nothing is sent, and nothing more until a good read of the screen
    page.evaluate("() => { const f = window.__gf = window.fetch; window.fetch = (u, o) => /\\/Evil\\/API\\/Rigs$/.test(u) ? Promise.reject(new TypeError('down')) : f(u, o); }")
    n0 = len(st["log"])
    page.locator("#frr [data-k='Feedback'] [data-a='up']").click()
    page.wait_for_timeout(500)
    first = puts(st, n0)
    page.evaluate("() => { window.fetch = window.__gf; }")
    page.locator("#frr [data-k='Feedback'] [data-a='up']").click(force=True)
    page.wait_for_timeout(500)
    ok(not first and not puts(st, n0) and "연결 안 됨" in stx(page) and "다시 읽기" in page.locator("#frr-lk").inner_text(),
       "W38 review R03 a failed rig read before a write sends nothing and locks until 다시 읽기 (%r, %r)" % (puts(st, n0), stx(page)))
    ok(not errs, "W38 review R03 page errors: %s" % errs[:3])
    ctx.close()

    # R03: an older read that answers after a newer one is ignored (it would open a song rig to writes again); looked at
    # right after the late answer lands, while the older read's 2 s window would still be open
    st = tst()
    ctx, page, errs = opened(st)
    page.evaluate(slow_nth, [[1200]])
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_timeout(250)
    st["rigs"]["loadedName"] = "LEMON"
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_function(song_lock, timeout=5000)
    page.wait_for_function("() => window.__late >= 1", timeout=5000)
    page.wait_for_timeout(150)
    shown, lk = page.locator("#frr [data-a='save']").is_visible(), lock_txt(page)
    n0 = len(st["log"])
    dev_set(page, "GainA", 800)
    page.wait_for_timeout(400)
    ok(not shown and "곡 Rig" in lk and not puts(st, n0) and not page.locator("#frr [data-a='save']").is_visible() and "LEMON" in stx(page) and "TST-LEMON" not in stx(page),
       "W38 review R03 a late answer from an older read does not reopen writing on the song rig (save shown %s, lock %r, %r, %r)" % (shown, lk, stx(page), puts(st, n0)))
    ctx.close()

    # R03: a read that starts closes the old 2 s window (a drag during it reads the rig itself)
    st = tst()
    ctx, page, errs = opened(st)
    reload(page, st)
    page.evaluate(slow_rigs, [1200, False])
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_timeout(150)
    st["rigs"]["loadedName"] = "LEMON"
    n0 = len(st["log"])
    dev_set(page, "GainA", 800)
    page.wait_for_timeout(2600)
    ok(not puts(st, n0) and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.3) < 1e-6,
       "W38 review R03 a drag while a read is on the way does not use the window of the read before (%r)" % puts(st, n0))
    ok(not errs, "W38 review R03 page errors (late reads): %s" % errs[:3])
    ctx.close()

    # R02 (the review's counterexample): 저장 waits for a model change the device has not answered yet, and a value
    # moved while saving is not sent
    st = tst()
    ctx, page, errs = opened(st)
    st["hold_put"] = True
    page.locator("#frr [data-k='Type'] select").select_option("2")
    for _ in range(40):
        if st.get("held"):
            break
        page.wait_for_timeout(50)
    page.once("dialog", lambda d: d.accept())
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(700)
    early = [m for m, a in dev_methods(st) if m == "saveRig"]
    dev_set(page, "GainA", 800, True)
    page.wait_for_timeout(400)
    during = stx(page)
    gain = [x for x in st["log"] if x[0] == "PUT" and "GainA" in (x[2] or "")]
    held = st.pop("held", [])
    st["hold_put"] = False
    for r in held:
        st["_handle"](r)
    page.wait_for_function("() => /저장함/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=8000)
    log = st["log"]
    ti = max([i for i, x in enumerate(log) if x[0] == "PUT" and '"Type"' in (x[2] or "")] or [-1])
    si = [i for i, x in enumerate(log) if x[0] == "POST" and x[1].endswith("/saveRig")]
    ok(len(held) == 1 and not early and si and si[0] > ti and st["objs"]["Amp"]["props"]["Type"] == 2,
       "W38 review R02 저장 goes out only after the model change was answered (held %d, early %s, Type PUT %d, saveRig %s)" % (len(held), early, ti, si))
    page.wait_for_selector("#frr [data-k='GainA'] output", timeout=5000)
    ok(not gain and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.3) < 1e-6 and "안 보냄" in during and page.locator("#frr [data-k='GainA'] output").inner_text().strip() == "30",
       "W38 review R02 a value moved while saving is not sent and the row shows the device value (%r, %r)" % (during, gain))
    ok(not errs, "W38 review R02 page errors: %s" % errs[:3])
    ctx.close()

    # R04: a chain write checks the rig again after its chain read
    st = tst()
    ctx, page, errs = opened(st, slot=0)
    rslot(page, 8)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    page.evaluate("""() => { const f = window.fetch; window.fetch = (u, o) => { const p = f(u, o);
      return (/Patch\\/Chain$/.test(u) && (!o || !o.method || o.method === 'GET')) ? p.then(r => new Promise(res => setTimeout(() => res(r), 800))) : p; }; }""")
    n0 = len(st["log"])
    page.locator("#frr [data-add]", has_text=re.compile(r"^Tri Fuzz$")).click()
    page.wait_for_timeout(300)
    st["rigs"]["loadedName"] = "LEMON"
    page.wait_for_timeout(2000)
    ok(not puts(st, n0) and st["chain"][7] == 0, "W38 review R04 a rig loaded during the chain read stops the block from going in (%r)" % puts(st, n0))
    ctx.close()

    # R04: a block number past the device's list is a block the remote cannot name, not an empty slot
    st = tst()
    st["chain"][7] = 99
    ctx, page, errs = opened(st, slot=0)
    chip = page.locator("#frr [data-slot='8']").inner_text().strip()
    rslot(page, 8)
    page.wait_for_timeout(300)
    ok(chip == "#99" and page.locator("#frr [data-add]").count() == 0 and "열 수 없음" in page.locator("#frr-pn").inner_text() and not dev_writes(st),
       "W38 review R04 block number 99 (list of %d) shows as #99 and offers no block list (chip %r)" % (len(DEV_TYPES), chip))
    ctx.close()

    # R04: a block model changed on the device can change the block's keys: 다시 읽기 reads the keys again
    st = tst()
    ctx, page, errs = opened(st)
    st["objs"]["Amp"]["meta"]["properties"]["Mid"] = dev_num(0, 100, 1)
    st["objs"]["Amp"]["props"]["Mid"] = 0.4
    reload(page, st)
    page.wait_for_timeout(300)
    ok(page.locator("#frr [data-k='Mid']").count() == 1, "W38 review R04 다시 읽기 reads the block's keys again (a key the device added shows)")
    ctx.close()

    # R04: a scene write keeps the chain it read: a block changed on the device in another slot shows, the table works
    st = scene_state(rig="TST-YOU")
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='3']", timeout=5000)
    st["chain"][5] = 8
    dev_make(st, 6)
    page.click("#frr [data-ss='3'] [data-a='sm'][data-v='2']")
    page.wait_for_function("() => /3 Cab 끔/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=5000)
    ok(fs_puts(st) == [{"Scene1_2_Mode": 2}] and page.locator("#frr [data-slot='6']").inner_text().strip() == "Tri Fuzz"
       and page.locator("#frr [data-ss='6']").count() == 1 and "Tri Fuzz" in page.inner_text("#frr [data-ss='6']")
       and page.locator("#frr-pn button[data-a='sm']:not([disabled])").count() > 0,
       "W38 review R04 after a scene write the chain row and table follow the chain it read (slot 6 %r)" % page.locator("#frr [data-slot='6']").inner_text())
    ok(not errs, "W38 review R04 page errors: %s" % errs[:3])
    ctx.close()

    # R05: a scene read-back that differs from the request is said, not called done
    swallow = "() => { const f = window.fetch; window.fetch = (u, o) => (/FootSwitch/.test(u) && o && o.method === 'PUT') ? Promise.resolve(new Response('{}', {status: 200})) : f(u, o); }"
    st = scene_state(rig="TST-YOU")
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='3']", timeout=5000)
    page.evaluate(swallow)
    page.click("#frr-pn [data-a='fire']")
    page.wait_for_function("() => /A1 CLEAN 부름/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=5000)
    msg = stx(page)
    ok("요청과 다름" in msg and "A2" in msg and page.locator("#frr [data-scene='2']").get_attribute("aria-current") == "true",
       "W38 review R05 부르기 whose read-back still shows A2 says so: %r" % msg)
    page.click("#frr [data-ss='3'] [data-a='sm'][data-v='2']")
    page.wait_for_function("() => /3 Cab 끔/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=5000)
    msg = stx(page)
    ok("요청과 다름" in msg and "켬" in msg.split("요청과 다름")[0] and scene_seg(page, 3) == "켬",
       "W38 review R05 a slot state whose read-back differs says so and the table shows the device value: %r" % msg)
    ok(not errs, "W38 review R05 page errors: %s" % errs[:3])
    ctx.close()

    # R05: PIN on (401): the remote has no PIN support; turning it off only on a trusted home network
    st = dev_state()
    st["status"] = 401
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx, wait=False)
    page.wait_for_function("() => /PIN/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=5000)
    msg = stx(page)
    ok("PIN 미지원" in msg and "믿을 수 있는" in msg and "끄고 다시 열기" not in msg, "W38 review R05 the 401 line: %r" % msg)
    ctx.close()

    # R01/R05: the manual's safety card says what the remote does and what it cannot rule out
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.goto(URL + "#remote")
    page.wait_for_timeout(200)
    safe = page.locator("#view .card", has_text="안전").inner_text()
    ok("곡 Rig는 바뀌지 않음" not in safe and "쓰기 직전" in safe and "2초" in safe and "읽기에 실패" in safe and "한 번에" in safe and "공식 편집기" in safe,
       "W38 review R01 the safety card: a rig read right before each write, the drag window, the limit of the device API: %r" % safe[:400])
    ok("PIN" in safe and "믿을 수 있는" in safe, "W38 review R05 the safety card says the remote has no PIN support")
    ctx.close()

    # review round 2, 1: the rig read a tap waits on answers after a newer 다시 읽기 has shown the song rig; that older
    # answer is not used: nothing goes to the song rig and the lock stays
    st = tst()
    ctx, page, errs = opened(st)
    page.evaluate(slow_nth, [[1500]])
    n0 = len(st["log"])
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    page.wait_for_timeout(200)
    st["rigs"]["loadedName"] = "LEMON"
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_function(song_lock, timeout=5000)
    page.wait_for_function("() => window.__late >= 1", timeout=5000)
    page.wait_for_timeout(300)
    ok(not puts(st, n0) and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.3) < 1e-6 and "곡 Rig" in lock_txt(page) and not page.locator("#frr [data-a='save']").is_visible()
       and "쓰기 멈춤" in stx(page),
       "W38 review2 1 a tap whose rig read answers after a newer read showed the song rig sends nothing (%r, lock %r, %r)" % (puts(st, n0), lock_txt(page), stx(page)))
    ctx.close()

    # round 2, 1: that older answer does not open the 2 s drag window while the newer read is still on the way
    st = tst()
    ctx, page, errs = opened(st)
    page.evaluate(slow_nth, [[900], [2500]])
    n0 = len(st["log"])
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    page.wait_for_timeout(150)
    st["rigs"]["loadedName"] = "LEMON"
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_function("() => window.__late >= 1", timeout=5000)
    page.wait_for_timeout(100)
    dev_set(page, "GainA", 800)
    page.wait_for_function("() => window.__late >= 2", timeout=6000)
    page.wait_for_timeout(400)
    ok(not puts(st, n0) and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.3) < 1e-6 and "곡 Rig" in lock_txt(page),
       "W38 review2 1 a late rig read does not open the drag window while 다시 읽기 is still reading (%r, lock %r)" % (puts(st, n0), lock_txt(page)))
    ctx.close()

    # round 2, 1: a newer read that shows the same TST rig: the tap that waited on the older read is not sent (the screen
    # read again decides) and the status says so
    st = tst()
    ctx, page, errs = opened(st)
    page.evaluate(slow_nth, [[800]])
    n0 = len(st["log"])
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    page.wait_for_timeout(150)
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_function("() => window.__late >= 1", timeout=5000)
    page.wait_for_timeout(300)
    ok(not puts(st, n0) and "다시 읽는 중이라 안 보냄" in stx(page) and page.locator("#frr [data-a='save']").is_visible()
       and page.locator("#frr [data-k='GainA'] output").inner_text().strip() == "30",
       "W38 review2 1 a tap that waited on a rig read older than 다시 읽기 is not sent and says so (%r, %r)" % (puts(st, n0), stx(page)))
    ctx.close()

    # round 2, 1: the same for a block put in: the rig read after its chain read answers after a newer read of the screen
    st = tst()
    ctx, page, errs = opened(st, slot=0)
    rslot(page, 8)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    page.evaluate(slow_nth, [[1500]])
    n0 = len(st["log"])
    page.locator("#frr [data-add]", has_text=re.compile(r"^Tri Fuzz$")).click()
    page.wait_for_timeout(200)
    st["rigs"]["loadedName"] = "LEMON"
    # 다시 읽기 waits while a chain write runs; coming back to the page reads the screen
    page.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_function(song_lock, timeout=5000)
    page.wait_for_function("() => window.__late >= 1", timeout=5000)
    page.wait_for_timeout(400)
    ok(not puts(st, n0) and st["chain"][7] == 0 and "곡 Rig" in lock_txt(page),
       "W38 review2 1 a block put in whose rig read answers after a newer read showed the song rig is not sent (%r, lock %r)" % (puts(st, n0), lock_txt(page)))
    ok(not errs, "W38 review2 1 page errors: %s" % errs[:3])
    ctx.close()

    # round 2, 1: a read of the screen that starts during a block put in's chain read is newer than that chain read: a
    # block the device put in that slot meanwhile (the newer read shows it) is not written over
    st = tst()
    ctx, page, errs = opened(st, slot=0)
    rslot(page, 8)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    page.evaluate("""() => { const f = window.fetch; let n = 0; window.__late = 0; window.fetch = (u, o) => { const p = f(u, o);
      if (/Patch\\/Chain$/.test(u) && (!o || !o.method || o.method === 'GET') && n++ === 0) return p.then(r => new Promise(res => setTimeout(() => { window.__late++; res(r); }, 800)));
      return p; }; }""")
    n0 = len(st["log"])
    page.locator("#frr [data-add]", has_text=re.compile(r"^Tri Fuzz$")).click()
    page.wait_for_timeout(150)
    st["chain"][7] = 9
    dev_make(st, 8)
    page.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_function("() => window.__late >= 1", timeout=5000)
    page.wait_for_timeout(500)
    ok(not puts(st, n0) and st["chain"][7] == 9 and page.locator("#frr [data-slot='8']").inner_text().strip() == "Sher'ff",
       "W38 review2 1 a block put in after an older chain read does not write over the block a newer read shows (%r, slot 8 %r)" % (puts(st, n0), page.locator("#frr [data-slot='8']").inner_text()))
    ctx.close()

    # round 2, 3: a read fails while the add-block panel is open: the panel stops offering blocks
    st = tst()
    ctx, page, errs = opened(st, slot=0)
    rslot(page, 8)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    page.evaluate("() => { const f = window.__gf = window.fetch; window.fetch = (u, o) => (!o || !o.method || o.method === 'GET') ? Promise.reject(new TypeError('down')) : f(u, o); }")
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_function("() => /연결 안 됨/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=5000)
    page.evaluate("() => { window.fetch = window.__gf; }")
    pn = page.locator("#frr-pn").inner_text()
    # v0.25.0 the add sheet's reason is whyNot('edit'): '기기를 다시 읽기 전까지 쓰기 멈춤'
    ok(page.locator("#frr [data-add]:not([disabled])").count() == 0 and "쓰기 멈춤" in pn,
       "W38 review2 3 after a failed read the add-block panel offers no block (%d buttons, %r)" % (page.locator("#frr [data-add]").count(), pn[:120]))
    ctx.close()

    # round 2, 4: the FootSwitch read after 부르기 comes back empty: the status does not name the scene from before the
    # fire as the one read (the device is on A1 now; the read before the fire said A2)
    st = scene_state(rig="TST-YOU")
    ctx, page, errs = scene_open(browser, kw, st)
    rscene(page, 1)
    page.wait_for_selector("#frr [data-ss='3']", timeout=5000)
    page.evaluate("""() => { const f = window.fetch; let put = false; window.fetch = (u, o) => {
      if (/FootSwitch$/.test(u)) { if (o && o.method === 'PUT') put = true; else if (put) return Promise.resolve(new Response('', {status: 200})); }
      return f(u, o); }; }""")
    page.click("#frr-pn [data-a='fire']")
    page.wait_for_function("() => /A1 CLEAN 부름/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=5000)
    msg = stx(page)
    ok(st["fs"]["props"]["LastScene"] == 0 and "확인 못 함" in msg and "A2" not in msg and "요청과 다름" not in msg,
       "W38 review2 4 부르기 with an empty read-back says the scene could not be read: %r" % msg)
    ok(not errs, "W38 review2 4 page errors: %s" % errs[:3])
    ctx.close()

    # round 2, 5a: a chain write's rig read answers while an earlier rig read has failed: writing stays stopped while the
    # screen is read again (the stop of the failed read is kept)
    st = tst()
    ctx, page, errs = opened(st)
    page.evaluate(slow_nth, [[400, 1], [900], [1500]])
    n0 = len(st["log"])
    page.once("dialog", lambda d: d.accept())
    page.evaluate("""() => { const r = %s; r.querySelector("[data-k='GainA'] [data-a='up']").click(); r.querySelector("[data-a='rm']").click(); }""" % SH)
    page.wait_for_function("() => window.__late >= 2", timeout=5000)
    page.wait_for_timeout(100)
    r = page.evaluate("() => window.__flexrigRemote.api.put('/Evil/Engine/Patch/Amp', {GainA: 0.9}).then(() => 'sent', e => e.message)")
    page.wait_for_function("() => window.__late >= 3", timeout=5000)
    page.wait_for_timeout(300)
    ok(r == "lock" and not puts(st, n0) and st["chain"][1] == 2,
       "W38 review2 5 a stop after a failed rig read holds while the screen is read again (%s, %r)" % (r, puts(st, n0)))
    ctx.close()

    # round 2, 5b: a rig read answers after another one failed: the failure message stays (not '곡 Rig로 바뀜')
    st = tst()
    ctx, page, errs = opened(st)
    page.evaluate(slow_nth, [[300, 1], [700]])
    n0 = len(st["log"])
    page.evaluate("""() => { const r = %s; r.querySelector("[data-k='GainA'] [data-a='up']").click(); r.querySelector("[data-k='Bass'] [data-a='up']").click(); }""" % SH)
    page.wait_for_function("() => window.__late >= 2", timeout=5000)
    page.wait_for_timeout(300)
    ok(not puts(st, n0) and "연결 안 됨" in stx(page) and "곡 Rig로" not in stx(page) and "다시 읽기" in lock_txt(page),
       "W38 review2 5 a write stopped by an earlier failed read keeps the failure message (%r, %r)" % (stx(page), puts(st, n0)))
    ctx.close()

    # round 2, 5c: after a failed read a copy is refused even if a copy button were there (the stale lock line has none)
    st = dev_state(rig="LEMON")
    ctx, page, errs = opened(st, slot=0)
    page.evaluate("() => { const f = window.__gf = window.fetch; window.fetch = (u, o) => (!o || !o.method || o.method === 'GET') ? Promise.reject(new TypeError('down')) : f(u, o); }")
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_function("() => /연결 안 됨/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=5000)
    page.evaluate("() => { window.fetch = window.__gf; }")
    asked = []
    page.on("dialog", lambda d: (asked.append(d.message), d.accept()))
    no_btn = page.locator("#frr [data-a='copy']:visible").count() == 0  # v0.25.0 the bottom bar's 복사본 만들기 is there, hidden
    page.evaluate("() => { const l = %s.querySelector('#frr-lk'); l.insertAdjacentHTML('beforeend', '<button type=\"button\" data-a=\"copy\">x</button>'); l.lastChild.click(); }" % SH)
    page.wait_for_timeout(500)
    ok(no_btn and not asked and not dev_methods(st), "W38 review2 5 no copy after a failed read (button %s, asked %r, %r)" % (not no_btn, asked, dev_methods(st)))
    ctx.close()

    # v0.23.2 R04 (GPT review v0.2.0, table R21·R10): a value waiting to go out belongs to the rig it was entered on.
    # GainA 20 goes out and the device holds its answer; 80 is let go and waits behind it (hold_first)
    def hold_first(page, st):
        st["hold_put"] = True
        dev_set(page, "GainA", 200)
        for _ in range(40):
            if st.get("held"):
                break
            page.wait_for_timeout(50)
        dev_set(page, "GainA", 800, True)
        page.wait_for_timeout(200)
        return bool(st.get("held"))

    def answer(st):
        held = st.pop("held", [])
        st["hold_put"] = False
        for r in held:
            st["_handle"](r)
        return len(held)

    def came_back(page, st):
        """The page comes back to the front (visibilitychange): the screen is read again; wait until the chain was read
        and the block row drawn again."""
        chains = lambda: sum(1 for x in st["log"] if x[0] == "GET" and x[1].endswith("/Patch/Chain"))
        n = chains()
        page.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))")
        for _ in range(100):
            if chains() > n:
                break
            page.wait_for_timeout(20)
        page.wait_for_timeout(300)

    def gain_puts(st, n0, v):
        """PUTs since n0 that carry GainA = v."""
        out = []
        for x in puts(st, n0):
            g = json.loads(x[2] or "{}").get("GainA")
            if isinstance(g, (int, float)) and abs(g - v) < 1e-6:
                out.append(x)
        return out

    row_of = lambda page: page.locator("#frr [data-k='GainA'] output").inner_text().strip() if page.locator("#frr [data-k='GainA'] output").count() else ""

    # 1a (the review's counterexample): on TST-A the device loads TST-B and the page comes back (a read of the screen);
    # then the answer to 20 arrives: 80 is not sent to TST-B, and the status says so
    st = dev_state(rig="TST-A", names=["LEMON", "TST-A", "TST-B"])
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    st["rigs"]["loadedName"] = "TST-B"
    n0 = len(st["log"])
    came_back(page, st)
    answer(st)
    page.wait_for_timeout(800)
    ok(held and "TST-B" in stx(page) and not gain_puts(st, n0, 0.8) and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.2) < 1e-6 and "다른 Rig라 안 보냄" in stx(page),
       "W38 v0.23.2 1a a value waiting on TST-A is not sent after the device loaded TST-B (held %s, sent %r, GainA %r, %r)" % (held, [x[2] for x in puts(st, n0)], st["objs"]["Amp"]["props"]["GainA"], stx(page)))
    ok(not errs, "W38 v0.23.2 1a page errors: %s" % errs[:3])
    ctx.close()

    # 1b: 닫기 drops what waits: nothing goes out after the remote is closed
    st = tst()
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    rmenu(page, "close")
    n0 = len(st["log"])
    answer(st)
    page.wait_for_timeout(800)
    ok(held and not page.locator("#frr").is_visible() and not gain_puts(st, n0, 0.8) and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.2) < 1e-6,
       "W38 v0.23.2 1b a value waiting when the remote closes is not sent (held %s, sent %r)" % (held, [x[2] for x in puts(st, n0)]))
    ok(not errs, "W38 v0.23.2 1b page errors: %s" % errs[:3])
    ctx.close()

    # 1c: a block put in drops what waits first (a chain change can move a block's object name); the status says so
    st = tst()
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    rslot(page, 8)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    n0 = len(st["log"])
    page.locator("#frr [data-add]", has_text=re.compile(r"^Tri Fuzz$")).click()
    for _ in range(100):
        if any(x[1].endswith("/Patch/Chain") for x in puts(st, n0)):
            break
        page.wait_for_timeout(20)
    answer(st)
    page.wait_for_function("() => /8번 칸에 Tri Fuzz 넣음/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=8000)
    page.wait_for_timeout(300)
    ok(held and st["chain"][7] == 8 and not gain_puts(st, n0, 0.8) and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.2) < 1e-6 and "기다리던 값 안 보냄" in stx(page),
       "W38 v0.23.2 1c a value waiting when a block is put in is dropped and said (held %s, sent %r, %r)" % (held, [x[2] for x in puts(st, n0)], stx(page)))
    ok(not errs, "W38 v0.23.2 1c page errors: %s" % errs[:3])
    ctx.close()

    # 1d: the same TST rig, the page comes back (a read of the screen only): what waits is not dropped without a word.
    # (i) the value let go goes out after the read and the row shows it, or the status says it was not sent
    st = tst()
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    came_back(page, st)
    answer(st)
    page.wait_for_timeout(1000)
    g, row, msg = st["objs"]["Amp"]["props"]["GainA"], row_of(page), stx(page)
    ok(held and ((abs(g - 0.8) < 1e-6 and row == "80") or ("안 보냄" in msg and row == "%d" % round(g * 100))) and "다른 Rig" not in msg,
       "W38 v0.23.2 1d (i) after a read of the same TST rig the last value goes out or the status says not sent (GainA %r, row %r, %r)" % (g, row, msg))
    # (ii) a drag value whose release never reached the panel (the read drew the row again under the finger): it goes
    # out after the read, and the row then shows the device value, not the older read's
    st["hold_put"] = True
    dev_set(page, "GainA", 400)
    for _ in range(40):
        if st.get("held"):
            break
        page.wait_for_timeout(50)
    held = bool(st.get("held"))
    dev_set(page, "GainA", 900)
    page.wait_for_timeout(200)
    came_back(page, st)
    before = row_of(page)
    answer(st)
    page.wait_for_timeout(1000)
    g, row, msg = st["objs"]["Amp"]["props"]["GainA"], row_of(page), stx(page)
    ok(held and ((abs(g - 0.9) < 1e-6 and row == "90") or ("안 보냄" in msg and row == "%d" % round(g * 100))),
       "W38 v0.23.2 1d (ii) a drag value entered before the read goes out and the row then shows the device value (held %s, GainA %r, row %r before %r, %r)" % (held, g, row, before, msg))
    ok(not errs, "W38 v0.23.2 1d page errors: %s" % errs[:3])
    ctx.close()

    # 1e (review): 닫기 while 저장 waits for a value already on the way: the save still waits for that value's answer
    st = tst()
    ctx, page, errs = opened(st)
    st["hold_put"] = True
    dev_set(page, "GainA", 600, True)
    for _ in range(40):
        if st.get("held"):
            break
        page.wait_for_timeout(50)
    held = bool(st.get("held"))
    page.once("dialog", lambda d: d.accept())
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(300)
    rmenu(page, "close")
    page.wait_for_timeout(800)
    early = [m for m, a in dev_methods(st) if m == "saveRig"]
    answer(st)
    page.wait_for_timeout(1200)
    ok(held and not early and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.6) < 1e-6,
       "W38 v0.23.2 1e 닫기 during 저장 does not let the save pass a value still on the way (held %s, saveRig before its answer %r)" % (held, early))
    ok(not errs, "W38 v0.23.2 1e page errors: %s" % errs[:3])
    ctx.close()

    # 1f (review): a block put in that fails still says the waiting value was not sent
    st = tst()
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    rslot(page, 8)
    page.wait_for_selector("#frr [data-add]", timeout=5000)
    page.evaluate("() => { const f = window.fetch; window.fetch = (u, o) => (o && o.method === 'PUT' && /\\/Patch\\/Chain$/.test(u)) ? Promise.reject(new TypeError('down')) : f(u, o); }")
    n0 = len(st["log"])
    page.locator("#frr [data-add]", has_text=re.compile(r"^Tri Fuzz$")).click()
    page.wait_for_function("() => /연결 안 됨/.test(%s.querySelector('#frr-st').textContent)" % SH, timeout=8000)
    answer(st)
    page.wait_for_timeout(600)
    ok(held and "기다리던 값 안 보냄" in stx(page) and not gain_puts(st, n0, 0.8),
       "W38 v0.23.2 1f a failed block put-in still says the waiting value was not sent (held %s, sent %r, %r)" % (held, [x[2] for x in puts(st, n0)], stx(page)))
    ok(not errs, "W38 v0.23.2 1f page errors: %s" % errs[:3])
    ctx.close()


def w38_gpt3(browser, kw):
    """v0.24.1 (GPT review v0.3.0, R05~R09 and the block-slot check of 4.7): a rig is its name and its id (loadedID, ids
    compared only when both reads carry one); a read without the rig's name or the chain's 14 slots is a failed read; a
    late read-back from before a read of the screen or another rig does not draw; 저장 does not go after a value write
    that failed while it waited, and says 저장함 only when the read after it shows the same rig; a value waiting on a
    slot whose block changed is not sent; 다시 읽기 says when it drops a waiting value. All on the mock device."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    stx = lambda page: page.locator("#frr-st").inner_text()
    puts = lambda st, n0=0: [x for x in st["log"][n0:] if x[0] == "PUT"]
    saves = lambda st, m="saveRig": [a for x, a in dev_methods(st) if x == m]
    lock_txt = lambda page: page.locator("#frr-lk").inner_text() if page.locator("#frr-lk").is_visible() else ""
    tst = lambda **k: dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON", "TST-B"], **k)
    row_of = lambda page: page.locator("#frr [data-k='GainA'] output").inner_text().strip() if page.locator("#frr [data-k='GainA'] output").count() else ""
    gain = lambda st: st["objs"]["Amp"]["props"]["GainA"]

    def opened(st, slot=2, wait=True):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx, wait=wait)
        if slot and wait:
            rslot(page, slot)
            page.wait_for_selector("#frr [data-k]", timeout=5000)
            page.wait_for_timeout(100)
        return ctx, page, errs

    def until(page, fn, n=60):
        for _ in range(n):
            if fn():
                return True
            page.wait_for_timeout(50)
        return bool(fn())

    def wait_st(page, rx, ms=5000):
        """wait until the status line matches rx; a timeout is a failed check below, not an exception"""
        try:
            page.wait_for_function("(r) => new RegExp(r).test(%s.querySelector('#frr-st').textContent)" % SH, arg=rx, timeout=ms)
        except Exception:
            pass

    def tap(page, k="GainA"):
        """a tap on +; once the lock is on, the button is off and the tap does nothing (no row: nothing to tap)"""
        try:
            page.locator("#frr [data-k='%s'] [data-a='up']" % k).click(force=True, timeout=2000)
        except Exception:
            pass

    def hold_first(page, st):
        """GainA 20 goes out and the device holds its answer; 80 is let go and waits behind it."""
        st["hold_put"] = True
        dev_set(page, "GainA", 200)
        until(page, lambda: st.get("held"), 40)
        dev_set(page, "GainA", 800, True)
        page.wait_for_timeout(200)
        return bool(st.get("held"))

    def answer(st, code=200):
        held = st.pop("held", [])
        st["hold_put"] = False
        for r in held:
            if code == 200:
                st["_handle"](r)
            elif code == 0:
                r.abort("failed")
            else:
                r.fulfill(status=code, content_type="application/json", body="{}")
        return len(held)

    def chains(st):
        return sum(1 for x in st["log"] if x[0] == "GET" and x[1].endswith("/Patch/Chain"))

    def came_back(page, st):
        """The page comes back to the front (visibilitychange): a read of the screen only, nothing dropped by a button."""
        n = chains(st)
        page.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))")
        for _ in range(100):
            if chains(st) > n:
                break
            page.wait_for_timeout(20)
        page.wait_for_timeout(300)

    def reload(page, st):
        n = chains(st)
        page.locator("#frr [data-a='reload']").click()
        for _ in range(100):
            if chains(st) > n:
                break
            page.wait_for_timeout(20)
        page.wait_for_timeout(300)

    def gain_puts(st, n0, v):
        out = []
        for x in puts(st, n0):
            g = json.loads(x[2] or "{}").get("GainA")
            if isinstance(g, (int, float)) and abs(g - v) < 1e-6:
                out.append(x)
        return out

    def save(page, btn="save", name=None):
        page.once("dialog", lambda d: d.accept(name) if name else d.accept())
        # v0.25.0 새 이름으로 저장 is in the menu
        rmenu(page, btn) if btn == "saveas" else page.locator("#frr [data-a='%s']" % btn).click()

    # owner_uuid (R05): on TST-A (id ...02) 20 goes out, 80 waits; the device loads another rig also named TST-A (a new
    # id) and the page comes back: 80 is not sent, the status says so
    st = dev_state_real("TST-A", ["LEMON", "TST-A", "TST-B"])
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    st["rigs"]["loadedID"] = "00000000-0000-4000-8000-0000000000ff"
    n0 = len(st["log"])
    came_back(page, st)
    answer(st)
    page.wait_for_timeout(800)
    ok(held and not gain_puts(st, n0, 0.8) and abs(gain(st) - 0.2) < 1e-6 and "다른 Rig라 안 보냄" in stx(page),
       "W38 v0.24.1 owner_uuid a value waiting on TST-A is not sent to another rig named TST-A (held %s, sent %r, %r)" % (held, [x[2] for x in puts(st, n0)], stx(page)))
    # a value pressed on the new rig goes out
    n0 = len(st["log"])
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    page.wait_for_timeout(500)
    ok(len(puts(st, n0)) == 1 and "GainA" in (puts(st, n0)[0][2] or "") and page.locator("#frr [data-a='save']").is_visible(),
       "W38 v0.24.1 owner_uuid a value pressed after the read of the new TST-A goes out (%r)" % [x[2] for x in puts(st, n0)])
    # the rig read right before a tap shows the same name with another id: nothing sent, the screen is read again
    st["rigs"]["loadedID"] = "00000000-0000-4000-8000-0000000000fe"
    n0, c0 = len(st["log"]), chains(st)
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    page.wait_for_timeout(800)
    ok(not puts(st, n0) and "이름 같고 ID 다름" in stx(page) and chains(st) > c0 and page.locator("#frr [data-a='save']").is_visible(),
       "W38 v0.24.1 owner_uuid a tap whose rig read shows the same name with another id sends nothing and reads again (%r, %r)" % ([x[2] for x in puts(st, n0)], stx(page)))
    ok(not errs, "W38 v0.24.1 owner_uuid page errors: %s" % errs[:3])
    ctx.close()
    # answers without an id: names only, as before (the waiting value goes out after the read of the same rig); the same
    # when only the older read had an id
    for name, before in (("no ids", False), ("id then none", True)):
        st = tst()
        if not before:
            del st["rigs"]["loadedID"]
        ctx, page, errs = opened(st)
        held = hold_first(page, st)
        st["rigs"].pop("loadedID", None)
        came_back(page, st)
        answer(st)
        page.wait_for_timeout(1000)
        ok(held and abs(gain(st) - 0.8) < 1e-6 and row_of(page) == "80" and "다른 Rig" not in stx(page),
           "W38 v0.24.1 owner_uuid %s: compared by name, the waiting value goes out (GainA %r, row %r, %r)" % (name, gain(st), row_of(page), stx(page)))
        ctx.close()

    # snapshot_partial (R06): the rig's name and the 14 chain slots are needed; a read without them is a failed read
    st = tst()
    ctx, page, errs = opened(st)
    for name, set_, part in (("empty rig answer", lambda: st.__setitem__("blank", {"/Evil/API/Rigs": ""}), "Rig 이름"),
                             ("no rig name", lambda: st["rigs"].pop("loadedName"), "Rig 이름"),
                             ("no chain answer", lambda: st.__setitem__("blank", {"/Evil/Engine/Patch/Chain": ""}), "블록 칸"),
                             ("chain without slots", lambda: st.__setitem__("blank", {"/Evil/Engine/Patch/Chain": "{\"Routing\": \"S\"}"}), "블록 칸")):
        set_()
        reload(page, st)
        msg, lk = stx(page), lock_txt(page)
        n0 = len(st["log"])
        tap(page)
        page.wait_for_timeout(400)
        r = page.evaluate("() => window.__flexrigRemote.api.put('/Evil/Engine/Patch/Amp', {GainA: 0.9}).then(() => 'sent', e => e.message)")
        ok("읽기 실패" in msg and part in msg and "쓰기 멈춤" in lk and not page.locator("#frr [data-a='save']").is_visible() and not puts(st, n0) and r == "lock",
           "W38 v0.24.1 snapshot_partial %s: a failed read, the stop line, no 저장, nothing written (%r, lock %r, %s)" % (name, msg, lk, r))
        st.pop("blank", None)
        st["rigs"]["loadedName"] = "TST-LEMON"
        reload(page, st)
        ok(page.locator("#frr [data-a='save']").is_visible() and "읽기 실패" not in stx(page),
           "W38 v0.24.1 snapshot_partial %s: a good read opens writing again (%r)" % (name, stx(page)))
    ok(not errs, "W38 v0.24.1 snapshot_partial page errors: %s" % errs[:3])
    ctx.close()
    # the first read without the rig's name: no slots, no 저장, the status says the read failed
    st = tst()
    st["blank"] = {"/Evil/API/Rigs": "null"}
    ctx, page, errs = opened(st, wait=False)
    wait_st(page, "읽기 실패")
    page.wait_for_timeout(300)
    ok(page.locator("#frr [data-slot]").count() == 0 and not page.locator("#frr [data-a='save']").is_visible() and "쓰기 멈춤" in lock_txt(page) and not dev_writes(st),
       "W38 v0.24.1 snapshot_partial the first read with a null rig answer is a failed read (%r)" % stx(page))
    ctx.close()
    # a normal empty chain (14 empty slots) and a missing device-name answer still read
    st = dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON"], chain=[0] * 14)
    st["blank"] = {"/Evil/Gui": ""}
    ctx, page, errs = opened(st, slot=0)
    chips = [x.strip() for x in page.locator("#frr [data-slot]").all_inner_texts()]
    ok(chips == ["+"] * 14 and page.locator("#frr [data-a='save']").is_visible() and "읽기 실패" not in stx(page) and "Flex Prime" in stx(page),
       "W38 v0.24.1 snapshot_partial 14 empty slots and no device-name answer read as before (%s, %r)" % (chips[:3], stx(page)))
    ok(not errs, "W38 v0.24.1 snapshot_partial page errors (empty chain): %s" % errs[:3])
    ctx.close()
    # merge ruling (v0.24.1): a chain answer that misses some slots (here 14) still reads; the missing slot cannot be
    # opened. Only an answer with no ModuleType slot at all is a failed read (the unit's answer shape is a device check)
    st = dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON"], chain=[0] * 14)
    st["blank"] = {"/Evil/Engine/Patch/Chain": json.dumps(dict(("ModuleType%d" % i, 0) for i in range(1, 14)))}
    ctx, page, errs = opened(st, slot=0)
    chips = [x.strip() for x in page.locator("#frr [data-slot]").all_inner_texts()]
    ok(len(chips) == 14 and chips[:13] == ["+"] * 13 and chips[13] != "+" and page.locator("#frr [data-a='save']").is_visible() and "읽기 실패" not in stx(page),
       "W38 v0.24.1 snapshot_partial a chain missing one slot still reads, that slot unknown (%s, %r)" % (chips[-2:], stx(page)))
    ok(not errs, "W38 v0.24.1 snapshot_partial page errors (partial chain): %s" % errs[:3])
    ctx.close()

    # late_readback (R07): the read-back of a tap on TST-A is held; the device loads TST-B (the same block path) and the
    # page comes back; the old answer (88) arrives last: the row keeps TST-B's value
    st = tst()
    ctx, page, errs = opened(st)
    st["hold_get"] = r"^/Evil/Engine/Patch/Amp$"
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    got = until(page, lambda: st.get("held_get"))
    st["rigs"].update(loadedName="TST-B", loadedID=9)
    st["objs"]["Amp"]["props"]["GainA"] = 0.5
    came_back(page, st)
    before = row_of(page)
    for r in st.pop("held_get", []):
        r.fulfill(status=200, content_type="application/json", body=json.dumps(dict(st["objs"]["Amp"]["props"], GainA=0.88)))
    page.wait_for_timeout(500)
    ok(got and before == "50" and row_of(page) == "50" and "TST-B" in stx(page),
       "W38 v0.24.1 late_readback an old rig's late read-back does not draw over the new rig's row (held %s, before %r, now %r)" % (bool(got), before, row_of(page)))
    ok(not errs, "W38 v0.24.1 late_readback page errors: %s" % errs[:3])
    ctx.close()

    # save_uncertain (R08): a value PUT fails while 저장 waits: no saveRig, the status says so; the next 저장 goes out
    st = tst()
    ctx, page, errs = opened(st)
    st["hold_put"] = True
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    until(page, lambda: st.get("held"))
    save(page)
    page.wait_for_timeout(300)
    early = saves(st)
    answer(st, 500)
    page.wait_for_timeout(800)
    msg = stx(page)
    ok(not early and not saves(st) and "값을 못 보내 저장 안 함" in msg and abs(gain(st) - 0.3) < 1e-6 and row_of(page) == "30",
       "W38 v0.24.1 save_uncertain a value PUT that fails while 저장 waits stops the save (saveRig %r, %r, row %r)" % (saves(st), msg, row_of(page)))
    save(page)
    wait_st(page, "저장함")
    ok(saves(st) == [[]], "W38 v0.24.1 save_uncertain the next 저장 press goes out (%r)" % saves(st))
    # 새 이름으로 저장: the same
    st["hold_put"] = True
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    until(page, lambda: st.get("held"))
    save(page, "saveas", "TST-New")
    page.wait_for_timeout(300)
    early = saves(st, "saveRigAs")
    answer(st, 500)
    page.wait_for_timeout(800)
    msg = stx(page)
    ok(not early and not saves(st, "saveRigAs") and "값을 못 보내 저장 안 함" in msg and st["rigs"]["loadedName"] == "TST-LEMON",
       "W38 v0.24.1 save_uncertain 새 이름으로 저장 does not go after a failed value PUT (%r, %r)" % (saves(st, "saveRigAs"), msg))
    save(page, "saveas", "TST-New")
    page.wait_for_timeout(800)
    ok(saves(st, "saveRigAs") == [["TST-New", -1]] and st["rigs"]["loadedName"] == "TST-New",
       "W38 v0.24.1 save_uncertain the next 새 이름으로 저장 goes out (%r)" % saves(st, "saveRigAs"))
    ok(not errs, "W38 v0.24.1 save_uncertain page errors: %s" % errs[:3])
    ctx.close()
    # the value PUT fails and its read-back fails too: writing stops until a good read
    st = tst()
    ctx, page, errs = opened(st)
    st["hold_put"] = True
    page.locator("#frr [data-k='GainA'] [data-a='up']").click()
    until(page, lambda: st.get("held"))
    save(page)
    page.wait_for_timeout(300)
    st["fail_get"] = r"^/Evil/Engine/Patch/Amp$"
    answer(st, 0)
    page.wait_for_timeout(1000)
    st["fail_get"] = None
    lk = lock_txt(page)
    n0 = len(st["log"])
    tap(page)
    page.wait_for_timeout(400)
    ok(not saves(st) and "쓰기 멈춤" in lk and not page.locator("#frr [data-a='save']").is_visible() and not puts(st, n0),
       "W38 v0.24.1 save_uncertain a failed value PUT whose read-back fails too stops writing (saveRig %r, lock %r, %r)" % (saves(st), lk, stx(page)))
    reload(page, st)
    ok(page.locator("#frr [data-a='save']").is_visible(), "W38 v0.24.1 save_uncertain a good read opens writing again")
    ok(not errs, "W38 v0.24.1 save_uncertain page errors (read-back): %s" % errs[:3])
    ctx.close()

    # save_target_verify (R09): 저장함 only when the read after saveRig shows the same rig
    for name, after, want, stop in (("another rig", lambda s: s["rigs"].update(loadedName="TST-B", loadedID=9), "기기의 Rig가 바뀜", False),
                                    ("the same name, another id", lambda s: s["rigs"].update(loadedID=99), "Rig ID가 바뀜", False),
                                    ("the read fails", lambda s: s.__setitem__("fail_get", r"^/Evil/API/Rigs$"), "확인 읽기 실패", True),
                                    ("an empty read", lambda s: s.__setitem__("blank", {"/Evil/API/Rigs": ""}), "확인 읽기 실패", True)):
        st = tst()
        st["on_save"] = after
        ctx, page, errs = opened(st)
        n0 = chains(st)
        save(page)
        page.wait_for_timeout(900)
        msg = stx(page)
        st["fail_get"] = None
        st.pop("blank", None)
        ok(saves(st) == [[]] and not msg.startswith("저장함") and "저장함" not in msg and msg.startswith("저장 보냄") and want in msg,
           "W38 v0.24.1 save_target_verify %s: no 저장함 (%r)" % (name, msg))
        if stop:
            ok("쓰기 멈춤" in lock_txt(page) and not page.locator("#frr [data-a='save']").is_visible(),
               "W38 v0.24.1 save_target_verify %s: writing stops until a read (lock %r)" % (name, lock_txt(page)))
        else:
            ok(chains(st) > n0 and page.locator("#frr [data-a='save']").is_visible(),
               "W38 v0.24.1 save_target_verify %s: the screen is read again (chain reads %d → %d)" % (name, n0, chains(st)))
        ok(not errs, "W38 v0.24.1 save_target_verify %s page errors: %s" % (name, errs[:3]))
        ctx.close()
    st = tst()
    ctx, page, errs = opened(st)
    save(page)
    wait_st(page, "저장함")
    ok(stx(page).startswith("저장함") and saves(st) == [[]], "W38 v0.24.1 save_target_verify the same rig: 저장함 (%r)" % stx(page))
    ctx.close()
    # 새 이름으로 저장 whose read after it fails says so and stops
    st = tst()
    st["on_save"] = lambda s: s.__setitem__("fail_get", r"^/Evil/API/Rigs$")
    ctx, page, errs = opened(st)
    save(page, "saveas", "TST-Next")
    page.wait_for_timeout(900)
    st["fail_get"] = None
    msg = stx(page)
    ok(saves(st, "saveRigAs") == [["TST-Next", -1]] and "저장 보냄" in msg and "확인 읽기 실패" in msg and "쓰기 멈춤" in lock_txt(page) and not page.locator("#frr [data-a='save']").is_visible(),
       "W38 v0.24.1 save_target_verify 새 이름으로 저장 with a failed read after it: no success, writing stops (%r)" % msg)
    ok(not errs, "W38 v0.24.1 save_target_verify page errors (save as): %s" % errs[:3])
    ctx.close()

    # chain_moved (4.7): the same rig, read again, shows another block in the slot the value was entered on: not sent
    st = tst()
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    st["chain"][1] = 8
    dev_make(st, 2)
    n0 = len(st["log"])
    came_back(page, st)
    answer(st)
    page.wait_for_timeout(800)
    ok(held and not gain_puts(st, n0, 0.8) and "칸의 블록이 바뀌어" in stx(page) and "기다리던 값 안 보냄" in stx(page) and page.locator("#frr [data-slot='2']").inner_text().strip() == "Tri Fuzz",
       "W38 v0.24.1 chain_moved a value waiting on slot 2 is not sent after the slot shows another block (held %s, sent %r, %r)" % (held, [x[2] for x in puts(st, n0)], stx(page)))
    ok(not errs, "W38 v0.24.1 chain_moved page errors: %s" % errs[:3])
    ctx.close()

    # reload_says (v0.23.2 deferred): 다시 읽기 that drops a waiting value says so; with nothing waiting it does not
    st = tst()
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    n0 = len(st["log"])
    reload(page, st)
    msg = stx(page)
    answer(st)
    page.wait_for_timeout(600)
    ok(held and "기다리던 값 안 보냄" in msg and not gain_puts(st, n0, 0.8), "W38 v0.24.1 reload_says 다시 읽기 says the waiting value was not sent (%r)" % msg)
    reload(page, st)
    ok("기다리던 값 안 보냄" not in stx(page) and "다시 읽음" in stx(page), "W38 v0.24.1 reload_says with nothing waiting it says only 다시 읽음 (%r)" % stx(page))
    ok(all(m in ("saveRigAs", "saveRig") for m, a in dev_methods(st)), "W38 v0.24.1 only saveRigAs and saveRig are called")
    ok(not errs, "W38 v0.24.1 reload_says page errors: %s" % errs[:3])
    ctx.close()


def w38_save_review(browser, kw):
    """v0.24.1 final review of the remote: a value dropped while 저장 waits (닫기, or the slot's block changed on a read)
    keeps the save from going out; a read started before a save cannot reopen writing after the save's confirm read
    failed; an empty rig name reads as a read-only screen (a missing name is still a failed read). Mock device only."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    stx = lambda page: page.evaluate("() => %s.querySelector('#frr-st').textContent" % SH)
    tst = lambda: dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON", "TST-B"])

    def opened(st, slot=2, wait=True):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx, wait=wait)
        if slot and wait:
            rslot(page, slot)
            page.wait_for_selector("#frr [data-k]", timeout=5000)
            page.wait_for_timeout(100)
        return ctx, page, errs

    def until(page, fn, n=60):
        for _ in range(n):
            if fn():
                return True
            page.wait_for_timeout(50)
        return bool(fn())

    def hold_first(page, st):
        st["hold_put"] = True
        dev_set(page, "GainA", 200)
        until(page, lambda: st.get("held"), 40)
        dev_set(page, "GainA", 800, True)
        page.wait_for_timeout(200)
        return bool(st.get("held"))

    def answer(st):
        held = st.pop("held", [])
        st["hold_put"] = False
        for r in held:
            st["_handle"](r)

    def save(page):
        page.once("dialog", lambda d: d.accept())
        page.locator("#frr [data-a='save']").click()

    saves = lambda st: [m for m, a in dev_methods(st) if m == "saveRig"]
    # A: 20 on the way, 80 waiting, 저장, then 닫기 drops 80: the save does not go out
    st = tst()
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    save(page)
    page.wait_for_timeout(200)
    rmenu(page, "close")
    page.wait_for_timeout(100)
    answer(st)
    page.wait_for_timeout(1200)
    ok(held and not saves(st), "W38 review A 닫기 drops a waiting value while 저장 waits: no saveRig (%r)" % dev_methods(st))
    ok(not errs, "W38 review A page errors: %s" % errs[:3])
    ctx.close()
    # B: the same, but the slot's block changes and the page comes back (a read drops 80): no saveRig, the line says so
    st = tst()
    ctx, page, errs = opened(st)
    held = hold_first(page, st)
    save(page)
    page.wait_for_timeout(200)
    st["chain"][1] = 8
    dev_make(st, 2)
    page.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_timeout(600)
    answer(st)
    page.wait_for_timeout(1200)
    ok(held and not saves(st) and "저장함" not in stx(page), "W38 review B a value dropped by a read while 저장 waits: no saveRig, no 저장함 (%r, %r)" % (dev_methods(st), stx(page)))
    ok(not errs, "W38 review B page errors: %s" % errs[:3])
    ctx.close()
    # C: a screen read held from before the save answers after the save's confirm read failed: writing stays stopped
    st = tst()
    ctx, page, errs = opened(st)
    st["hold_get"] = r"^/Evil/Gui$"
    page.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))")
    until(page, lambda: st.get("held_get"))
    st["on_save"] = lambda s: s.__setitem__("fail_get", r"^/Evil/API/Rigs$")
    save(page)
    page.wait_for_timeout(900)
    m1 = stx(page)
    for r in st.pop("held_get", []):
        r.fulfill(status=200, content_type="application/json", body=json.dumps(st["gui"]))
    page.wait_for_timeout(600)
    ok("확인 읽기 실패" in m1 and not page.locator("#frr [data-a='save']").is_visible() and "읽기" in stx(page),
       "W38 review C an older read does not reopen writing after a failed confirm read (%r -> %r, 저장 %s)" % (m1, stx(page), page.locator("#frr [data-a='save']").is_visible()))
    ok(not errs, "W38 review C page errors: %s" % errs[:3])
    ctx.close()
    # E: an empty rig name (an unsaved rig on the unit, maybe) reads as a read-only screen, not a failed read
    st = dev_state(rig="LEMON", names=["LEMON"])
    st["rigs"]["loadedName"] = ""
    ctx, page, errs = opened(st, slot=0, wait=False)
    page.wait_for_timeout(1500)
    ok(page.locator("#frr [data-slot]").count() == 14 and "읽기 실패" not in stx(page) and not page.locator("#frr [data-a='save']").is_visible(),
       "W38 review E an empty rig name reads, read only (%r, slots %d)" % (stx(page), page.locator("#frr [data-slot]").count()))
    ok(not errs, "W38 review E page errors: %s" % errs[:3])
    ctx.close()


def w38_gpt4(browser, kw):
    """v0.25.0 (GPT review v0.4.0 R10~R16, remote save and confirm): 저장 and 새 이름으로 저장 do not go out while a value
    the device has not confirmed is open: a value write that failed and whose read-back has not answered (R10, R11; the
    pressed save stops, it does not wait), a failed write whose read-back has no value of the key (R12: writing stops
    until a read of the screen), a read-back that differs from the value sent in the key's unit and step (R15: both values
    side by side, nothing resent, a read of the screen or a second press whose confirm names both); a save also waits
    for the read-back of a value the device took. After saveRig a read that still says dirty is not 저장함 (R13); a read
    without the id keeps the names-only comparison, said at that level (R14, H-16). Without the block list the screen
    reads only and no write, save or copy request goes out, buttons and request paths alike (R16, canDo). Mock device."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    stx = lambda page: page.evaluate("() => %s.querySelector('#frr-st').textContent" % SH)
    puts = lambda st, n0=0: [x for x in st["log"][n0:] if x[0] == "PUT"]
    saves = lambda st, m="saveRig": [a for x, a in dev_methods(st) if x == m]
    lock_txt = lambda page: page.locator("#frr-lk").inner_text() if page.locator("#frr-lk").is_visible() else ""
    vis = lambda page, sel: page.locator("#frr " + sel).count() > 0 and page.locator("#frr " + sel).first.is_visible()
    tst = lambda: dev_state(rig="TST-LEMON", names=["LEMON", "TST-LEMON", "TST-B"])
    AMP = "/Evil/Engine/Patch/Amp"
    amp = lambda st, **k: json.dumps(dict(st["objs"]["Amp"]["props"], **k))
    can = lambda page: page.evaluate("() => ['edit', 'save', 'saveas', 'copy'].map(a => window.__flexrigRemote.canDo ? window.__flexrigRemote.canDo(a) : null)")
    direct = lambda page, js: page.evaluate("() => %s.then(() => 'sent', e => e.message)" % js)

    def opened(st, slot=2, wait=True):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx, wait=wait)
        if slot and wait:
            rslot(page, slot)
            page.wait_for_selector("#frr [data-k]", timeout=5000)
            page.wait_for_timeout(100)
        return ctx, page, errs

    def until(page, fn, n=60):
        for _ in range(n):
            if fn():
                return True
            page.wait_for_timeout(50)
        return bool(fn())

    def answer(st, code=200):
        held = st.pop("held", [])
        st["hold_put"] = False
        for r in held:
            if code == 200:
                st["_handle"](r)
            else:
                r.fulfill(status=code, content_type="application/json", body="{}")
        return len(held)

    def press(page, btn="save", name=None, accept=True, ms=900):
        """a press of 저장 (or 새 이름으로 저장): the messages of the dialogs it opened (accepted, or dismissed)"""
        asked = []

        def on(d):
            asked.append(d.message)
            if not accept:
                d.dismiss()
            elif name and d.type == "prompt":
                d.accept(name)
            else:
                d.accept()
        page.on("dialog", on)
        try:
            # v0.25.0 새 이름으로 저장 is in the menu
            rmenu(page, btn) if btn == "saveas" else page.locator("#frr [data-a='%s']" % btn).click(timeout=2000)
        except Exception:
            pass
        page.wait_for_timeout(ms)
        page.remove_listener("dialog", on)
        return asked

    def enter(page, k, val):
        """a value typed with the number button (one value, one request)"""
        page.once("dialog", lambda d: d.accept(val))
        page.locator("#frr [data-k='%s'] [data-a='num']" % k).click()

    def chains(st):
        return sum(1 for x in st["log"] if x[0] == "GET" and x[1].endswith("/Patch/Chain"))

    def reload(page, st):
        n = chains(st)
        page.locator("#frr [data-a='reload']").click()
        for _ in range(100):
            if chains(st) > n:
                break
            page.wait_for_timeout(20)
        page.wait_for_timeout(400)

    def tap_up(page):
        try:
            page.locator("#frr [data-k='GainA'] [data-a='up']").click(timeout=2000)
        except Exception:
            pass

    # R10, R11: GainA 31 is written and fails (500); its read-back is held when 저장 / 새 이름으로 저장 is pressed: that save
    # stops (no dialog, no method) and does not go when the read-back answers; the read-back shows both values; the next
    # press asks with them and goes once; nothing is resent
    for rid, btn, meth, name, want in (("R10", "save", "saveRig", None, [[]]), ("R11", "saveas", "saveRigAs", "TST-R11", [["TST-R11", -1]])):
        st = tst()
        ctx, page, errs = opened(st)
        st["hold_put"] = True
        tap_up(page)
        until(page, lambda: st.get("held"))
        st["hold_get"] = r"^/Evil/Engine/Patch/Amp$"
        answer(st, 500)
        held = until(page, lambda: st.get("held_get"))
        asked = press(page, btn, name, ms=700)
        early, m1 = saves(st, meth), stx(page)
        for r in st.pop("held_get", []):
            r.fulfill(status=200, content_type="application/json", body=amp(st))
        page.wait_for_timeout(900)
        m2 = stx(page)
        ok(held and not early and not saves(st, meth) and not asked and "저장 안 함" in m1,
           "W38 gpt4 %s a failed write whose read-back has not answered stops %s (held %s, %r, asked %r, %r)" % (rid, meth, held, saves(st, meth), asked, m1))
        ok("보냄 31 · 읽음 30" in m2, "W38 gpt4 %s the read-back after the failed write shows both values (%r)" % (rid, m2))
        asked = press(page, btn, name)
        page.wait_for_timeout(300)
        ok(saves(st, meth) == want and asked and "보냄 31 · 읽음 30" in asked[0],
           "W38 gpt4 %s the next press asks with both values and goes once (%r, asked %r)" % (rid, saves(st, meth), asked))
        ok(len([x for x in puts(st) if "GainA" in (x[2] or "")]) == 1, "W38 gpt4 %s the failed value is not sent again (%r)" % (rid, [x[2] for x in puts(st)]))
        ok(not errs, "W38 gpt4 %s page errors: %s" % (rid, errs[:3]))
        ctx.close()
    # the normal save goes once (a tap read back, then 저장), and a 저장 pressed while the tap's read-back is on the way
    # waits for it and goes once too
    st = tst()
    ctx, page, errs = opened(st)
    tap_up(page)
    page.wait_for_timeout(600)
    asked = press(page)
    ok(saves(st) == [[]] and stx(page).startswith("저장함") and asked and "보냄" not in asked[0],
       "W38 gpt4 control a normal save goes once (%r, %r, asked %r)" % (saves(st), stx(page), asked))
    tap_up(page)
    asked = press(page, ms=1200)
    ok(saves(st) == [[], []] and stx(page).startswith("저장함") and abs(st["objs"]["Amp"]["props"]["GainA"] - 0.32) < 1e-6,
       "W38 gpt4 control 저장 right after a tap waits for its read-back and goes once (%r, %r)" % (saves(st), stx(page)))
    ok(not errs, "W38 gpt4 control page errors: %s" % errs[:3])
    ctx.close()

    # R12: the write fails and its read-back has no value of the key (an empty answer, an answer without GainA): not
    # confirmed: writing and saving stop until a read of the screen (no saveRig, the request path refuses too)
    for name, body in (("an empty answer", "{}"), ("an answer without the key", json.dumps({"Bass": 0.6}))):
        st = tst()
        ctx, page, errs = opened(st)
        st["hold_put"] = True
        tap_up(page)
        until(page, lambda: st.get("held"))
        st["blank"] = {AMP: body}
        answer(st, 500)
        page.wait_for_timeout(700)
        shown, lk, m = vis(page, "[data-a='save']"), lock_txt(page), stx(page)
        if shown:
            press(page)
        r = direct(page, "window.__flexrigRemote.api.call('/Evil/API/Rigs', 'saveRig', [])")
        page.wait_for_timeout(300)
        ok(not saves(st) and not shown and r == "lock" and "쓰기 멈춤" in lk and "값 없음" in m,
           "W38 gpt4 R12 %s after a failed write is not a confirmation: 저장 stops (saveRig %r, 저장 %s, %s, lock %r, %r)" % (name, saves(st), shown, r, lk, m))
        st.pop("blank", None)
        reload(page, st)
        ok(vis(page, "[data-a='save']") and "쓰기 멈춤" not in lock_txt(page), "W38 gpt4 R12 %s a read of the screen opens writing again (%r)" % (name, stx(page)))
        ok(not errs, "W38 gpt4 R12 %s page errors: %s" % (name, errs[:3]))
        ctx.close()

    # R15: 80 goes out and the device reads 10: both values side by side when it is read back; 저장 stops (no dialog), and
    # nothing is sent again; a read of the screen is the fresh read: the next 저장 goes once without naming values
    st = tst()
    ctx, page, errs = opened(st)
    st["blank"] = {AMP: amp(st, GainA=0.1)}
    enter(page, "GainA", "80")
    page.wait_for_timeout(700)
    m1, n1 = stx(page), len(st["log"])
    asked = press(page)
    m2 = stx(page)
    ok("보냄 80 · 읽음 10" in m1 and "다름" in m1, "W38 gpt4 R15 the read-back that differs shows both values (%r)" % m1)
    ok(not saves(st) and not asked and "보냄 80 · 읽음 10" in m2 and "저장 안 함" in m2,
       "W38 gpt4 R15 저장 stops on a value read back different (saveRig %r, asked %r, %r)" % (saves(st), asked, m2))
    ok(not puts(st, n1), "W38 gpt4 R15 nothing is sent again (%r)" % [x[2] for x in puts(st, n1)])
    reload(page, st)
    asked = press(page)
    ok(saves(st) == [[]] and asked and "보냄" not in asked[0] and stx(page).startswith("저장함"),
       "W38 gpt4 R15 after a read of the screen 저장 goes once (%r, asked %r, %r)" % (saves(st), asked, stx(page)))
    ok(not errs, "W38 gpt4 R15 page errors: %s" % errs[:3])
    ctx.close()
    # the user's choice: the second press asks with both values; dismissed, nothing goes; accepted, the save goes once
    st = tst()
    ctx, page, errs = opened(st)
    st["blank"] = {AMP: amp(st, GainA=0.1)}
    enter(page, "GainA", "80")
    page.wait_for_timeout(700)
    a1 = press(page)
    a2 = press(page, accept=False)
    s2 = saves(st)
    a3 = press(page)
    ok(not a1 and a2 and "보냄 80 · 읽음 10" in a2[0] and not s2 and a3 and saves(st) == [[]] and not puts(st, 0)[1:],
       "W38 gpt4 R15 the second press names both values; dismissed nothing goes, accepted once (asked %r %r %r, saveRig %r → %r)" % (a1, a2, a3, s2, saves(st)))
    ok(not errs, "W38 gpt4 R15 choice page errors: %s" % errs[:3])
    ctx.close()
    # a 저장 pressed while the read-back is on the way waits for it, then stops on the difference
    st = tst()
    ctx, page, errs = opened(st)
    st["hold_get"] = r"^/Evil/Engine/Patch/Amp$"
    enter(page, "GainA", "80")
    held = until(page, lambda: st.get("held_get"))
    asked = press(page, ms=500)
    early = saves(st)
    for r in st.pop("held_get", []):
        r.fulfill(status=200, content_type="application/json", body=amp(st, GainA=0.1))
    page.wait_for_timeout(900)
    ok(held and not early and not saves(st) and "보냄 80 · 읽음 10" in stx(page) and "저장 안 함" in stx(page),
       "W38 gpt4 R15 저장 waits for the read-back on the way and stops on the difference (held %s, %r → %r, %r)" % (held, early, saves(st), stx(page)))
    ok(not errs, "W38 gpt4 R15 wait page errors: %s" % errs[:3])
    ctx.close()
    # compared in the key's unit and step: GainA (0~100, step 1) read 80.4 for 80 is the same value (저장 goes on the first
    # press); AIR Delay Delay (1~4000 ms, step 1) read 105 ms for 100 ms differs although the slider moved by 0.1 %
    st = tst()
    ctx, page, errs = opened(st)
    st["blank"] = {AMP: amp(st, GainA=0.804)}
    enter(page, "GainA", "80")
    page.wait_for_timeout(700)
    m1 = stx(page)
    asked = press(page)
    ok("다름" not in m1 and saves(st) == [[]] and stx(page).startswith("저장함"),
       "W38 gpt4 R15 a read-back within half a step is the same value (%r, saveRig %r, %r)" % (m1, saves(st), stx(page)))
    ctx.close()
    st = tst()
    ctx, page, errs = opened(st, slot=5)
    st["blank"] = {"/Evil/Engine/Patch/AIR_Delay": json.dumps(dict(st["objs"]["AIR_Delay"]["props"], Delay=0.026))}
    enter(page, "Delay", "100")
    page.wait_for_timeout(700)
    m1 = stx(page)
    asked = press(page)
    ok("보냄 100 ms · 읽음 105 ms" in m1 and not saves(st) and not asked,
       "W38 gpt4 R15 Delay read 105 ms for 100 ms differs in its unit and stops 저장 (%r, saveRig %r)" % (m1, saves(st)))
    ok(not errs, "W38 gpt4 R15 unit page errors: %s" % errs[:3])
    ctx.close()

    # R13: after saveRig the device still says dirty: the request went out, the device has not saved: no 저장함, the
    # state is said once
    st = tst()
    st["on_save"] = lambda s: s["rigs"].__setitem__("dirty", True)
    ctx, page, errs = opened(st)
    press(page)
    msg = stx(page)
    ok(saves(st) == [[]] and "저장함" not in msg and msg.startswith("저장 보냄 · 기기는 아직 저장 안 한 변경") and msg.count("저장 안 한 변경") == 1 and vis(page, "[data-a='save']"),
       "W38 gpt4 R13 a read that still says dirty after saveRig is not 저장함 (%r)" % msg)
    ok(not errs, "W38 gpt4 R13 page errors: %s" % errs[:3])
    ctx.close()

    # R14: the read after saveRig has the rig's name but no id (the read before had one): compared by name only (the same
    # rig: writing stays open, no read again, the next value goes out), said at that level, not 저장함
    st = dev_state_real("TST-A", ["LEMON", "TST-A", "TST-B"])
    st["on_save"] = lambda s: s["rigs"].pop("loadedID", None)
    ctx, page, errs = opened(st)
    c0 = chains(st)
    press(page)
    msg = stx(page)
    ok(saves(st) == [[]] and "저장함" not in msg and msg.startswith("저장 보냄") and "이름으로만 확인" in msg,
       "W38 gpt4 R14 a read without the id after saveRig: names only, said at that level (%r)" % msg)
    n0 = len(st["log"])
    tap_up(page)
    page.wait_for_timeout(600)
    ok(vis(page, "[data-a='save']") and chains(st) == c0 and "쓰기 멈춤" not in lock_txt(page) and len(puts(st, n0)) == 1,
       "W38 gpt4 R14 names only: the same rig, writing stays open, no read again (chain reads %d → %d, PUT %r)" % (c0, chains(st), [x[2] for x in puts(st, n0)]))
    ok(not errs, "W38 gpt4 R14 page errors: %s" % errs[:3])
    ctx.close()
    # a device that gives no id at all: names are the only identity: 저장함 as before
    st = tst()
    del st["rigs"]["loadedID"]
    ctx, page, errs = opened(st)
    press(page)
    ok(saves(st) == [[]] and stx(page).startswith("저장함"), "W38 gpt4 R14 no id in any read: 저장함 as before (%r)" % stx(page))
    ctx.close()

    # R16: the block list (ModuleTypes) cannot be read, the chain names its 14 slots: the screen says 읽기만 and no write,
    # save or copy request goes out (canDo answers no for every action; the buttons and the request paths agree); once
    # the block list reads, the same rig opens again
    for rig, names in (("TST-LEMON", ["LEMON", "TST-LEMON", "TST-B"]), ("LEMON", ["LEMON", "TST-LEMON"])):
        st = dev_state(rig=rig, names=names)
        st["noblocks"] = True
        st["blank"] = {"/Evil/Engine/Patch/Chain": json.dumps(dict([("ModuleType%d" % (i + 1), DEV_TYPES[v]) for i, v in enumerate(st["chain"])] + [("Routing", "S")]))}
        ctx, page, errs = opened(st, slot=0)
        chips = [x.strip() for x in page.locator("#frr [data-slot]").all_inner_texts()]
        m, lk, cd = stx(page), lock_txt(page), can(page)
        bt = [vis(page, "[data-a='save']"), vis(page, "[data-a='saveas']"), page.locator("#frr [data-a='copy']:not([disabled])").count()]
        rslot(page, 2)
        page.wait_for_selector("#frr [data-k]", timeout=5000)
        page.wait_for_timeout(100)
        dis = page.locator("#frr [data-k='GainA'] [data-a='up']").is_disabled()
        try:
            page.locator("#frr [data-k='GainA'] [data-a='up']").click(force=True, timeout=1000)
        except Exception:
            pass
        page.wait_for_timeout(300)
        rq = [direct(page, "window.__flexrigRemote.api.put('%s', {GainA: 0.9})" % AMP),
              direct(page, "window.__flexrigRemote.api.call('/Evil/API/Rigs', 'saveRig', [])"),
              direct(page, "window.__flexrigRemote.api.call('/Evil/API/Rigs', 'saveRigAs', ['TST-R16', -1])")]
        page.wait_for_timeout(300)
        ok(chips[1] == "Amp" and "읽기만" in m and "블록 목록" in lk and bt == [False, False, 0] and dis,
           "W38 gpt4 R16 %s no block list: 읽기만 and no 저장, 새 이름, 복사본 or value button (%r, lock %r, buttons %r, up disabled %s)" % (rig, m, lk, bt, dis))
        ok(cd == [False, False, False, False] and rq == ["lock", "lock", "lock"] and not dev_writes(st),
           "W38 gpt4 R16 %s canDo says no and the request paths refuse: nothing sent (canDo %r, %r, writes %r)" % (rig, cd, rq, dev_writes(st)))
        st["noblocks"] = False
        reload(page, st)
        tst_rig = rig.startswith("TST-")
        ok(can(page) == ([True, True, True, False] if tst_rig else [False, False, False, True]) and
           (vis(page, "[data-a='save']") if tst_rig else page.locator("#frr [data-a='copy']:not([disabled])").count() == 1),
           "W38 gpt4 R16 %s once the block list reads, the rig opens as before (canDo %r, %r)" % (rig, can(page), lock_txt(page)))
        ok(not errs, "W38 gpt4 R16 %s page errors: %s" % (rig, errs[:3]))
        ctx.close()


def w41_remote(browser, kw):
    """v0.25.0 T0 (plan v0.25.0 B and D T0, concept 1 샴페인 패널): the remote's main screen is one scene x block grid on
    a YOU-shaped mock rig. w41_layout: at 390 x 844 and 320 x 568 nothing goes sideways, every target is 44 x 44, 저장
    and 부르기 are 52 tall, the grid starts within 260 px (song rig 290) and its header row stays on top, the status chip
    says one of three states, '지금' marks only the scene now, a song rig's grid looks read-only and writes nothing, the
    device name shows no markup, the result line stays after a read and the menu keeps 5 lines, the menu has the version
    and a manual link (no request), no violet, no banned word. w41_grid: a cell is one FootSwitch PUT of that scene's
    slot key (켬 <-> 끔, 그대로 -> 켬), an amp cell one SceneDoubleSwitch PUT, a two-state scene's cells say 두 상태 and
    take no tap, more than three scenes show one bank of three with A/B; a scene header opens a preview (지금 A3 / 보는
    중 A1) and only 기기에서 A1 부르기 sends. w41_add: +12 and 블록 넣기 open the add sheet; a block picked there after
    its slot is one chain PUT. The three marked sections and the ACT table for T1~T3 are in the file."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    src = open(REMOTE_FILE, encoding="utf-8").read()
    ok(all(("// ---- [%s]" % t) in src for t in ("T1", "T2", "T3")) and "var ACT = {}" in src and "VIEW = {}" in src,
       "W41 the remote has the ACT table and three marked sections for T1~T3")
    cell = lambda page, k: page.locator("#frr [data-cell='%s']" % k)
    txt = lambda page, sel: page.locator("#frr " + sel).first.inner_text().strip() if page.locator("#frr " + sel).count() else None
    chain_puts = lambda st: [json.loads(x[2]) for x in st["log"] if x[0] == "PUT" and x[1].endswith("/Evil/Engine/Patch/Chain")]

    def until(page, fn, n=80):
        for _ in range(n):
            if fn():
                return True
            page.wait_for_timeout(50)
        return bool(fn())

    def opened(st, size=None):
        k = dict(kw)
        if size:
            k["viewport"] = {"width": size[0], "height": size[1]}
        ctx = browser.new_context(**k)
        mock_dev(ctx, st)
        out = []
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("request", lambda q: out.append(q.url) if not q.url.startswith(DEV + "/") else None)
        page.goto(DEV + "/api/v1")
        page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
        rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
        try:
            page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
            page.wait_for_timeout(150)
        except Exception:
            pass
        return ctx, page, errs, out

    # one look at the screen: sideways overflow, small targets, text, colors, the grid's top
    LOOK = """() => { const r = %s, fr = r && r.getElementById('frr'), W = innerWidth, out = {over: [], small: [], violet: [], top: null, text: '', tall: {}};
      if (!fr) return out;
      const box = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return (!b.width || !b.height || s.visibility === 'hidden') ? null : b; };
      const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && e.className.baseVal === undefined ? '.' + String(e.className).replace(/ /g, '.') : '') + ' ' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 18);
      const violet = c => { const m = /rgba?\\(([^)]+)\\)/g; let x, bad = false; while ((x = m.exec(c))) { const v = x[1].split(/[ ,\\/]+/).map(Number), R = v[0] / 255, G = v[1] / 255, B = v[2] / 255, A = v.length > 3 ? v[3] : 1;
        const mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn; if (A < 0.05 || d < 0.12) continue;
        let h = mx === R ? ((G - B) / d) %% 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; h = (h * 60 + 360) %% 360; if (h >= 255 && h <= 330) bad = true; } return bad; };
      fr.querySelectorAll('*').forEach(e => { const b = box(e); if (!b) return; if (b.right > W + 0.5 || b.left < -0.5) out.over.push(name(e) + ' ' + Math.round(b.left) + '~' + Math.round(b.right));
        const s = getComputedStyle(e); if ([s.color, s.backgroundColor, s.borderTopColor, s.borderBottomColor, s.outlineColor, s.boxShadow, s.backgroundImage].some(violet)) out.violet.push(name(e)); });
      fr.querySelectorAll('button, a, select, input').forEach(e => { const b = box(e); if (b && (b.width < 43.5 || b.height < 43.5)) out.small.push(name(e) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); });
      [['save', "[data-a='save']"], ['fire', "#frr-pn [data-a='fire']"]].forEach(p => { const e = fr.querySelector(p[1]), b = e && box(e); if (b) out.tall[p[0]] = Math.round(b.height); });
      fr.querySelectorAll('button').forEach(e => { const t = e.textContent.trim(), b = box(e); if (b && /^[−+-]1$/.test(t)) out.tall[t] = Math.round(b.height); });
      const g = r.getElementById('frr-sc'); if (g && box(g)) out.top = Math.round(g.getBoundingClientRect().top);
      out.text = fr.textContent + ' ' + Array.from(fr.querySelectorAll('[aria-label],[placeholder]')).map(e => (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('placeholder') || '')).join(' ');
      out.wide = [document.documentElement.scrollWidth, W, fr.scrollWidth, fr.clientWidth];
      return out; }""" % SH

    def look(page, where, seen):
        o = page.evaluate(LOOK)
        seen.append(o["text"])
        ok(not o["over"] and o["wide"][0] <= o["wide"][1] and o["wide"][2] <= o["wide"][3], "W41 layout %s: nothing sideways (%r %r)" % (where, o["over"][:4], o.get("wide")))
        ok(not o["small"], "W41 layout %s: every target 44 x 44 (%r)" % (where, o["small"][:6]))
        ok(not o["violet"], "W41 layout %s: no violet (%r)" % (where, o["violet"][:4]))
        return o

    # ---------------------------------------------------------------- w41_layout
    seen = []
    for size in ((390, 844), (320, 568)):
        w = "%dx%d" % size
        st = dev_you()
        ctx, page, errs, out = opened(st, size)
        o = look(page, w + " TST main", seen)
        chip = txt(page, "#frr-chip")
        # plan B measured the concept at 246 px (TST, 390) and 271~277 px (song rig, 320); at 320 the concept's TST screen
        # (Scene 음량 and the tap scope in) starts near 298 px
        lim = 260 if size[0] == 390 else 300
        ok(o["top"] is not None and o["top"] <= lim and chip == "TST · 고칠 수 있음", "W41 layout %s TST: grid starts at %r px (<= %d), chip %r" % (w, o["top"], lim, chip))
        ok(o["tall"].get("save", 0) >= 52 and all(v >= 52 for k, v in o["tall"].items()), "W41 layout %s: 저장 (and -1/+1 when there) 52 tall (%r)" % (w, o["tall"]))
        heads = page.evaluate("() => Array.from(%s.querySelectorAll('#frr-sc [data-scene]')).map(b => [b.getAttribute('data-scene'), /지금/.test(b.textContent)])" % SH)
        ok(heads == [["1", False], ["2", False], ["3", True]], "W41 layout %s: '지금' on the header of the scene now only (A3) (%r)" % (w, heads))
        st_line = txt(page, "#frr-st") or ""
        ok("<" not in st_line and "FLEX PRIME" in st_line and page.locator("#frr-rn").count() == 1 and txt(page, "#frr-rn") == "TST-YOU",
           "W41 layout %s: the rig name is the title, the device name has no markup (%r, %r)" % (w, txt(page, "#frr-rn"), st_line))
        sv = page.locator("#frr [data-a='save']")
        ok(sv.count() == 1 and sv.is_visible() and "pri" in (sv.get_attribute("class") or ""), "W41 layout %s TST: 저장 is the main action in the bottom bar" % w)
        if size == (320, 568):
            stick = page.evaluate("""() => { const r = %s, s = r.querySelector('.scr'), g = r.getElementById('frr-sc'); if (!s || !g) return null; s.scrollTop = 1e4;
                const a = s.getBoundingClientRect().top, b = g.getBoundingClientRect().top, c = r.querySelector('#frr-ch .r'); return [Math.round(a), Math.round(b), c ? Math.round(c.getBoundingClientRect().top) : null, s.scrollTop]; }""" % SH)
            ok(stick and stick[3] > 0 and abs(stick[0] - stick[1]) <= 1 and stick[2] is not None and stick[2] < stick[1],
               "W41 layout 320: the header row stays on top while the grid scrolls (%r)" % stick)
            page.evaluate("() => { const s = %s.querySelector('.scr'); if (s) s.scrollTop = 0; }" % SH)
        # the sheets: a block, a scene, an empty slot, the menu
        rslot(page, 8) if page.locator("#frr [data-slot='8']").count() else None
        try:
            page.wait_for_selector("#frr-pn [data-k='Gain']", timeout=3000)
        except Exception:
            pass
        look(page, w + " block sheet", seen)
        ok(page.locator("#frr-sh").count() == 1 and page.locator("#frr-sh").is_visible() and page.locator("#frr-pn [data-a='rm']").count() == 1
           and page.locator("#frr-pn [data-a='on']").count() == 1 and page.locator("#frr-pn [data-k='Gain'] [data-a='up']").count() == 1,
           "W41 layout %s: a block name opens its sheet (켜짐, 빼기, value rows)" % w)
        if page.locator("#frr [data-scene='1']").count():
            rscene(page, 1)
            page.wait_for_timeout(150)
        o = look(page, w + " scene sheet", seen)
        ok(o["tall"].get("fire", 0) >= 52, "W41 layout %s: 부르기 52 tall (%r)" % (w, o["tall"]))
        if page.locator("#frr [data-slot='12']").count():
            rslot(page, 12)
            page.wait_for_timeout(150)
        look(page, w + " add sheet", seen)
        if page.locator("#frr [data-a='menu']").count():
            rmenu(page)
            page.wait_for_timeout(150)
        look(page, w + " menu", seen)
        rclose(page)
        ok(not out and not errs, "W41 layout %s: no request off the device, no page error (%r, %r)" % (w, out[:3], errs[:3]))
        ctx.close()
        # a song rig: read-only grid, 복사본 만들기 the main action
        st = dev_you(rig="YOU")
        ctx, page, errs, out = opened(st, size)
        o = look(page, w + " song rig", seen)
        chip = txt(page, "#frr-chip")
        cp = page.locator("#frr [data-a='copy']")
        ok(o["top"] is not None and o["top"] <= 290 and chip == "곡 Rig · 읽기만" and cp.count() == 1 and cp.is_visible() and "pri" in (cp.get_attribute("class") or "")
           and not page.locator("#frr [data-a='save']").is_visible(),
           "W41 layout %s song rig: grid at %r px (<= 290), chip %r, 복사본 만들기 the main action, no 저장" % (w, o["top"], chip))
        ctx.close()

    # read-only cells look different and take no tap; the stopped state
    def cellbg(page, k):
        return page.evaluate("k => { const e = %s.querySelector(`[data-cell='${k}']`); if (!e) return null; const s = getComputedStyle(e); return [s.backgroundColor, s.boxShadow, e.disabled]; }" % SH, k)
    st = dev_you()
    ctx, page, errs, out = opened(st)
    tst_bg = cellbg(page, "1:1")
    ctx.close()
    st = dev_you(rig="YOU")
    ctx, page, errs, out = opened(st)
    ro_bg = cellbg(page, "1:1")
    page.evaluate("() => %s.querySelectorAll('[data-cell]').forEach(b => b.click())" % SH)
    page.wait_for_timeout(600)
    ok(tst_bg and ro_bg and ro_bg[:2] != tst_bg[:2] and ro_bg[2] and not tst_bg[2] and not dev_writes(st),
       "W41 layout song rig: cells drawn read-only (no fill) and a tap writes nothing (%r vs %r, %r)" % (tst_bg, ro_bg, dev_writes(st)))
    ctx.close()
    st = dev_you()
    ctx, page, errs, out = opened(st)
    st["fail_get"] = r"^/Evil/API/Rigs$"
    page.locator("#frr [data-a='reload']").click()
    until(page, lambda: txt(page, "#frr-chip") == "멈춤 · 다시 읽기")
    ok(txt(page, "#frr-chip") == "멈춤 · 다시 읽기" and not dev_writes(st), "W41 layout a failed read: chip 멈춤 · 다시 읽기 (%r)" % txt(page, "#frr-chip"))
    ctx.close()

    # ---------------------------------------------------------------- w41_grid
    st = dev_you()
    ctx, page, errs, out = opened(st)

    def tap(k):
        n0, before = len(fs_puts(st)), txt(page, "[data-cell='%s']" % k)
        if not cell(page, k).count():
            return None, before, None
        cell(page, k).click()
        until(page, lambda: len(fs_puts(st)) > n0 and txt(page, "[data-cell='%s']" % k) != before and cell(page, k).is_enabled())
        return fs_puts(st)[n0:], before, txt(page, "[data-cell='%s']" % k)

    n0 = len(st["log"])
    r1 = tap("1:3")
    pre = st["log"][n0:]
    pi = [i for i, x in enumerate(pre) if x[0] == "PUT"]
    ok(r1 == ([{"Scene1_2_Mode": 1}], "끔", "켬") and pi and any(x[1].endswith("/Patch/Chain") for x in pre[:pi[0]]) and any(x[1] == FS_URL and x[0] == "GET" for x in pre[:pi[0]]),
       "W41 grid A1 slot 3 끔 -> 켬: one PUT Scene1_2_Mode 1 after the chain and FootSwitch reads (%r)" % (r1,))
    r2 = tap("1:1")
    ok(r2 == ([{"Scene1_0_Mode": 2}], "켬", "끔"), "W41 grid A1 slot 1 켬 -> 끔: one PUT Scene1_0_Mode 2 (%r)" % (r2,))
    r3 = tap("2:7")
    ok(r3 == ([{"Scene2_6_Mode": 1}], "그대로", "켬"), "W41 grid A2 slot 7 그대로 -> 켬: one PUT Scene2_6_Mode 1 (%r)" % (r3,))
    r4 = tap("1:ab")
    ok(r4 == ([{"SceneDoubleSwitch1": 2}], "A", "B"), "W41 grid amp A1 A -> B: one PUT SceneDoubleSwitch1 2 (%r)" % (r4,))
    r5 = tap("2:ab")
    ok(r5 == ([{"SceneDoubleSwitch2": 0}], "B", "그대로"), "W41 grid amp A2 B -> 그대로: one PUT SceneDoubleSwitch2 0 (%r)" % (r5,))
    ok(all(len(x) == 1 for x in fs_puts(st)) and st["fs"]["props"]["LastScene"] == 2 and not chain_puts(st),
       "W41 grid: one key per PUT, the scene now not fired, no chain write (%r)" % fs_puts(st))
    last = txt(page, "#frr-last") or ""
    ok("방금" in last and "A2 DRIVE" in last and "앰프" in last, "W41 layout the result line says what was just done (%r)" % last)
    page.locator("#frr [data-a='reload']").click()
    page.wait_for_timeout(700)
    ok(txt(page, "#frr-last") == last, "W41 layout the result line stays after 다시 읽기 (%r -> %r)" % (last, txt(page, "#frr-last")))
    tap("3:9")
    if page.locator("#frr [data-a='menu']").count():
        rmenu(page)
        page.wait_for_timeout(150)
    logs = page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn .log li')).map(l => l.textContent)" % SH)
    ok(len(logs) == 5 and "A3 LEAD" in logs[0] and "A2 DRIVE: 앰프" in logs[1], "W41 layout the menu keeps the last 5 results, newest first (%r)" % logs)
    menu = page.locator("#frr-pn").inner_text() if page.locator("#frr-sh").is_visible() else ""
    link = page.locator("#frr-pn a[href='https://kshc11-art.github.io/investing/#remote']")
    ver = page.evaluate("window.__flexrigRemote.version")
    ok(ver in menu and "FLEX PRIME" in menu and "<" not in menu and "새 이름으로 저장" in menu and link.count() == 1 and link.get_attribute("target") == "_blank" and "noreferrer" in (link.get_attribute("rel") or "")
       and page.locator("#frr-pn [data-a='close']").count() == 1,
       "W41 layout the menu: version %s, the device name as text, 새 이름으로 저장, the manual link, 리모컨 닫기 (%r)" % (ver, menu[:160]))
    ok(not out, "W41 layout no request off the device before a tap on the manual link (%r)" % out[:3])
    rclose(page)
    # a scene header is a preview: 지금 A3 / 보는 중 A1; only 기기에서 A1 부르기 sends
    k = len(fs_puts(st))
    if page.locator("#frr [data-scene='1']").count():
        rscene(page, 1)
        page.wait_for_timeout(200)
    pn = page.locator("#frr-pn").inner_text() if page.locator("#frr-sh").is_visible() else ""
    fb = page.locator("#frr-pn [data-a='fire']")
    ok("지금 A3" in pn and "보는 중 A1" in pn and len(fs_puts(st)) == k and fb.count() == 1 and fb.inner_text().strip() == "기기에서 A1 부르기",
       "W41 grid a scene header opens a preview: 지금 A3 / 보는 중 A1, no write, 기기에서 A1 부르기 (%r)" % pn[:120])
    if fb.count():
        fb.click()
        until(page, lambda: len(fs_puts(st)) > k and page.locator("#frr [data-scene='1'][aria-current='true']").count() == 1)
    ok(fs_puts(st)[k:] == [{"SceneActive1": True}] and page.locator("#frr [data-scene='1'][aria-current='true']").count() == 1,
       "W41 grid 기기에서 A1 부르기 sends SceneActive1 alone and A1 becomes the scene now (%r)" % fs_puts(st)[k:])
    ok(not errs, "W41 grid page errors: %s" % errs[:3])
    ctx.close()
    # a two-state scene: no tap, 두 상태
    st = dev_you(two=(3,))
    ctx, page, errs, out = opened(st)
    row1 = page.evaluate("() => { const b = %s.querySelector(\"[data-slot='1']\"); return b ? b.parentElement.innerText : ''; }" % SH)
    page.evaluate("() => %s.querySelectorAll('#frr-ch .two').forEach(b => b.click())" % SH)
    page.wait_for_timeout(500)
    ok(page.locator("#frr [data-cell^='3:']").count() == 0 and page.locator("#frr [data-cell^='1:']").count() > 0 and "두 상태" in row1 and not fs_puts(st),
       "W41 grid a two-state scene's cells say 두 상태 and take no tap (%r, %r)" % (row1, fs_puts(st)))
    ctx.close()
    # five scenes: one bank of three, the bank of the scene now first
    st = dev_you(scenes={1: "CLEAN", 2: "DRIVE", 3: "LEAD", 4: "SOLO", 5: "AMB"}, last=3, dbl={1: 1, 2: 2, 3: 2, 4: 1, 5: 1})
    ctx, page, errs, out = opened(st)
    hs = lambda: page.evaluate("() => Array.from(%s.querySelectorAll('#frr-sc [data-scene]')).map(b => +b.getAttribute('data-scene'))" % SH)
    h1 = hs()
    # v0.26.0 the 연주 pad has Bank A / B too (bankBtn); this is the grid's in its header row (#frr-sc)
    banks = page.locator("#frr-sc [data-a='bank']").count()
    pressed = page.locator("#frr-sc [data-a='bank'][aria-pressed='true']").first.inner_text() if banks else None
    if banks:
        page.locator("#frr-sc [data-a='bank'][data-v='A']").click()
        page.wait_for_timeout(150)
    h2 = hs()
    cols = page.evaluate("() => { const r = %s.querySelector('#frr-ch .r'); return r ? r.querySelectorAll('.c').length : null; }" % SH)
    ok(h1 == [4, 5] and banks == 2 and pressed == "B" and h2 == [1, 2, 3] and cols == 3,
       "W41 grid five scenes: bank B (the scene now) first, A/B buttons, three columns (%r, %r, %r, %r)" % (h1, pressed, h2, cols))
    ctx.close()

    # ---------------------------------------------------------------- w41_add
    st = dev_you()
    ctx, page, errs, out = opened(st)
    tri = YOU_TYPES.index("Tri Fuzz")
    plus = txt(page, "[data-slot='12']")
    if page.locator("#frr [data-slot='12']").count():
        rslot(page, 12)
        page.wait_for_timeout(150)
    sel = page.locator("#frr-pn [data-a='pick'][aria-pressed='true']")
    ok(page.locator("#frr-sh").is_visible() and page.locator("#frr-q").is_visible() and sel.count() == 1 and sel.get_attribute("data-v") == "12" and plus == "+",
       "W41 add +12 opens the add sheet on slot 12 (%r)" % plus)
    if page.locator("#frr-pn [data-add='%d']" % tri).count():
        page.locator("#frr-pn [data-add='%d']" % tri).click()
        until(page, lambda: txt(page, "[data-slot='12']") == "Tri Fuzz")
    ok(chain_puts(st) == [{"ModuleType12": tri}] and txt(page, "[data-slot='12']") == "Tri Fuzz", "W41 add a block picked: one chain PUT ModuleType12 (%r)" % chain_puts(st))
    rclose(page)
    put = page.locator("#frr [data-a='put']")
    if put.count():
        put.click()
        page.wait_for_timeout(150)
    picks = page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn [data-a=pick]')).map(b => [b.getAttribute('data-v'), b.getAttribute('aria-pressed')])" % SH)
    ok(picks == [["13", "true"], ["14", "false"]], "W41 add 블록 넣기 opens the add sheet with the empty slots to pick, the first picked (%r)" % picks)
    if picks:
        page.locator("#frr-pn [data-a='pick'][data-v='14']").click()
        page.wait_for_timeout(150)
        page.locator("#frr-pn [data-add='%d']" % tri).click()
        until(page, lambda: len(chain_puts(st)) > 1 and txt(page, "[data-slot='14']") == "Tri Fuzz 2")
    ok(chain_puts(st) == [{"ModuleType12": tri}, {"ModuleType14": tri}] and txt(page, "[data-slot='14']") == "Tri Fuzz 2",
       "W41 add slot 14 picked, then a block: one chain PUT ModuleType14 (%r)" % chain_puts(st))
    ok(not errs and not out, "W41 add page errors, requests off the device: %s %r" % (errs[:3], out[:3]))
    ctx.close()
    st = dev_you(rig="YOU")
    ctx, page, errs, out = opened(st)
    dis = page.locator("#frr [data-a='put']").count() == 1 and page.locator("#frr [data-a='put']").is_disabled()
    if page.locator("#frr [data-slot='12']").count():
        rslot(page, 12)
        page.wait_for_timeout(150)
    pn = page.locator("#frr-pn").inner_text()
    ok(dis and "곡 Rig는 읽기만" in pn and page.locator("#frr-pn [data-add]").count() == 0 and not dev_writes(st),
       "W41 add song rig: 블록 넣기 off, +12 shows the reason, no block list (%r)" % pn[:80])
    ctx.close()
    bad = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(not bad, "W41 layout no banned word or em dash on the remote (%r)" % bad[:3])


def w44_tabs(browser, kw):
    """v0.26.0 tabs (plan v0.26.0 A, B.0 and tabs): the remote has four bottom tabs 연주 · 편집 · Rig · 기기 and opens on
    연주; the grid and its sheets are on 편집 as before (블록 넣기, 저장, 복사본 만들기 and the lock box there only),
    다시 읽기 and 메뉴 on every tab; a tab tap closes an open sheet, scrolls to the top and sends nothing; a read keeps
    the tab; tabs 44 x 44, nothing sideways at 320, 375 and 390 px, the dock on 연주 within 170 px; the hooks of wave 2
    stay shut without their owners (canDo play / load, loadRigConfirm), api.tree is one GET of subtree and takes only
    /Evil/ paths; over the official editor the 리모컨 button opens 연주."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    KEYS = ["play", "edit", "rig", "dev"]

    def until(page, fn, n=100):
        for _ in range(n):
            if fn():
                return True
            page.wait_for_timeout(50)
        return bool(fn())

    def quiet(page, st, ms=400):
        # the request log stays the same for ms
        for _ in range(60):
            n = len(st["log"])
            page.wait_for_timeout(ms)
            if len(st["log"]) == n:
                return

    def opened(st, size=None, path="/api/v1"):
        k = dict(kw)
        if size:
            k["viewport"] = {"width": size[0], "height": size[1]}
        ctx = browser.new_context(**k)
        mock_dev(ctx, st)
        page, errs = remote_open(ctx, path, tab=None)
        quiet(page, st)
        return ctx, page, errs

    def tabs(page):
        return page.evaluate("""() => { const r = %s; return r ? Array.from(r.querySelectorAll('#frr-tabs [data-a=tab]')).map(b =>
          [b.textContent.trim(), b.getAttribute('aria-selected'), b.getAttribute('data-v'), b.getAttribute('aria-controls'), b.getAttribute('role')]) : []; }""" % SH)

    def dtab(page):
        return page.evaluate("() => { const f = %s.getElementById('frr'); return f && f.getAttribute('data-tab'); }" % SH)

    def acts(page):
        return page.evaluate("() => Array.from(%s.querySelectorAll('.acts button')).filter(b => b.getBoundingClientRect().height > 0).map(b => b.textContent.trim())" % SH)

    def tap(page, key):
        l = page.locator("#frr-tabs [data-a='tab'][data-v='%s']" % key)
        if l.count():
            l.click()
            page.wait_for_timeout(100)
        return l.count()

    shown = lambda page, sel: page.locator("#frr " + sel).count() > 0 and page.locator("#frr " + sel).first.is_visible()

    # a) the first tab is 연주: four tabs, only 연주 selected, the grid there but not shown, 다시 읽기 alone in the bar
    st = dev_you()
    ctx, page, errs = opened(st)
    t = tabs(page)
    ok(dtab(page) == "play" and [x[0] for x in t] == ["연주", "편집", "Rig", "기기"] and [x[1] for x in t] == ["true", "false", "false", "false"],
       "W44 tabs a) the remote opens on 연주: data-tab %r, tabs %r" % (dtab(page), t))
    panes = page.evaluate("() => ['play', 'edit', 'rig', 'dev'].map(k => { const p = %s.getElementById('frr-t-' + k); return p ? [p.getAttribute('role'), p.hidden] : null; })" % SH)
    ok([x[2] for x in t] == KEYS and [x[3] for x in t] == ["frr-t-" + k for k in KEYS] and all(x[4] == "tab" for x in t)
       and panes == [["tabpanel", False], ["tabpanel", True], ["tabpanel", True], ["tabpanel", True]],
       "W44 tabs a) each tab controls its pane; only the 연주 pane shows (%r, %r)" % (t, panes))
    s14 = page.locator("#frr [data-slot='14']")
    ok(s14.count() == 1 and not s14.is_visible() and acts(page) == ["다시 읽기"] and shown(page, "[data-a='menu']"),
       "W44 tabs a) on 연주 the grid is there and not shown, the bar shows 다시 읽기 only, 메뉴 in the header (%r)" % acts(page))
    ok(not errs, "W44 tabs a) no page errors: %s" % errs[:3])

    # b) 편집: the grid as before, 블록 넣기 and 저장 in the bar
    tap(page, "edit")
    ok(dtab(page) == "edit" and s14.is_visible() and acts(page) == ["다시 읽기", "블록 넣기", "저장"] and [x[1] for x in tabs(page)] == ["false", "true", "false", "false"],
       "W44 tabs b) 편집 on TST-YOU: the grid shows, 다시 읽기 · 블록 넣기 · 저장 (%r, %r)" % (dtab(page), acts(page)))

    # c) a sheet open, a tab tap closes it first and scrolls to the top
    rslot(page, 5)
    try:
        page.wait_for_selector("#frr-pn [data-k]", timeout=5000)
    except Exception:
        pass
    sh1 = page.locator("#frr-sh").is_visible()
    page.evaluate("() => { const s = %s.querySelector('.scr'); if (s) s.scrollTop = 120; }" % SH)
    n0 = len(st["log"])
    tap(page, "rig")
    top = page.evaluate("() => { const s = %s.querySelector('.scr'); return s ? s.scrollTop : null; }" % SH)
    ok(sh1 and not page.locator("#frr-sh").is_visible() and dtab(page) == "rig" and top == 0 and not s14.is_visible(),
       "W44 tabs c) slot 5's sheet open, Rig: the sheet closes, data-tab %r, scrolled to the top (%r)" % (dtab(page), top))
    tap(page, "edit")
    ok(dtab(page) == "edit" and s14.is_visible() and not page.locator("#frr-sh").is_visible(),
       "W44 tabs c) back on 편집: the grid shows, no sheet")

    # d) 다시 읽기 on Rig keeps the tab
    tap(page, "rig")
    n1 = len(st["log"])
    if shown(page, "[data-a='reload']"):
        page.locator("#frr [data-a='reload']").click()
    until(page, lambda: len(st["log"]) > n1 + 2)
    quiet(page, st)
    ok(len(st["log"]) > n1 + 2 and dtab(page) == "rig" and [x[1] for x in tabs(page)] == ["false", "false", "true", "false"] and not s14.is_visible(),
       "W44 tabs d) 다시 읽기 on Rig reads the device (%d requests) and stays on Rig (%r)" % (len(st["log"]) - n1, dtab(page)))

    # e) tab taps send nothing
    n2 = len(st["log"])
    for k in ("play", "edit", "rig", "dev"):
        tap(page, k)
    page.wait_for_timeout(400)
    ok(len(st["log"]) == n2 and dtab(page) == "dev" and len(st["log"]) > n0, "W44 tabs e) four tab taps send no request (%r)" % st["log"][n2:][:3])
    ok(not errs, "W44 tabs a~e) no page errors: %s" % errs[:3])
    ctx.close()

    # a) b) a song rig: no lock box on 연주; on 편집 복사본 만들기 and the lock box
    st = dev_you(rig="YOU")
    ctx, page, errs = opened(st)
    ok(dtab(page) == "play" and not shown(page, "#frr-lk") and acts(page) == ["다시 읽기"],
       "W44 tabs a) song rig on 연주: no lock box, 다시 읽기 only (%r)" % acts(page))
    tap(page, "edit")
    ok(shown(page, "#frr-lk") and acts(page) == ["다시 읽기", "블록 넣기", "복사본 만들기"] and page.locator("#frr [data-slot='14']").is_visible(),
       "W44 tabs b) song rig on 편집: the lock box, 다시 읽기 · 블록 넣기 · 복사본 만들기 (%r)" % acts(page))
    ok(not errs, "W44 tabs song rig: no page errors: %s" % errs[:3])
    ctx.close()

    # f) sizes: tabs 44 x 44, nothing sideways on any tab, the tab bar on screen, the dock on 연주 within 170 px
    MEASURE = """() => { const r = %s, f = r && r.getElementById('frr'), nav = r && r.getElementById('frr-tabs'), d = r && r.querySelector('.dock');
      if (!f || !nav) return null;
      const b = Array.from(nav.querySelectorAll('[data-a=tab]')).map(e => { const x = e.getBoundingClientRect(); return [Math.round(x.width), Math.round(x.height)]; });
      const n = nav.getBoundingClientRect(), m = r.querySelector("[data-a='menu']").getBoundingClientRect(), q = r.querySelector("[data-a='reload']").getBoundingClientRect();
      return { tabs: b, wide: [document.documentElement.scrollWidth, innerWidth, f.scrollWidth, f.clientWidth], bottom: Math.round(n.bottom), vh: innerHeight,
        dock: Math.round(d.getBoundingClientRect().height), menu: m.height > 0, reload: q.height > 0 }; }""" % SH
    for size in ((320, 568), (375, 667), (390, 844)):
        w = "%dx%d" % size
        st = dev_you()
        ctx, page, errs = opened(st, size)
        for k in KEYS:
            tap(page, k)
            o = page.evaluate(MEASURE)
            ok(o is not None and dtab(page) == k and all(a >= 44 and b >= 44 for a, b in o["tabs"]) and len(o["tabs"]) == 4
               and o["wide"][0] <= o["wide"][1] and o["wide"][2] <= o["wide"][3] and o["bottom"] <= o["vh"] and o["menu"] and o["reload"],
               "W44 tabs f) %s %s: tabs %r, nothing sideways %r, tab bar bottom %r <= %r, 메뉴 and 다시 읽기 shown" % (w, k, o and o["tabs"], o and o["wide"], o and o["bottom"], o and o["vh"]))
            if k == "play":
                ok(o is not None and o["dock"] <= 170, "W44 tabs f) %s 연주: the dock %r px <= 170" % (w, o and o["dock"]))
        ok(not errs, "W44 tabs f) %s no page errors: %s" % (w, errs[:3]))
        ctx.close()

    # g) the hooks of wave 2 are shut without their owners (TST-YOU); api.tree is one GET of subtree
    st = dev_you()
    ctx, page, errs = opened(st)
    # an action whose section is not in yet (no CAN.<a> in the file) is off; with it, its own test says when it is on
    src = open(REMOTE_FILE, encoding="utf-8").read()
    own = [bool(re.search(r"\bCAN\.%s\s*=" % a, src)) for a in ("play", "load")]
    can = page.evaluate("() => [window.__flexrigRemote.canDo('play'), window.__flexrigRemote.canDo('load'), window.__flexrigRemote.canDo('edit')]")
    n0 = len(st["log"])
    call = page.evaluate("""() => window.__flexrigRemote.api.call('/Evil/API/Rigs', 'loadRigConfirm', ['x']).then(() => 'sent', e => 'no ' + e.message)""")
    page.wait_for_timeout(300)
    ok(all(o or c is False for o, c in zip(own, can)) and can[2] is True and call == "no lock" and len(st["log"]) == n0,
       "W44 tabs g) canDo play / load false without their section (in: %r), loadRigConfirm with an argument no press prepared refused as lock, no request (%r, %r, %r)" % (own, can, call, st["log"][n0:]))
    tree = page.evaluate("""() => { const a = window.__flexrigRemote.api; if (!a.tree) return ['none'];
      const t = p => a.tree(p).then(() => 'got', e => 'no ' + (e.status === -1 ? e.message : e.status)); return Promise.all([t('/Evil/API'), t('/x'), t('/Evil/../x')]); }""")
    page.wait_for_timeout(300)
    got = st["log"][n0:]
    ok(tree[1:] == ["no path", "no path"] and got == [("GET", "/api/v1/subtree/Evil/API", None)],
       "W44 tabs g) api.tree('/Evil/API') is one GET /api/v1/subtree/Evil/API; '/x' and '/Evil/../x' refused with no request (%r, %r)" % (tree, got))
    ok(not errs, "W44 tabs g) no page errors: %s" % errs[:3])
    ctx.close()

    # h) over the official editor the 리모컨 button opens the panel on 연주
    st = dev_you()
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx, "/", wait=False, tab=None)
    page.wait_for_selector("#frr-open", timeout=5000)
    page.locator("#frr-open").click()
    page.wait_for_selector("#frr [data-slot='14']", state="attached", timeout=5000)
    ok(page.locator("#frr").is_visible() and dtab(page) == "play" and [x[1] for x in tabs(page)] == ["true", "false", "false", "false"]
       and not page.locator("#frr [data-slot='14']").is_visible(),
       "W44 tabs h) on the official editor 리모컨 opens the panel on 연주 (%r)" % dtab(page))
    ok(not errs, "W44 tabs h) no page errors: %s" % errs[:3])
    ctx.close()


def w41_t1(browser, kw):
    """v0.25.0 T1 (plan v0.25.0 A 묶음 쓰기, D T1 맞추기·복사·자리 바꾸기) on the YOU-shaped mock and a five-scene mock
    (bank B). w41_unify: with the tap scope 모든 Scene a cell sets that row in every one-state scene, one FootSwitch PUT
    per key, each after a rig read, keys already equal not sent (the amp row too); the block sheet's 모든 Scene 켬 / 끔 /
    그대로 the same; a two-state scene is skipped and named; a rig change on the way stops it with no PUT left ('2개 보낸
    뒤 멈춤'); a key read back with another value says '읽은 값 다름'; while it runs 저장 is off and a value write is
    not sent; five scenes: the scenes of the bank not shown are set too. w41_scene_copy: A3 -> A1 writes only the keys
    of A1 that differ (Scene1_<i>_Mode, SceneDoubleSwitch1), none of A3; A3 -> 모든 Scene; a scene whose preset recall
    differs has no button and a reason; A1 <-> A3 writes both sides and reads them back; B1 <-> A3 on five scenes; never
    UserFootSwitchText, ModeNew or a preset key; a song rig writes nothing and shows none of these buttons."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    ROUTE = re.compile(r"^http://headrushflexprime\.local/")
    RIGS = "/api/v1/object-properties/Evil/API/Rigs"
    allputs, seen = [], []
    txt = lambda page, sel: page.locator("#frr " + sel).first.inner_text().strip() if page.locator("#frr " + sel).count() else None
    cell = lambda page, k: txt(page, "[data-cell='%s']" % k)

    def until(page, fn, n=160):
        for _ in range(n):
            if fn():
                return True
            page.wait_for_timeout(50)
        return bool(fn())

    def busy(page):
        return page.evaluate("() => { const b = %s.querySelector(\"#frr [data-a='save']\"); return !b || b.disabled; }" % SH)

    def opened(st, hook=None):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        if hook:
            # registered after the mock, so it sees every request first (Playwright runs the last route first)
            ctx.route(ROUTE, lambda r: hook(r) or st["_handle"](r))
        page, errs = remote_open(ctx)
        page.wait_for_timeout(150)
        return ctx, page, errs

    def fs_put(r):
        q = r.request
        return q.method == "PUT" and q.url.split("?")[0].endswith("/Evil/Engine/FootSwitch") and json.loads(q.post_data or "{}")

    def done(page, st, ctx, line=None):
        """the batch ended: 저장 on again (S.busy off) and, when given, the result line has `line`"""
        until(page, lambda: not busy(page) and (line is None or line in (txt(page, "#frr-last") or "")))
        page.wait_for_timeout(100)
        seen.append(page.locator("#frr").inner_text())
        allputs.extend(fs_puts(st))
        return txt(page, "#frr-last") or ""

    def all_scope(page):
        b = page.locator("#frr [data-a='scope'][data-v='all']")
        if b.count():
            b.click()
            page.wait_for_timeout(80)
        return b.count() == 1 and b.get_attribute("aria-pressed") == "true"

    def tap(page, k):
        if page.locator("#frr [data-cell='%s']" % k).count():
            page.locator("#frr [data-cell='%s']" % k).click()
            return True
        return False

    def gated(st):
        """every FootSwitch PUT came after a rig read sent since the request before it that was a PUT"""
        out, last = [], -1
        for i, x in enumerate(st["log"]):
            if x[0] == "PUT" and x[1] == FS_URL:
                out.append(any(y[0] == "GET" and y[1] == RIGS for y in st["log"][last + 1:i]))
            if x[0] in ("PUT", "POST"):
                last = i
        return out

    def btn(page, a, v):
        return page.locator("#frr-pn [data-a='%s'][data-v='%s']" % (a, v))

    def dialog_ok(page, box):
        page.once("dialog", lambda d: (box.append(d.message), d.accept()))

    # ================================================================ w41_unify
    st = dev_you()
    ctx, page, errs = opened(st)
    has_scope = all_scope(page)
    ok(has_scope, "W41 unify the tap scope shows 이 Scene만 / 모든 Scene on a TST rig, and 모든 Scene can be pressed")
    # A1 slot 8 Graphic EQ (A1 끔, A2 끔, A3 켬): one tap sets the row to 켬; A3 already 켬 is not sent
    n0 = len(st["log"])
    tap(page, "1:8")
    last = done(page, st, ctx, "맞음")
    ok(fs_puts(st) == [{"Scene1_7_Mode": 1}, {"Scene2_7_Mode": 1}] and gated(st) == [True, True],
       "W41 unify 모든 Scene, A1 8 Graphic EQ 끔 -> 켬: one PUT per scene that differs, each after a rig read (%r %r)" % (fs_puts(st), gated(st)))
    ok([cell(page, "%d:8" % n) for n in (1, 2, 3)] == ["켬", "켬", "켬"] and "2개 보냄" in last and "3개 가운데 3개 맞음" in last,
       "W41 unify the row reads 켬 in every scene and the result says 2 sent, 3 of 3 read back (%r)" % last)
    # the amp row: A1 A -> B for all (A2 and A3 already B)
    k = len(fs_puts(st))
    tap(page, "1:ab")
    last = done(page, st, ctx, "앰프")
    ok(fs_puts(st)[k:] == [{"SceneDoubleSwitch1": 2}] and "3개 가운데 3개 맞음" in last,
       "W41 unify 모든 Scene amp row A -> B: only SceneDoubleSwitch1 (A2, A3 already B) (%r, %r)" % (fs_puts(st)[k:], last))
    # the block sheet: 모든 Scene 켬 / 끔 / 그대로
    rclose(page)
    rslot(page, 8)
    page.wait_for_timeout(300)
    rows = page.evaluate("() => Array.from(%s.querySelectorAll(\"#frr-pn [data-a='rowall']\")).map(b => [b.getAttribute('data-v'), b.textContent, b.getAttribute('aria-pressed')])" % SH)
    ok(rows == [["1", "켬", "true"], ["2", "끔", "false"], ["0", "그대로", "false"]],
       "W41 unify the block sheet has 모든 Scene 켬 / 끔 / 그대로, the state they share pressed (%r)" % rows)
    k = len(fs_puts(st))
    if rows:
        btn(page, "rowall", 2).click()
    last = done(page, st, ctx, "맞음")
    ok(fs_puts(st)[k:] == [{"Scene1_7_Mode": 2}, {"Scene2_7_Mode": 2}, {"Scene3_7_Mode": 2}] and "3개 가운데 3개 맞음" in last,
       "W41 unify block sheet 모든 Scene 끔: Scene1/2/3_7_Mode 2, one key each (%r, %r)" % (fs_puts(st)[k:], last))
    k = len(fs_puts(st))
    if rows:
        btn(page, "rowall", 2).click()
    last = done(page, st, ctx, "같음")
    ok(fs_puts(st)[k:] == [] and "이미 같음" in last, "W41 unify 모든 Scene 끔 again: nothing sent, it says so (%r)" % last)
    # while a batch runs: 저장 off, a value write not sent, the other buttons off; the batch carries on afterwards
    hold = []
    st["hook"] = lambda r: (hold.append(r) or True) if fs_put(r) and st.get("hold_fs") else None
    ctx.route(ROUTE, lambda r: st["hook"](r) or st["_handle"](r))
    st["hold_fs"] = True
    k = len(fs_puts(st))
    w0 = len(dev_writes(st))
    if rows:
        btn(page, "rowall", 1).click()
    until(page, lambda: hold)
    during = [busy(page), page.locator("#frr-pn [data-a='rowall'][data-v='0']").is_disabled() if rows else None,
              page.locator("#frr [data-a='reload']").count() == 1]
    dev_set(page, "Gain", 700, True)
    page.wait_for_timeout(300)
    page.evaluate("() => %s.querySelector(\"#frr [data-a='save']\").click()" % SH)
    page.wait_for_timeout(200)
    said = page.locator("#frr-st").text_content() or ""
    vals = [x for x in dev_writes(st)[w0:] if not x[1].endswith("/FootSwitch")]
    ok(len(hold) == 1 and during[0] and during[1] and not vals and "안 보냄" in said and not [m for m, a in dev_methods(st)],
       "W41 unify while the batch waits: 저장 off, the other buttons off, a value write and 저장 send nothing (%r %r %r)" % (during, vals, said[:60]))
    st["hold_fs"] = False
    for r in hold:
        st["_handle"](r)
    last = done(page, st, ctx, "맞음")
    ok(fs_puts(st)[k:] == [{"Scene1_7_Mode": 1}, {"Scene2_7_Mode": 1}, {"Scene3_7_Mode": 1}] and "3개 가운데 3개 맞음" in last,
       "W41 unify the held batch carries on once answered (%r, %r)" % (fs_puts(st)[k:], last))
    ok(not errs, "W41 unify page errors: %s" % errs[:3])
    ctx.close()

    # a two-state scene is skipped and named
    st = dev_you(two=(2,))
    ctx, page, errs = opened(st)
    all_scope(page)
    tap(page, "1:7")
    last = done(page, st, ctx, "맞음")
    ok(fs_puts(st) == [{"Scene1_6_Mode": 1}, {"Scene3_6_Mode": 1}] and "두 상태" in last and "A2" in last,
       "W41 unify a two-state scene (A2) is skipped and the result names it (%r, %r)" % (fs_puts(st), last))
    rslot(page, 7)
    page.wait_for_timeout(300)
    pn = page.locator("#frr-pn").inner_text()
    ok(page.locator("#frr-pn [data-a='rowall']").count() == 3 and "두 상태" in pn and "A2" in pn,
       "W41 unify the block sheet says the two-state scene is skipped (%r)" % pn[:200])
    ctx.close()

    # the rig changes on the way: after 2 PUTs no PUT is left
    cnt = []

    def swap_rig(r):
        if fs_put(r):
            cnt.append(1)
            st["_handle"](r)
            if len(cnt) == 2:
                st["rigs"]["loadedName"] = "TST-OTHER"
                st["rigs"]["rigNames"].append("TST-OTHER")
            return True
        return None
    st = dev_you()
    ctx, page, errs = opened(st, swap_rig)
    all_scope(page)
    tap(page, "1:7")
    last = done(page, st, ctx, "멈춤")
    page.wait_for_timeout(600)
    ok(fs_puts(st) == [{"Scene1_6_Mode": 1}, {"Scene2_6_Mode": 1}] and "2개 보낸 뒤 멈춤" in last and "TST-OTHER" in (txt(page, "#frr-rn") or ""),
       "W41 unify the rig changes after 2 PUTs: none left, '2개 보낸 뒤 멈춤', the new rig read (%r, %r)" % (fs_puts(st), last))
    ok(not errs, "W41 unify rig change page errors: %s" % errs[:3])
    ctx.close()

    # a key read back with another value: 읽은 값 다름
    def deaf(r):
        b = fs_put(r)
        if b and "Scene2_6_Mode" in b:
            old = st["fs"]["props"]["Scene2_6_Mode"]
            st["_handle"](r)
            st["fs"]["props"]["Scene2_6_Mode"] = old
            return True
        return None
    st = dev_you()
    ctx, page, errs = opened(st, deaf)
    all_scope(page)
    tap(page, "1:7")
    last = done(page, st, ctx, "맞음")
    ok(len(fs_puts(st)) == 3 and "읽은 값 다름" in last and "A2" in last and "3개 가운데 2개 맞음" in last and cell(page, "2:7") == "그대로",
       "W41 unify a key read back different: '읽은 값 다름' names A2, 2 of 3, the grid shows the device value (%r)" % last)
    ctx.close()

    # the device refuses the second key: it stops there, nothing after it
    tries = []

    def refuse(r):
        if fs_put(r):
            tries.append(1)
            if len(tries) == 2:
                st["log"].append(("PUT", FS_URL, r.request.post_data))
                r.fulfill(status=500, content_type="application/json", body="{}")
                return True
        return None
    st = dev_you()
    ctx, page, errs = opened(st, refuse)
    all_scope(page)
    tap(page, "1:7")
    last = done(page, st, ctx, "멈춤")
    page.wait_for_timeout(500)
    p = st["fs"]["props"]
    ok(fs_puts(st) == [{"Scene1_6_Mode": 1}, {"Scene2_6_Mode": 1}] and p["Scene2_6_Mode"] == 0 and p["Scene3_6_Mode"] == 0 and "1개 보낸 뒤 멈춤" in last and "500" in last,
       "W41 unify a key the device refuses stops the batch: no PUT after it, '1개 보낸 뒤 멈춤' and why (%r, %r)" % (fs_puts(st), last))
    ctx.close()

    # five scenes, bank B shown: 모든 Scene sets the scenes of bank A too
    five = dict(scenes={1: "CLEAN", 2: "DRIVE", 3: "LEAD", 4: "SOLO", 5: "AMB"}, last=3, dbl={1: 1, 2: 2, 3: 2, 4: 1, 5: 1})
    st = dev_you(**five)
    ctx, page, errs = opened(st)
    all_scope(page)
    tap(page, "4:7")
    last = done(page, st, ctx, "맞음")
    ok(fs_puts(st) == [{"Scene%d_6_Mode" % n: 1} for n in range(1, 6)] and "5개 가운데 5개 맞음" in last,
       "W41 unify five scenes, B1 7 Volume 그대로 -> 켬 from bank B: all five scenes, one key each (%r, %r)" % (fs_puts(st), last))
    # v0.26.0 the 연주 pad has Bank A / B too (bankBtn); this is the grid's in its header row (#frr-sc)
    if page.locator("#frr-sc [data-a='bank'][data-v='A']").count():
        page.locator("#frr-sc [data-a='bank'][data-v='A']").click()
        page.wait_for_timeout(100)
    ok([cell(page, "%d:7" % n) for n in (1, 2, 3)] == ["켬"] * 3, "W41 unify five scenes: bank A reads 켬 too (%r)" % [cell(page, "%d:7" % n) for n in (1, 2, 3)])
    ok(not errs, "W41 unify five scenes page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ w41_scene_copy
    def scene_btns(page):
        return page.evaluate("() => Array.from(%s.querySelectorAll(\"#frr-pn [data-a='sccopy'], #frr-pn [data-a='scswap']\")).map(b => b.getAttribute('data-a') + ':' + b.getAttribute('data-v'))" % SH)

    modes = lambda st, n: [st["fs"]["props"]["Scene%d_%d_Mode" % (n, i)] for i in range(14)]
    st = dev_you()
    before = {n: modes(st, n) for n in (1, 2, 3)}
    ctx, page, errs = opened(st)
    rscene(page, 3)
    page.wait_for_timeout(200)
    b3 = scene_btns(page)
    ok(b3 == ["sccopy:1", "sccopy:2", "sccopy:all", "scswap:1", "scswap:2"],
       "W41 scene_copy the A3 sheet has 켬·끔 복사 to A1, A2, 모든 Scene and 자리 바꾸기 with A1, A2 (%r)" % b3)
    asked = []
    page.once("dialog", lambda d: (asked.append(d.message), d.dismiss()))
    if b3:
        btn(page, "sccopy", 1).click()
    page.wait_for_timeout(300)
    ok(asked and "A1" in asked[0] and not fs_puts(st), "W41 scene_copy the copy asks first; no means nothing sent (%r)" % asked)
    asked = []
    dialog_ok(page, asked)
    if b3:
        btn(page, "sccopy", 1).click()
    last = done(page, st, ctx, "맞음")
    exp = [{"Scene1_2_Mode": 1}, {"Scene1_5_Mode": 2}, {"Scene1_7_Mode": 1}, {"Scene1_8_Mode": 1}, {"SceneDoubleSwitch1": 2}]
    ok(fs_puts(st) == exp and gated(st) == [True] * 5 and modes(st, 1) == before[3] and modes(st, 3) == before[3] and st["fs"]["props"]["SceneDoubleSwitch1"] == 2,
       "W41 scene_copy A3 -> A1: only the A1 keys that differ and SceneDoubleSwitch1, none of A3, each after a rig read (%r)" % fs_puts(st))
    ok("5개 보냄" in last and "15개 가운데 15개 맞음" in last and "A1" in last and asked and "이름" in asked[0],
       "W41 scene_copy the result: 5 sent, 15 of 15 read back; the question says the name stays (%r, %r)" % (last, asked))
    ok(page.locator("#frr-sh").is_visible() and [cell(page, "1:%d" % s) for s in (3, 6, 8, 9)] == ["켬", "끔", "켬", "켬"],
       "W41 scene_copy the grid shows A1 as A3 now (%r)" % [cell(page, "1:%d" % s) for s in (3, 6, 8, 9)])
    ok(not errs, "W41 scene_copy page errors: %s" % errs[:3])
    ctx.close()

    # A3 -> 모든 Scene
    st = dev_you()
    ctx, page, errs = opened(st)
    rscene(page, 3)
    page.wait_for_timeout(200)
    asked = []
    dialog_ok(page, asked)
    if btn(page, "sccopy", "all").count():
        btn(page, "sccopy", "all").click()
    last = done(page, st, ctx, "맞음")
    exp2 = exp + [{"Scene2_2_Mode": 1}, {"Scene2_7_Mode": 1}, {"Scene2_8_Mode": 1}]
    ok(fs_puts(st) == exp2 and modes(st, 1) == modes(st, 3) and modes(st, 2) == modes(st, 3) and "8개 보냄" in last and "30개 가운데 30개 맞음" in last,
       "W41 scene_copy A3 -> 모든 Scene: A1's and A2's keys that differ, none of A3 (%r, %r)" % (fs_puts(st), last))
    ctx.close()

    # a scene whose preset recall differs: no button, a reason
    st = dev_you(presets={(1, 2): "Crunch"})
    ctx, page, errs = opened(st)
    rscene(page, 3)
    page.wait_for_timeout(200)
    b3 = scene_btns(page)
    pn = page.locator("#frr-pn").inner_text()
    ok(b3 == ["sccopy:2", "scswap:2"] and "A1" in pn and "프리셋" in pn,
       "W41 scene_copy A1 recalls a preset A3 does not: no copy or swap button for A1 (nor 모든 Scene), the reason shown (%r, %r)" % (b3, pn[:300]))
    rscene(page, 1)
    page.wait_for_timeout(200)
    b1 = scene_btns(page)
    pn = page.locator("#frr-pn").inner_text()
    ok(b1 == [] and "A2" in pn and "A3" in pn and "프리셋" in pn and not fs_puts(st), "W41 scene_copy the A1 sheet: no target, both reasons (%r, %r)" % (b1, pn[:300]))
    ctx.close()

    # A1 <-> A3: both sides written and read back
    st = dev_you()
    before = {n: modes(st, n) for n in (1, 2, 3)}
    ctx, page, errs = opened(st)
    rscene(page, 3)
    page.wait_for_timeout(200)
    asked = []
    dialog_ok(page, asked)
    if btn(page, "scswap", 1).count():
        btn(page, "scswap", 1).click()
    last = done(page, st, ctx, "맞음")
    exp3 = [{"Scene3_2_Mode": 2}, {"Scene1_2_Mode": 1}, {"Scene3_5_Mode": 1}, {"Scene1_5_Mode": 2}, {"Scene3_7_Mode": 2}, {"Scene1_7_Mode": 1},
            {"Scene3_8_Mode": 2}, {"Scene1_8_Mode": 1}, {"SceneDoubleSwitch3": 1}, {"SceneDoubleSwitch1": 2}]
    p = st["fs"]["props"]
    ok(fs_puts(st) == exp3 and modes(st, 1) == before[3] and modes(st, 3) == before[1] and modes(st, 2) == before[2] and p["SceneDoubleSwitch1"] == 2 and p["SceneDoubleSwitch3"] == 1,
       "W41 scene_copy A3 <-> A1: both sides' keys that differ, one key each, A2 untouched (%r)" % fs_puts(st))
    ok("10개 보냄" in last and "30개 가운데 30개 맞음" in last and p["UserFootSwitchText1"] == "CLEAN" and p["UserFootSwitchText3"] == "LEAD" and asked and "글자" in asked[0],
       "W41 scene_copy A3 <-> A1: 30 of 30 read back; the switch names stay and the question says so (%r, %r)" % (last, asked))
    ctx.close()

    # five scenes: B1 <-> A3 from bank B
    st = dev_you(**five)
    before = {n: modes(st, n) for n in range(1, 6)}
    ctx, page, errs = opened(st)
    rscene(page, 4)
    page.wait_for_timeout(200)
    b4 = scene_btns(page)
    asked = []
    dialog_ok(page, asked)
    if btn(page, "scswap", 3).count():
        btn(page, "scswap", 3).click()
    last = done(page, st, ctx, "맞음")
    p = st["fs"]["props"]
    keys = [list(x)[0] for x in fs_puts(st)]
    ok(b4 == ["sccopy:1", "sccopy:2", "sccopy:3", "sccopy:5", "sccopy:all", "scswap:1", "scswap:2", "scswap:3", "scswap:5"]
       and modes(st, 4) == before[3] and modes(st, 3) == before[4] and p["SceneDoubleSwitch4"] == 2 and p["SceneDoubleSwitch3"] == 1
       and len(keys) == 22 and all(re.match(r"^Scene[34]_\d+_Mode$|^SceneDoubleSwitch[34]$", x) for x in keys) and "22개 보냄" in last,
       "W41 scene_copy five scenes B1 <-> A3: both sides, nothing else (%r, %r, %r)" % (b4, keys[:6], last))
    ok(not errs, "W41 scene_copy five scenes page errors: %s" % errs[:3])
    ctx.close()

    # a song rig: none of these buttons, nothing written
    st = dev_you(rig="YOU")
    ctx, page, errs = opened(st)
    sc = page.locator("#frr [data-a='scope']").count()
    rslot(page, 8)
    page.wait_for_timeout(300)
    ra = page.locator("#frr-pn [data-a='rowall']").count()
    rscene(page, 3)
    page.wait_for_timeout(200)
    sb = scene_btns(page)
    page.evaluate("() => %s.querySelectorAll('[data-cell]').forEach(b => b.click())" % SH)
    page.wait_for_timeout(400)
    ok(sc == 0 and ra == 0 and sb == [] and not dev_writes(st), "W41 scene_copy song rig: no scope switch, no 모든 Scene, no copy or swap, no write (%r %r %r %r)" % (sc, ra, sb, dev_writes(st)))
    seen.append(page.locator("#frr").inner_text())
    ctx.close()

    bad = [k for x in allputs for k in x if re.search(r"UserFootSwitchText|ModeNew|Preset|SceneActive|Colou?r", k)]
    ok(allputs and not bad and all(len(x) == 1 for x in allputs), "W41 T1 every PUT is one key, never a name, mode, preset, colour or fire key (%r)" % bad[:4])
    words = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(not words, "W41 T1 no banned word or em dash (%r)" % words[:3])


def w42_hold(browser, kw):
    """v0.25.1 (GPT review v0.5.0 S01~S10) on the YOU-shaped mock (A1 CLEAN / A2 DRIVE / A3 LEAD). A scene write the
    device took that its read-back did not confirm holds the first 저장 / 새 이름으로 저장 press: no dialog, no POST, a
    line naming what is not confirmed; the next press asks with it and goes only on yes. a) A1 <-> A3 with one PUT not
    taken (S01) b) the same, 새 이름으로 저장 (S10) c) the read-back failing (S02) d) a PUT refused: 다시 읽기 keeps the
    values from before (S04), 이어서 read back different keeps them (S05), 이어서 done frees 저장 e) 지금대로 forgets
    them, no request f) one cell (S09) g) 모든 Scene (S06) h) the tap scope goes back to 이 Scene만 on another rig, and
    under 모든 Scene a cell's label says how many scenes (S07) i) a save answer without dirty is not 저장함 (S08)."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    ROUTE = re.compile(r"^http://headrushflexprime\.local/")
    seen = []

    def until(page, fn, n=160):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def fs_put(r):
        q = r.request
        return q.method == "PUT" and q.url.split("?")[0].endswith("/Evil/Engine/FootSwitch") and json.loads(q.post_data or "{}")

    def fs_get(r):
        q = r.request
        return q.method == "GET" and q.url.split("?")[0].endswith("/Evil/Engine/FootSwitch")

    def opened(st):
        """the mock, wrapped: c['mute'] FootSwitch PUTs (counted from 1) answer {} and the device keeps its value,
        c['fail'] ones answer 500, c['drop'] = n fails the first FootSwitch read after the n-th PUT. Every dialog lands in
        st['asked'] and is answered from st['answers'] (yes once it runs out)"""
        c = {"n": 0, "mute": (), "fail": (), "drop": None}

        def hook(r):
            b = fs_put(r)
            if b:
                c["n"] += 1
                if c["n"] in c["fail"]:
                    st["log"].append(("PUT", FS_URL, r.request.post_data))
                    r.fulfill(status=500, content_type="application/json", body="{}")
                    return True
                if c["n"] in c["mute"]:
                    old = dict((k, st["fs"]["props"][k]) for k in b)
                    st["_handle"](r)
                    st["fs"]["props"].update(old)
                    return True
            elif c["drop"] is not None and c["n"] >= c["drop"] and fs_get(r):
                c["drop"] = None
                st["log"].append(("GET", FS_URL, None))
                r.abort("failed")
                return True
            return None
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        ctx.route(ROUTE, lambda r: hook(r) or st["_handle"](r))
        page, errs = remote_open(ctx)
        st["asked"], st["answers"] = [], []

        def dlg(d):
            st["asked"].append(d.message)
            if st["answers"].pop(0) if st["answers"] else True:
                d.accept()
            else:
                d.dismiss()
        page.on("dialog", dlg)
        page.wait_for_timeout(150)
        return c, ctx, page, errs

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def lastl(page):
        return page.locator("#frr-last").inner_text()

    def busy(page):
        return page.evaluate("() => { const b = %s.querySelector(\"#frr [data-a='save']\"); return !b || b.disabled; }" % SH)

    def posts(st):
        return [m for m, a in dev_methods(st)]

    def boxed(page):
        """the buttons of the stopped swap's box in the open sheet ([] when there is none)"""
        return page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn [data-swp] button')).map(b => b.getAttribute('data-a') + ':' + b.textContent.trim())" % SH)

    def acts(b):
        return [x.split(":")[0] for x in b]

    def ended(page, word="맞음|멈춤|실패"):
        until(page, lambda: not busy(page) and re.search(word, lastl(page)), 200)
        page.wait_for_timeout(250)
        seen.append(lastl(page))
        return lastl(page)

    def swap(page):
        """A1 CLEAN <-> A3 LEAD from the A1 sheet (its question answered yes); the result line"""
        rscene(page, 1)
        page.wait_for_selector("#frr-pn [data-a='scswap'][data-v='3']", timeout=5000)
        page.locator("#frr-pn [data-a='scswap'][data-v='3']").click()
        return ended(page)

    def press(page, st, menu=False):
        """저장 once (menu: 새 이름으로 저장 from the menu): the dialogs it asked, the POSTs it sent, the status line;
        st['reqs']: how many requests it made"""
        a, p, n = len(st["asked"]), len(posts(st)), len(st["log"])
        if menu:
            rmenu(page, "saveas")
        else:
            page.locator("#frr [data-a='save']").click(timeout=3000)
        page.wait_for_timeout(300)
        until(page, lambda: not busy(page))
        page.wait_for_timeout(200)
        seen.append(stx(page))
        st["reqs"] = len(st["log"]) - n
        return st["asked"][a:], posts(st)[p:], stx(page)

    def tapif(page, sel):
        if page.locator("#frr " + sel).count():
            page.locator("#frr " + sel).first.click(timeout=3000)
            return True
        return False

    def reread(page, n=1):
        """다시 읽기, then the scene n sheet again"""
        rclose(page, "[data-a='reload']")
        page.wait_for_timeout(400)
        until(page, lambda: not busy(page))
        rscene(page, n)
        page.wait_for_timeout(250)

    modes = lambda st, n: [st["fs"]["props"]["Scene%d_%d_Mode" % (n, i)] for i in range(14)] + [st["fs"]["props"]["SceneDoubleSwitch%d" % n]]

    # ================================================================ a) a swap read back different (S01)
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    line = swap(page)
    b = boxed(page)
    ok("10개 보냄" in line and "읽은 값 다름" in line and "30개 가운데 29개 맞음" in line,
       "W42 hold a) A1 <-> A3, the 2nd PUT answered but not taken: 10 sent, 읽은 값 다름, 29 of 30 (%r)" % line)
    ok(acts(b) == ["swgo", "swback", "swkeep"] and "swkeep:지금대로" in b,
       "W42 hold a) the A1 sheet keeps the swap's values from before: 이어서, 처음대로, 지금대로 (%r)" % b)
    q1, p1, s1 = press(page, st)
    ok(not q1 and not p1 and st["reqs"] == 0 and "저장 안 함" in s1 and "멈춘 자리 바꾸기" in s1 and "남은 키 1개" in s1 and "Scene 값 확인 안 됨" not in s1,
       "W42 hold a) the first 저장 asks nothing and sends nothing (no request at all); the line names the stopped swap, once (%r %r %r %r)" % (q1, p1, st["reqs"], s1))
    st["answers"] = [False]
    q2, p2, s2 = press(page, st)
    ok(len(q2) == 1 and "멈춘 자리 바꾸기를 이대로 저장" in q2[0] and "확인 안 된 Scene 값" not in q2[0] and not p2,
       "W42 hold a) the next 저장 asks with the swap named; no sends nothing (%r %r)" % (q2, p2))
    ok(not errs, "W42 hold a) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ b) the same, 새 이름으로 저장 (S10)
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    q1, p1, s1 = press(page, st, True)
    r1 = st["reqs"]
    st["answers"] = [False]
    q2, p2, s2 = press(page, st, True)
    ok(not q1 and not p1 and r1 == 0 and "저장 안 함 · 멈춘 자리 바꾸기 A1 CLEAN ↔ A3 LEAD" in s1 and "남은 키 1개" in s1,
       "W42 hold b) 새 이름으로 저장 after the swap read back different: no name asked, no request, the same stop (%r %r %r %r)" % (q1, p1, r1, s1))
    ok(len(q2) == 1 and "멈춘 자리 바꾸기를 이대로 저장" in q2[0] and not p2,
       "W42 hold b) the next 새 이름으로 저장 asks the name with the swap named; no sends nothing (%r %r)" % (q2, p2))
    ctx.close()

    # ================================================================ c) the swap's read-back fails (S02)
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["drop"] = 10
    line = swap(page)
    b = boxed(page)
    ok("10개 보냄" in line and "확인 읽기 실패" in line and acts(b) == ["swgo", "swback", "swkeep"],
       "W42 hold c) the read-back after the 10 keys fails: 확인 읽기 실패, the swap kept (%r %r)" % (line, b))
    q1, p1, s1 = press(page, st)
    ok(not q1 and not p1 and "저장 안 함 · 멈춘 자리 바꾸기" in s1 and "되읽기 못 함" in s1,
       "W42 hold c) the first 저장 stops: the swap was not read back (%r %r %r)" % (q1, p1, s1))
    # 다시 읽기 shows every key at its swapped value: the swap is done and holds nothing
    reread(page)
    b = boxed(page)
    st["answers"] = [False]
    q2, p2, s2 = press(page, st)
    ok(b == [] and len(q2) == 1 and "멈춘" not in q2[0] and not p2,
       "W42 hold c) 다시 읽기 reads the swap done: no box, 저장 asks as usual (%r %r)" % (b, q2))
    ok(not errs, "W42 hold c) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ d) a PUT refused: 다시 읽기 (S04), 이어서 (S05)
    st = dev_you()
    before = {n: modes(st, n) for n in (1, 2, 3)}
    c, ctx, page, errs = opened(st)
    c["fail"] = (2,)
    line = swap(page)
    b0 = boxed(page)
    reread(page)
    b1 = boxed(page)
    ok("1개 보낸 뒤 멈춤" in line and "500" in line and "남은 키 9개" in line and acts(b0) == ["swgo", "swback", "swkeep"],
       "W42 hold d) the 2nd PUT refused: stopped after 1 key, the swap kept (%r %r)" % (line, b0))
    ok(acts(b1) == ["swgo", "swback", "swkeep"], "W42 hold d) 다시 읽기 keeps the stopped swap (S04) (%r)" % b1)
    c["mute"] = (c["n"] + 1,)
    tapif(page, "#frr-pn [data-a='swgo']")
    line = ended(page)
    b2 = boxed(page)
    ok("이어서" in line and "읽은 값 다름" in line and acts(b2) == ["swgo", "swback", "swkeep"],
       "W42 hold d) 이어서 with a key not taken: 읽은 값 다름 and the swap kept (S05) (%r %r)" % (line, b2))
    c["mute"] = ()
    k = len(fs_puts(st))
    tapif(page, "#frr-pn [data-a='swgo']")
    line = ended(page)
    b3 = boxed(page)
    ok("30개 가운데 30개 맞음" in line and b3 == [] and len(fs_puts(st)) - k == 1 and modes(st, 1) == before[3] and modes(st, 3) == before[1] and modes(st, 2) == before[2],
       "W42 hold d) 이어서 again: the key left goes out, 30 of 30, the box gone, A1 and A3 swapped (%r %r)" % (line, b3))
    st["answers"] = [True]
    q, p, s = press(page, st)
    ok(len(q) == 1 and "멈춘" not in q[0] and p == ["saveRig"] and "저장함" in s,
       "W42 hold d) 저장 then asks as usual and saves once (%r %r %r)" % (q, p, s[:60]))
    ok(not errs, "W42 hold d) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ e) 지금대로
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["fail"] = (2,)
    swap(page)
    n0, a0 = len(st["log"]), len(st["asked"])
    st["answers"] = [True]
    tapif(page, "#frr-pn [data-a='swkeep']")
    page.wait_for_timeout(300)
    q = st["asked"][a0:]
    s = stx(page)
    seen.extend(q + [s])
    ok(len(q) == 1 and "지금 기기 값대로 둠" in q[0] and "처음대로를 못 함" in q[0] and boxed(page) == [] and len(st["log"]) == n0
       and page.locator("#frr-pn [data-a='scswap'][data-v='3']").count() == 1 and "지금대로 둠" in s,
       "W42 hold e) 지금대로: one question, no request, the box gone, the plain swap of A1 and A3 back (%r %r %r)" % (q, st["log"][n0:], s[:80]))
    st["answers"] = [False]
    q2, p2, s2 = press(page, st)
    ok(len(q2) == 1 and "멈춘" not in q2[0] and not p2, "W42 hold e) after 지금대로 저장 asks as usual (%r)" % q2)
    ok(not errs, "W42 hold e) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ f) one cell read back different (S09)
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (1,)
    page.locator("#frr [data-cell='1:8']").click()
    until(page, lambda: not busy(page) and "Graphic EQ" in stx(page))
    s0 = stx(page)
    seen.append(s0)
    q1, p1, s1 = press(page, st)
    ok("읽은 값" in s0 and "요청과 다름" in s0, "W42 hold f) A1 8 Graphic EQ 켬 not taken: the line says so (%r)" % s0)
    ok(not q1 and not p1 and st["reqs"] == 0 and "저장 안 함 · Scene 값 확인 안 됨: A1 8 Graphic EQ 켬 보냄, 읽음 끔" in s1 and "다시 읽기, 또는 기기 값으로 저장하려면 저장 한 번 더" in s1,
       "W42 hold f) the first 저장 stops and names the key (%r %r %r)" % (q1, p1, s1))
    c["mute"] = ()
    page.locator("#frr [data-cell='1:8']").click()
    until(page, lambda: not busy(page) and page.locator("#frr [data-cell='1:8']").inner_text().strip() == "켬")
    st["answers"] = [True]
    q2, p2, s2 = press(page, st)
    ok(len(q2) == 1 and "확인 안 된" not in q2[0] and p2 == ["saveRig"],
       "W42 hold f) the same cell again, read back as sent: 저장 asks as usual and saves once (%r %r)" % (q2, p2))
    ok(not errs, "W42 hold f) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ g) 모든 Scene read back different (S06)
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (1,)
    page.locator("#frr [data-a='scope'][data-v='all']").click()
    page.wait_for_timeout(80)
    page.locator("#frr [data-cell='1:8']").click()
    line = ended(page)
    q1, p1, s1 = press(page, st)
    r1 = st["reqs"]
    st["answers"] = [True]
    q2, p2, s2 = press(page, st)
    ok("3개 가운데 2개 맞음" in line and not q1 and not p1 and r1 == 0 and "저장 안 함 · Scene 값 확인 안 됨: A1 8 Graphic EQ 켬 보냄, 읽음 끔" in s1,
       "W42 hold g) 모든 Scene 8 Graphic EQ 켬, A1 not taken: 2 of 3, the first 저장 stops (%r %r %r)" % (line, q1, s1))
    ok(len(q2) == 1 and "확인 안 된 Scene 값은 기기 값으로 저장: A1 8 Graphic EQ 켬 보냄, 읽음 끔" in q2[0] and p2 == ["saveRig"] and "저장함" in s2,
       "W42 hold g) the next 저장 asks with the key named and saves once on yes (%r %r %r)" % (q2, p2, s2[:40]))
    ok(not errs, "W42 hold g) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ h) the tap scope on another rig (S07)
    st = dev_you(names=["CLEAN-01", "YOU", "TST-YOU", "TST-NEXT"])
    c, ctx, page, errs = opened(st)
    page.locator("#frr [data-a='scope'][data-v='all']").click()
    page.wait_for_timeout(80)
    lab = page.locator("#frr [data-cell='1:7']").get_attribute("aria-label") or ""
    st["rigs"]["loadedName"], st["rigs"]["loadedID"] = "TST-NEXT", 12
    rclose(page, "[data-a='reload']")
    until(page, lambda: "TST-NEXT" in page.locator("#frr-rn").inner_text())
    page.wait_for_timeout(200)
    one = page.locator("#frr [data-a='scope'][data-v='one']").get_attribute("aria-pressed")
    lab2 = page.locator("#frr [data-cell='1:7']").get_attribute("aria-label") or ""
    k = len(fs_puts(st))
    page.locator("#frr [data-cell='1:7']").click()
    until(page, lambda: not busy(page) and "Volume" in stx(page))
    page.wait_for_timeout(300)
    ok(lab.startswith("모든 Scene 3개 · ") and not lab2.startswith("모든 Scene"),
       "W42 hold h) under 모든 Scene a cell's label starts with how many scenes, not on 이 Scene만 (%r %r)" % (lab, lab2))
    ok(one == "true" and fs_puts(st)[k:] == [{"Scene1_6_Mode": 1}],
       "W42 hold h) another TST rig read: the scope is 이 Scene만 again, one cell tap sends one key (%r %r)" % (one, fs_puts(st)[k:]))
    ok(not errs, "W42 hold h) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ i) a save answer without dirty (S08)
    st = dev_you()
    st["on_save"] = lambda s: s["rigs"].pop("dirty", None)
    c, ctx, page, errs = opened(st)
    st["answers"] = [True]
    q, p, s = press(page, st)
    ok(p == ["saveRig"] and "저장 보냄 · 결과 확인 못 함 (응답에 dirty 없음)" in s and "저장함" not in s,
       "W42 hold i) the rig read after saveRig has no dirty: not 저장함 (%r)" % s[:90])
    ok(not errs, "W42 hold i) page errors: %s" % errs[:3])
    ctx.close()

    bad = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(seen and not bad, "W42 hold no banned word or em dash in the lines and questions (%r)" % bad[:3])


def w43_swap(browser, kw):
    """v0.25.2 (GPT review v0.6.0 R1, R2) on the YOU-shaped mock (A1 CLEAN / A2 DRIVE / A3 LEAD). A stopped swap keeps
    what it started from (the 14 slots' blocks, the slot numbering of the scene keys, both scenes' preset recalls);
    이어서 and 처음대로 compare it with the read they make and send nothing when one differs, and say which (R1). While a
    swap is stopped no other swap starts, of any pair (R2a); a save the device confirmed clears it (R2b). a) control:
    이어서 sends the one key left b) slot 3 Palace OD -> Tri Fuzz, 다시 읽기: 이어서 and 처음대로 send nothing, 지금대로
    forgets it c) A3's slot 3 preset recall changed: 이어서 sends nothing d) 다시 읽기 with nothing changed: 처음대로
    sends the 9 keys back e) one stopped swap at a time f) a confirmed save clears it."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    ROUTE = re.compile(r"^http://headrushflexprime\.local/")
    WORD = "맞음|멈춤|실패|안 보냄"
    seen = []

    def until(page, fn, n=160):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def fs_put(r):
        q = r.request
        return q.method == "PUT" and q.url.split("?")[0].endswith("/Evil/Engine/FootSwitch") and json.loads(q.post_data or "{}")

    def opened(st):
        """the mock, wrapped: c['mute'] FootSwitch PUTs (counted from 1) answer {} and the device keeps its value.
        Every dialog lands in st['asked'] and is answered from st['answers'] (yes once it runs out)"""
        c = {"n": 0, "mute": ()}

        def hook(r):
            b = fs_put(r)
            if b:
                c["n"] += 1
                if c["n"] in c["mute"]:
                    old = dict((k, st["fs"]["props"][k]) for k in b)
                    st["_handle"](r)
                    st["fs"]["props"].update(old)
                    return True
            return None
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        ctx.route(ROUTE, lambda r: hook(r) or st["_handle"](r))
        page, errs = remote_open(ctx)
        st["asked"], st["answers"] = [], []

        def dlg(d):
            st["asked"].append(d.message)
            if st["answers"].pop(0) if st["answers"] else True:
                d.accept()
            else:
                d.dismiss()
        page.on("dialog", dlg)
        page.wait_for_timeout(150)
        return c, ctx, page, errs

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def lastl(page):
        return page.locator("#frr-last").inner_text()

    def pn(page):
        return page.locator("#frr-pn").inner_text()

    def busy(page):
        return page.evaluate("() => { const b = %s.querySelector(\"#frr [data-a='save']\"); return !b || b.disabled; }" % SH)

    def posts(st):
        return [m for m, a in dev_methods(st)]

    def boxed(page):
        """the buttons of the stopped swap's box in the open sheet ([] when there is none)"""
        return page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn [data-swp] button')).map(b => b.getAttribute('data-a') + ':' + b.textContent.trim())" % SH)

    def acts(b):
        return [x.split(":")[0] for x in b]

    def swaps(page):
        """the plain swap buttons in the open sheet (their scene numbers)"""
        return page.evaluate("() => Array.from(%s.querySelectorAll(\"#frr-pn [data-a='scswap']\")).map(b => b.getAttribute('data-v'))" % SH)

    def ended(page, word="맞음|멈춤|실패"):
        until(page, lambda: not busy(page) and re.search(word, lastl(page)), 200)
        page.wait_for_timeout(250)
        seen.append(lastl(page))
        return lastl(page)

    def swap(page):
        """A1 CLEAN <-> A3 LEAD from the A1 sheet (its question answered yes); the result line"""
        rscene(page, 1)
        page.wait_for_selector("#frr-pn [data-a='scswap'][data-v='3']", timeout=5000)
        page.locator("#frr-pn [data-a='scswap'][data-v='3']").click()
        return ended(page)

    def tap(page, st, a):
        """a button of the box: the result line, the status line, the writes it made and the methods of its requests
        (None for the line when the sheet has no such button)"""
        n = len(st["log"])
        if not page.locator("#frr-pn [data-a='%s']" % a).count():
            return None, stx(page), [], []
        page.locator("#frr-pn [data-a='%s']" % a).first.click(timeout=3000)
        line = ended(page, WORD)
        seen.append(stx(page))
        return line, stx(page), since(st, n), [x[0] for x in st["log"][n:]]

    def press(page, st):
        """저장 once: the dialogs it asked, the POSTs it sent, the status line"""
        a, p = len(st["asked"]), len(posts(st))
        page.locator("#frr [data-a='save']").click(timeout=3000)
        page.wait_for_timeout(300)
        until(page, lambda: not busy(page))
        page.wait_for_timeout(200)
        seen.append(stx(page))
        return st["asked"][a:], posts(st)[p:], stx(page)

    def reread(page, n=1):
        """다시 읽기, then the scene n sheet again"""
        rclose(page, "[data-a='reload']")
        page.wait_for_timeout(400)
        until(page, lambda: not busy(page))
        rscene(page, n)
        page.wait_for_timeout(250)

    def differ(st):
        """the FootSwitch keys that differ from the mock as it started"""
        o = dev_you()["fs"]["props"]
        return [k for k in o if st["fs"]["props"].get(k) != o[k]]

    puts = lambda w: [json.loads(x[2] or "{}") for x in w if x[0] == "PUT"]
    since = lambda st, n: [x for x in st["log"][n:] if x[0] in ("PUT", "POST")]

    # ================================================================ a) control: 이어서 sends the key left
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    line = swap(page)
    l1, s1, w1, m1 = tap(page, st, "swgo")
    ok("30개 가운데 29개 맞음" in line and puts(w1) == [{"Scene3_2_Mode": 2}] and len(w1) == 1 and "30개 가운데 30개 맞음" in l1 and boxed(page) == [] and differ(st) and not errs,
       "W43 swap a) nothing changed: 이어서 sends the one key left, 30 of 30, the box gone (%r %r %r)" % (line[:80], w1, l1[:80]))
    ctx.close()

    # ================================================================ b) a slot's block changed, then 다시 읽기 (R1)
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    st["chain"][2] = 11
    dev_make(st, 3)
    reread(page, 1)
    b0, p0 = boxed(page), pn(page)
    seen.append(p0)
    l1, s1, w1, m1 = tap(page, st, "swgo")
    b1 = boxed(page)
    l2, s2, w2, m2 = tap(page, st, "swback")
    b2 = boxed(page)
    ok(acts(b0) == ["swgo", "swback", "swkeep"] and "칸의 블록이 바뀜 · 이어서·처음대로는 안 보냄 · 지금대로" in p0,
       "W43 swap b) slot 3 Palace OD -> Tri Fuzz, 다시 읽기: the box stays and says 이어서·처음대로 will not send (%r %r)" % (b0, p0[:200]))
    ok(not w1 and "3번 칸의 블록이 바뀜 · 안 보냄 · 지금대로 뒤에 새로" in s1 and acts(b1) == ["swgo", "swback", "swkeep"] and m1 == ["GET"] * 3,
       "W43 swap b) 이어서 sends nothing, says why, keeps the box; the three reads only (chain, FootSwitch, rig) (%r %r %r)" % (w1, s1[:160], m1))
    ok(not w2 and "3번 칸의 블록이 바뀜 · 안 보냄" in s2 and acts(b2) == ["swgo", "swback", "swkeep"] and m2 == ["GET"] * 3,
       "W43 swap b) 처음대로 sends nothing either, the same words (%r %r %r)" % (w2, s2[:160], m2))
    n0, a0 = len(st["log"]), len(st["asked"])
    st["answers"] = [True]
    if page.locator("#frr-pn [data-a='swkeep']").count():
        page.locator("#frr-pn [data-a='swkeep']").click(timeout=3000)
        until(page, lambda: "지금대로 둠" in stx(page))
    page.wait_for_timeout(200)
    seen.append(stx(page))
    ok(boxed(page) == [] and len(st["asked"]) - a0 == 1 and not since(st, n0) and sorted(swaps(page)) == ["2", "3"] and not errs,
       "W43 swap b) 지금대로: one question, no write, the box gone, the plain swaps back (%r %r)" % (boxed(page), swaps(page)))
    ctx.close()

    # ================================================================ c) a preset recall changed (R1)
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    st["fs"]["props"]["Scene3Slot3Preset"] = "Lead Boost"
    reread(page, 1)
    l1, s1, w1, m1 = tap(page, st, "swgo")
    ok(not w1 and "A3 3번 칸의 프리셋 불러오기가 바뀜 · 안 보냄 · 지금대로 뒤에 새로" in s1 and acts(boxed(page)) == ["swgo", "swback", "swkeep"] and m1 == ["GET"] * 3 and not errs,
       "W43 swap c) A3's slot 3 recalls Lead Boost now: 이어서 sends nothing and says so (%r %r)" % (w1, s1[:160]))
    ctx.close()

    # ================================================================ d) 다시 읽기, nothing changed: 처음대로
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    reread(page, 1)
    p0 = pn(page)
    l1, s1, w1, m1 = tap(page, st, "swback")
    ok("칸의 블록이 바뀜" not in p0 and len(puts(w1)) == 9 and len(w1) == 9 and "30개 가운데 30개 맞음" in l1 and boxed(page) == [] and differ(st) == [] and not errs,
       "W43 swap d) 처음대로 after a 다시 읽기 that changed nothing: 9 keys back, 30 of 30, every key as it was (%r %r %r)" % (len(w1), l1[:80], differ(st)))
    ctx.close()

    # ================================================================ e) one stopped swap at a time (R2a)
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2, 11)
    swap(page)
    n0, a0, k0 = len(st["log"]), len(st["asked"]), len(fs_puts(st))
    rscene(page, 1)
    page.wait_for_timeout(200)
    b1, w1 = boxed(page), swaps(page)
    rscene(page, 3)
    page.wait_for_timeout(200)
    b3, w3 = boxed(page), swaps(page)
    rscene(page, 2)
    page.wait_for_timeout(200)
    b2, w2, p2 = boxed(page), swaps(page), pn(page)
    h2 = page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn [data-swhold]')).map(e => e.textContent)" % SH)
    seen.extend([p2] + h2)
    ok(acts(b1) == ["swgo", "swback", "swkeep"] and w1 == [] and acts(b3) == ["swgo", "swback", "swkeep"] and w3 == [],
       "W43 swap e) A1 <-> A3 stopped: both sheets have the box and no plain swap (%r %r %r %r)" % (b1, w1, b3, w3))
    ok(b2 == [] and w2 == [] and len(h2) == 1 and "멈춘 자리 바꾸기 A1 ↔ A3부터 · 그 Scene 판에서 이어서·처음대로·지금대로" in h2[0],
       "W43 swap e) the A2 sheet offers no swap and says which one is stopped (%r %r %r)" % (b2, w2, h2))
    ok(len(fs_puts(st)) == k0 and len(st["asked"]) == a0, "W43 swap e) opening the three sheets asks nothing and sends nothing (%r)" % st["asked"][a0:])
    # a swap button the A2 sheet drew before (as one left on screen) is refused when pressed: no question, no request
    page.evaluate("() => { const p = %s.querySelector('#frr-pn'); const b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-a', 'scswap'); b.setAttribute('data-v', '1'); b.id = 'w43old'; p.appendChild(b); }" % SH)
    n1 = len(st["log"])
    page.locator("#frr-pn #w43old").click(timeout=3000)
    page.wait_for_timeout(400)
    until(page, lambda: not busy(page))
    page.wait_for_timeout(300)
    s = stx(page)
    seen.append(s)
    ok(len(st["asked"]) == a0 and len(st["log"]) == n1 and "A2 DRIVE ↔ A1 CLEAN 자리 바꾸기: 멈춘 자리 바꾸기 A1 ↔ A3부터 · 그 Scene 판의 이어서·처음대로·지금대로" in s,
       "W43 swap e) a second swap (A2 <-> A1) while A1 <-> A3 is stopped: no question, no request, the line says which comes first (%r %r %r)" % (st["asked"][a0:], st["log"][n1:][:3], s[:160]))
    # the 11th PUT was there for a second swap; none went out, so 처음대로 goes as sent
    c["mute"] = ()
    rscene(page, 1)
    page.wait_for_timeout(200)
    l1, s1, wb, mb = tap(page, st, "swback")
    rscene(page, 2)
    page.wait_for_timeout(200)
    ok("30개 가운데 30개 맞음" in l1 and differ(st) == [] and boxed(page) == [] and sorted(swaps(page)) == ["1", "3"]
       and not page.locator("#frr-pn [data-swhold]").count() and not errs,
       "W43 swap e) 처음대로 from the A1 sheet: every key as it was, the A2 sheet offers both swaps again (%r %r %r)" % (l1[:80], differ(st), swaps(page)))
    ctx.close()

    # ================================================================ f) a save the device confirmed clears it (R2b)
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    q1, p1, s1 = press(page, st)
    st["answers"] = [True]
    q2, p2, s2 = press(page, st)
    n0 = len(dev_writes(st))
    rscene(page, 1)
    page.wait_for_timeout(250)
    b, w = boxed(page), swaps(page)
    ok(not q1 and not p1 and "멈춘 자리 바꾸기" in s1 and len(q2) == 1 and "멈춘 자리 바꾸기를 이대로 저장" in q2[0] and p2 == ["saveRig"] and "저장함" in s2,
       "W43 swap f) the first 저장 stops, the next asks with the swap named and saves once (%r %r %r %r)" % (q1, p1, q2, s2[:60]))
    ok(b == [] and sorted(w) == ["2", "3"] and not dev_writes(st)[n0:] and not errs,
       "W43 swap f) after the save the device confirmed: no box, no 처음대로, both plain swaps offered, nothing sent (%r %r %r)" % (b, w, dev_writes(st)[n0:]))
    st["answers"] = [False]
    q3, p3, s3 = press(page, st)
    ok(len(q3) == 1 and "멈춘" not in q3[0] and not p3, "W43 swap f) the next 저장 asks as usual (%r)" % q3)
    ctx.close()

    bad = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(seen and not bad, "W43 swap no banned word or em dash in the lines, questions and sheets (%r)" % bad[:3])


def w41_t2(browser, kw):
    """v0.25.0 T2 Scene 음량 (plan v0.25.0 D T2: w41_scene_gain = plan v0.24.1 E w41_scene_gain_scope; rules plan
    v0.24.1 D; GPT review EQ). On the YOU-shaped mock (8 Graphic EQ on in A3 only) the main bar shows the knob of the
    scene now (−1, the dB read, +1, '8 Graphic EQ · Gain · A3에서만 켜짐'); +1 is one PUT of Gain alone on that block
    after a rig read and the knob shows the dB read back; −1 too; the shared Volume, the Amp and the OD before the amp
    are no candidates; 그대로, a two-state scene, a slot mapping not read, a key without dB, a scene preset recall and no
    block on in that scene only each leave no button and one line with why and what to do; a song rig shows the value
    with the buttons off and why; the range ends stop; rapid taps send the last value once; a rig changed meanwhile gets
    no PUT; a read-back that differs says 읽은 값 다름; the scene sheet shows that scene's knob and '부르면 들림' when it
    is not the scene now. The ten repository designs loaded into the mock give a knob exactly where the GPT review lists
    an exclusive Graphic EQ Gain (all A3: slot 8 YOU ANNIE ASSASSIN CORE-ALT-LITE CORE-ALT-LITE-6, 6 HYSTERIA, 9
    MASTER-D; test expectations, the remote has no list) and none on LEMON / LEMON-DT (10 Volume shared). Nothing says
    the dB on the unit is the change in loudness (device check H-42)."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    GEQ = "/Evil/Engine/Patch/Graphic_EQ"
    LOUD = re.compile(r"음량\s*[+−-]\d|\d\s*dB\s*(커|작|크|더)|들리는 (음량|크기)[^·]*(같|만큼)")
    db = lambda d: (d + 12) / 24.0  # the mock's Graphic EQ Gain: -12~12 dB, linear, grid 0.1
    seen = []

    def until(page, fn, n=80):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def opened(st, size=None):
        k = dict(kw)
        if size:
            k["viewport"] = {"width": size[0], "height": size[1]}
        ctx = browser.new_context(**k)
        mock_dev(ctx, st)
        out, errs = [], []
        page = ctx.new_page()
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("request", lambda q: out.append(q.url) if not q.url.startswith(DEV + "/") else None)
        page.goto(DEV + "/api/v1")
        page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
        rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
        try:
            page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
        except Exception:
            pass
        return ctx, page, errs, out

    # what a knob shows: the main bar's (now) or the scene sheet's (sheet)
    KNOB = """w => { const r = %s, b = r && r.querySelector(`[data-gain][data-gw='${w}']`); if (!b) return null;
      const k = b.querySelector('[data-gs]'), why = b.querySelector('[data-why]'), o = b.querySelector('[data-gv]');
      return {n: +b.getAttribute('data-gain'), slot: k ? +k.getAttribute('data-gs') : null, key: k ? k.getAttribute('data-gk') : null,
        val: o ? o.textContent.trim() : null, why: why ? why.getAttribute('data-why') : null, wait: !!b.querySelector('[data-wait]'),
        text: Array.from(b.querySelectorAll('h3, output, p')).map(e => e.textContent.replace(/\\s+/g, ' ').trim()).join(' | '), btn: Array.from(b.querySelectorAll("[data-a='gain']")).map(e => [e.textContent.trim(), e.disabled])}; }""" % SH

    def knob(page, w="now", fn=None):
        until(page, lambda: (lambda o: o and not o["wait"] and (o["slot"] or o["why"]) and (fn is None or fn(o)))(page.evaluate(KNOB, w)))
        o = page.evaluate(KNOB, w)
        if o:
            seen.append(o["text"])
        return o or {}

    def gput(st):
        return [json.loads(x[2]) for x in st["log"] if x[0] == "PUT" and x[1].endswith(GEQ)]

    def tap(page, d, w="now", force=False):
        b = page.locator("#frr [data-gain][data-gw='%s'] [data-a='gain'][data-v='%d']" % (w, d))
        if b.count():
            b.first.click(force=force, timeout=2000)
        return b.count()

    def gain(st):
        return st["objs"]["Graphic_EQ"]["props"]["Gain"]

    # ---------------------------------------------------------------- the knob of the scene now, +1, −1
    st = dev_you()
    ctx, page, errs, out = opened(st)
    k = knob(page)
    ok(k.get("n") == 3 and k.get("slot") == 8 and k.get("key") == "Gain" and k.get("val") == "+1.0 dB" and "8 Graphic EQ · Gain · A3에서만 켜짐" in k.get("text", "")
       and [b[0] for b in k.get("btn", [])] == ["−1", "+1"] and not any(b[1] for b in k.get("btn", [])),
       "W41 T2 the main bar: the knob of the scene now (A3), −1, +1.0 dB read, +1, '8 Graphic EQ · Gain · A3에서만 켜짐' (%r)" % k)
    ok("Palace" not in k.get("text", "") and "BBD" not in k.get("text", ""),
       "W41 T2 3 Palace OD (on in A3 only, before the amp) and 9 BBD Delay (no dB key) are not the knob (%r)" % k.get("text"))
    n0 = len(st["log"])
    tap(page, 1)
    # v0.25.1 the block and the chain are read before the write: the read-back GET comes after FootSwitch, block, Chain, Rigs, PUT
    until(page, lambda: gput(st) and page.evaluate(KNOB, "now")["val"] == "+2.0 dB" and any(x[0] == "GET" and x[1].endswith(GEQ) for x in st["log"][n0 + 4:]))
    page.wait_for_timeout(300)
    log = st["log"][n0:]
    wr = [x for x in log if x[0] in ("PUT", "POST")]
    pi = [i for i, x in enumerate(log) if x[0] == "PUT"]
    ri = [i for i, x in enumerate(log) if x[0] == "GET" and x[1].endswith("/Evil/API/Rigs")]
    body = json.loads(wr[0][2]) if wr else {}
    ok(len(wr) == 1 and wr[0][1].endswith(GEQ) and list(body) == ["Gain"] and abs(body["Gain"] - db(2)) < 1e-6 and ri and pi and ri[0] < pi[0],
       "W41 T2 +1: one PUT, Gain alone on 8 Graphic EQ, 1.0 -> 2.0 dB, after a rig read (gate) (%r)" % [(x[0], x[1], x[2]) for x in log][:8])
    k = knob(page)
    rb = [i for i, x in enumerate(log) if x[0] == "GET" and x[1].endswith(GEQ) and pi and i > pi[0]]
    ok(rb and k.get("val") == "+2.0 dB" and abs(gain(st) - db(2)) < 1e-6 and "다름" not in k.get("text", ""),
       "W41 T2 +1: the block is read back and the knob shows the dB read (%r, %r)" % (k.get("val"), k.get("text")))
    tap(page, -1)
    until(page, lambda: len(gput(st)) == 2 and page.evaluate(KNOB, "now")["val"] == "+1.0 dB")
    page.wait_for_timeout(300)
    ok([round(x["Gain"], 6) for x in gput(st)] == [round(db(2), 6), round(db(1), 6)] and knob(page).get("val") == "+1.0 dB",
       "W41 T2 −1: one PUT back to 1.0 dB (%r)" % gput(st))
    # rapid taps: the last value once
    page.evaluate("() => { const b = %s.querySelector(\"[data-gw='now'] [data-a='gain'][data-v='1']\"); for (let i = 0; b && i < 4; i++) b.click(); }" % SH)
    until(page, lambda: len(gput(st)) >= 3 and page.evaluate(KNOB, "now")["val"] == "+5.0 dB")
    page.wait_for_timeout(500)
    ok([round(x["Gain"], 6) for x in gput(st)[2:]] == [round(db(5), 6)] and knob(page).get("val") == "+5.0 dB",
       "W41 T2 four quick taps: one PUT of the last value (5.0 dB) (%r)" % gput(st)[2:])
    # the range end: 11.5 -> 12.0 sent, then nothing
    st["objs"]["Graphic_EQ"]["props"]["Gain"] = db(11.5)
    rclose(page, "[data-a='reload']")
    k = knob(page, fn=lambda o: o["val"] == "+11.5 dB")
    m = len(gput(st))
    tap(page, 1)
    until(page, lambda: len(gput(st)) > m and page.evaluate(KNOB, "now")["val"] == "+12.0 dB")
    page.wait_for_timeout(300)
    tap(page, 1)
    page.wait_for_timeout(700)
    k = knob(page)
    ok([round(x["Gain"], 6) for x in gput(st)[m:]] == [1.0] and k.get("val") == "+12.0 dB" and "범위 끝" in k.get("text", ""),
       "W41 T2 range end: 11.5 -> 12.0 dB sent once, the next +1 sends nothing and says 범위 끝 (%r, %r)" % (gput(st)[m:], k.get("text")))
    st["objs"]["Graphic_EQ"]["props"]["Gain"] = 0.0
    rclose(page, "[data-a='reload']")
    knob(page, fn=lambda o: o["val"] == "-12.0 dB")
    m = len(gput(st))
    tap(page, -1)
    page.wait_for_timeout(700)
    k = knob(page)
    ok(len(gput(st)) == m and k.get("val") == "-12.0 dB" and "범위 끝" in k.get("text", ""), "W41 T2 range end: −1 at -12 dB sends nothing, 범위 끝 (%r)" % k.get("text"))
    # a read-back that differs: the device keeps its value
    st["objs"]["Graphic_EQ"]["props"]["Gain"] = db(1)
    rclose(page, "[data-a='reload']")
    knob(page, fn=lambda o: o["val"] == "+1.0 dB")
    st["hold_put"] = True
    tap(page, 1)
    until(page, lambda: st.get("held"))
    held = st.pop("held", [])
    st["hold_put"] = False
    for r in held:
        r.fulfill(status=200, content_type="application/json", body="{}")
    until(page, lambda: "다름" in page.evaluate(KNOB, "now")["text"])
    k = knob(page)
    ok(len(held) == 1 and k.get("val") == "+1.0 dB" and "읽은 값 다름" in k.get("text", "") and "+2.0 dB" in k.get("text", ""),
       "W41 T2 a read-back that differs: the knob shows the dB read (1.0) and 읽은 값 다름 with the value sent (%r, %r)" % (k.get("val"), k.get("text")))
    # the rig changes before the value goes out: no PUT
    rclose(page, "[data-a='reload']")
    knob(page, fn=lambda o: "다름" not in o["text"])
    m = len(gput(st))
    tap(page, 1)
    st["rigs"]["loadedID"] = 8
    page.wait_for_timeout(1500)
    stl = page.locator("#frr-st").inner_text()
    ok(len(gput(st)) == m and "Rig가 바뀜" in stl, "W41 T2 the rig changed (same name, another id) before the value went out: no PUT (%r, %r)" % (gput(st)[m:], stl[:80]))
    ok(not errs and not out, "W41 T2 page errors, requests off the device: %s %r" % (errs[:3], out[:3]))
    ctx.close()

    # a value moved in the block's own sheet shows on the knob once the sheet closes; a value read that fails says so
    # once (no read again until the screen is read)
    st = dev_you()
    ctx, page, errs, out = opened(st)
    knob(page)
    rslot(page, 8)
    page.wait_for_selector("#frr-pn [data-k='Gain'] [data-a='up']", timeout=3000)
    for _ in range(3):
        page.locator("#frr-pn [data-k='Gain'] [data-a='up']").click()
        page.wait_for_timeout(250)
    until(page, lambda: abs(gain(st) - db(1.3)) < 1e-6)
    rclose(page)
    k = knob(page, fn=lambda o: o["val"] != "+1.0 dB")
    ok(abs(gain(st) - db(1.3)) < 1e-6 and k.get("val") == "+1.3 dB", "W41 T2 Gain moved in 8 Graphic EQ's sheet (1.3 dB): the knob reads it again when the sheet closes (%r)" % k.get("val"))
    rslot(page, 8)
    page.wait_for_selector("#frr-pn [data-k='Gain'] [data-a='up']", timeout=3000)
    st["fail_get"] = r"^/Evil/Engine/Patch/Graphic_EQ$"
    rclose(page)
    k = knob(page, fn=lambda o: o["why"] == "read")
    n1 = sum(1 for x in st["log"] if x[0] == "GET" and x[1].endswith("/object-properties" + GEQ))
    page.wait_for_timeout(800)
    n2 = sum(1 for x in st["log"] if x[0] == "GET" and x[1].endswith("/object-properties" + GEQ))
    ok(k.get("why") == "read" and not k.get("btn") and "다시 읽기" in k.get("text", "") and n2 == n1,
       "W41 T2 the block's values not read: no button, 다시 읽기, not asked again meanwhile (%r, GETs %d -> %d)" % (k, n1, n2))
    st["fail_get"] = None
    ctx.close()

    # ---------------------------------------------------------------- the scene sheet: that scene's knob, 부르면 들림
    st = dev_you(last=0)
    ctx, page, errs, out = opened(st)
    k = knob(page)
    ok(k.get("n") == 1 and k.get("why") == "unit" and not k.get("btn") and "6 C2 Chorus" in k.get("text", "") and "Graphic EQ" in k.get("text", "") and "A1만 켬" in k.get("text", ""),
       "W41 T2 A1 now: the main bar is A1's, 6 C2 Chorus (on in A1 only) has no dB key: no button, why and what to do (%r)" % k)
    rscene(page, 3)
    s3 = knob(page, "sheet")
    ok(s3.get("n") == 3 and s3.get("slot") == 8 and s3.get("val") == "+1.0 dB" and "부르면 들림" in s3.get("text", "") and "블록 값" in s3.get("text", ""),
       "W41 T2 the A3 sheet while A1 is now: A3's knob, 부르면 들림, the number is the block's value (%r)" % s3)
    tap(page, 1, "sheet")
    until(page, lambda: gput(st) and page.evaluate(KNOB, "sheet")["val"] == "+2.0 dB")
    ok([round(x["Gain"], 6) for x in gput(st)] == [round(db(2), 6)] and not [x for x in st["log"] if x[0] == "PUT" and "FootSwitch" in x[1]],
       "W41 T2 +1 in the A3 sheet: one Gain PUT, no scene fired (%r)" % gput(st))
    rscene(page, 2)
    s2 = knob(page, "sheet")
    ok(s2.get("n") == 2 and s2.get("why") == "none" and not s2.get("btn") and "A2에서만" in s2.get("text", "") and "빈 칸 12" in s2.get("text", "")
       and "Graphic EQ" in s2.get("text", "") and "A2만 켬" in s2.get("text", ""),
       "W41 T2 A2 sheet: no block on in A2 only: no button, add a Graphic EQ in empty slot 12 after the amp and turn it on in A2 only (%r)" % s2)
    ok(not errs and not out, "W41 T2 sheet page errors: %s %r" % (errs[:3], out[:3]))
    ctx.close()
    st = dev_you()
    ctx, page, errs, out = opened(st)
    rscene(page, 3)
    s3 = knob(page, "sheet")
    ok(s3.get("slot") == 8 and "부르면 들림" not in s3.get("text", ""), "W41 T2 the A3 sheet while A3 is now: no 부르면 들림 (%r)" % s3.get("text"))
    ctx.close()

    # ---------------------------------------------------------------- not candidates: Volume, Amp, the OD before the amp
    md = {n: dict(YOU_MODES[n]) for n in YOU_MODES}
    for n in (1, 3):
        md[n].update({3: 2, 4: 2, 7: 2})
    md[2].update({3: 1, 4: 1, 7: 1})
    st = dev_you(last=1, modes=md)
    ctx, page, errs, out = opened(st)
    k = knob(page)
    ok(k.get("n") == 2 and k.get("why") == "none" and not k.get("btn"),
       "W41 T2 7 Volume, 4 Amp and 3 Palace OD on in A2 only: no knob (pedal, A/B shared, before the amp) (%r)" % k)
    ctx.close()

    # ---------------------------------------------------------------- the six reasons: no button, one line why + what to do
    keep = {n: dict(YOU_MODES[n]) for n in YOU_MODES}
    keep[1][8] = 0
    nodb = dev_you()
    nodb["objs"]["Graphic_EQ"]["meta"]["properties"]["Gain"] = dev_num(-12, 12, 0.1, 0)
    cases = [("keep", dev_you(modes=keep), ["8 Graphic EQ", "A1", "그대로"]),
             ("two", dev_you(two=(2,)), ["두 상태", "A2"]),
             ("map", dev_you(effects=lambda s: "Other"), ["칸 대응"]),
             ("unit", nodb, ["8 Graphic EQ", "dB"]),
             ("preset", dev_you(presets={(1, 8): "LEAD+3"}), ["8 Graphic EQ", "A1", "프리셋"]),
             ("none", dev_you(last=1), ["A2에서만", "Graphic EQ", "A2만 켬"])]
    for why, st, words in cases:
        ctx, page, errs, out = opened(st)
        k = knob(page)
        ok(k.get("why") == why and not k.get("btn") and all(w in k.get("text", "") for w in words) and " · " in k.get("text", "") and not dev_writes(st),
           "W41 T2 no knob (%s): no button, one line with why and what to do %r (%r)" % (why, words, k))
        ok(not errs, "W41 T2 %s page errors: %s" % (why, errs[:3]))
        ctx.close()

    # ---------------------------------------------------------------- a song rig: the value, the buttons off and why
    st = dev_you(rig="YOU")
    ctx, page, errs, out = opened(st)
    k = knob(page)
    tap(page, 1, force=True)
    page.wait_for_timeout(500)
    why = page.evaluate("() => Array.from(%s.querySelectorAll(\"[data-gw='now'] [data-a='gain']\")).map(e => e.getAttribute('aria-label') + ' | ' + e.getAttribute('title'))" % SH)
    lk = page.locator("#frr-lk").inner_text() if page.locator("#frr-lk").is_visible() else ""
    ok(k.get("slot") == 8 and k.get("val") == "+1.0 dB" and [b[1] for b in k.get("btn", [])] == [True, True] and len(why) == 2 and all(w.count("곡 Rig는 읽기만") == 2 for w in why)
       and "곡 Rig는 읽기만" in lk and "곡 Rig" not in k.get("text", "") and not dev_writes(st),
       "W41 T2 song rig: the value shown, −1 / +1 off and carrying why (said once on screen, in the lock box); a tap writes nothing (%r, %r, %r)" % (k, why, lk))
    ctx.close()

    # ---------------------------------------------------------------- the ten repository designs (GPT review EQ)
    EXP = {("YOU", "A3"): 8, ("ANNIE", "A3"): 8, ("ASSASSIN", "A3"): 8, ("CORE-ALT-LITE", "A3"): 8, ("CORE-ALT-LITE-6", "A3"): 8,
           ("HYSTERIA", "A3"): 6, ("MASTER-D", "A3"): 9}
    found, whys, wtxt, scenes, names = {}, {}, {}, 0, []
    for rig, d in sorted(rigs().items()):
        blocks = dict((b["slot"], b["block"]) for b in d["blocks"])
        types = ["Empty Slot"] + sorted(set(blocks.values()))
        chain = [types.index(blocks[s]) if s in blocks else 0 for s in range(1, 15)]
        st = dev_state("TST-" + rig, ["CLEAN-01", "TST-" + rig])
        st["types"], st["chain"], st["objs"] = types, chain, {}
        for s in range(1, 15):
            dev_make(st, s)
            t = types[chain[s - 1]]
            # a block the mock does not describe: a stand-in without a dB key (the unit's keys are device check H-41)
            if t != "Empty Slot" and t not in DEV_BLOCKS:
                st["objs"][dev_obj_name(chain, s, types).replace(" ", "_")] = {"meta": {"type": "object", "properties": {"On": DEV_BOOL, "Mix": dev_num(0, 100, 1)}}, "props": {"On": True, "Mix": 0.5}}
        sc, md, dbl = {}, {}, {}
        for name, row in d["scenes"].items():
            code, _, text = name.partition(" ")
            n = (0 if code[0] == "A" else 3) + int(code[1])
            sc[n] = text
            md[n] = dict((int(a), {"O": 1, "X": 2, "-": 0}[v]) for a, v in row.items() if a.isdigit())
            if row.get("doubling") in ("A", "B"):
                dbl[n] = 1 if row["doubling"] == "A" else 2
        dev_fs(st, sc, last=0, modes=md, dbl=dbl)
        ctx, page, errs, out = opened(st)
        for n in sorted(sc):
            scenes += 1
            short = ("A" if n <= 3 else "B") + str((n - 1) % 3 + 1)
            rscene(page, n)
            k = knob(page, "sheet", fn=lambda o, n=n: o["n"] == n)
            if k.get("slot"):
                found[(rig, short)] = k["slot"]
                names.append((rig, short, blocks.get(k["slot"]), k.get("key")))
            else:
                whys[(rig, short)] = k.get("why")
                wtxt[(rig, short)] = k.get("text", "")
        ok(not errs, "W41 T2 design %s page errors: %s" % (rig, errs[:3]))
        ctx.close()
    ok(found == EXP and all(b == "Graphic EQ" and key == "Gain" for r, s, b, key in names),
       "W41 T2 the ten designs: a knob exactly on the GPT review's exclusive Graphic EQ Gain list (all A3) (%r, %r)" % (sorted(found.items()), names))
    ok(scenes == 40 and all(w in ("keep", "two", "map", "unit", "preset", "none") for w in whys.values()) and len(whys) == 40 - len(EXP),
       "W41 T2 the other scenes of the ten designs say one of the six reasons (%d scenes, %r)" % (scenes, sorted(set(whys.values()))))
    ok(all(whys.get((r, s)) == "none" and "Cab 뒤" in wtxt.get((r, s), "") and s + "만 켬" in wtxt.get((r, s), "") and "10 Volume" not in wtxt.get((r, s), "")
           for r in ("LEMON", "LEMON-DT") for s in ("A1", "A2", "A3")),
       "W41 T2 LEMON / LEMON-DT: no knob in any scene (10 Volume shared, no block on in one scene only), no empty slot after the cab: "
       "add a Graphic EQ after the cab on the unit (%r)" % [(r, s, whys.get((r, s)), wtxt.get((r, s))) for r in ("LEMON", "LEMON-DT") for s in ("A1", "A2", "A3")][:2])
    bad = [x for x in seen if BAN.search(x) or LOUD.search(x)]
    ok(seen and not bad, "W41 T2 no banned word, em dash or loudness claim in the knob lines (%r)" % bad[:3])


def w42_gain(browser, kw):
    """v0.25.1 gain (GPT review v0.5.0 C04, G01~G04) on the YOU-shaped mock (A3 knob 8 Graphic EQ Gain, +1.0 dB, grid
    0.1). a) +1 reads the FootSwitch, the block and the chain side by side, then the rig (gate), then one PUT of Gain alone
    (+2.0 dB). b) Gain moved on the unit after the screen was read: nothing sent (3 GETs, no PUT), the knob shows the device
    value and '기기 값이 +6.0 dB로 바뀌어 있음', the next +1 steps from it (+7.0 dB). c) two quick taps send the last value
    once; a tap after the read-back and a tap while the PUT is still on the way go out: the remote's own writes are not a
    change on the unit. d) a Gain grid of 3 dB: no knob (1 dB is no whole number of steps), why 'unit' and '눈금 3 dB'.
    e) a preset recall read as a number (Scene1Slot8Preset 7): nothing sent. f) the chain's Routing 'SPS-1': nothing sent,
    '직렬 S가 아님 (SPS-1)'. g) the chain not read, another block in the slot, the block's value not read: nothing sent,
    each says why. Whether the unit's Graphic EQ step and Routing look like this is device check H-41 / H-42."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    P = "/api/v1/object-properties/Evil/"
    GEQ, CH, RIGS = P + "Engine/Patch/Graphic_EQ", P + "Engine/Patch/Chain", P + "API/Rigs"
    db = lambda d: (d + 12) / 24.0  # the mock's Graphic EQ Gain: -12~12 dB, linear, grid 0.1
    seen = []

    def until(page, fn, n=100):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def opened(st):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        out, errs = [], []
        page = ctx.new_page()
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("request", lambda q: out.append(q.url) if not q.url.startswith(DEV + "/") else None)
        page.goto(DEV + "/api/v1")
        page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
        rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
        try:
            page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
        except Exception:
            pass
        return ctx, page, errs, out

    KNOB = """() => { const r = %s, b = r && r.querySelector("[data-gain][data-gw='now']"); if (!b) return null;
      const k = b.querySelector('[data-gs]'), why = b.querySelector('[data-why]'), o = b.querySelector('[data-gv]');
      return {slot: k ? +k.getAttribute('data-gs') : null, key: k ? k.getAttribute('data-gk') : null, val: o ? o.textContent.trim() : null,
        why: why ? why.getAttribute('data-why') : null, wait: !!b.querySelector('[data-wait]'),
        text: Array.from(b.querySelectorAll('output, p')).map(e => e.textContent.replace(/\\s+/g, ' ').trim()).join(' | '),
        btn: b.querySelectorAll("[data-a='gain']").length}; }""" % SH

    def kn(page):
        return page.evaluate(KNOB) or {}

    def knob(page, fn=None):
        until(page, lambda: (lambda o: o and not o["wait"] and (o["slot"] or o["why"]) and (fn is None or fn(o)))(kn(page)))
        o = kn(page)
        seen.append(o.get("text", ""))
        return o

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def gput(st, n=0):
        return [json.loads(x[2]) for x in st["log"][n:] if x[0] == "PUT" and x[1] == GEQ]

    def tap(page, d=1):
        b = page.locator("#frr [data-gw='now'] [data-a='gain'][data-v='%d']" % d)
        if b.count():
            b.first.click(timeout=2000)
        return b.count()

    def settled(page, st, n, val):
        """the PUTs since log index n are out, read back (the knob no longer says 보내는 중) and it shows val"""
        until(page, lambda: gput(st, n) and (lambda o: o.get("val") == val and "보내는 중" not in o.get("text", ""))(kn(page)), 120)
        page.wait_for_timeout(300)
        return knob(page)

    def gain(st):
        return st["objs"]["Graphic_EQ"]["props"]["Gain"]

    def close(ctx, errs, out, what):
        ok(not errs and not out, "W42 gain %s: page errors, requests off the device: %s %r" % (what, errs[:3], out[:3]))
        ctx.close()

    # ---------------------------------------------------------------- a) one +1: FootSwitch, block, chain, rig, one PUT (C04)
    st = dev_you()
    ctx, page, errs, out = opened(st)
    k = knob(page)
    ok(k.get("slot") == 8 and k.get("key") == "Gain" and k.get("val") == "+1.0 dB" and k.get("btn") == 2,
       "W42 gain the A3 knob is 8 Graphic EQ Gain at +1.0 dB with −1 / +1 (%r)" % k)
    n0 = len(st["log"])
    tap(page)
    k = settled(page, st, n0, "+2.0 dB")
    log = st["log"][n0:]
    pi = [i for i, x in enumerate(log) if x[0] == "PUT"]
    pre = [x[1] for x in log[:pi[0]]] if pi else []
    ok(gput(st, n0) and list(gput(st, n0)[0]) == ["Gain"] and [round(x["Gain"], 6) for x in gput(st, n0)] == [round(db(2), 6)]
       and len([x for x in log if x[0] in ("PUT", "POST")]) == 1 and sorted(pre[:3]) == sorted([FS_URL, GEQ, CH]) and pre[3:] == [RIGS]
       and k.get("val") == "+2.0 dB" and abs(gain(st) - db(2)) < 1e-6,
       "W42 gain a) +1: the FootSwitch, the block and the chain read side by side, then the rig, then one PUT of Gain +2.0 dB (%r, %r)" % (pre, gput(st, n0)))
    close(ctx, errs, out, "a")

    # ---------------------------------------------------------------- b) Gain moved on the unit (G02)
    st = dev_you()
    ctx, page, errs, out = opened(st)
    knob(page)
    st["objs"]["Graphic_EQ"]["props"]["Gain"] = 0.75
    n0 = len(st["log"])
    tap(page)
    until(page, lambda: "바뀌어 있음" in kn(page).get("text", "") or gput(st, n0), 120)
    page.wait_for_timeout(500)
    k = knob(page)
    gets = sorted(x[1] for x in st["log"][n0:])
    ok(not gput(st, n0) and abs(gain(st) - 0.75) < 1e-6 and k.get("val") == "+6.0 dB" and "기기 값이 +6.0 dB로 바뀌어 있음" in k.get("text", "")
       and "다시 누르면 이 값에서" in k.get("text", "") and "바뀌어 있음" in stx(page) and gets == sorted([FS_URL, GEQ, CH])
       and all(x[0] == "GET" for x in st["log"][n0:]),
       "W42 gain b) Gain moved to +6.0 dB on the unit: no PUT, 3 GETs, the knob shows +6.0 dB and why (%r, %r, %r)" % (gput(st, n0), k, gets))
    n1 = len(st["log"])
    tap(page)
    k = settled(page, st, n1, "+7.0 dB")
    ok([round(x["Gain"], 6) for x in gput(st, n1)] == [round(db(7), 6)] and abs(gain(st) - db(7)) < 1e-6 and k.get("val") == "+7.0 dB" and "바뀌어" not in k.get("text", ""),
       "W42 gain b) the next +1 steps from the device value: one PUT, read back +7.0 dB (%r, %r)" % (gput(st, n1), k))
    close(ctx, errs, out, "b")

    # ---------------------------------------------------------------- c) the remote's own writes are not a change on the unit
    st = dev_you()
    ctx, page, errs, out = opened(st)
    knob(page)
    n0 = len(st["log"])
    page.evaluate("() => { const b = %s.querySelector(\"[data-gw='now'] [data-a='gain'][data-v='1']\"); for (let i = 0; b && i < 2; i++) b.click(); }" % SH)
    k = settled(page, st, n0, "+3.0 dB")
    ok([round(x["Gain"], 6) for x in gput(st, n0)] == [round(db(3), 6)] and k.get("val") == "+3.0 dB", "W42 gain c) two quick taps: one PUT of +3.0 dB (%r)" % gput(st, n0))
    n1 = len(st["log"])
    tap(page)
    k = settled(page, st, n1, "+4.0 dB")
    ok([round(x["Gain"], 6) for x in gput(st, n1)] == [round(db(4), 6)] and "안 보냄" not in k.get("text", "") and "안 보냄" not in stx(page),
       "W42 gain c) a third tap after the read-back: one PUT of +4.0 dB, no refusal (%r, %r)" % (gput(st, n1), k.get("text")))
    # a tap while the PUT of the tap before is on the way: checked once that PUT is answered, the device holds the value the
    # remote sent, not the run's first value, and the tap goes out
    n2 = len(st["log"])
    st["hold_put"] = True
    tap(page)
    until(page, lambda: st.get("held"))
    held = st.pop("held", [])
    st["hold_put"] = False
    tap(page)
    page.wait_for_timeout(600)
    for r in held:
        st["objs"]["Graphic_EQ"]["props"].update(json.loads(r.request.post_data or "{}"))
        r.fulfill(status=200, content_type="application/json", body="{}")
    until(page, lambda: len(gput(st, n2)) >= 2 and (lambda o: o.get("val") == "+6.0 dB" and "보내는 중" not in o.get("text", ""))(kn(page)), 120)
    page.wait_for_timeout(300)
    k = knob(page)
    ok(len(held) == 1 and [round(x["Gain"], 6) for x in gput(st, n2)] == [round(db(5), 6), round(db(6), 6)] and abs(gain(st) - db(6)) < 1e-6
       and k.get("val") == "+6.0 dB" and "안 보냄" not in stx(page),
       "W42 gain c) a tap while the PUT before it is on the way goes out after it: +5.0 then +6.0 dB, no refusal (%r, %r)" % (gput(st, n2), k.get("text")))
    close(ctx, errs, out, "c")

    # ---------------------------------------------------------------- d) a grid of 3 dB: no knob (G01)
    st = dev_you()
    st["objs"]["Graphic_EQ"]["meta"]["properties"]["Gain"]["x-options"]["grid"] = 3
    ctx, page, errs, out = opened(st)
    k = knob(page)
    tap(page)
    page.wait_for_timeout(700)
    ok(k.get("why") == "unit" and not k.get("btn") and "8 Graphic EQ · Gain 눈금 3 dB라 ±1 dB 없음" in k.get("text", "") and " · " in k.get("text", "").split("없음", 1)[-1]
       and not gput(st) and not dev_writes(st),
       "W42 gain d) Gain on a 3 dB grid: no −1 / +1, why unit '눈금 3 dB', what to do, no PUT (%r, %r)" % (k, gput(st)))
    close(ctx, errs, out, "d")

    # ---------------------------------------------------------------- e) a preset recall read as a number (G03)
    st = dev_you()
    ctx, page, errs, out = opened(st)
    knob(page)
    st["fs"]["props"]["Scene1Slot8Preset"] = 7
    n0 = len(st["log"])
    tap(page)
    until(page, lambda: "안 보냄" in stx(page) or gput(st, n0), 120)
    page.wait_for_timeout(500)
    k = knob(page)
    ok(not gput(st, n0) and "안 보냄" in stx(page) and "프리셋" in stx(page) and k.get("why") == "preset" and "프리셋" in k.get("text", ""),
       "W42 gain e) Scene1Slot8Preset 7 on the unit: no PUT, why (프리셋), the knob takes that read (%r, %r)" % (stx(page)[:120], k))
    close(ctx, errs, out, "e")

    # ---------------------------------------------------------------- f) a chain Routing other than S (G04)
    st = dev_you()
    ctx, page, errs, out = opened(st)
    knob(page)
    props = dict(("ModuleType%d" % (i + 1), v) for i, v in enumerate(st["chain"]))
    props["Routing"] = "SPS-1"
    st.setdefault("blank", {})["/Evil/Engine/Patch/Chain"] = json.dumps(props)
    n0 = len(st["log"])
    tap(page)
    until(page, lambda: "안 보냄" in stx(page) or gput(st, n0), 120)
    page.wait_for_timeout(500)
    k = knob(page)
    ok(not gput(st, n0) and "직렬 S가 아님 (SPS-1)" in k.get("text", "") and "Scene 음량은 직렬 경로에서만" in k.get("text", "") and "직렬 S가 아님 (SPS-1)" in stx(page),
       "W42 gain f) Routing SPS-1: no PUT, the knob and the line say why (%r, %r)" % (gput(st, n0), k.get("text")))
    close(ctx, errs, out, "f")

    # v0.25.1 review: a chain answer without Routing (not yet seen on the unit, H-42) is not a parallel path: the tap goes
    # out as before; only a Routing that is there and is not S stops it (G04 above)
    st = dev_you()
    ctx, page, errs, out = opened(st)
    knob(page)
    props = dict(("ModuleType%d" % (i + 1), v) for i, v in enumerate(st["chain"]))
    props.pop("Routing", None)
    st.setdefault("blank", {})["/Evil/Engine/Patch/Chain"] = json.dumps(props)
    n0 = len(st["log"])
    tap(page)
    until(page, lambda: "안 보냄" in stx(page) or gput(st, n0), 120)
    page.wait_for_timeout(500)
    ok(len(gput(st, n0)) == 1 and "직렬 S가 아님" not in stx(page),
       "W42 gain f2) a chain without Routing: the tap goes out, one PUT (%r, %r)" % (gput(st, n0), stx(page)))
    close(ctx, errs, out, "f2")

    # ---------------------------------------------------------------- g) the chain not read, another block in the slot, no value
    other = YOU_TYPES.index("BBD Delay")
    for what, change, word in [("chain not read", lambda st: st.update(fail_get=r"^/Evil/Engine/Patch/Chain$"), "경로를 못 읽음"),
                               ("another block in slot 8", lambda st: st["chain"].__setitem__(7, other), "칸의 블록이 바뀜"),
                               ("no value", lambda st: st.setdefault("blank", {}).__setitem__("/Evil/Engine/Patch/Graphic_EQ", "{}"), "값을 못 읽음")]:
        st = dev_you()
        ctx, page, errs, out = opened(st)
        knob(page)
        change(st)
        n0 = len(st["log"])
        tap(page)
        until(page, lambda: "안 보냄" in stx(page) or gput(st, n0), 120)
        page.wait_for_timeout(500)
        seen.append(stx(page))
        ok(not gput(st, n0) and not dev_writes(st) and ("안 보냄 · " + word) in stx(page),
           "W42 gain g) %s: no PUT, the line says '%s' (%r)" % (what, word, stx(page)[:140]))
        close(ctx, errs, out, "g " + what)

    bad = [x for x in seen if BAN.search(x)]
    ok(seen and not bad, "W42 gain no banned word or em dash in the knob lines (%r)" % bad[:3])


def w43_gain(browser, kw):
    """v0.25.2 gain (GPT review v0.6.0 G1) on the YOU-shaped mock (A3 knob 8 Graphic EQ Gain, +1.0 dB): the chain read
    before a tap goes out is counted again as the screen counts it to pick the knob (the block after the last Amp or
    Cab). a) a Cab put into the empty slot 12 after the knob was drawn: +1 sends nothing (the 3 reads, no PUT), the knob
    says 안 보냄 and '12번 칸에 앰프·Cab이 들어옴'. b) the same with ReValver Amp 2. c) an ordinary effect (Tri Fuzz) put
    there, d) no change: one PUT of +2.0 dB as before. Which chains the unit allows an amp or a cab behind a Graphic EQ is
    device check H-42."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    P = "/api/v1/object-properties/Evil/"
    GEQ, CH = P + "Engine/Patch/Graphic_EQ", P + "Engine/Patch/Chain"
    db = lambda d: (d + 12) / 24.0  # the mock's Graphic EQ Gain: -12~12 dB, linear, grid 0.1
    seen = []

    def until(page, fn, n=100):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def opened(st):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)
        out, errs = [], []
        page = ctx.new_page()
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("request", lambda q: out.append(q.url) if not q.url.startswith(DEV + "/") else None)
        page.goto(DEV + "/api/v1")
        page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
        rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
        try:
            page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
        except Exception:
            pass
        return ctx, page, errs, out

    KNOB = """() => { const r = %s, b = r && r.querySelector("[data-gain][data-gw='now']"); if (!b) return null;
      const k = b.querySelector('[data-gs]'), why = b.querySelector('[data-why]'), o = b.querySelector('[data-gv]');
      return {slot: k ? +k.getAttribute('data-gs') : null, key: k ? k.getAttribute('data-gk') : null, val: o ? o.textContent.trim() : null,
        why: why ? why.getAttribute('data-why') : null, wait: !!b.querySelector('[data-wait]'),
        text: Array.from(b.querySelectorAll('output, p')).map(e => e.textContent.replace(/\\s+/g, ' ').trim()).join(' | '),
        btn: b.querySelectorAll("[data-a='gain']").length}; }""" % SH

    def kn(page):
        return page.evaluate(KNOB) or {}

    def knob(page, fn=None):
        until(page, lambda: (lambda o: o and not o["wait"] and (o["slot"] or o["why"]) and (fn is None or fn(o)))(kn(page)))
        o = kn(page)
        seen.append(o.get("text", ""))
        return o

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def gput(st, n=0):
        return [json.loads(x[2]) for x in st["log"][n:] if x[0] == "PUT" and x[1] == GEQ]

    def tap(page, d=1):
        b = page.locator("#frr [data-gw='now'] [data-a='gain'][data-v='%d']" % d)
        if b.count():
            b.first.click(timeout=2000)
        return b.count()

    def settled(page, st, n, val):
        """the PUTs since log index n are out, read back (the knob no longer says 보내는 중) and it shows val"""
        until(page, lambda: gput(st, n) and (lambda o: o.get("val") == val and "보내는 중" not in o.get("text", ""))(kn(page)), 120)
        page.wait_for_timeout(300)
        return knob(page)

    def gain(st):
        return st["objs"]["Graphic_EQ"]["props"]["Gain"]

    def put12(t):
        def f(st):
            st["chain"][11] = t
            dev_make(st, 12)
        return f

    for case, what, change in [("a", "Cab", put12(YOU_TYPES.index("Cab"))), ("b", "ReValver Amp 2", put12(YOU_TYPES.index("ReValver Amp 2")))]:
        # ------------------------------------------------------------ a) b) an amp or a cab put in behind the knob's block
        st = dev_you()
        ctx, page, errs, out = opened(st)
        k = knob(page)
        ok(k.get("slot") == 8 and k.get("key") == "Gain" and k.get("val") == "+1.0 dB" and k.get("btn") == 2,
           "W43 gain %s) the A3 knob is 8 Graphic EQ Gain at +1.0 dB with −1 / +1 (%r)" % (case, k))
        g0 = gain(st)
        change(st)
        n0 = len(st["log"])
        tap(page)
        until(page, lambda: "안 보냄" in kn(page).get("text", "") or gput(st, n0), 120)
        page.wait_for_timeout(500)
        k = knob(page)
        log = st["log"][n0:]
        gets = sorted(x[1] for x in log if x[0] == "GET")
        seen.append(stx(page))
        ok(not gput(st, n0) and not [x for x in log if x[0] in ("PUT", "POST")] and gets == sorted([FS_URL, GEQ, CH]) and len(log) == 3
           and "안 보냄" in k.get("text", "") and "8 Graphic EQ 뒤 12번 칸에 앰프·Cab이 들어옴 · Scene 음량은 마지막 앰프·Cab 뒤 블록만 · 다시 읽기" in k.get("text", "")
           and "Scene 음량 안 보냄 · 8 Graphic EQ 뒤 12번 칸에 앰프·Cab이 들어옴" in stx(page) and abs(gain(st) - g0) < 1e-9,
           "W43 gain %s) %s put into slot 12 after the knob was drawn: no PUT, the 3 reads only, the knob and the line say why, Gain as it was (%r, %r, %r)"
           % (case, what, gput(st, n0), [(x[0], x[1].rsplit("/", 1)[-1]) for x in log], k.get("text")))
        ok(not errs and not out, "W43 gain %s) page errors, requests off the device: %s %r" % (case, errs[:3], out[:3]))
        ctx.close()

    for case, what, change in [("c", "Tri Fuzz put into slot 12", put12(YOU_TYPES.index("Tri Fuzz"))), ("d", "no change", None)]:
        # ------------------------------------------------------------ c) d) an ordinary effect behind it, or no change: sent
        st = dev_you()
        ctx, page, errs, out = opened(st)
        knob(page)
        if change:
            change(st)
        n0 = len(st["log"])
        tap(page)
        k = settled(page, st, n0, "+2.0 dB")
        log = st["log"][n0:]
        ok([round(x["Gain"], 6) for x in gput(st, n0)] == [round(db(2), 6)] and len([x for x in log if x[0] in ("PUT", "POST")]) == 1
           and abs(gain(st) - db(2)) < 1e-6 and k.get("val") == "+2.0 dB" and "안 보냄" not in k.get("text", "") and "안 보냄" not in stx(page),
           "W43 gain %s) %s: one PUT of Gain +2.0 dB as before (%r, %r)" % (case, what, gput(st, n0), k.get("text")))
        ok(not errs and not out, "W43 gain %s) page errors, requests off the device: %s %r" % (case, errs[:3], out[:3]))
        ctx.close()

    bad = [x for x in seen if BAN.search(x)]
    ok(seen and not bad, "W43 gain no banned word or em dash in the knob lines (%r)" % bad[:3])


def w44_play(browser, kw):
    """v0.26.0 play (plan v0.26.0 A, B.0 and play): the 연주 tab shows the scene now and, at the bottom of the pane for
    the thumb, one large button per scene of the bank shown (the scene now by its 지금 tag, aria-current and a border),
    Bank A / B with more than three scenes (no request) and nothing that edits. A tap recalls the scene on any rig (user
    decision C): Chain and FootSwitch read, then the rig, one PUT FootSwitch {SceneActive<n>: true}, the FootSwitch read
    back (4 GET, 1 PUT, 0 POST); a song rig still refuses every other write. Nothing goes out for a two-state scene, after
    the device changed rig, after a failed rig read, or on a second tap while the first is on the way. Buttons at least
    88 x 44 px at 320, 375 and 390 px, nothing sideways, the pad within 40 px of the dock at 390 x 844."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    ROUTE = re.compile(r"^http://headrushflexprime\.local/")
    P = "/api/v1/object-properties"
    RIGS, CH = P + "/Evil/API/Rigs", P + "/Evil/Engine/Patch/Chain"
    PAD = "#frr-pl-sc [data-a='plfire']"
    seen = []

    def until(page, fn, n=100):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def quiet(page, st, ms=400):
        # the request log stays the same for ms
        for _ in range(60):
            n = len(st["log"])
            page.wait_for_timeout(ms)
            if len(st["log"]) == n:
                return

    def opened(st, size=None, hook=None):
        k = dict(kw)
        if size:
            k["viewport"] = {"width": size[0], "height": size[1]}
        ctx = browser.new_context(**k)
        mock_dev(ctx, st)
        if hook:
            # registered after the mock, so it sees every request first (Playwright runs the last route first)
            ctx.route(ROUTE, lambda r: hook(r) or st["_handle"](r))
        page, errs = remote_open(ctx, tab=None)
        quiet(page, st)
        return ctx, page, errs

    def pad(page):
        """the cells of the pad: [tag, short + ' ' + name + 지금 tag, data-v, aria-current, disabled, aria-label]"""
        return page.evaluate("""() => { const r = %s, p = r && r.getElementById('frr-pl-sc'); if (!p) return [];
          const t = (e, s) => { const x = e.querySelector(':scope > ' + s); return x ? x.textContent.trim() : ''; };
          return Array.from(p.querySelectorAll('.pad > *')).map(e => [e.tagName, t(e, 'b') + ' ' + t(e, 'span') + t(e, 'em'), e.getAttribute('data-v'),
            e.getAttribute('aria-current'), e.disabled === true, e.getAttribute('aria-label')]); }""" % SH)

    def sc_text(page):
        t = page.evaluate("() => { const p = %s.getElementById('frr-pl-sc'); return p ? p.textContent.replace(/\\s+/g, ' ').trim() : ''; }" % SH)
        seen.append(t)
        return t

    def stx(page):
        t = page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)
        seen.append(t)
        return t

    def pnow(page):
        # the line above the pad: '지금' and the scene now
        return page.evaluate("() => { const p = %s.querySelector('#frr-pl-sc .plnow'); return p ? [p.querySelector('em').textContent, p.querySelector('b').textContent] : null; }" % SH)

    def tap(page, n):
        b = page.locator("%s[data-v='%d']" % (PAD, n))
        if b.count():
            try:
                b.first.click(timeout=2000)
            except Exception:
                pass
        return b.count()

    def since(st, n0):
        return st["log"][n0:]

    def props(log):
        return [x for x in log if x[1].startswith(P + "/")]

    def fsput(log):
        return [json.loads(x[2] or "{}") for x in log if x[0] == "PUT" and x[1] == FS_URL]

    def count(log):
        return [len([x for x in log if x[0] == m]) for m in ("GET", "PUT", "POST")]

    def recalled(page, st, n0):
        until(page, lambda: fsput(since(st, n0)) and " 부름" in stx(page) and "부르는 중" not in stx(page), 120)
        quiet(page, st)

    def shape(log):
        """the recall as the plan has it: Chain and FootSwitch (either order), the rig, the PUT, the FootSwitch again"""
        p = props(log)
        return (len(p) == 5 and sorted(x[:2] for x in p[:2]) == sorted([("GET", CH), ("GET", FS_URL)]) and p[2][:2] == ("GET", RIGS)
                and p[3][:2] == ("PUT", FS_URL) and p[4][:2] == ("GET", FS_URL))

    def others(log):
        # what else may go out after a recall: T2's Scene 음량 bar of the 편집 tab (drawn with the screen, hidden on 연주)
        # reads the meta of the new scene's block once per read of the screen; nothing else
        return [x for x in log if not x[1].startswith(P + "/") and not (x[0] == "GET" and x[1].startswith("/api/v1/object-meta/Evil/Engine/Patch/"))]

    # ------------------------------------------------------------ a) a song rig on 연주: the scene now and three buttons
    st = dev_you("YOU")
    ctx, page, errs = opened(st)
    cells = pad(page)
    ok(page.locator(PAD).count() == 3 and [c[1] for c in cells] == ["A1 CLEAN", "A2 DRIVE", "A3 LEAD지금"] and [c[0] for c in cells] == ["BUTTON"] * 3
       and [c[3] for c in cells] == [None, None, "true"] and [c[2] for c in cells] == ["1", "2", "3"] and not any(c[4] for c in cells),
       "W44 play a) YOU on 연주: three scene buttons A1 CLEAN, A2 DRIVE, A3 LEAD 지금 (aria-current), all on (%r)" % cells)
    t = sc_text(page)
    ok(page.locator("#frr-chip").inner_text().strip() == "곡 Rig · 읽기만" and pnow(page) == ["지금", "A3 LEAD"] and "연주 탭: 부르기만 · 값과 블록은 편집 탭" in t
       and [c[5] for c in cells] == ["Scene A1 CLEAN 부르기", "Scene A2 DRIVE 부르기", "Scene A3 LEAD 부르기 (지금 Scene)"],
       "W44 play a) chip 곡 Rig · 읽기만, '지금 A3 LEAD' above the pad, the hint, the labels (%r, %r)" % (t, [c[5] for c in cells]))

    # b) a tap on A1 recalls it on the song rig: 4 GET, 1 PUT, 0 POST
    n0 = len(st["log"])
    tap(page, 1)
    recalled(page, st, n0)
    log = since(st, n0)
    cells = pad(page)
    ok(shape(log) and fsput(log) == [{"SceneActive1": True}] and count(props(log)) == [4, 1, 0] and not others(log),
       "W44 play b) A1 on a song rig: GET Chain + FootSwitch, GET Rigs, PUT FootSwitch {SceneActive1: true}, GET FootSwitch (%r; T2 meta reads %d)"
       % ([(x[0], x[1].rsplit("/", 1)[-1], x[2]) for x in log], len(log) - len(props(log))))
    ok(st["fs"]["props"]["LastScene"] == 0 and [c[3] for c in cells] == ["true", None, None] and cells and cells[0][1] == "A1 CLEAN지금"
       and "A1 CLEAN 부름" in stx(page) and "A1 CLEAN 부름" in page.locator("#frr-last").inner_text() and pnow(page) == ["지금", "A1 CLEAN"],
       "W44 play b) the device is on A1, A1 is 지금 on the pad, the line says A1 CLEAN 부름 (%r, %r)" % (cells, stx(page)))

    # c) still a song rig: every other write is refused with no request
    n0 = len(st["log"])
    r = page.evaluate("""() => { const a = window.__flexrigRemote.api, t = p => p.then(() => 'sent', e => e.message);
      return Promise.all([t(a.put('/Evil/Engine/Patch/Gray_Comp', {Sustain: 1})), t(a.fs({Scene1_0_Mode: 2})), t(a.fs({SceneDoubleSwitch1: 1})),
        t(a.fs({SceneActive1: false})), t(a.call('/Evil/API/Rigs', 'saveRig', []))]); }""")
    page.wait_for_timeout(300)
    ok(r == ["lock", "lock", "lock", "path", "lock"] and not since(st, n0) and page.locator("#frr-chip").inner_text().strip() == "곡 Rig · 읽기만",
       "W44 play c) after a recall the song rig still refuses a block value, a slot state, the amp side, SceneActive false and saveRig, no request (%r, %r)" % (r, since(st, n0)))
    ok(not errs, "W44 play a~c) no page errors: %s" % errs[:3])
    ctx.close()

    # d) a two-state scene is not a button and is not recalled through the API either
    st = dev_you("YOU", two=(2,))
    ctx, page, errs = opened(st)
    cells = pad(page)
    n0 = len(st["log"])
    r = page.evaluate("() => window.__flexrigRemote.api.fs({SceneActive2: true}).then(() => 'sent', e => e.message)")
    page.wait_for_timeout(300)
    ok(len(cells) == 3 and cells[1][0] == "SPAN" and cells[1][1] == "A2 두 상태 · 기기에서" and cells[1][2] is None and page.locator(PAD).count() == 2
       and r == "path" and not since(st, n0),
       "W44 play d) two-state A2: a cell that says 두 상태 · 기기에서, no button; api.fs SceneActive2 refused, no request (%r, %r)" % (cells, r))
    ok(not errs, "W44 play d) no page errors: %s" % errs[:3])
    ctx.close()

    # e) six scenes: Bank A / B, the bank of the scene now first; a bank tap sends nothing
    st = dev_you("YOU", scenes={1: "CLEAN", 2: "DRIVE", 3: "LEAD", 4: "SOLO", 5: "AMB", 6: "DRY"}, last=4)
    ctx, page, errs = opened(st)
    cells = pad(page)
    bank = page.evaluate("() => Array.from(%s.querySelectorAll(\"#frr-pl-sc [data-a='bank']\")).map(b => [b.textContent.trim(), b.getAttribute('aria-pressed')])" % SH)
    ok(bank == [["A", "false"], ["B", "true"]] and [c[1] for c in cells] == ["B1 SOLO", "B2 AMB지금", "B3 DRY"] and [c[2] for c in cells] == ["4", "5", "6"],
       "W44 play e) six scenes: Bank A / B with B pressed, the pad shows B1~B3, B2 지금 (%r, %r)" % (bank, cells))
    n0 = len(st["log"])
    b = page.locator("#frr-pl-sc [data-a='bank'][data-v='A']")
    if b.count():
        b.click()
    page.wait_for_timeout(400)
    cells = pad(page)
    ok([c[1] for c in cells] == ["A1 CLEAN", "A2 DRIVE", "A3 LEAD"] and [c[3] for c in cells] == [None, None, None] and not since(st, n0),
       "W44 play e) Bank A: the pad shows A1~A3, no request (%r, %r)" % (cells, since(st, n0)))
    ok(not errs, "W44 play e) no page errors: %s" % errs[:3])
    ctx.close()

    # f) the device changed rig before the tap: nothing sent, the screen is read again
    st = dev_you("YOU")
    ctx, page, errs = opened(st)
    st["rigs"]["loadedName"] = "CLEAN-01"
    n0 = len(st["log"])
    tap(page, 1)
    until(page, lambda: "기기의 Rig가 바뀜" in stx(page), 120)
    quiet(page, st)
    log = since(st, n0)
    ok(not fsput(log) and count(log)[1:] == [0, 0] and "기기의 Rig가 바뀜" in stx(page) and props(log)[:3] and props(log)[2][:2] == ("GET", RIGS),
       "W44 play f) another rig on the device: the reads, no PUT, '기기의 Rig가 바뀜' (%r, %r)" % ([(x[0], x[1].rsplit("/", 1)[-1]) for x in log], stx(page)))
    ok(not errs, "W44 play f) no page errors: %s" % errs[:3])
    ctx.close()

    # g) the rig read before the PUT fails: nothing sent, every scene button off until the screen is read again
    st = dev_you("YOU")
    ctx, page, errs = opened(st)
    st["fail_get"] = "/Evil/API/Rigs"
    n0 = len(st["log"])
    tap(page, 1)
    until(page, lambda: "부르는 중" not in stx(page) and len(since(st, n0)) >= 3, 120)
    quiet(page, st)
    cells = pad(page)
    ok(not fsput(since(st, n0)) and len(cells) == 3 and all(c[4] for c in cells) and page.locator("#frr-chip").inner_text().strip() == "멈춤 · 다시 읽기",
       "W44 play g) the rig read fails: no PUT, all three buttons off, chip 멈춤 (%r, %r)" % (cells, stx(page)))
    st["fail_get"] = None
    page.locator("#frr [data-a='reload']").click()
    until(page, lambda: not any(c[4] for c in pad(page)) and len(pad(page)) == 3, 120)
    ok(len(pad(page)) == 3 and not any(c[4] for c in pad(page)), "W44 play g) after 다시 읽기 the buttons are on again (%r)" % pad(page))
    ok(not errs, "W44 play g) no page errors: %s" % errs[:3])
    ctx.close()

    # h) no scene switch; no FootSwitch at all
    st = dev_you("YOU", scenes={})
    ctx, page, errs = opened(st)
    t = sc_text(page)
    ok("Scene 스위치 없음 · 기기 Hardware Assign에서" in t and page.locator(PAD).count() == 0, "W44 play h) no scene switch: one line says so (%r)" % t)
    ctx.close()
    st = dev_you("YOU")
    del st["fs"]
    ctx, page, errs = opened(st)
    t = sc_text(page)
    ok("Scene 정보를 못 읽음 · 다시 읽기" in t and page.locator(PAD).count() == 0, "W44 play h) no FootSwitch: one line says so (%r)" % t)
    ok(not errs, "W44 play h) no page errors: %s" % errs[:3])
    ctx.close()

    # i) TST-YOU: the same recall; 연주 holds nothing that edits
    st = dev_you()
    ctx, page, errs = opened(st)
    n0 = len(st["log"])
    tap(page, 2)
    recalled(page, st, n0)
    log = since(st, n0)
    none = page.evaluate("() => { const p = %s.getElementById('frr-t-play'); return p ? [p.querySelectorAll('input, select, textarea').length, p.querySelectorAll('[data-k]').length, p.querySelectorAll(\"[data-can='edit']\").length] : null; }" % SH)
    ok(shape(log) and fsput(log) == [{"SceneActive2": True}] and count(props(log)) == [4, 1, 0] and not others(log) and st["fs"]["props"]["LastScene"] == 1
       and "A2 DRIVE 부름" in stx(page) and [c[3] for c in pad(page)] == [None, "true", None],
       "W44 play i) TST-YOU: A2 recalled the same way (%r, %r)" % ([(x[0], x[1].rsplit("/", 1)[-1]) for x in log], stx(page)))
    ok(none == [0, 0, 0], "W44 play i) 연주 has no input, no value row, nothing data-can edit (%r)" % none)
    ok(not errs, "W44 play i) no page errors: %s" % errs[:3])
    ctx.close()

    # j) a second tap while the first recall is on the way (its PUT held): one PUT in all
    hold = {"on": True, "r": []}

    def hook(r):
        q = r.request
        if hold["on"] and q.method == "PUT" and q.url.split("?")[0].endswith("/Evil/Engine/FootSwitch"):
            hold["r"].append(r)
            return True
        return None
    st = dev_you("YOU")
    ctx, page, errs = opened(st, hook=hook)
    n0 = len(st["log"])
    tap(page, 1)
    until(page, lambda: hold["r"], 120)
    off = [c[4] for c in pad(page)]
    # the buttons are off while it is on the way; a tap that gets through anyway (the button turned on by hand) is not sent
    page.evaluate("() => { const b = %s.querySelector(\"#frr-pl-sc [data-a='plfire'][data-v='2']\"); if (b) { b.disabled = false; b.click(); } }" % SH)
    tap(page, 3)
    page.wait_for_timeout(500)
    mid = len(since(st, n0))
    hold["on"] = False
    for r in hold["r"]:
        st["_handle"](r)
    recalled(page, st, n0)
    log = since(st, n0)
    ok(len(hold["r"]) == 1 and off == [True, True, True] and fsput(log) == [{"SceneActive1": True}] and count(props(log)) == [4, 1, 0] and mid == 3
       and st["fs"]["props"]["LastScene"] == 0,
       "W44 play j) a second tap while the first is on the way: buttons off %r, one PUT in all (%r, %d requests while held)" % (off, fsput(log), mid))
    ok(not errs, "W44 play j) no page errors: %s" % errs[:3])
    ctx.close()

    # k) sizes: buttons 88 x 44 or more, nothing sideways, the pad at the bottom near the dock
    MEASURE = """() => { const r = %s, f = r && r.getElementById('frr'), s = r && r.querySelector('.scr'), d = r && r.querySelector('.dock'), p = r && r.querySelector('#frr-pl-sc .pad');
      if (!f || !p) return null;
      const b = Array.from(p.querySelectorAll('.pb')).map(e => { const x = e.getBoundingClientRect(); return [Math.round(x.width), Math.round(x.height)]; });
      return { b: b, wide: [document.documentElement.scrollWidth, innerWidth, f.scrollWidth, f.clientWidth, s.scrollWidth, s.clientWidth],
        gap: Math.round(d.getBoundingClientRect().top - p.getBoundingClientRect().bottom) }; }""" % SH
    for size in ((320, 568), (375, 667), (390, 844)):
        w = "%dx%d" % size
        st = dev_you("YOU")
        ctx, page, errs = opened(st, size)
        o = page.evaluate(MEASURE)
        ok(o is not None and len(o["b"]) == 3 and all(a >= 44 and h >= 88 for a, h in o["b"]) and o["wide"][0] <= o["wide"][1] and o["wide"][2] <= o["wide"][3]
           and o["wide"][4] <= o["wide"][5] and o["gap"] >= 0 and (size != (390, 844) or o["gap"] <= 40),
           "W44 play k) %s: pad buttons %r (>= 44 x 88), nothing sideways %r, pad to dock %r px" % (w, o and o["b"], o and o["wide"], o and o["gap"]))
        ok(not errs, "W44 play k) %s no page errors: %s" % (w, errs[:3]))
        ctx.close()

    bad = [x for x in seen if BAN.search(x)]
    ok(seen and not bad, "W44 play no banned word or em dash on the 연주 pane and the status line (%r)" % bad[:3])


def w41_t3(browser, kw):
    """v0.25.0 T3 (plan v0.25.0 A and D T3, w41_move): moving a block one slot behind the menu's switch '확인 전 기능:
    블록 옮기기' on the YOU-shaped mock rig. Off (the default, not stored): no ↑ ↓ in the block sheet. On: 8 Graphic EQ
    ↑ swaps with 7 Volume in 4 chain PUTs of one key (out, out, in, in), after the values, the FootSwitch and the chain
    are read; both blocks' values come back (read back on the device) and every scene's states for the two slots follow,
    one key per PUT, with a line that compares them; a block next to an empty slot moves in 2 chain PUTs. Each blocked
    case of plan A shows its reason instead of the button (a second block of the type, a preset recall, a file or DENY
    block, an unknown slot, Routing not S, a two-state scene, a key not in meta, a song rig: no write). A device that
    refuses a step (500, or takes it and does nothing) stops the move: the line names the step, nothing more is sent,
    the menu offers 다시 넣기, which puts the blocks back with their values and scene states. Values still waiting are
    dropped and said; a value on the way is waited for. Device check H-43 is what this cannot show."""
    import urllib.parse as up
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    CH = "/api/v1/object-properties/Evil/Engine/Patch/Chain"
    PATCH = "/api/v1/object-properties/Evil/Engine/Patch/"
    chain_puts = lambda st: [json.loads(x[2]) for x in st["log"] if x[0] == "PUT" and x[1] == CH]
    seen = []

    def until(page, fn, n=80):
        for _ in range(n):
            if fn():
                return True
            page.wait_for_timeout(50)
        return bool(fn())

    def opened(st, size=None):
        k = dict(kw)
        if size:
            k["viewport"] = {"width": size[0], "height": size[1]}
        ctx = browser.new_context(**k)
        mock_dev(ctx, st)

        # the mock device as it is, except: st["refuse"] = (test of a chain PUT body, '500' | 'silent') refuses that
        # chain write (an error, or an answer that changes nothing), st["routing"] answers the chain's Routing
        def wrap(route):
            q = route.request
            path = up.unquote(up.urlsplit(q.url).path)
            rf = st.get("refuse")
            if q.method == "PUT" and path == CH and rf and rf[0](json.loads(q.post_data or "{}")):
                st["log"].append(("PUT", path, q.post_data))
                st["refused"] = st.get("refused", 0) + 1
                if rf[1] == "silent":
                    return route.fulfill(status=200, content_type="application/json", body="{}")
                return route.fulfill(status=500, content_type="application/json", body='{"desc":"refused"}')
            if q.method == "GET" and path == CH and "routing" in st:
                st["log"].append(("GET", path, None))
                props = {"ModuleType%d" % (i + 1): v for i, v in enumerate(st["chain"])}
                if st["routing"] is not None:
                    props["Routing"] = st["routing"]
                return route.fulfill(status=200, content_type="application/json", body=json.dumps(props))
            return st["_handle"](route)
        ctx.route(re.compile(r"^http://headrushflexprime\.local/"), wrap)
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("dialog", lambda d: (st.setdefault("asked", []).append(d.message), d.accept()))
        page.goto(DEV + "/api/v1")
        page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
        rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
        page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
        page.wait_for_timeout(150)
        return ctx, page, errs

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def pn(page):
        return page.locator("#frr-pn").inner_text() if page.locator("#frr-sh").is_visible() else ""

    def btns(page):
        return page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn [data-a=mv]')).map(b => b.getAttribute('data-v') + ' ' + b.textContent.trim())" % SH)

    def switch(page):
        rmenu(page)
        b = page.locator("#frr-pn [data-a='mvsw']")
        if b.count():
            b.click()
            page.wait_for_timeout(100)
        state = (b.get_attribute("aria-pressed"), b.inner_text().strip()) if b.count() else None
        seen.append(pn(page))
        rclose(page)
        return state

    def sheet(page, n):
        rslot(page, n)
        try:
            page.wait_for_selector("#frr-pn [data-k]", timeout=4000)
        except Exception:
            pass
        until(page, lambda: "앞뒤 자리 확인 중" not in pn(page))
        seen.append(pn(page))
        return btns(page), pn(page)

    def move(page, d, word="블록 옮김|블록 옮기기 멈춤|블록 옮기지 않음", n=500):
        b = page.locator("#frr-pn [data-a='mv'][data-v='%d']" % d)
        if not b.count():
            return ""
        b.click()
        until(page, lambda: re.search(word, stx(page)), n)
        page.wait_for_timeout(100)
        seen.append(stx(page))
        return stx(page)

    def fsmode(st, n, slot):
        return st["fs"]["props"]["Scene%d_%d_Mode" % (n, slot - 1)]

    def writes_after(st, i):
        return [x for x in st["log"][i + 1:] if x[0] in ("PUT", "POST")]

    def you(**fs):
        st = dev_you(**fs)
        st["objs"]["Graphic_EQ"]["props"].update({"On": True, "Gain": 0.7})
        st["objs"]["Volume"]["props"]["Volume"] = 0.8
        return st

    GEQ, VOL = YOU_TYPES.index("Graphic EQ"), YOU_TYPES.index("Volume")
    OLD7 = {n: YOU_MODES[n][7] for n in (1, 2, 3)}
    OLD8 = {n: YOU_MODES[n][8] for n in (1, 2, 3)}

    # ---------------------------------------------------------------- off by default; on in the menu, for this page only
    st = you()
    ctx, page, errs = opened(st)
    b0, p0 = sheet(page, 8)
    rmenu(page)
    sw = page.locator("#frr-pn [data-a='mvsw']")
    sw0 = (sw.get_attribute("aria-pressed"), sw.inner_text().strip(), sw.get_attribute("aria-label")) if sw.count() else None
    menu0 = pn(page)
    rclose(page)
    ok(b0 == [] and "빼기" in p0 and sw0 == ("false", "꺼짐", "확인 전 기능: 블록 옮기기") and "확인 전 기능" in menu0,
       "W41 move off by default: no ↑ ↓ in the block sheet, the menu's switch '확인 전 기능: 블록 옮기기' says 꺼짐 (%r, %r)" % (b0, sw0))
    sw1 = switch(page)
    b1, p1 = sheet(page, 8)
    store = page.evaluate("() => [localStorage.length, sessionStorage.length]")
    # v0.25.0 review: the move buttons are nouns ('↑ 앞 칸', '↓ 뒤 칸')
    ok(sw1 == ("true", "켜짐") and b1 == ["-1 ↑ 앞 칸", "1 ↓ 뒤 칸"] and store == [0, 0] and not dev_writes(st),
       "W41 move on: 8 Graphic EQ shows ↑ 앞 칸 and ↓ 뒤 칸, nothing stored, nothing written (%r, %r, %r)" % (sw1, b1, store))
    switch(page)
    b2, _ = sheet(page, 8)
    switch(page)
    ok(b2 == [], "W41 move switched off again: the buttons go (%r)" % b2)

    # ---------------------------------------------------------------- 8 <-> 7: 4 chain PUTs, values and scene states follow
    sheet(page, 8)
    n0 = len(st["log"])
    line = move(page, -1)
    log = st["log"][n0:]
    cp = chain_puts(st)
    ok(cp == [{"ModuleType8": 0}, {"ModuleType7": 0}, {"ModuleType8": VOL}, {"ModuleType7": GEQ}] and st["chain"][6:8] == [GEQ, VOL],
       "W41 move 8 ↔ 7: 4 chain PUTs of one key (8 out, 7 out, Volume into 8, Graphic EQ into 7) (%r, %r)" % (cp, st["chain"][6:8]))
    wi = [i for i, x in enumerate(log) if x[0] in ("PUT", "POST")]
    first = wi[0] if wi else 0
    reads = [x[1] for x in log[:first] if x[0] == "GET"]
    ok(wi and log[first][1] == CH and PATCH + "Graphic_EQ" in reads and PATCH + "Volume" in reads and FS_URL in reads,
       "W41 move reads both blocks' values and the FootSwitch before the first write (%r)" % reads[-8:])
    fresh_ok = True
    prev = -1
    for i, x in enumerate(log):
        if x[0] == "PUT" and x[1] == CH:
            between = [y[1] for y in log[prev + 1:i] if y[0] == "GET"]
            fresh_ok = fresh_ok and CH in between and "/api/v1/object-properties/Evil/API/Rigs" in between and \
                between.index(CH) < len(between) - 1 - between[::-1].index("/api/v1/object-properties/Evil/API/Rigs")
        if x[0] in ("PUT", "POST"):
            prev = i
    ok(fresh_ok, "W41 move: each chain PUT right after a chain read and then a rig read")
    g, v = st["objs"]["Graphic_EQ"]["props"], st["objs"]["Volume"]["props"]
    ok(abs(g["Gain"] - 0.7) < 1e-9 and g["On"] is True and abs(v["Volume"] - 0.8) < 1e-9,
       "W41 move: both blocks keep their values after the move (Gain %r, On %r, Volume %r)" % (g["Gain"], g["On"], v["Volume"]))
    ok(all(fsmode(st, n, 7) == OLD8[n] and fsmode(st, n, 8) == OLD7[n] for n in (1, 2, 3)),
       "W41 move: every scene's states for the two slots follow their blocks (7 %r, 8 %r)" % ([fsmode(st, n, 7) for n in (1, 2, 3)], [fsmode(st, n, 8) for n in (1, 2, 3)]))
    puts = [(x[1], json.loads(x[2])) for x in log if x[0] == "PUT"]
    vi = [i for i, p in enumerate(puts) if p[0].startswith(PATCH) and p[0] != CH]
    fi = [i for i, p in enumerate(puts) if p[0] == FS_URL]
    ok(all(len(p[1]) == 1 for p in puts) and not any("PresetName" in p[1] or "PresetName2" in p[1] for p in puts) and not [x for x in log if x[0] == "POST"]
       and vi and fi and min(vi) > 3 and min(fi) > max(vi) and all(re.match(r"^Scene[1-3]_[67]_Mode$", list(p[1])[0]) for p in puts if p[0] == FS_URL),
       "W41 move: one key per PUT, no PresetName, no method; values after the chain, scene states after the values (%r)" % puts[4:12])
    ok("블록 옮김" in line and "Graphic EQ 8→7번 칸" in line and "Volume 7→8번 칸" in line and "값 6개 맞음" in line and "Scene 상태 6개 맞음" in line
       and "토글 스위치·페달 배정은 기기에서 확인" in line and "기다리던 값" not in line,
       "W41 move: the line compares what was read back (%r)" % line)
    cells = [page.locator("#frr [data-cell='%d:7']" % n).inner_text().strip() for n in (1, 2, 3)]
    names = [page.locator("#frr [data-slot='%d']" % n).inner_text().strip() for n in (7, 8)]
    ok(names == ["Graphic EQ", "Volume"] and cells == ["끔", "끔", "켬"] and any("체인 쓰기 4번" in a for a in st.get("asked", [])),
       "W41 move: the grid shows the new order with the states (%r, %r); the confirm says 4 chain writes" % (names, cells))
    ok(not errs, "W41 move page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- next to an empty slot: 2 chain PUTs
    modes = {n: dict(YOU_MODES[n]) for n in (1, 2, 3)}
    for n, m in ((1, 2), (2, 1), (3, 0)):
        modes[n][10], modes[n][11] = m, 0
    st = dev_you(modes=modes)
    st["chain"][10] = 0
    st["objs"] = {}
    for s in range(1, 15):
        dev_make(st, s)
    st["objs"]["AIR_Reverb"]["props"]["Mix"] = 0.6
    ctx, page, errs = opened(st)
    switch(page)
    b3, _ = sheet(page, 10)
    line = move(page, 1)
    cp = chain_puts(st)
    rev = YOU_TYPES.index("AIR Reverb")
    fp = fs_puts(st)
    # v0.25.0 review: noun labels
    ok(b3 == ["-1 ↑ 앞 칸", "1 ↓ 뒤 칸"] and cp == [{"ModuleType10": 0}, {"ModuleType11": rev}] and st["chain"][9:11] == [0, rev]
       and abs(st["objs"]["AIR_Reverb"]["props"]["Mix"] - 0.6) < 1e-9 and [fsmode(st, n, 11) for n in (1, 2, 3)] == [2, 1, 0]
       and fp == [{"Scene1_10_Mode": 2}, {"Scene2_10_Mode": 1}] and "AIR Reverb 10→11번 칸" in line and "Scene 상태 3개 맞음" in line
       and any("체인 쓰기 2번" in a for a in st.get("asked", [])),
       "W41 move next to an empty slot: 2 chain PUTs (out, in), values and states follow, only the states that differ sent (%r, %r, %r)" % (cp, fp, line))
    ok(not errs, "W41 move (empty neighbour) page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- blocked cases: a reason instead of the button
    def blocked(st, slot, want, words, where, routing=False):
        ctx, page, errs = opened(st)
        switch(page)
        b, p = sheet(page, slot)
        ok(b == want and all(w in p for w in words) and not dev_writes(st) and not errs,
           "W41 move blocked, %s: buttons %r (want %r), reason %r in %r, no write" % (where, b, want, words, p[:220]))
        ctx.close()
        return p

    blocked(dev_you(), 2, [], ["같은 종류 블록이 둘 이상", "Para EQ 2", "옮기지 않음"], "a second Para EQ in the rig (slot 2)")
    blocked(dev_you(), 3, ["1 ↓ 뒤 칸"], ["앞 칸(2번)", "같은 종류 블록이 둘 이상"], "slot 3 next to Para EQ: ↓ only")  # v0.25.0 review: noun labels
    blocked(you(presets={(2, 8): "Lead EQ"}), 8, [], ["A2 8번 칸에 프리셋 불러오기(Lead EQ)", "옮기지 않음"], "a preset recall on the slot")
    blocked(you(presets={(1, 7): "Swell"}), 8, ["1 ↓ 뒤 칸"], ["앞 칸(7번)", "프리셋 불러오기(Swell)"], "a preset recall on the neighbour: ↓ only")  # v0.25.0 review: noun labels
    st = dev_you()
    st["types"] = YOU_TYPES + ["IR"]
    st["chain"][8], st["chain"][10] = len(YOU_TYPES), YOU_TYPES.index("ReValver Amp 2")
    st["objs"] = {}
    for s in range(1, 15):
        dev_make(st, s)
    st["objs"]["IR"] = {"meta": {"type": "object", "properties": {"On": DEV_BOOL, "Level": dev_num(0, 100, 1), "IRName": {"type": "string"}}},
                        "props": {"On": True, "Level": 0.5, "IRName": "Impulse Responses/User/A.wav"}}
    blocked(json.loads(json.dumps(st)), 9, [], ["IR: 파일을 쓰는 블록", "옮기지 않음"], "a file block (IR)")
    blocked(json.loads(json.dumps(st)), 10, [], ["앞 칸(9번): IR: 파일을 쓰는 블록", "뒤 칸(11번): ReValver Amp 2: 리모컨이 넣지 않는 블록"], "between a file block and a DENY block")
    # a number the block list does not have in slot 9 (the FootSwitch names it as the device would, something unknown)
    st = dev_you(effects=lambda s: "Mystery FX" if s == 9 else YOU_TYPES[YOU_CHAIN[s - 1]])
    st["chain"][8] = 99
    blocked(st, 8, [], ["9번 칸 블록을 몰라 옮기지 않음"], "an unknown slot next to it")
    st = you()
    st["routing"] = "SPS-1"
    blocked(st, 8, [], ["경로(Routing)가 직렬 S로 읽히지 않음 (SPS-1)"], "Routing not read as serial S")
    st = you()
    st["routing"] = None
    blocked(st, 8, [], ["경로(Routing)가 직렬 S로 읽히지 않음 (값 없음)"], "no Routing in the chain answer")
    blocked(you(two=(2,)), 8, [], ["A2: 두 상태 Scene이 있어 옮기지 않음"], "a two-state scene")
    st = you()
    st["objs"]["Graphic_EQ"]["props"]["Mystery"] = 3
    blocked(st, 8, [], ["값 Mystery: meta에 없는 키라 되쓰지 못해 옮기지 않음"], "a value key not in meta")
    st = you(rig="YOU")
    p = blocked(st, 8, [], ["곡 Rig는 읽기만"], "a song rig")
    ok("앞 칸" not in p and "뒤 칸" not in p, "W41 move song rig: the sheet's own line says why, no second line (%r)" % p[:160])

    # ---------------------------------------------------------------- the device refuses a step: stop, 다시 넣기
    st = you()
    st["refuse"] = (lambda body: body == {"ModuleType7": GEQ}, "500")
    ctx, page, errs = opened(st)
    switch(page)
    sheet(page, 8)
    line = move(page, -1)
    ri = max([i for i, x in enumerate(st["log"]) if x[0] == "PUT" and x[1] == CH] or [len(st["log"]) - 1])
    menu = pn(page)
    ok(chain_puts(st) == [{"ModuleType8": 0}, {"ModuleType7": 0}, {"ModuleType8": VOL}, {"ModuleType7": GEQ}] and st["refused"] == 1 and not writes_after(st, ri)
       and st["chain"][6:8] == [0, VOL],
       "W41 move refused at the 4th step: nothing sent after it (%r, %r)" % (chain_puts(st), writes_after(st, ri)[:3]))
    ok("블록 옮기기 멈춤: 4/4 7번 칸에 Graphic EQ 넣기 · 기기 응답 오류 500" in line and "빠진 블록: Graphic EQ" in line and "값을 못 되쓴 블록: Volume" in line and "메뉴의 다시 넣기" in line,
       "W41 move refused: the line names the step and the blocks left out (%r)" % line)
    ok(page.locator("#frr-pn [data-a='mvundo']").count() == 1 and page.locator("#frr-pn [data-a='mvundo']").inner_text().strip() == "다시 넣기"
       and "옮기기 멈춤" in menu and "빠진 블록: Graphic EQ (8번 칸에서)" in menu and "값을 못 되쓴 블록: Volume (8번 칸)" in menu,
       "W41 move refused: the menu opens on 다시 넣기 with what it puts back (%r)" % menu[menu.find("확인 전"):][:200])
    seen.append(menu)
    _, p6 = sheet(page, 6)
    ok("옮기다 멈춘 블록이 있음" in p6 and btns(page) == [], "W41 move refused: no other move before 다시 넣기 (%r)" % p6[:160])
    st["refuse"] = None
    rmenu(page)
    if page.locator("#frr-pn [data-a='mvundo']").count():
        page.locator("#frr-pn [data-a='mvundo']").click()
    until(page, lambda: re.search("다시 넣음|다시 넣기 멈춤|다시 넣지 않음", stx(page)), 400)
    page.wait_for_timeout(100)
    line = stx(page)
    seen.append(line)
    g, v = st["objs"]["Graphic_EQ"]["props"], st["objs"]["Volume"]["props"]
    ok(chain_puts(st)[4:] == [{"ModuleType7": GEQ}] and st["chain"][6:8] == [GEQ, VOL] and abs(g["Gain"] - 0.7) < 1e-9 and g["On"] is True and abs(v["Volume"] - 0.8) < 1e-9
       and all(fsmode(st, n, 7) == OLD8[n] and fsmode(st, n, 8) == OLD7[n] for n in (1, 2, 3))
       and "다시 넣음: Graphic EQ 7번 칸, Volume 8번 칸" in line and "값 6개 맞음" in line and "Scene 상태 6개 맞음" in line,
       "W41 move 다시 넣기: Graphic EQ into the empty slot 7, both blocks get their values and scene states back (%r, %r)" % (chain_puts(st)[4:], line))
    rmenu(page)
    ok(page.locator("#frr-pn [data-a='mvundo']").count() == 0, "W41 move 다시 넣기 done: nothing left to put back")
    rclose(page)
    ok(not errs, "W41 move (refused) page errors: %s" % errs[:3])
    ctx.close()

    # the device takes a step and does nothing (DSP full): stop at that step; 다시 넣기 puts both back where they were
    st = you()
    st["refuse"] = (lambda body: body == {"ModuleType8": VOL}, "silent")
    ctx, page, errs = opened(st)
    switch(page)
    sheet(page, 8)
    line = move(page, -1)
    ri = max([i for i, x in enumerate(st["log"]) if x[0] == "PUT" and x[1] == CH] or [len(st["log"]) - 1])
    ok(chain_puts(st) == [{"ModuleType8": 0}, {"ModuleType7": 0}, {"ModuleType8": VOL}] and not writes_after(st, ri)
       and "3/4 8번 칸에 Volume 넣기 · 기기가 블록을 넣지 않음" in line and "빠진 블록: Graphic EQ, Volume" in line,
       "W41 move a step the device did not take: stop there, nothing more sent (%r, %r)" % (chain_puts(st), line))
    st["refuse"] = None
    rmenu(page)
    if page.locator("#frr-pn [data-a='mvundo']").count():
        page.locator("#frr-pn [data-a='mvundo']").click()
    until(page, lambda: re.search("다시 넣음|다시 넣기 멈춤|다시 넣지 않음", stx(page)), 400)
    page.wait_for_timeout(100)
    line = stx(page)
    g, v = st["objs"]["Graphic_EQ"]["props"], st["objs"]["Volume"]["props"]
    ok(chain_puts(st)[3:] == [{"ModuleType8": GEQ}, {"ModuleType7": VOL}] and st["chain"][6:8] == [VOL, GEQ] and abs(g["Gain"] - 0.7) < 1e-9 and abs(v["Volume"] - 0.8) < 1e-9
       and all(fsmode(st, n, 7) == OLD7[n] and fsmode(st, n, 8) == OLD8[n] for n in (1, 2, 3)) and "다시 넣음" in line,
       "W41 move 다시 넣기 after both were left out: each back in its own slot with its values and states (%r, %r)" % (chain_puts(st)[3:], line))
    ok(not errs, "W41 move (not taken) page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- values waiting: dropped and said; one on the way waited for
    st = you()
    ctx, page, errs = opened(st)
    switch(page)
    sheet(page, 8)
    st["hold_put"] = True
    dev_set(page, "Gain", 800, True)
    until(page, lambda: bool(st.get("held")))
    if page.locator("#frr-pn [data-a='mv'][data-v='-1']").count():
        page.locator("#frr-pn [data-a='mv'][data-v='-1']").click()
    page.wait_for_timeout(500)
    early = chain_puts(st)
    held = st.pop("held", [])
    st["hold_put"] = False
    for r in held:
        st["_handle"](r)
    until(page, lambda: re.search("블록 옮김|블록 옮기기 멈춤|블록 옮기지 않음", stx(page)), 500)
    page.wait_for_timeout(100)
    line = stx(page)
    gains = [(i, json.loads(x[2])) for i, x in enumerate(st["log"]) if x[0] == "PUT" and x[1] == PATCH + "Graphic_EQ" and "Gain" in json.loads(x[2])]
    c0 = min([i for i, x in enumerate(st["log"]) if x[0] == "PUT" and x[1] == CH] or [0])
    # the held Gain is logged when it comes and again when the test lets it through; the waiting one would be a 4th
    ok(len(held) == 1 and early == [] and "블록 옮김" in line and "기다리던 값 안 보냄" in line and len(gains) == 3 and gains[1][0] < c0 < gains[2][0]
       and abs(st["objs"]["Graphic_EQ"]["props"]["Gain"] - 0.8) < 1e-9,
       "W41 move: the value on the way goes first, the one waiting is dropped and said, the move carries the device value (%r, %r, %r)" % (early, gains, line))
    ok(not errs, "W41 move (waiting values) page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- 320 wide: the moves fit, 44 x 44
    st = you()
    ctx, page, errs = opened(st, (320, 568))
    switch(page)
    sheet(page, 8)
    box = page.evaluate("""() => Array.from(%s.querySelectorAll('#frr-pn [data-mv], #frr-pn [data-a=rm]')).map(e => { const b = e.getBoundingClientRect();
      return [Math.round(b.left), Math.round(b.right), Math.round(b.width), Math.round(b.height), e.scrollWidth <= e.clientWidth + 1]; })""" % SH)
    ok(len(box) == 3 and all(b[0] >= 0 and b[1] <= 320 and b[2] >= 44 and b[3] >= 44 and b[4] for b in box), "W41 move 320: ↑ ↓ and 빼기 in one row, 44 x 44, no text cut (%r)" % box)
    ok(not errs, "W41 move 320 page errors: %s" % errs[:3])
    ctx.close()
    bad = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(not bad and seen, "W41 move no banned word or em dash in the sheet, the menu and the lines (%r)" % bad[:3])


def w42_move(browser, kw):
    """v0.25.1 move (GPT review v0.5.0 M01~M04, the T3 half of G03), behind the menu's switch as w41_t3, with its move
    (8 Graphic EQ ↑ swaps with 7 Volume, 4 chain PUTs). A value answer that lacks a key the meta describes as writable
    ({} or only On) stops the move before any write. A move or 다시 넣기 that ends with a value read back different, or a
    check it could not make (the last FootSwitch read failing), keeps what it compared: the line says 다름 or 확인 못 함,
    the first 저장 stops (no dialog, no POST), the next asks with it; 다시 읽기 compares again (one GET per moved block)
    and a match lets 저장 go with the plain question. A normal move still saves on the first press. A preset recall the
    FootSwitch answers as a number stops a move as a name does. Device check H-43 is what this cannot show."""
    import urllib.parse as up
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    CH = "/api/v1/object-properties/Evil/Engine/Patch/Chain"
    PATCH = "/api/v1/object-properties/Evil/Engine/Patch/"
    GEQ, VOL = YOU_TYPES.index("Graphic EQ"), YOU_TYPES.index("Volume")
    seen = []

    def until(page, fn, n=80):
        for _ in range(n):
            if fn():
                return True
            page.wait_for_timeout(50)
        return bool(fn())

    def you(**fs):
        st = dev_you(**fs)
        st["objs"]["Graphic_EQ"]["props"].update({"On": True, "Gain": 0.7})
        st["objs"]["Volume"]["props"]["Volume"] = 0.8
        return st

    def opened(st):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)

        # the mock as it is, except: st["ignore"] (a test of a block's name and a value PUT body) answers that PUT {}
        # once without applying it; st["fail_after"] = (n, path) fails, once, the read of path after the n-th
        # FootSwitch PUT; st["refuse"] (a chain PUT body) answers that chain write 500 once
        def hook(route):
            q = route.request
            path = up.unquote(up.urlsplit(q.url).path)
            body = json.loads(q.post_data or "{}") if q.method == "PUT" else None
            ig, rf, fa = st.get("ignore"), st.get("refuse"), st.get("fail_after")
            if q.method == "PUT" and ig and path.startswith(PATCH) and path != CH and ig(path[len(PATCH):], body):
                st["ignore"] = None
                st["log"].append(("PUT", path, q.post_data))
                route.fulfill(status=200, content_type="application/json", body="{}")
                return True
            if q.method == "PUT" and rf and path == CH and rf(body):
                st["refuse"] = None
                st["log"].append(("PUT", path, q.post_data))
                route.fulfill(status=500, content_type="application/json", body='{"desc":"refused"}')
                return True
            if q.method == "GET" and fa and path == fa[1] and len(fs_puts(st)) >= fa[0]:
                st["fail_after"] = None
                st["log"].append(("GET", path, None))
                route.abort("failed")
                return True
            return None
        ctx.route(re.compile(r"^http://headrushflexprime\.local/"), lambda r: hook(r) or st["_handle"](r))
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("dialog", lambda d: (st.setdefault("asked", []).append(d.message), d.accept() if st.get("answer", True) else d.dismiss()))
        page.goto(DEV + "/api/v1")
        page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
        rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
        page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
        page.wait_for_timeout(150)
        return ctx, page, errs

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def pn(page):
        return page.locator("#frr-pn").inner_text() if page.locator("#frr-sh").is_visible() else ""

    def btns(page):
        return page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn [data-a=mv]')).map(b => b.getAttribute('data-v') + ' ' + b.textContent.trim())" % SH)

    def sheet(page, n):
        rslot(page, n)
        try:
            page.wait_for_selector("#frr-pn [data-k]", timeout=4000)
        except Exception:
            pass
        until(page, lambda: "앞뒤 자리 확인 중" not in pn(page))
        seen.append(pn(page))
        return btns(page), pn(page)

    def start(st):
        """the remote open, the switch on, the block sheet of slot 8"""
        ctx, page, errs = opened(st)
        rmenu(page)
        page.locator("#frr-pn [data-a='mvsw']").click()
        page.wait_for_timeout(100)
        rclose(page)
        sheet(page, 8)
        return ctx, page, errs

    def move(page, d, word="블록 옮김|블록 옮기기 멈춤|블록 옮기지 않음"):
        b = page.locator("#frr-pn [data-a='mv'][data-v='%d']" % d)
        if not b.count():
            return ""
        b.click()
        until(page, lambda: re.search(word, stx(page)), 500)
        page.wait_for_timeout(150)
        seen.append(stx(page))
        return stx(page)

    def press(page, a, answer=True, word=None):
        """tap [data-a=a] of the bottom bar with the sheet closed; returns (dialogs asked, the status line)"""
        st["answer"] = answer
        k = len(st.get("asked", []))
        rclose(page)
        page.locator("#frr [data-a='%s']" % a).click()
        if word:
            until(page, lambda: re.search(word, stx(page)), 200)
        page.wait_for_timeout(250)
        seen.append(stx(page))
        return st.get("asked", [])[k:], stx(page)

    def blk_gets(st, i):
        return [x[1][len(PATCH):] for x in st["log"][i:] if x[0] == "GET" and x[1].startswith(PATCH) and x[1] != CH]

    def more(a, b):
        """the block GETs of a 다시 읽기 (a) beyond those of one with nothing kept (b: the Scene 음량 bar reads its block)"""
        a = list(a)
        for x in b:
            if x in a:
                a.remove(x)
        return sorted(a)

    def quiet(page, st):
        """v0.25.2 (GPT review v0.6.0 QA W42 move): the Scene 음량 bar has read its block (no [data-wait]) and the request
        log has not grown for 400 ms (polled every 50 ms, at most 5 s), so that read falls in one window only"""
        import time
        t0 = t1 = time.time()
        n = -1
        while time.time() - t0 < 5:
            busy = page.evaluate("() => !!%s.querySelector('[data-gain] [data-wait]')" % SH)
            if busy or len(st["log"]) != n:
                n, t1 = len(st["log"]), time.time()
            elif time.time() - t1 >= 0.4:
                return True
            page.wait_for_timeout(50)
        return False

    def again(page, st):
        """다시 읽기 that compares again, then one with nothing kept: (the line, the GETs the compare added)"""
        quiet(page, st)
        i0 = len(st["log"])
        _, s = press(page, "reload", word="옮긴 블록 다시 대조")
        quiet(page, st)
        g = blk_gets(st, i0)
        i1 = len(st["log"])
        press(page, "reload")
        quiet(page, st)
        return s, more(g, blk_gets(st, i1)), [x for x in st["log"][i0:] if x[0] in ("PUT", "POST")]

    # ---------------------------------------------------------------- M01: the value answer is {}: no write at all
    st = you()
    ctx, page, errs = start(st)
    st["blank"] = {"/Evil/Engine/Patch/Graphic_EQ": "{}"}
    line = move(page, -1)
    st["blank"] = {}
    ok(not dev_writes(st) and st["chain"][6:8] == [VOL, GEQ] and any("체인 쓰기 4번" in a for a in st.get("asked", []))
       and "블록 옮기지 않음: 읽기 · Graphic EQ: 값 On, Gain, MidGain 외 1개 못 읽음 · 옮기지 않음 · 다시 읽기 · 바뀐 것 없음" in line,
       "W42 move M01: a value answer {} stops the move after the confirm, before any write; the chain is unchanged (%r, %r)" % (dev_writes(st)[:3], line))
    ok(not errs, "W42 move M01 page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- M02: only On in the answer: the first keys missing named
    st = you()
    ctx, page, errs = start(st)
    st["blank"] = {"/Evil/Engine/Patch/Graphic_EQ": '{"On": true}'}
    line = move(page, -1)
    st["blank"] = {}
    ok(not dev_writes(st) and st["chain"][6:8] == [VOL, GEQ] and "블록 옮기지 않음" in line
       and "Graphic EQ: 값 Gain, MidGain, HiMidGain 못 읽음 · 옮기지 않음 · 다시 읽기" in line and " 외 " not in line,
       "W42 move M02: an answer with On only stops the move before any write and names the keys missing (%r, %r)" % (dev_writes(st)[:3], line))
    ok(not errs, "W42 move M02 page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- M03: one value not taken: kept, the first 저장 stops
    st = you()
    ctx, page, errs = start(st)
    st["ignore"] = lambda obj, body: obj == "Graphic_EQ" and "Gain" in body
    line = move(page, -1)
    ok(st["chain"][6:8] == [GEQ, VOL] and st.get("ignore") is None and "블록 옮김" in line and "값 1개 다름: Graphic EQ Gain 보냄 4.8 dB · 읽음 1.0 dB" in line
       and "Scene 상태 6개 맞음" in line and "확인 못 함" not in line,
       "W42 move M03: the value not taken is read back different, the line says 값 1개 다름 (%r)" % line)
    asked, s1 = press(page, "save")
    ok(asked == [] and not dev_methods(st) and "저장 안 함 · 옮긴 뒤 대조 안 됨: 값 1개 다름: Graphic EQ Gain" in s1 and "다시 읽기로 대조, 또는 기기 값으로 저장하려면 저장 한 번 더" in s1,
       "W42 move M03: the first 저장 stops: no dialog, no POST, it names what differs (%r, %r)" % (asked, s1))
    asked, s2 = press(page, "save", False)
    ok(len(asked) == 1 and "옮긴 뒤 대조 안 된 것을 기기 값으로 저장: 값 1개 다름: Graphic EQ Gain" in asked[0] and not dev_methods(st),
       "W42 move M03: the next 저장 asks with it; dismissed, no POST (%r)" % asked)
    quiet(page, st)
    i0 = len(st["log"])
    _, s5 = press(page, "reload", word="옮긴 블록 다시 대조")
    asked, s6 = press(page, "save", False)
    quiet(page, st)
    ok("옮긴 블록 다시 대조: 값 1개 다름: Graphic EQ Gain 보냄 4.8 dB · 읽음 1.0 dB" in s5 and len(asked) == 1 and "옮긴 뒤 대조 안 된 것을 기기 값으로 저장" in asked[0]
       and not dev_methods(st) and not [x for x in st["log"][i0:] if x[0] in ("PUT", "POST")],
       "W42 move M03: 다시 읽기 that still reads it different keeps it and says so (%r, %r)" % (s5, asked))
    st["objs"]["Graphic_EQ"]["props"]["Gain"] = 0.7
    s3, g3, w3 = again(page, st)
    ok("옮긴 블록 다시 대조: 맞음" in s3 and g3 == ["Graphic_EQ", "Volume"] and not w3,
       "W42 move M03: 다시 읽기 compares again with one GET per moved block, no write, and lets it go (%r, %r, %r)" % (s3, g3, w3))
    asked, s4 = press(page, "save", True, "저장함|저장 보냄|저장 안 함")
    ok(len(asked) == 1 and "옮긴 뒤" not in asked[0] and dev_methods(st) == [("saveRig", [])] and "저장함" in s4,
       "W42 move M03: after the match 저장 asks the plain question and saves once (%r, %r, %r)" % (asked, dev_methods(st), s4))
    ok(not errs, "W42 move M03 page errors: %s" % errs[:3])
    ctx.close()

    # v0.25.1 merge (hold + move): accepting the held save as the device's values saves once, and the device's answer
    # (dirty false) lets the kept move go through save() -> GUARD.done, so the next 저장 asks the plain question
    st = you()
    ctx, page, errs = start(st)
    st["ignore"] = lambda obj, body: obj == "Graphic_EQ" and "Gain" in body
    move(page, -1)
    press(page, "save")
    asked, s7 = press(page, "save", True, "저장함|저장 보냄|저장 안 함")
    ok(len(asked) == 1 and "옮긴 뒤 대조 안 된 것을 기기 값으로 저장" in asked[0] and dev_methods(st) == [("saveRig", [])] and "저장함" in s7,
       "W42 move hold+save: the second 저장, accepted, saves once (%r, %r, %r)" % (asked, dev_methods(st), s7))
    asked, s8 = press(page, "save", False)
    ok(len(asked) == 1 and "옮긴 뒤" not in asked[0] and dev_methods(st) == [("saveRig", [])],
       "W42 move hold+save: after the confirmed save the kept move is gone, the next 저장 asks plainly (%r, %r)" % (asked, s8))
    ok(not errs, "W42 move hold+save page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- M04: the last FootSwitch read fails: 확인 못 함, not 다름
    st = you()
    ctx, page, errs = start(st)
    st["fail_after"] = (len(fs_puts(st)) + 6, FS_URL)
    line = move(page, -1)
    ok(st["chain"][6:8] == [GEQ, VOL] and len(fs_puts(st)) == 6 and st.get("fail_after") is None and "블록 옮김" in line and "값 6개 맞음" in line
       and "Scene 상태 6개 확인 못 함 (FootSwitch 못 읽음)" in line and "다름" not in line,
       "W42 move M04: the scene states not read back are 확인 못 함, apart from 다름 (%r)" % line)
    asked, s1 = press(page, "save")
    ok(asked == [] and not dev_methods(st) and "저장 안 함 · 옮긴 뒤 대조 안 됨: Scene 상태 6개 확인 못 함 (FootSwitch 못 읽음)" in s1,
       "W42 move M04: the first 저장 stops (%r, %r)" % (asked, s1))
    s2, g2, w2 = again(page, st)
    ok("옮긴 블록 다시 대조: 맞음" in s2 and g2 == ["Graphic_EQ", "Volume"] and not w2,
       "W42 move M04: 다시 읽기 reads the FootSwitch again and the compare matches (%r, %r, %r)" % (s2, g2, w2))
    asked, s3 = press(page, "save", True, "저장함|저장 보냄|저장 안 함")
    ok(len(asked) == 1 and "옮긴 뒤" not in asked[0] and dev_methods(st) == [("saveRig", [])],
       "W42 move M04: then 저장 asks the plain question and saves once (%r, %r)" % (asked, dev_methods(st)))
    ok(not errs, "W42 move M04 page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- everything written back, the read to compare fails
    st = you()
    ctx, page, errs = start(st)
    st["fail_after"] = (len(fs_puts(st)) + 6, CH)
    line = move(page, -1)
    ok(st["chain"][6:8] == [GEQ, VOL] and len(fs_puts(st)) == 6 and st.get("fail_after") is None and "블록 옮기기 멈춤: 되읽어 대조 · 다시 읽기 실패" in line
       and "다시 읽기로 대조" in line and "다시 넣기" not in line,
       "W42 move: the read that compares fails after every write: stopped there, nothing to put back, 다시 읽기로 대조 (%r)" % line)
    asked, s1 = press(page, "save")
    ok(asked == [] and not dev_methods(st) and "저장 안 함 · 옮긴 뒤 대조 안 됨: 되읽어 대조 못 함 (다시 읽기 실패)" in s1,
       "W42 move: then the first 저장 stops (%r, %r)" % (asked, s1))
    s2, g2, w2 = again(page, st)
    asked, s3 = press(page, "save", True, "저장함|저장 보냄|저장 안 함")
    ok("옮긴 블록 다시 대조: 맞음" in s2 and g2 == ["Graphic_EQ", "Volume"] and not w2 and len(asked) == 1 and "옮긴 뒤" not in asked[0] and dev_methods(st) == [("saveRig", [])],
       "W42 move: 다시 읽기 compares, then 저장 asks the plain question and saves once (%r, %r, %r)" % (s2, g2, asked))
    ok(not errs, "W42 move (compare read failed) page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- C06: a normal move saves on the first press
    st = you()
    ctx, page, errs = start(st)
    line = move(page, -1)
    quiet(page, st)
    i0 = len(st["log"])
    press(page, "reload")
    quiet(page, st)
    g0 = blk_gets(st, i0)
    i1 = len(st["log"])
    press(page, "reload")
    quiet(page, st)
    g1 = blk_gets(st, i1)
    ok("블록 옮김" in line and "값 6개 맞음 · Scene 상태 6개 맞음" in line and "다름" not in line and "확인 못 함" not in line and g0 == g1 and "Volume" not in g0,
       "W42 move C06: a normal move compares all as sent; nothing kept, 다시 읽기 reads no moved block (%r, %r, %r)" % (line, g0, g1))
    asked, s1 = press(page, "save", True, "저장함|저장 보냄|저장 안 함")
    ok(len(asked) == 1 and "옮긴 뒤" not in asked[0] and dev_methods(st) == [("saveRig", [])] and "저장함" in s1,
       "W42 move C06: 저장 asks once and saves (%r, %r, %r)" % (asked, dev_methods(st), s1))
    ok(not errs, "W42 move C06 page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- 다시 넣기 that ends with a value not taken: kept too
    st = you()
    ctx, page, errs = start(st)
    st["refuse"] = lambda body: body == {"ModuleType7": GEQ}
    line = move(page, -1)
    ok("블록 옮기기 멈춤" in line and "메뉴의 다시 넣기" in line, "W42 move refused at the 4th step: stopped (%r)" % line)
    st["ignore"] = lambda obj, body: obj == "Volume" and "Volume" in body
    rmenu(page)
    if page.locator("#frr-pn [data-a='mvundo']").count():
        page.locator("#frr-pn [data-a='mvundo']").click()
    until(page, lambda: re.search("다시 넣음|다시 넣기 멈춤|다시 넣지 않음", stx(page)), 400)
    page.wait_for_timeout(150)
    line = stx(page)
    seen.append(line)
    ok("다시 넣음" in line and "값 1개 다름: Volume Volume 보냄" in line and st.get("ignore") is None,
       "W42 move 다시 넣기: the value not taken is read back different (%r)" % line)
    asked, s1 = press(page, "save")
    ok(asked == [] and not dev_methods(st) and "저장 안 함 · 옮긴 뒤 대조 안 됨: 값 1개 다름: Volume Volume" in s1,
       "W42 move 다시 넣기: the first 저장 stops (%r, %r)" % (asked, s1))
    ok(not errs, "W42 move 다시 넣기 page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- G03: a preset recall answered as a number stops a move
    st = you(presets={(2, 8): 7})
    ctx, page, errs = start(st)
    b, p = btns(page), pn(page)
    ok(b == [] and "A2 8번 칸에 프리셋 불러오기(7)가 있어 옮기지 않음" in p and not dev_writes(st),
       "W42 move G03: a preset recall the FootSwitch answers as a number stops a move as a name does (%r, %r)" % (b, p[:200]))
    ok(not errs, "W42 move G03 page errors: %s" % errs[:3])
    ctx.close()
    bad = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(not bad and seen, "W42 move no banned word or em dash in the sheet and the lines (%r)" % bad[:3])


def w43_move(browser, kw):
    """v0.25.2 move (GPT review v0.6.0 M1), behind the menu's switch as w42_move, with its move (8 Graphic EQ ↑ swaps with
    7 Volume). A move kept as not compared (MV.diff: a value read back different) holds every new move on that rig: the
    block sheet offers no ↑ 앞 칸 / ↓ 뒤 칸 and says why (a) 9 BBD Delay, b) 7 Graphic EQ itself), nothing is written and
    the first 저장 still stops. c) 다시 읽기 that compares it as sent lets it go: the next move goes, 저장 asks the plain
    question and saves once. d) two normal moves one after the other, then 저장 on the first press. Device check H-43."""
    import urllib.parse as up
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    CH = "/api/v1/object-properties/Evil/Engine/Patch/Chain"
    PATCH = "/api/v1/object-properties/Evil/Engine/Patch/"
    GEQ, VOL = YOU_TYPES.index("Graphic EQ"), YOU_TYPES.index("Volume")
    BBD, AIR = YOU_TYPES.index("BBD Delay"), YOU_TYPES.index("AIR Reverb")
    WHY = "옮긴 뒤 대조 안 된 블록이 있음 · 다시 읽기로 대조하거나 저장한 뒤에"
    seen = []

    def until(page, fn, n=80):
        for _ in range(n):
            if fn():
                return True
            page.wait_for_timeout(50)
        return bool(fn())

    def you(**fs):
        st = dev_you(**fs)
        st["objs"]["Graphic_EQ"]["props"].update({"On": True, "Gain": 0.7})
        st["objs"]["Volume"]["props"]["Volume"] = 0.8
        return st

    def opened(st):
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)

        # the mock as it is, except: st["ignore"] (a test of a block's name and a value PUT body) answers that PUT {}
        # once without applying it
        def hook(route):
            q = route.request
            path = up.unquote(up.urlsplit(q.url).path)
            body = json.loads(q.post_data or "{}") if q.method == "PUT" else None
            ig = st.get("ignore")
            if q.method == "PUT" and ig and path.startswith(PATCH) and path != CH and ig(path[len(PATCH):], body):
                st["ignore"] = None
                st["log"].append(("PUT", path, q.post_data))
                route.fulfill(status=200, content_type="application/json", body="{}")
                return True
            return None
        ctx.route(re.compile(r"^http://headrushflexprime\.local/"), lambda r: hook(r) or st["_handle"](r))
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("dialog", lambda d: (st.setdefault("asked", []).append(d.message), d.accept() if st.get("answer", True) else d.dismiss()))
        page.goto(DEV + "/api/v1")
        page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
        rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
        page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
        page.wait_for_timeout(150)
        return ctx, page, errs

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def pn(page):
        return page.locator("#frr-pn").inner_text() if page.locator("#frr-sh").is_visible() else ""

    def btns(page):
        return page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn [data-a=mv]')).map(b => b.getAttribute('data-v') + ' ' + b.textContent.trim())" % SH)

    def sheet(page, n):
        rslot(page, n)
        try:
            page.wait_for_selector("#frr-pn [data-k]", timeout=4000)
        except Exception:
            pass
        until(page, lambda: "앞뒤 자리 확인 중" not in pn(page))
        seen.append(pn(page))
        return btns(page), pn(page)

    def start(st):
        """the remote open, the switch on, the block sheet of slot 8"""
        ctx, page, errs = opened(st)
        rmenu(page)
        page.locator("#frr-pn [data-a='mvsw']").click()
        page.wait_for_timeout(100)
        rclose(page)
        sheet(page, 8)
        return ctx, page, errs

    def move(page, d, word="블록 옮김|블록 옮기기 멈춤|블록 옮기지 않음"):
        b = page.locator("#frr-pn [data-a='mv'][data-v='%d']" % d)
        if not b.count():
            return ""
        b.click()
        until(page, lambda: re.search(word, stx(page)), 500)
        page.wait_for_timeout(150)
        seen.append(stx(page))
        return stx(page)

    def press(page, a, answer=True, word=None):
        """tap [data-a=a] of the bottom bar with the sheet closed; returns (dialogs asked, the status line)"""
        st["answer"] = answer
        k = len(st.get("asked", []))
        rclose(page)
        page.locator("#frr [data-a='%s']" % a).click()
        if word:
            until(page, lambda: re.search(word, stx(page)), 200)
        page.wait_for_timeout(250)
        seen.append(stx(page))
        return st.get("asked", [])[k:], stx(page)

    def chain_any(st, i=0):
        """the chain read or written since log index i (a sheet that may offer a move reads the chain's Routing once)"""
        return [x[0] for x in st["log"][i:] if x[1] == CH]

    # ---------------------------------------------------------------- a) M03 kept, then 9 BBD Delay: no move offered
    st = you()
    ctx, page, errs = start(st)
    st["ignore"] = lambda obj, body: obj == "Graphic_EQ" and "Gain" in body
    line = move(page, -1)
    ok(st["chain"][6:8] == [GEQ, VOL] and "블록 옮김" in line and "값 1개 다름: Graphic EQ Gain" in line,
       "W43 move a) the move of M03 ends with 값 1개 다름 (%r)" % line)
    i0 = len(st["log"])
    b, p = sheet(page, 9)
    ok(b == [] and WHY in p and p.count("옮긴 뒤 대조 안 된 블록이 있음") == 1 and st["chain"][6:10] == [GEQ, VOL, BBD, AIR] and not chain_any(st, i0)
       and not [x for x in st["log"][i0:] if x[0] in ("PUT", "POST")],
       "W43 move a) a move not compared holds the next: the sheet of 9 BBD Delay offers no ↑ / ↓ and says why once, no chain read or write (%r, %r, %r, %r)"
       % (b, p[-160:], st["chain"], chain_any(st, i0)))
    asked, s1 = press(page, "save")
    ok(asked == [] and not dev_methods(st) and "저장 안 함 · 옮긴 뒤 대조 안 됨" in s1,
       "W43 move a) then 저장: no dialog, no POST, it stops for the move not compared (%r, %r)" % (asked, s1))

    # ---------------------------------------------------------------- b) the moved Graphic EQ itself (now slot 7)
    i0 = len(st["log"])
    b, p = sheet(page, 7)
    ok(b == [] and WHY in p and p.count("옮긴 뒤 대조 안 된 블록이 있음") == 1 and not chain_any(st, i0) and st["chain"][6:10] == [GEQ, VOL, BBD, AIR]
       and not [x for x in st["log"][i0:] if x[0] in ("PUT", "POST")],
       "W43 move b) the sheet of 7 Graphic EQ (the block moved) offers no ↑ / ↓ either, the same reason, no chain read, nothing written (%r, %r, %r)"
       % (b, p[-160:], chain_any(st, i0)))

    # ---------------------------------------------------------------- c) 다시 읽기 compares it as sent: moves go again
    st["objs"]["Graphic_EQ"]["props"]["Gain"] = 0.7
    i0 = len(st["log"])
    _, s2 = press(page, "reload", word="옮긴 블록 다시 대조")
    b, p = sheet(page, 9)
    ok("옮긴 블록 다시 대조: 맞음" in s2 and b == ["-1 ↑ 앞 칸", "1 ↓ 뒤 칸"] and "옮긴 뒤 대조 안 된" not in p and not [x for x in st["log"][i0:] if x[0] in ("PUT", "POST")],
       "W43 move c) 다시 읽기 that compares as sent lets it go: the sheet of 9 offers ↑ 앞 칸 and ↓ 뒤 칸 (%r, %r, %r)" % (s2, b, p[-160:]))
    line = move(page, 1)
    ok(st["chain"][6:10] == [GEQ, VOL, AIR, BBD] and "블록 옮김" in line and re.search("값 \\d+개 맞음", line) and "다름" not in line,
       "W43 move c) then 9 ↓ moves: BBD Delay and AIR Reverb change places, the values read back as sent (%r, %r)" % (line, st["chain"]))
    asked, s3 = press(page, "save", True, "저장함|저장 보냄|저장 안 함")
    ok(len(asked) == 1 and "옮긴 뒤" not in asked[0] and dev_methods(st) == [("saveRig", [])] and "저장함" in s3,
       "W43 move c) 저장 asks the plain question once and saves once (%r, %r, %r)" % (asked, dev_methods(st), s3))
    ok(not errs, "W43 move a~c page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- d) two normal moves, then 저장 on the first press
    st = you()
    ctx, page, errs = start(st)
    l1 = move(page, -1)
    b, p = sheet(page, 9)
    l2 = move(page, 1)
    asked, s4 = press(page, "save", True, "저장함|저장 보냄|저장 안 함")
    ok("블록 옮김" in l1 and "다름" not in l1 and b == ["-1 ↑ 앞 칸", "1 ↓ 뒤 칸"] and "블록 옮김" in l2 and "다름" not in l2
       and st["chain"][6:10] == [GEQ, VOL, AIR, BBD] and len(asked) == 1 and "옮긴 뒤" not in asked[0] and dev_methods(st) == [("saveRig", [])] and "저장함" in s4,
       "W43 move d) a normal move, then a second normal move, then 저장 on the first press: one dialog, one POST (%r, %r, %r, %r)" % (l1[:80], l2[:80], asked, dev_methods(st)))
    ok(not errs, "W43 move d) page errors: %s" % errs[:3])
    ctx.close()

    # ---------------------------------------------------------------- e) v0.25.2 merge (rmt + keep): a move not compared,
    # the page closed and the remote opened again: GUARD.note() went into the device origin's record, so the first 저장 stops
    st = you()
    ctx, page, errs = start(st)
    st["ignore"] = lambda obj, body: obj == "Graphic_EQ" and "Gain" in body
    line = move(page, -1)
    page.close()
    page = ctx.new_page()
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("dialog", lambda d: (st.setdefault("asked", []).append(d.message), d.accept() if st.get("answer", True) else d.dismiss()))
    page.goto(DEV + "/api/v1")
    page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
    rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
    page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
    page.wait_for_timeout(300)
    n0 = len(dev_methods(st))
    asked, s5 = press(page, "save", True, "저장 안 함|저장함|저장 보냄")
    ok("값 1개 다름" in line and asked == [] and len(dev_methods(st)) == n0 and "이전 접속에서 남은 것" in s5 and "옮긴 뒤 대조 안 됨" in s5,
       "W43 move e) a move not compared survives closing the page: after the reopen the first 저장 stops with the note (%r, %r, %r)" % (line[:60], asked, s5[:160]))
    asked, s6 = press(page, "save", False, "저장 안 함|저장함|저장 보냄")
    ok(len(asked) == 1 and len(dev_methods(st)) == n0, "W43 move e) the next 저장 asks; no sends nothing (%r)" % asked)
    ok(not errs, "W43 move e) page errors: %s" % errs[:3])
    ctx.close()
    bad = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(not bad and seen, "W43 move no banned word or em dash in the sheet and the lines (%r)" % bad[:3])


def w44_rig(browser, kw):
    """v0.26.0 rig (plan v0.26.0 A, B.0 and rig) on the mock with four rigs (CLEAN-01, LEMON, TST-YOU, YOU; ids ...0001~
    ...0004): the Rig tab lists the device's rigs in its order with 지금 and TST, a row opens to 불러오기; the switch
    '확인 전 기능: Rig 불러오기' (off; kept on this phone once turned on) lets one POST loadRigConfirm [id] go per press,
    after a fresh Rigs read, and the screen is read again 1.5 s later and compared ('불러옴', '기기는 그대로', '열린 Rig
    X (요청과 다름)'); unsaved changes ask, unresolved values and writes on the way refuse with no request, a 504 offers the
    name form on the next press; 연주 shows the previous and next rig, a long press (600 ms) loads; search keeps its text;
    nothing sideways at 320, 375 and 390 px. Device check H-45 (the argument form)."""
    import urllib.parse as up
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    ROUTE = re.compile(r"^http://headrushflexprime\.local/")
    RIGS = "/api/v1/object-properties/Evil/API/Rigs"
    POST = "/api/v1/object-method/Evil/API/Rigs/loadRigConfirm"
    KEY = "flexrig.remote.load.v1"
    ID = lambda i: "00000000-0000-4000-8000-%012d" % i
    READ = sorted(["/api/v1/object-properties/Evil/Gui", RIGS, "/api/v1/object-properties/Evil/Engine/Patch/Chain", FS_URL])
    LONG = "LONGRIGNAMEWITHOUTANYSPACES-30"
    # with [T5] in (v260/play), 연주 shows the scenes; before it, the grid's scene header says the same
    play_in = bool(re.search(r"\bVIEW\.playScenes\s*=", open(REMOTE_FILE, encoding="utf-8").read()))
    seen = []

    def until(page, fn, n=160):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def quiet(page, st, ms=400):
        # the request log stays the same for ms
        for _ in range(60):
            n = len(st["log"])
            page.wait_for_timeout(ms)
            if len(st["log"]) == n:
                return

    def rigset(first="YOU", more=("CLEAN-01",)):
        sts = {"YOU": dev_you("YOU"), "TST-YOU": dev_you("TST-YOU", last=0), "LEMON": dev_you("LEMON", scenes={1: "INTRO", 2: "SOLO"}, last=1)}
        st = sts.pop(first)
        return dev_rigset(st, *sts.values(), more=more)

    def opened(st, size=None, init=None, ctx=None):
        """the mock, wrapped: c['nodirty'] answers Rigs with dirty false (the unit does not flag a value write), c['mute']
        answers a FootSwitch PUT and the device keeps its value. Dialogs land in st['asked'], answered from st['answers']
        (yes once it runs out). The remote opens on the Rig tab."""
        c = {"nodirty": False, "mute": False}
        if ctx is None:
            k = dict(kw)
            if size:
                k["viewport"] = {"width": size[0], "height": size[1]}
            ctx = browser.new_context(**k)
            if init:
                ctx.add_init_script(init)
            mock_dev(ctx, st)

            def hook(r):
                q = r.request
                path = up.unquote(up.urlsplit(q.url).path)
                if c["nodirty"] and q.method == "GET" and path == RIGS:
                    st["log"].append(("GET", path, None))
                    r.fulfill(status=200, content_type="application/json", body=json.dumps(dict(st["rigs"], dirty=False)))
                    return True
                if c["mute"] and q.method == "PUT" and path == FS_URL:
                    b = json.loads(q.post_data or "{}")
                    old = dict((x, st["fs"]["props"][x]) for x in b if x in st["fs"]["props"])
                    st["_handle"](r)
                    st["fs"]["props"].update(old)
                    return True
                return None
            ctx.route(ROUTE, lambda r: hook(r) or st["_handle"](r))
            st["_c"] = c
        page, errs = remote_open(ctx, tab="rig")
        st["asked"], st["answers"] = [], []

        def dlg(d):
            st["asked"].append(d.message)
            if st["answers"].pop(0) if st["answers"] else True:
                d.accept()
            else:
                d.dismiss()
        page.on("dialog", dlg)
        quiet(page, st)
        return st["_c"], ctx, page, errs

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def busy(page):
        return page.evaluate("() => { const b = %s.querySelector(\"#frr [data-a='reload']\"); return !b || b.disabled; }" % SH)

    def rows(page):
        """the Rig tab's rows: [name, text, aria-expanded, data-v]"""
        return page.evaluate("""() => Array.from(%s.querySelectorAll('#frr-t-rig [data-a=rigrow]')).map(b => {
          const n = b.querySelector('span'); return [n ? n.textContent : '', b.textContent, b.getAttribute('aria-expanded'), b.getAttribute('data-v')]; })""" % SH)

    def names(page):
        return [x[0] for x in rows(page)]

    def openrow(page, name):
        r = [x for x in rows(page) if x[0] == name]
        if r and r[0][2] != "true":
            page.locator("#frr-t-rig [data-a='rigrow'][data-v='%s']" % r[0][3]).click()
        return bool(r)

    def opn(page):
        """the open row's box: [its text, 불러오기 there, disabled]"""
        return page.evaluate("""() => { const r = %s, o = r.querySelector('#frr-t-rig .ro2'), b = o && o.querySelector('[data-a=rigload]');
          return o ? [o.textContent, !!b, b ? b.disabled : null] : null; }""" % SH)

    def stored(page):
        t = page.evaluate("(k) => { try { return localStorage.getItem(k); } catch (e) { return 'refused'; } }", KEY)
        try:
            return json.loads(t) if t else t
        except Exception:
            return t

    def rn(page):
        return page.locator("#frr-rn").inner_text().strip()

    def posts(st, i=0):
        return [json.loads(x[2] or "{}").get("arguments") for x in st["log"][i:] if x[0] == "POST" and x[1] == POST]

    WORD = "불러옴|불러오기 보냄|504|응답 없음|막음|안 함|취소|바뀜|목록에 없는|못 읽음|꺼짐|받지 않음"

    def press(page, st, name, word=WORD):
        """on the Rig tab, the row of rig name open and 불러오기 tapped; waits for the line; (line, log since the tap)"""
        rtab(page, "rig")
        openrow(page, name)
        n = len(st["log"])
        b = page.locator("#frr-t-rig [data-a='rigload']")
        if not b.count() or b.is_disabled():
            return "", []
        b.click()
        until(page, lambda: not busy(page) and re.search(word, stx(page)), 240)
        quiet(page, st)
        seen.append(stx(page))
        return stx(page), st["log"][n:]

    def api_call(page, arg):
        return page.evaluate("(a) => window.__flexrigRemote.api.call('/Evil/API/Rigs', 'loadRigConfirm', [a]).then(() => 'sent', e => 'no ' + e.message)", arg)

    def nav(page):
        return page.evaluate("""() => { const r = %s, n = r.getElementById('frr-pl-nav');
          return n ? { text: n.textContent, b: Array.from(n.querySelectorAll('button')).map(x => [x.textContent.trim(), x.disabled, x.getAttribute('aria-label')]) } : null; }""" % SH)

    def scenes(page):
        rtab(page, "play")
        o = page.evaluate("""() => { const r = %s, p = r.getElementById('frr-pl-sc');
          return [p ? p.textContent : '', Array.from(r.querySelectorAll('#frr-sc [data-scene]')).map(b => b.getAttribute('aria-label')).join(' ')]; }""" % SH)
        rtab(page, "rig")
        return o[0] if play_in else o[1]

    def edit_sustain(page, st, pos):
        """편집, slot 1 Gray Comp, Sustain slider to pos and release; waits for the write and its read-back"""
        rtab(page, "edit")
        rslot(page, 1)
        page.wait_for_selector("#frr-pn [data-k='Sustain']", timeout=5000)
        n = len(st["log"])
        dev_set(page, "Sustain", pos, True)
        until(page, lambda: [x for x in st["log"][n:] if x[0] == "PUT"])
        quiet(page, st)

    # ================================================================ a) the switch off (YOU loaded)
    st = rigset()
    c, ctx, page, errs = opened(st)
    r0 = rows(page)
    ok(names(page) == ["CLEAN-01", "LEMON", "TST-YOU", "YOU"],
       "W44 rig a) the Rig tab lists the device's rigs in its order: %r" % names(page))
    tag = dict((x[0], x[1]) for x in r0)
    ok("지금" in tag.get("YOU", "") and "TST" in tag.get("TST-YOU", "").replace("TST-YOU", "") and "지금" not in tag.get("LEMON", "x") and "TST" not in tag.get("LEMON", "TST"),
       "W44 rig a) YOU has 지금 and TST-YOU has TST, in words: %r" % tag)
    cnt = page.locator("#frr-rc").inner_text()
    ok("4개" in cnt and "기기 순서" in cnt, "W44 rig a) the count line: %r" % cnt)
    sw = page.locator("#frr-t-rig [data-a='ldsw']")
    ok(sw.count() == 1 and sw.get_attribute("aria-pressed") == "false" and "꺼짐" in sw.inner_text() and stored(page) is None,
       "W44 rig a) the switch '확인 전 기능: Rig 불러오기' is off and nothing stored (%r, %r)" % (sw.count() and sw.inner_text(), stored(page)))
    n0 = len(st["log"])
    openrow(page, "LEMON")
    o = opn(page)
    seen.append(o and o[0])
    ok(o is not None and o[1] and o[2] is True and "Rig 불러오기 꺼짐 (확인 전 기능)" in o[0],
       "W44 rig a) LEMON opened: 불러오기 there and off, with the reason (%r)" % (o,))
    call = api_call(page, ID(2))
    page.wait_for_timeout(300)
    ok(call == "no lock" and len(st["log"]) == n0 and not posts(st),
       "W44 rig a) api.call loadRigConfirm [LEMON's id] with the switch off is refused, no request (%r, %r)" % (call, st["log"][n0:]))
    seen.append(page.locator("#frr-t-rig").inner_text())
    rmenu(page)
    m = page.locator("#frr-pn [data-a='ldsw']")
    ok(m.count() == 1 and page.locator("#frr-pn [data-a='mvsw']").count() == 1 and "꺼짐" in m.inner_text(),
       "W44 rig a) the menu has the same switch beside 블록 옮기기 (%r)" % (m.count(),))
    rclose(page)
    ok(not errs, "W44 rig a) page errors: %s" % errs[:3])

    # ================================================================ b) the switch on: LEMON loads by its id
    rtab(page, "rig")
    page.locator("#frr-t-rig [data-a='ldsw']").click()
    page.wait_for_timeout(100)
    s = stored(page)
    ok(isinstance(s, dict) and s.get("on") is True and s.get("v") == 1 and sw.get_attribute("aria-pressed") == "true" and "켜짐" in sw.inner_text(),
       "W44 rig b) the switch on is kept on this phone: %r" % (s,))
    o = opn(page)
    ok(o is not None and o[1] and o[2] is False and "꺼짐" not in o[0], "W44 rig b) LEMON's 불러오기 is on (%r)" % (o,))
    line, log = press(page, st, "LEMON")
    ok(st["asked"] == [] and dev_methods(st) == [("loadRigConfirm", [ID(2)])],
       "W44 rig b) 불러오기: no dialog, one POST loadRigConfirm [LEMON's id] (%r, %r)" % (st["asked"], dev_methods(st)))
    lg = [(x[0], x[1]) for x in log]
    ok(len(lg) == 6 and lg[0] == ("GET", RIGS) and lg[1] == ("POST", POST) and all(x[0] == "GET" for x in lg[2:]) and sorted(x[1] for x in lg[2:]) == READ,
       "W44 rig b) from the press: 1 GET Rigs, 1 POST, then one read of the screen (Gui, Rigs, Chain, FootSwitch): %r" % lg)
    s = stored(page)
    ok(rn(page) == "LEMON" and "LEMON 불러옴" in line and isinstance(s, dict) and s.get("form") == "id" and s.get("on") is True,
       "W44 rig b) the header says LEMON, the line 'LEMON 불러옴', the stored form id (%r, %r, %r)" % (rn(page), line[:80], s))
    sc = scenes(page)
    ok(all(w in sc for w in ("A1", "INTRO", "A2", "SOLO")), "W44 rig b) 연주 shows LEMON's scenes A1 INTRO, A2 SOLO (%r)" % sc[:120])

    # ================================================================ c) nothing prepared by a press, and LEMON reads only
    n1 = len(st["log"])
    call = api_call(page, ID(4))
    put = page.evaluate("() => window.__flexrigRemote.api.put('/Evil/Engine/Patch/Gray_Comp', {Sustain: 0.1}).then(() => 'sent', e => 'no ' + e.message)")
    page.wait_for_timeout(300)
    ok(call == "no lock" and put == "no lock" and len(st["log"]) == n1,
       "W44 rig c) right after, loadRigConfirm [YOU's id] not prepared by a press is refused, and api.put on LEMON (song rig) too (%r, %r, %r)" % (call, put, st["log"][n1:]))

    # ================================================================ k) search keeps its text over a read
    page.locator("#frr-rq").fill("tst")
    page.wait_for_timeout(100)
    k1, c1 = names(page), page.locator("#frr-rc").inner_text()
    rclose(page, "[data-a='reload']")
    page.wait_for_timeout(200)
    quiet(page, st)
    k2, q2 = names(page), page.locator("#frr-rq").input_value()
    ok(k1 == ["TST-YOU"] and "1/4개" in c1 and k2 == ["TST-YOU"] and q2 == "tst",
       "W44 rig k) 'tst' leaves TST-YOU, count 1/4개; 다시 읽기 keeps the text and the row (%r, %r, %r, %r)" % (k1, c1, k2, q2))
    page.locator("#frr-rq").fill("")
    page.wait_for_timeout(100)
    ok(names(page) == ["CLEAN-01", "LEMON", "TST-YOU", "YOU"], "W44 rig k) an empty search shows all four again")

    # ================================================================ l) 연주: previous and next, a long press loads
    line, _ = press(page, st, "YOU")
    ok("YOU 불러옴" in line and rn(page) == "YOU", "W44 rig l) back on YOU (%r)" % line[:80])
    rtab(page, "play")
    v = nav(page)
    seen.append(v and v["text"])
    ok(v is not None and "4/4" in v["text"] and len(v["b"]) == 2 and "TST-YOU" in v["b"][0][0] and v["b"][0][1] is False and v["b"][1][1] is True
       and "길게 눌러" in v["text"],
       "W44 rig l) 연주 on YOU: 4/4, previous TST-YOU, next off, the hint (%r)" % (v,))
    prev = page.locator("#frr-pl-nav [data-a='rignav']").first
    n2 = len(st["log"])
    prev.click()
    page.wait_for_timeout(300)
    ok(len(st["log"]) == n2 and "길게 눌러 불러오기" in stx(page), "W44 rig l) a tap on previous: no request, '길게 눌러 불러오기' (%r)" % stx(page)[:60])
    prev.dispatch_event("pointerdown")
    page.wait_for_timeout(200)
    prev.dispatch_event("pointerup")
    page.wait_for_timeout(900)
    ok(not posts(st, n2) and len(st["log"]) == n2, "W44 rig l) pointerdown with pointerup after 200 ms: no request (%r)" % st["log"][n2:])
    prev.dispatch_event("pointerdown")
    page.wait_for_timeout(800)
    p1 = posts(st, n2)
    prev.dispatch_event("pointerup")
    until(page, lambda: not busy(page) and re.search(WORD, stx(page)), 240)
    quiet(page, st)
    seen.append(stx(page))
    ok(p1 == [[ID(3)]] and posts(st, n2) == [[ID(3)]] and "TST-YOU 불러옴" in stx(page) and rn(page) == "TST-YOU",
       "W44 rig l) pointerdown held 800 ms: one POST [TST-YOU's id], 'TST-YOU 불러옴' (%r, %r)" % (posts(st, n2), stx(page)[:80]))
    v = nav(page)
    ok(v is not None and "3/4" in v["text"] and "LEMON" in v["b"][0][0] and "YOU" in v["b"][1][0], "W44 rig l) on TST-YOU: 3/4, LEMON and YOU (%r)" % (v,))

    # ================================================================ d) unsaved changes ask
    edit_sustain(page, st, 900)
    np = len(posts(st))
    st["answers"] = [False]
    line, log = press(page, st, "YOU")
    q = st["asked"][-1:] and st["asked"][-1]
    ok(len(st["asked"]) == 1 and "TST-YOU" in q and "저장 안 한 변경" in q and "YOU 불러오기" in q and len(posts(st)) == np and "불러오기 취소" in line
       and [x[0] for x in log] == ["GET"],
       "W44 rig d) a value written on TST-YOU: 불러오기 asks; no sends nothing after its one Rigs read (%r, %r, %r)" % (st["asked"], line[:60], log))
    line, log = press(page, st, "YOU")
    ok(len(st["asked"]) == 2 and posts(st)[np:] == [[ID(4)]] and "YOU 불러옴" in line and rn(page) == "YOU",
       "W44 rig d) yes loads YOU (%r, %r)" % (posts(st)[np:], line[:60]))
    line, _ = press(page, st, "TST-YOU")
    ok(len(st["asked"]) == 2 and "TST-YOU 불러옴" in line and st["objs"]["Gray_Comp"]["props"]["Sustain"] == 0.4,
       "W44 rig d) TST-YOU again without a question, the value not saved is gone on the device (%r, %r)" % (line[:60], st["objs"]["Gray_Comp"]["props"]["Sustain"]))
    edit_sustain(page, st, 800)
    c["nodirty"] = True
    np = len(posts(st))
    line, _ = press(page, st, "YOU")
    c["nodirty"] = False
    ok(len(st["asked"]) == 3 and "저장 안 한 변경" in st["asked"][-1] and posts(st)[np:] == [[ID(4)]] and "YOU 불러옴" in line,
       "W44 rig d) the unit answers dirty false after a value write: the remote still asks (%r, %r)" % (st["asked"][-1:], line[:60]))

    # ================================================================ g) the device keeps its rig
    st["on_load"] = lambda s, n: None
    i0 = len(st["log"])
    line, _ = press(page, st, "LEMON")
    seen.append(line)
    page.wait_for_timeout(2000)
    ok("불러오기 보냄 · 기기는 그대로 YOU · 기기에서 확인" in line and posts(st, i0) == [[ID(2)]] and rn(page) == "YOU",
       "W44 rig g) on_load None: '기기는 그대로 YOU', exactly 1 POST after 5 s (%r, %r)" % (line[:80], posts(st, i0)))
    # the reads of the screen (on YOU the Scene 음량 knob of [T2] also reads its block after each, as before)
    reads = [x[1] for x in st["log"][i0:] if x[0] == "GET" and x[1] in READ]
    ok(reads.count(RIGS) == 3 and len(reads) == 9, "W44 rig g) 1 GET Rigs before, then two reads of the screen 1.5 s apart (%r)" % reads)

    # ================================================================ h) another rig opens
    st["on_load"] = lambda s, n: "CLEAN-01"
    line, _ = press(page, st, "LEMON")
    st["on_load"] = None
    ok("열린 Rig CLEAN-01 (요청 LEMON와 다름)" in line and rn(page) == "CLEAN-01",
       "W44 rig h) on_load CLEAN-01: '열린 Rig CLEAN-01 (요청 LEMON와 다름)', the header follows the read (%r, %r)" % (line[:80], rn(page)))

    # ================================================================ i) a 504 for the id; the next press sends the name
    st["load_form"] = "name"
    i0 = len(st["log"])
    line, log = press(page, st, "LEMON")
    ok(posts(st, i0) == [[ID(2)]] and "504" in line and "ID 형식" in line and "한 번 더 누르면 이름 형식" in line and rn(page) == "CLEAN-01",
       "W44 rig i) the device wants the name: the id press answers 504, the line offers the name form (%r, %r)" % (line[:100], posts(st, i0)))
    ok([x[0] for x in log].count("GET") == 5 and [x[0] for x in log].count("POST") == 1, "W44 rig i) a 504: 1 GET + 1 POST + one read of the screen (%r)" % [x[:2] for x in log])
    page.wait_for_timeout(3000)
    ok(posts(st, i0) == [[ID(2)]], "W44 rig i) 3 s later still 1 POST (%r)" % posts(st, i0))
    line, _ = press(page, st, "LEMON")
    s = stored(page)
    ok(posts(st, i0) == [[ID(2)], ["LEMON"]] and "LEMON 불러옴" in line and isinstance(s, dict) and s.get("form") == "name",
       "W44 rig i) the second press sends ['LEMON']: 'LEMON 불러옴', the stored form name (%r, %r, %r)" % (posts(st, i0), line[:60], s))
    i1 = len(st["log"])
    line, _ = press(page, st, "YOU")
    ok(posts(st, i1) == [["YOU"]] and "YOU 불러옴" in line, "W44 rig i) the next load sends the name first (%r, %r)" % (posts(st, i1), line[:60]))
    st["load_form"] = "id"

    # ================================================================ j) the device changed rig; the target off the list
    st["rigs"]["loadedName"], st["rigs"]["loadedID"] = "TST-YOU", ID(3)
    i0 = len(st["log"])
    line, log = press(page, st, "LEMON")
    ok(not posts(st, i0) and "기기의 Rig가 바뀜" in line and rn(page) == "TST-YOU" and log[:1] and log[0][:2] == ("GET", RIGS),
       "W44 rig j) another rig on the device before the press: no POST, '기기의 Rig가 바뀜', the screen read again (%r, %r)" % (line[:80], [x[:2] for x in log]))
    r = st["rigs"]
    for k in ("RigNames", "AllRigNames", "RigIds", "AllRigIds", "RigColors", "AllRigColors"):
        del r[k][1]
    line, log = press(page, st, "LEMON")
    ok(not posts(st, i0) and "목록에 없는 Rig: LEMON" in line and "LEMON" not in names(page),
       "W44 rig j) LEMON taken off the list before the press: no POST, '목록에 없는 Rig: LEMON' (%r, %r)" % (line[:80], names(page)))
    ok(not errs, "W44 rig b~l page errors: %s" % errs[:3])

    # ================================================================ m) the switch is kept; storage refused still works
    page.close()
    c, ctx, page, errs = opened(st, ctx=ctx)
    sw = page.locator("#frr-t-rig [data-a='ldsw']")
    ok(sw.get_attribute("aria-pressed") == "true" and "켜짐" in sw.inner_text(), "W44 rig m) a new page: the switch shows 켜짐 without a tap")
    ok(not errs, "W44 rig m) page errors: %s" % errs[:3])
    ctx.close()
    st = rigset()
    c, ctx, page, errs = opened(st, init="Storage.prototype.setItem = function () { throw new Error('quota'); };")
    sw = page.locator("#frr-t-rig [data-a='ldsw']")
    sw.click()
    page.wait_for_timeout(100)
    line, _ = press(page, st, "LEMON")
    ok(sw.get_attribute("aria-pressed") == "true" and stored(page) is None and "LEMON 불러옴" in line and dev_methods(st) == [("loadRigConfirm", [ID(2)])],
       "W44 rig m) storage refused: the switch works for the page and LEMON loads (%r, %r)" % (line[:60], dev_methods(st)))
    ok(not errs, "W44 rig m) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ e) an unresolved scene key on TST-YOU refuses, no request
    st = rigset("TST-YOU")
    c, ctx, page, errs = opened(st)
    page.locator("#frr-t-rig [data-a='ldsw']").click()
    rtab(page, "edit")
    c["mute"] = True
    page.locator("#frr [data-cell='1:8']").click()
    until(page, lambda: not busy(page) and "Graphic EQ" in stx(page))
    c["mute"] = False
    seen.append(stx(page))
    rtab(page, "rig")
    openrow(page, "YOU")
    n0 = len(st["log"])
    b = page.locator("#frr-t-rig [data-a='rigload']")
    if b.count() and b.is_enabled():
        b.click()
    page.wait_for_timeout(500)
    seen.append(stx(page))
    ok("요청과 다름" in seen[-2] and len(st["log"]) == n0 and "확인 안 된 값이 남아 불러오기 막음" in stx(page) and rn(page) == "TST-YOU",
       "W44 rig e) a scene key read back different on TST-YOU: 불러오기 sends nothing, '확인 안 된 값이 남아 불러오기 막음' (%r, %r)" % (stx(page)[:100], st["log"][n0:]))

    # ================================================================ f) a value write on the way refuses, no request
    st["hold_put"] = True
    rtab(page, "edit")
    rslot(page, 1)
    page.wait_for_selector("#frr-pn [data-k='Sustain']", timeout=5000)
    dev_set(page, "Sustain", 700, True)
    until(page, lambda: st.get("held"))
    rtab(page, "rig")
    openrow(page, "YOU")
    n0 = len(st["log"])
    b = page.locator("#frr-t-rig [data-a='rigload']")
    if b.count() and b.is_enabled():
        b.click()
    page.wait_for_timeout(500)
    seen.append(stx(page))
    ok(st.get("held") and len(st["log"]) == n0 and "보내는 중이라 불러오기 안 함" in stx(page),
       "W44 rig f) a value write the device has not answered: 불러오기 sends nothing, '보내는 중이라 불러오기 안 함' (%r, %r)" % (stx(page)[:80], st["log"][n0:]))
    st["hold_put"] = False
    for r in st.pop("held", []):
        st["_handle"](r)
    quiet(page, st)
    ok(not errs, "W44 rig e) f) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ n) sizes: nothing sideways, targets 44 px, a 30-character name
    MEASURE = """() => { const r = %s, f = r.getElementById('frr'), s = r.querySelector('.scr');
      const h = sel => Array.from(r.querySelectorAll(sel)).filter(e => e.getBoundingClientRect().height > 0).map(e => Math.round(e.getBoundingClientRect().height));
      return { wide: [document.documentElement.scrollWidth, innerWidth, f.scrollWidth, f.clientWidth, s.scrollWidth, s.clientWidth],
        rows: h('#frr-t-rig [data-a=rigrow]'), load: h('#frr-t-rig [data-a=rigload]'), sw: h('#frr-t-rig [data-a=ldsw]'), q: h('#frr-rq'), nav: h('#frr-pl-nav button') }; }""" % SH
    for size in ((320, 568), (375, 667), (390, 844)):
        w = "%dx%d" % size
        st = rigset("TST-YOU", more=("CLEAN-01", LONG))
        c, ctx, page, errs = opened(st, size)
        page.locator("#frr-t-rig [data-a='ldsw']").click()
        openrow(page, LONG)
        o = page.evaluate(MEASURE)
        ok(LONG in names(page) and o["wide"][0] <= o["wide"][1] and o["wide"][2] <= o["wide"][3] and o["wide"][4] <= o["wide"][5]
           and len(o["rows"]) == 5 and min(o["rows"] + o["load"] + o["sw"] + o["q"]) >= 44 and o["load"],
           "W44 rig n) %s Rig: nothing sideways %r, rows %r, 불러오기 %r, switch %r, search %r >= 44" % (w, o["wide"], o["rows"], o["load"], o["sw"], o["q"]))
        rtab(page, "play")
        o = page.evaluate(MEASURE)
        v = nav(page)
        ok(o["wide"][0] <= o["wide"][1] and o["wide"][2] <= o["wide"][3] and o["wide"][4] <= o["wide"][5] and len(o["nav"]) == 2 and min(o["nav"]) >= 44
           and v and LONG in (v["b"][0][2] or ""),
           "W44 rig n) %s 연주: nothing sideways %r, previous and next %r >= 44, the previous is the 30-character name (%r)" % (w, o["wide"], o["nav"], v and v["b"]))
        ok(not errs, "W44 rig n) %s page errors: %s" % (w, errs[:3]))
        ctx.close()

    # ---------------------------------------------------------------- v0.26.0 merge: the joins of play, rig and dev
    st = rigset("TST-YOU")
    c, ctx, page, errs = opened(st, (320, 568))
    page.locator("#frr-t-rig [data-a='ldsw']").click()
    line, _ = press(page, st, "LEMON")
    # play + rig: a song rig loaded on the Rig tab, then a scene tap on 연주: one FootSwitch PUT, the rig stays read-only
    rtab(page, "play")
    n0 = len(st["log"])
    b = page.locator("#frr-pl-sc [data-a='plfire'][data-v='2']")
    ok(b.count() == 1, "W44 rig join: 연주 offers LEMON's scene 2 (%r)" % page.locator("#frr-pl-sc").inner_text()[:120])
    if b.count():
        b.click()
        until(page, lambda: [x for x in st["log"][n0:] if x[0] == "PUT"] and not busy(page), 160)
        quiet(page, st)
    puts = [json.loads(x[2] or "{}") for x in st["log"][n0:] if x[0] == "PUT"]
    ro = page.evaluate("() => window.__flexrigRemote.canDo('edit')")
    ok("불러옴" in line and rn(page) == "LEMON" and puts == [{"SceneActive2": True}] and ro is False,
       "W44 rig join: LEMON loaded (%r), a scene tap on 연주 sends one key (%r), editing stays off on the song rig (%r)" % (line[:60], puts, ro))
    # rig + play at 320 px: the previous and next buttons above the scene pad, not over it
    geo = page.evaluate("""() => { const r = %s, n = Array.from(r.querySelectorAll('#frr-pl-nav button')).map(x => x.getBoundingClientRect()),
        p = r.querySelector('#frr-pl-sc [data-a=plfire]'); const q = p && p.getBoundingClientRect();
        return { nav: n.map(x => [x.top, x.bottom]), pad: q ? q.top : null }; }""" % SH)
    ok(len(geo["nav"]) == 2 and geo["pad"] is not None and max(x[1] for x in geo["nav"]) <= geo["pad"],
       "W44 rig join 320 px: previous and next end above the scene pad (%r)" % geo)
    # rig + dev: after one load the API report's last line names the form that worked
    rtab(page, "dev")
    page.locator("#frr-t-dev [data-a='apichk']").click()
    until(page, lambda: "sum |" in page.evaluate("() => { const e = %s.getElementById('frr-rep'); return e ? (e.value || e.textContent) : ''; }" % SH), 400)
    rep = page.evaluate("() => { const e = %s.getElementById('frr-rep'); return e ? (e.value || e.textContent) : ''; }" % SH).strip().split("\n")
    ok(rep and rep[-1] == "L form id | ok 1 | 504 id 0 name 0", "W44 rig join: the API report ends with the load that worked (%r)" % rep[-1:])
    ok(not errs, "W44 rig join page errors: %s" % errs[:3])
    ctx.close()
    bad = [BAN.findall(x) for x in seen if x and BAN.search(x)]
    ok(not bad and seen, "W44 rig no banned word or em dash in the lines and the open row (%r)" % bad[:3])


def w41_t4(browser, kw):
    """v0.25.0 T4: the manual's remote page describes the new remote screen (the scene x block grid, 모든 Scene, the
    scene sheet with 기기에서 … 부르기, Scene 음량, copy and swap, the menu's 확인 전 기능 for 블록 옮기기), not the old
    top-row/second-row layout; the remote's scene sheet note says the Scene 음량 knob uses a block on only in that
    scene (not a Volume block, which the knob leaves out)."""
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)[:200]))
    page.goto(URL)
    go(page, "#remote")
    daily = " ".join(page.locator("#view .card", has_text="매일 쓰기").locator("li").all_inner_texts())
    for w in ("표", "모든 Scene", "Scene 음량", "기기에서", "복사", "자리 바꾸기", "확인 전 기능", "블록 옮기기", "메뉴"):
        ok(w in daily, "W41 T4 the daily-use card names %s (%r)" % (w, daily[:160]))
    ok("위 줄:" not in daily and "둘째 줄:" not in daily, "W41 T4 no old top-row / second-row description")
    safe = page.locator("#view .card", has_text="안전").inner_text()
    ok("한 번에 하나" in safe and "확인 전 기능" in safe, "W41 T4 safety says batch writes go one key at a time and the move sits behind 확인 전 기능 (%r)" % safe[:200])
    BAN = re.compile("꼭|바로|따로|보통|—")
    ok(not BAN.search(daily + safe), "W41 T4 no banned word or em dash")
    src = open(os.path.join(ROOT, "web", "flexrig.user.js"), encoding="utf-8").read()
    ok("EQ·Volume 블록" not in src, "W41 T4 the scene sheet note does not offer a Volume block for Scene 음량")
    ok(not errs, "W41 T4 page errors: %s" % errs[:3])
    ctx.close()


def w41_fix(browser, kw):
    """v0.25.0 review fixes (Fable remote review of b078376, merge notes v250-ledger) on the YOU-shaped mock.
    1 A block move stays on the rig it started on (name and id): the unit loading another TST rig (or the same name
    with another id) after the chain steps gets no value or scene write; the line says the rig changed and which blocks
    wait on which rig; 다시 넣기 is refused on the other rig and works once the unit has the first rig again.
    2 A scene swap stopped midway keeps the pairs not sent with their values from before: the line names the keys
    left, both scenes' sheets offer '자리 바꾸기 이어서' and '처음대로' and no plain swap of the two; 이어서 gives the
    full swap, 처음대로 the scenes as they were; a key changed on the unit meanwhile refuses both; 다시 읽기 keeps it and
    지금대로 forgets it (v0.25.1).
    3 저장 / 새 이름으로 저장 while a stopped move holds a block out: the first press stops and names the blocks; the
    next asks with those names and saves only on yes.
    4 A scene batch reads the chain again every 3 keys and before the read-back: a block moved on the unit stops it
    ('<n>개 보낸 뒤 멈춤 · 칸이 바뀜'); a newer read of the screen stops it before the next key.
    Minor: '보내는 중 i/N' shows in the bottom bar while a sheet is open; 다시 읽기 is off while a write runs; 리모컨
    닫기 during a batch or a move asks, and closed, nothing goes out after the key or step on the way; a NAM amp counts
    as the amp for Scene 음량 (a drive before it is not the knob); a Scene 음량 tap reads the FootSwitch before it
    writes and sends nothing when the block is no longer on in that scene only; a short step at the range end says
    '범위 끝까지 +0.5 dB'; the move buttons are nouns ('↑ 앞 칸', '↓ 뒤 칸', aria-label '앞 칸으로 옮기기 …')."""
    import urllib.parse as up
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    BAN = re.compile("꼭|바로|따로|보통|—")
    CH = "/api/v1/object-properties/Evil/Engine/Patch/Chain"
    PATCH = "/api/v1/object-properties/Evil/Engine/Patch/"
    GEQ = PATCH + "Graphic_EQ"
    chain_puts = lambda st: [json.loads(x[2]) for x in st["log"] if x[0] == "PUT" and x[1] == CH]
    posts = lambda st: [x for x in st["log"] if x[0] == "POST"]
    db = lambda d: (d + 12) / 24.0
    seen = []

    def until(page, fn, n=160):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def opened(st, hook=None):
        """the mock device; hook(route, method, path, body) sees each request first and returns True when it took it"""
        ctx = browser.new_context(**kw)
        mock_dev(ctx, st)

        def wrap(route):
            q = route.request
            if hook and hook(route, q.method, up.unquote(up.urlsplit(q.url).path), q.post_data):
                return None
            return st["_handle"](route)
        ctx.route(re.compile(r"^http://headrushflexprime\.local/"), wrap)
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))

        def dlg(d):
            st.setdefault("asked", []).append(d.message)
            a = st.get("answers") or []
            if a.pop(0) if a else True:
                d.accept()
            else:
                d.dismiss()
        page.on("dialog", dlg)
        page.goto(DEV + "/api/v1")
        page.add_script_tag(content=open(REMOTE_FILE, encoding="utf-8").read())
        rtab(page)  # v0.26.0 the first tab is 연주; this test is about 편집
        page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
        page.wait_for_timeout(150)
        return ctx, page, errs

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def lastl(page):
        return page.locator("#frr-last").inner_text()

    def pn(page):
        return page.locator("#frr-pn").inner_text() if page.locator("#frr-sh").is_visible() else ""

    def has(page, sel):
        return page.locator("#frr-pn " + sel).count()

    def tapif(page, sel):
        """tap sel (inside #frr) when it is there (a button the fix adds is missing before it)"""
        if page.locator("#frr " + sel).count():
            page.locator("#frr " + sel).first.click(timeout=3000)
            return True
        return False

    def mvon(page):
        rmenu(page)
        page.locator("#frr-pn [data-a='mvsw']").click()
        page.wait_for_timeout(100)
        rclose(page)

    def sheet(page, n):
        rslot(page, n)
        until(page, lambda: page.locator("#frr-pn [data-a='mv']").count() and "앞뒤 자리 확인 중" not in pn(page))
        seen.append(pn(page))

    def move(page, d, word="블록 옮김|블록 옮기기 멈춤|블록 옮기지 않음"):
        page.locator("#frr-pn [data-a='mv'][data-v='%d']" % d).click()
        until(page, lambda: re.search(word, stx(page)), 400)
        page.wait_for_timeout(300)
        seen.append(stx(page))
        return stx(page)

    def undo(page):
        rmenu(page)
        if has(page, "[data-a='mvundo']"):
            page.locator("#frr-pn [data-a='mvundo']").click()
        until(page, lambda: re.search("다시 넣음|다시 넣기 멈춤|다시 넣지 않음", stx(page)), 400)
        page.wait_for_timeout(200)
        seen.append(stx(page))
        return stx(page)

    def you(**a):
        st = dev_you(**a)
        st["objs"]["Graphic_EQ"]["props"].update({"On": True, "Gain": 0.7})
        st["objs"]["Volume"]["props"]["Volume"] = 0.8
        return st

    def fsmode(st, n, slot):
        return st["fs"]["props"]["Scene%d_%d_Mode" % (n, slot - 1)]

    GEQI, VOLI = YOU_TYPES.index("Graphic EQ"), YOU_TYPES.index("Volume")
    OLD7 = {n: YOU_MODES[n][7] for n in (1, 2, 3)}
    OLD8 = {n: YOU_MODES[n][8] for n in (1, 2, 3)}

    # ================================================================ 1 a move stays on its rig (name and id)
    for tag, other in (("another TST rig", ("TST-YOU-2", 9)), ("the same name, another id", ("TST-YOU", 8))):
        st = you(names=["CLEAN-01", "YOU", "TST-YOU", "TST-YOU-2"])
        sw = {"puts": 0, "at": None}

        # the unit loads the other rig once the 4th chain step is read back (the same blocks: the mock has one state)
        def flip(route, m, path, body, st=st, sw=sw, other=other):
            if m == "PUT" and path == CH:
                sw["puts"] += 1
            elif m == "GET" and path == CH and sw["puts"] == 4 and sw["at"] is None:
                sw["at"] = len(st["log"])
                st["rigs"]["loadedName"], st["rigs"]["loadedID"] = other
            return False
        ctx, page, errs = opened(st, flip)
        mvon(page)
        sheet(page, 8)
        if tag == "another TST rig":
            labels = page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn [data-a=mv]')).map(b => [b.textContent.trim(), b.getAttribute('aria-label')])" % SH)
            ok([x[0] for x in labels] == ["↑ 앞 칸", "↓ 뒤 칸"] and labels[0][1].startswith("앞 칸으로 옮기기") and labels[1][1].startswith("뒤 칸으로 옮기기"),
               "W41 fix move buttons are nouns: '↑ 앞 칸' / '↓ 뒤 칸', aria-label '앞 칸으로 옮기기 …' (%r)" % labels)
        line = move(page, -1)
        after = [x for x in st["log"][(sw["at"] or len(st["log"])):] if x[0] in ("PUT", "POST")]
        menu = pn(page)
        seen.append(menu)
        ok(len(chain_puts(st)) == 4 and sw["at"] is not None and after == [],
           "W41 fix move, %s after the chain steps: no value or scene write after the rig changed (%r)" % (tag, after[:4]))
        ok("블록 옮기기 멈춤" in line and "기기의 Rig가 바뀜" in line and "TST-YOU에서 · 값을 못 되쓴 블록: Graphic EQ, Volume" in line
           and "빠진 블록" not in line and ("ID 다름" in line) == (other[0] == "TST-YOU"),
           "W41 fix move, %s: the line says the rig changed and the blocks wait on TST-YOU with their values not written back (%r)" % (tag, line))
        ok(not has(page, "[data-a='mvundo']") and "다시 넣기 못 함" in menu and "TST-YOU" in menu and "값을 못 되쓴 블록: Graphic EQ (7번 칸), Volume (8번 칸)" in menu,
           "W41 fix move, %s: the menu has no 다시 넣기 on the other rig and says where the blocks are (%r)" % (tag, menu[menu.find("확인 전"):][:220]))
        # the unit has TST-YOU (id 7) again: 다시 넣기 is offered and gives both blocks their values and states back
        st["rigs"]["loadedName"], st["rigs"]["loadedID"] = "TST-YOU", 7
        rclose(page, "[data-a='reload']")
        page.wait_for_timeout(400)
        line = undo(page)
        g, v = st["objs"]["Graphic_EQ"]["props"], st["objs"]["Volume"]["props"]
        ok("다시 넣음: Graphic EQ 7번 칸, Volume 8번 칸" in line and "값 6개 맞음" in line and "Scene 상태 6개 맞음" in line and len(chain_puts(st)) == 4
           and abs(g["Gain"] - 0.7) < 1e-9 and g["On"] is True and abs(v["Volume"] - 0.8) < 1e-9
           and all(fsmode(st, n, 7) == OLD8[n] and fsmode(st, n, 8) == OLD7[n] for n in (1, 2, 3)),
           "W41 fix move, %s: back on TST-YOU id 7, 다시 넣기 writes the values and states there (%r)" % (tag, line))
        ok(not errs, "W41 fix move (%s) page errors: %s" % (tag, errs[:3]))
        ctx.close()

    # ================================================================ 2 a scene swap stopped midway
    def rows(st):
        pr = st["fs"]["props"]
        return [[pr["Scene%d_%d_Mode" % (n, i)] for i in range(14)] + [pr["SceneDoubleSwitch%d" % n]] for n in (1, 2)]

    def swap_stopped():
        st = dev_you()
        c = {"n": 0, "fail": 4}

        def refuse(route, m, path, body):
            if m == "PUT" and path == FS_URL:
                c["n"] += 1
                if c["n"] == c["fail"]:
                    st["log"].append((m, path, body))
                    route.fulfill(status=500, content_type="application/json", body="{}")
                    return True
            return False
        ctx, page, errs = opened(st, refuse)
        r0 = rows(st)
        rscene(page, 1)
        page.wait_for_selector("#frr-pn [data-a='scswap'][data-v='2']", timeout=5000)
        page.locator("#frr-pn [data-a='scswap'][data-v='2']").click()
        until(page, lambda: "멈춤" in lastl(page), 200)
        page.wait_for_timeout(300)
        seen.append(lastl(page))
        return st, c, ctx, page, errs, r0

    def swap_btns(page):
        return page.evaluate("() => Array.from(%s.querySelectorAll(\"#frr-pn [data-a='scswap'], #frr-pn [data-a='swgo'], #frr-pn [data-a='swback']\")).map(b => b.getAttribute('data-a') + ':' + (b.getAttribute('data-v') || '') + ':' + b.textContent.trim())" % SH)

    st, c, ctx, page, errs, r0 = swap_stopped()
    line = lastl(page)
    b1 = swap_btns(page)
    p1 = pn(page)
    rscene(page, 2)
    page.wait_for_timeout(200)
    b2 = swap_btns(page)
    seen.extend([p1, pn(page)])
    ok("3개 보낸 뒤 멈춤" in line and "남은 키 1개" in line and "A2 앰프 A" in line and "자리 바꾸기 이어서" in line and "처음대로" in line,
       "W41 fix swap stopped after 3 of 4 keys: the line names the key left and what to do (%r)" % line)
    # v0.25.2 one stopped swap at a time (GPT review v0.6.0 R2): no plain swap of any pair beside the box
    ok(b1 == ["swgo::자리 바꾸기 이어서", "swback::처음대로"] and b2 == ["swgo::자리 바꾸기 이어서", "swback::처음대로"]
       and "자리 바꾸기 멈춤" in p1 and "남은 키 1개" in p1,
       "W41 fix swap stopped: both sheets offer 자리 바꾸기 이어서 and 처음대로, no plain swap of A1 and A2 (%r, %r)" % (b1, b2))
    k = len(fs_puts(st))
    c["fail"] = -1
    tapif(page, "#frr-pn [data-a='swgo']")
    until(page, lambda: "이어서" in lastl(page) and re.search("맞음|멈춤", lastl(page)), 200)
    page.wait_for_timeout(200)
    line = lastl(page)
    ok(rows(st) == [r0[1], r0[0]] and fs_puts(st)[k:] == [{"SceneDoubleSwitch2": 1}] and "맞음" in line,
       "W41 fix swap 이어서: the key left goes out (SceneDoubleSwitch2 A) and the two scenes are fully swapped (%r, %r)" % (fs_puts(st)[k:], line))
    ok(swap_btns(page) == ["scswap:1:A1 CLEAN", "scswap:3:A3 LEAD"], "W41 fix swap 이어서 done: the plain swaps are back (%r)" % swap_btns(page))
    ok(not errs, "W41 fix swap 이어서 page errors: %s" % errs[:3])
    ctx.close()

    st, c, ctx, page, errs, r0 = swap_stopped()
    k = len(fs_puts(st))
    c["fail"] = -1
    tapif(page, "#frr-pn [data-a='swback']")
    until(page, lambda: "처음대로" in lastl(page) and re.search("맞음|멈춤", lastl(page)), 200)
    page.wait_for_timeout(200)
    ok(rows(st) == r0 and sorted(list(x)[0] for x in fs_puts(st)[k:]) == ["Scene1_5_Mode", "Scene2_5_Mode", "SceneDoubleSwitch1"],
       "W41 fix swap 처음대로: the 3 keys sent go back, the scenes are as they were (%r, %r)" % (fs_puts(st)[k:], lastl(page)))
    ctx.close()

    st, c, ctx, page, errs, r0 = swap_stopped()
    st["fs"]["props"]["SceneDoubleSwitch1"] = 0
    k = len(fs_puts(st))
    c["fail"] = -1
    tapif(page, "#frr-pn [data-a='swgo']")
    page.wait_for_timeout(800)
    line = stx(page)
    ok(fs_puts(st)[k:] == [] and "기기에서 바뀜" in line, "W41 fix swap 이어서 after a key changed on the unit: nothing sent, why (%r)" % line)
    rclose(page, "[data-a='reload']")
    page.wait_for_timeout(400)
    rscene(page, 1)
    page.wait_for_timeout(200)
    # v0.25.1 다시 읽기 keeps a stopped swap (GPT review v0.5.0 S04); 지금대로 forgets it
    b1 = swap_btns(page)
    tapif(page, "#frr-pn [data-a='swkeep']")
    page.wait_for_timeout(300)
    # v0.25.2 one stopped swap at a time (GPT review v0.6.0 R2): no plain swap beside the box until 지금대로
    ok(b1 == ["swgo::자리 바꾸기 이어서", "swback::처음대로"] and swap_btns(page) == ["scswap:2:A2 DRIVE", "scswap:3:A3 LEAD"],
       "W41 fix swap: 다시 읽기 keeps the stopped swap; 지금대로 forgets it, the plain swaps are back (%r %r)" % (b1, swap_btns(page)))
    ctx.close()

    # ================================================================ 3 저장 while a stopped move holds a block out
    def refused_move():
        st = you()
        st["refuse"] = True

        def refuse(route, m, path, body):
            if m == "PUT" and path == CH and st.get("refuse") and json.loads(body or "{}") == {"ModuleType7": GEQI}:
                st["log"].append((m, path, body))
                route.fulfill(status=500, content_type="application/json", body='{"desc":"refused"}')
                return True
            return False
        ctx, page, errs = opened(st, refuse)
        mvon(page)
        sheet(page, 8)
        line = move(page, -1)
        st["refuse"] = False
        rclose(page)
        return st, ctx, page, errs, line

    st, ctx, page, errs, line = refused_move()
    st["asked"] = []
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(400)
    s1 = stx(page)
    ok("빠진 블록: Graphic EQ" in line and not posts(st) and not st["asked"] and "저장 안 함" in s1 and "빠진 블록: Graphic EQ (8번 칸에서)" in s1 and "다시 넣기 먼저" in s1,
       "W41 fix 저장 with a block left out: the first press stops and names it (%r)" % s1)
    st["answers"] = [False]
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(400)
    a2 = list(st["asked"])
    st["answers"] = [True]
    page.locator("#frr [data-a='save']").click()
    until(page, lambda: posts(st) and "저장" in stx(page) and not page.locator("#frr [data-a='save']").is_disabled(), 100)
    ok(len(a2) == 1 and "Graphic EQ" in a2[0] and "빠진 블록" in a2[0] and len(st["asked"]) == 2 and [x[1].rsplit("/", 1)[1] for x in posts(st)] == ["saveRig"],
       "W41 fix 저장 the next press asks with the blocks named; no keeps it, yes saves (%r, %r)" % (a2, posts(st)))
    seen.append(s1)
    ok(not errs, "W41 fix 저장 page errors: %s" % errs[:3])
    ctx.close()

    st, ctx, page, errs, line = refused_move()
    st["asked"] = []
    rmenu(page, "saveas")
    page.wait_for_timeout(400)
    s1 = stx(page)
    st["answers"] = [False]
    rmenu(page, "saveas")
    page.wait_for_timeout(400)
    ok(not posts(st) and "빠진 블록: Graphic EQ" in s1 and "다시 넣기 먼저" in s1 and len(st["asked"]) == 1 and "Graphic EQ" in st["asked"][0],
       "W41 fix 새 이름으로 저장 with a block left out: the first press stops and names it, the next asks with it (%r, %r)" % (s1, st["asked"]))
    ctx.close()

    # ================================================================ 4 a scene batch reads the chain again
    five = dict(scenes={1: "CLEAN", 2: "DRIVE", 3: "LEAD", 4: "SOLO", 5: "AMB"}, last=3, dbl={1: 1, 2: 2, 3: 2, 4: 1, 5: 1})

    def all_scope(page):
        page.locator("#frr [data-a='scope'][data-v='all']").click()
        page.wait_for_timeout(80)

    def batch_done(page, n=200):
        until(page, lambda: re.search("맞음|멈춤|같음", lastl(page)), n)
        page.wait_for_timeout(500)
        seen.append(lastl(page))
        return lastl(page)

    # five keys (모든 Scene 7 Volume 켬), the unit swaps 7 Volume and 8 Graphic EQ once the first key is in
    st = dev_you(**five)
    c = {"n": 0}

    def mover(route, m, path, body):
        if m == "PUT" and path == FS_URL:
            c["n"] += 1
            if c["n"] == 1:
                st["_handle"](route)
                st["chain"][6], st["chain"][7] = st["chain"][7], st["chain"][6]
                return True
        return False
    ctx, page, errs = opened(st, mover)
    all_scope(page)
    page.locator("#frr [data-cell='4:7']").click()
    line = batch_done(page)
    ok(fs_puts(st) == [{"Scene%d_6_Mode" % n: 1} for n in (1, 2, 3)] and "3개 보낸 뒤 멈춤" in line and "칸이 바뀜" in line and "맞음" not in line
       and page.locator("#frr [data-slot='7']").inner_text().strip() == "Graphic EQ",
       "W41 fix batch: a block moved on the unit after key 1 stops it at the chain read after key 3 (%r, %r)" % (fs_puts(st), line))
    ctx.close()

    # two keys, the chain changes while the second goes out: the chain read before the read-back stops it
    st = dev_you()
    c = {"n": 0}

    def mover2(route, m, path, body):
        if m == "PUT" and path == FS_URL:
            c["n"] += 1
            if c["n"] == 2:
                st["chain"][7], st["chain"][8] = st["chain"][8], st["chain"][7]
        return False
    ctx, page, errs = opened(st, mover2)
    all_scope(page)
    page.locator("#frr [data-cell='1:8']").click()
    line = batch_done(page)
    ok(len(fs_puts(st)) == 2 and "2개 보낸 뒤 멈춤" in line and "칸이 바뀜" in line and "맞음" not in line,
       "W41 fix batch: a chain changed by the last key is caught before the read-back (%r)" % line)
    ctx.close()

    # a newer read of the screen (the page shown again) while key 2 is on the way: no key after it
    st = dev_you(**five)
    hold = []

    def holder(route, m, path, body):
        if m == "PUT" and path == FS_URL and st.get("hold") and len(fs_puts(st)) == 1:
            st["log"].append((m, path, body))
            hold.append(route)
            return True
        return False
    ctx, page, errs = opened(st, holder)
    all_scope(page)
    st["hold"] = True
    page.locator("#frr [data-cell='4:7']").click()
    until(page, lambda: hold)
    page.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_timeout(400)
    st["hold"] = False
    for r in hold:
        st["log"].pop(next(i for i in range(len(st["log"]) - 1, -1, -1) if st["log"][i][0] == "PUT" and st["log"][i][1] == FS_URL))
        st["_handle"](r)
    line = batch_done(page)
    ok(len(hold) == 1 and len(fs_puts(st)) == 2 and "2개 보낸 뒤 멈춤" in line,
       "W41 fix batch: a read of the screen started while key 2 waited stops it before key 3 (%r, %r)" % (fs_puts(st), line))
    ok(not errs, "W41 fix batch page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ minor: progress, 다시 읽기, 리모컨 닫기
    st = dev_you()
    hold = []

    def holder2(route, m, path, body):
        if m == "PUT" and path == FS_URL and st.get("hold") and len(fs_puts(st)) == 1:
            st["log"].append((m, path, body))
            hold.append(route)
            return True
        return False
    ctx, page, errs = opened(st, holder2)
    rscene(page, 3)
    page.wait_for_selector("#frr-pn [data-a='sccopy'][data-v='1']", timeout=5000)
    st["hold"] = True
    page.locator("#frr-pn [data-a='sccopy'][data-v='1']").click()
    until(page, lambda: hold)
    page.wait_for_timeout(100)
    prog = lastl(page)
    dis = page.locator("#frr [data-a='reload']").is_disabled()
    ok(page.locator("#frr-sh").is_visible() and "보내는 중 2/5" in prog and dis,
       "W41 fix while a copy sends from the scene sheet: the bottom bar says '보내는 중 2/5', 다시 읽기 is off (%r, %r)" % (prog, dis))
    st["asked"] = []
    st["answers"] = [False]
    rmenu(page, "close")
    page.wait_for_timeout(200)
    still = page.locator("#frr").is_visible()
    st["answers"] = [True]
    if still:
        page.locator("#frr-pn [data-a='close']").click()
    page.wait_for_timeout(200)
    gone = not page.locator("#frr").is_visible()
    st["hold"] = False
    for r in hold:
        st["log"].pop(next(i for i in range(len(st["log"]) - 1, -1, -1) if st["log"][i][0] == "PUT" and st["log"][i][1] == FS_URL))
        st["_handle"](r)
    page.wait_for_timeout(1200)
    ok(len(st["asked"]) == 2 and "A1" in st["asked"][0] and "멈춤" in st["asked"][0] and still and gone and len(fs_puts(st)) == 2,
       "W41 fix 리모컨 닫기 during a copy asks (no keeps it open); closed, nothing goes out after the key on the way (%r, %r)" % (st["asked"], fs_puts(st)))
    page.evaluate("() => window.__flexrigRemote.show()")
    page.wait_for_timeout(500)
    ok(not page.locator("#frr [data-a='reload']").is_disabled() and "닫아 멈춤" in " ".join(page.evaluate("() => Array.from(%s.querySelectorAll('#frr-last')).map(e => e.textContent)" % SH)),
       "W41 fix opened again: 다시 읽기 on, the result says the copy stopped as the remote closed (%r)" % lastl(page))
    seen.append(lastl(page))
    ok(not errs, "W41 fix close page errors: %s" % errs[:3])
    ctx.close()

    # 리모컨 닫기 during a move: nothing after the chain step on the way
    st = you()
    hold = []

    def holder3(route, m, path, body):
        if m == "PUT" and path == CH and st.get("hold") and len(chain_puts(st)) == 1:
            st["log"].append((m, path, body))
            hold.append(route)
            return True
        return False
    ctx, page, errs = opened(st, holder3)
    mvon(page)
    sheet(page, 8)
    st["hold"] = True
    page.locator("#frr-pn [data-a='mv'][data-v='-1']").click()
    until(page, lambda: hold)
    st["asked"] = []
    rmenu(page, "close")
    page.wait_for_timeout(200)
    st["hold"] = False
    for r in hold:
        st["log"].pop(next(i for i in range(len(st["log"]) - 1, -1, -1) if st["log"][i][0] == "PUT" and st["log"][i][1] == CH))
        st["_handle"](r)
    page.wait_for_timeout(2500)
    ci = max(i for i, x in enumerate(st["log"]) if x[0] == "PUT" and x[1] == CH)
    ok(len(st["asked"]) == 1 and "블록 옮기기" in st["asked"][0] and not page.locator("#frr").is_visible() and len(chain_puts(st)) == 2
       and not [x for x in st["log"][ci + 1:] if x[0] in ("PUT", "POST")],
       "W41 fix 리모컨 닫기 during a move asks; closed, nothing goes out after the chain step on the way (%r, %r)" % (st["asked"], chain_puts(st)))
    ctx.close()

    # ================================================================ minor: Scene 음량
    KN = ("() => { const b = %s.querySelector(\"[data-gain][data-gw='now']\"); if (!b) return null; const k = b.querySelector('[data-gs]'), "
          "o = b.querySelector('[data-gv]'), y = b.querySelector('[data-why]'); return {slot: k ? +k.getAttribute('data-gs') : null, val: o ? o.textContent.trim() : null, "
          "why: y ? y.getAttribute('data-why') : null, wait: !!b.querySelector('[data-wait]'), text: b.textContent.replace(/\\s+/g, ' ').trim(), "
          "btn: b.querySelectorAll(\"[data-a='gain']\").length}; }") % SH

    def knob(page, fn=None):
        until(page, lambda: (lambda o: o and not o["wait"] and (o["slot"] or o["why"]) and (fn is None or fn(o)))(page.evaluate(KN)))
        o = page.evaluate(KN) or {}
        seen.append(o.get("text", ""))
        return o

    gput = lambda st: [json.loads(x[2]) for x in st["log"] if x[0] == "PUT" and x[1] == GEQ]
    # a NAM amp in slot 4 (no Amp, no Cab): 3 Palace OD before it, on in A3 only with a dB Gain, is not the knob
    st = dev_you()
    st["types"] = YOU_TYPES + ["NAM"]
    st["chain"][3], st["chain"][4] = len(YOU_TYPES), 0
    st["objs"] = {}
    for s in range(1, 15):
        dev_make(st, s)
    st["objs"]["Palace_OD"]["meta"]["properties"]["Gain"] = dev_num(-12, 12, 0.1, 0, "dB")
    st["objs"]["Palace_OD"]["props"]["Gain"] = 0.5
    ctx, page, errs = opened(st)
    k = knob(page)
    ok(k.get("slot") == 8, "W41 fix Scene 음량: a NAM block counts as the amp, the drive before it (3 Palace OD) is not the knob (%r)" % k)
    ctx.close()

    # a short step at the range end says so; a tap reads the FootSwitch first and sends nothing when 8 is on in A1 too
    st = dev_you()
    st["objs"]["Graphic_EQ"]["props"]["Gain"] = db(11.5)
    ctx, page, errs = opened(st)
    knob(page, lambda o: o["val"] == "+11.5 dB")
    n0 = len(st["log"])
    page.locator("#frr [data-gw='now'] [data-a='gain'][data-v='1']").click()
    k = knob(page, lambda o: o["val"] == "+12.0 dB" and "보내는 중" not in o["text"] and len([x for x in st["log"][n0:] if x[0] == "GET" and x[1] == GEQ]) >= 2)
    fsr = [i for i, x in enumerate(st["log"][n0:]) if x[0] == "GET" and x[1] == FS_URL]
    pi = [i for i, x in enumerate(st["log"][n0:]) if x[0] == "PUT"]
    ok([round(x["Gain"], 6) for x in gput(st)] == [1.0] and "범위 끝까지 +0.5 dB" in k.get("text", "") and fsr and pi and fsr[0] < pi[0],
       "W41 fix Scene 음량 11.5 -> 12.0 dB: one PUT after a FootSwitch read, the knob says '범위 끝까지 +0.5 dB' (%r, %r)" % (gput(st), k.get("text")))
    m = len(gput(st))
    page.locator("#frr [data-gw='now'] [data-a='gain'][data-v='-1']").click()
    st["fs"]["props"]["Scene1_7_Mode"] = 1
    page.wait_for_timeout(1200)
    k = knob(page)
    said = lastl(page)
    ok(len(gput(st)) == m and "안 보냄" in said and "A1" in said and k.get("btn") == 0 and page.locator("#frr [data-cell='1:8']").inner_text().strip() == "켬",
       "W41 fix Scene 음량: 8 Graphic EQ turned on in A1 on the unit before the tap went out: no PUT, why, the grid and the knob follow the read (%r, %r)" % (said, k))
    ok(not errs, "W41 fix Scene 음량 page errors: %s" % errs[:3])
    ctx.close()

    bad = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(seen and not bad, "W41 fix no banned word or em dash in the lines, sheets and menu (%r)" % bad[:3])


def w43_keep(browser, kw):
    """v0.25.2 (GPT review v0.6.0 R3, U1 연결 표시) on the YOU-shaped mock (A1 CLEAN / A2 DRIVE / A3 LEAD). What was
    unresolved survives closing and reopening the remote page, in one record of the device origin's localStorage
    (flexrig.remote.hold.v1): a stopped swap (its keys, never a block value), scene keys not confirmed, a note (a move
    not compared, a write of many keys closed on the way). The next page's first good read compares it with the
    device: what is settled goes, what is left holds the first 저장 / 새 이름으로 저장 press as in the page before, and
    nothing is sent on restore. a) a swap read back different, reopened: the line, the box, the save stop b) 새 이름으로
    저장 c) 이어서 frees it d) 지금대로 e) the unit holding the rig as before: nothing left f) another rig on the unit:
    the record is left alone g) a tampered record is removed h) one cell i) a note alone, 표식 지우기 j) no 연결됨
    before a read worked or while the screen is stale k) storage refusing writes or reads l) closed in the middle of a
    swap."""
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    KEY = "flexrig.remote.hold.v1"
    BAN = re.compile("꼭|바로|따로|보통|—")
    ROUTE = re.compile(r"^http://headrushflexprime\.local/")
    LEFT = "이전 접속에서 끝나지 않은 것 있음 · 저장 전에 Scene 판과 메뉴에서 확인"
    seen = []

    def until(page, fn, n=160):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def fs_put(r):
        q = r.request
        return q.method == "PUT" and q.url.split("?")[0].endswith("/Evil/Engine/FootSwitch") and json.loads(q.post_data or "{}")

    def quiet(page, st, ms=400):
        """until no request came for ms (polled every 50 ms, at most 6 s)"""
        n, t = len(st["log"]), 0
        for _ in range(120):
            page.wait_for_timeout(50)
            if len(st["log"]) != n:
                n, t = len(st["log"]), 0
                continue
            t += 50
            if t >= ms:
                return True
        return False

    def ask(page, st):
        def dlg(d):
            st["asked"].append(d.message)
            if st["answers"].pop(0) if st["answers"] else True:
                d.accept()
            else:
                d.dismiss()
        page.on("dialog", dlg)

    def opened(st, init=None, seed=None):
        """the mock, wrapped as in w42_hold: c['mute'] FootSwitch PUTs (counted from 1) answer {} and the device keeps
        its value; c['hold'] = n leaves the n-th unanswered (kept in c['held']). init: a script for every page of the
        context; seed: a record put in the key on the device origin before the remote opens. Every dialog lands in
        st['asked'] and is answered from st['answers'] (yes once it runs out)"""
        c = {"n": 0, "mute": (), "hold": None, "held": []}

        def hook(r):
            b = fs_put(r)
            if b:
                c["n"] += 1
                if c["n"] == c["hold"]:
                    st["log"].append(("PUT", FS_URL, r.request.post_data))
                    c["held"].append(r)
                    return True
                if c["n"] in c["mute"]:
                    old = dict((k, st["fs"]["props"][k]) for k in b)
                    st["_handle"](r)
                    st["fs"]["props"].update(old)
                    return True
            return None
        ctx = browser.new_context(**kw)
        if init:
            ctx.add_init_script(init)
        mock_dev(ctx, st)
        ctx.route(ROUTE, lambda r: hook(r) or st["_handle"](r))
        if seed is not None:
            p = ctx.new_page()
            p.goto(DEV + "/")
            p.evaluate("(a) => localStorage.setItem(a[0], a[1])", [KEY, json.dumps(seed, ensure_ascii=False)])
            p.close()
        page, errs = remote_open(ctx)
        st["asked"], st["answers"] = [], []
        ask(page, st)
        quiet(page, st)
        return c, ctx, page, errs

    def reopen(ctx, page, st):
        """the page closed and the remote opened again in the same context (the same device origin, the same mock);
        the new page's errors and its requests up to its first quiet moment"""
        page.close()
        n = len(st["log"])
        page, errs = remote_open(ctx)
        ask(page, st)
        quiet(page, st)
        return page, errs, st["log"][n:]

    def held(page):
        t = page.evaluate("(k) => localStorage.getItem(k)", KEY)
        return json.loads(t) if t else None

    def stx(page):
        return page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)

    def lastl(page):
        return page.locator("#frr-last").inner_text()

    def said(page):
        """the status line and the bottom bar's result"""
        t = stx(page) + " | " + lastl(page)
        seen.append(t)
        return t

    def busy(page):
        return page.evaluate("() => { const b = %s.querySelector(\"#frr [data-a='save']\"); return !b || b.disabled; }" % SH)

    def posts(st):
        return [m for m, a in dev_methods(st)]

    def boxed(page):
        """the buttons of the stopped swap's box in the open sheet ([] when there is none)"""
        return page.evaluate("() => Array.from(%s.querySelectorAll('#frr-pn [data-swp] button')).map(b => b.getAttribute('data-a') + ':' + b.textContent.trim())" % SH)

    def acts(b):
        return [x.split(":")[0] for x in b]

    def tap(page, sel):
        if page.locator("#frr " + sel).count():
            page.locator("#frr " + sel).first.click(timeout=3000)
            return True
        return False

    def ended(page, word="맞음|멈춤|실패"):
        until(page, lambda: not busy(page) and re.search(word, lastl(page)), 200)
        page.wait_for_timeout(250)
        seen.append(lastl(page))
        return lastl(page)

    def swap(page):
        """A1 CLEAN <-> A3 LEAD from the A1 sheet (its question answered yes); the result line"""
        rscene(page, 1)
        page.wait_for_selector("#frr-pn [data-a='scswap'][data-v='3']", timeout=5000)
        page.locator("#frr-pn [data-a='scswap'][data-v='3']").click()
        return ended(page)

    def sheet1(page, sel="[data-copy]"):
        """the A1 sheet, once its copy section (or sel) is drawn"""
        rscene(page, 1)
        page.wait_for_selector("#frr-pn " + sel, timeout=5000)
        page.wait_for_timeout(100)

    def press(page, st, menu=False):
        """저장 once (menu: 새 이름으로 저장 from the menu): the dialogs it asked, the POSTs it sent, the status line;
        st['reqs']: how many requests it made"""
        a, p, n = len(st["asked"]), len(posts(st)), len(st["log"])
        if menu:
            rmenu(page, "saveas")
        else:
            page.locator("#frr [data-a='save']").click(timeout=3000)
        page.wait_for_timeout(300)
        until(page, lambda: not busy(page))
        page.wait_for_timeout(200)
        seen.append(stx(page))
        seen.extend(st["asked"][a:])
        st["reqs"] = len(st["log"]) - n
        return st["asked"][a:], posts(st)[p:], stx(page)

    def shape(rec):
        """the record holds the fields of the plan and nothing else: no block value, no rig list, no FootSwitch read"""
        sw = rec.get("sw") or {}
        return (set(rec) <= {"v", "at", "rig", "sw", "hd", "note", "job"} and set(rec.get("rig") or {}) <= {"loadedName", "loadedID"}
                and set(sw) <= {"rig", "n", "words", "ab", "abs", "items", "lost", "chk"} and all(set(x) <= {"key", "v", "from", "slot", "what"} for x in sw.get("items", []))
                and all(set(x) <= {"key", "v", "slot", "what", "st", "got"} for x in rec.get("hd") or []) and "rigNames" not in json.dumps(rec))

    # ================================================================ a) a swap read back different, the page reopened
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    line = swap(page)
    rec = held(page)
    ok("30개 가운데 29개 맞음" in line and bool(rec) and rec.get("v") == 1 and rec["rig"].get("loadedName") == "TST-YOU" and len((rec.get("sw") or {}).get("items", [])) == 30
       and "fs" not in rec["sw"] and "seen" not in rec["sw"] and rec.get("hd") == [] and shape(rec),
       "W43 keep a) the stopped swap is kept in %s: the rig, its 30 keys, no FootSwitch read, no block value (%r %r)" % (KEY, line[:60], rec and dict((k, rec[k]) for k in rec if k != "sw")))
    w0 = len(dev_writes(st))
    page, errs, reqs = reopen(ctx, page, st)
    s0 = said(page)
    sheet1(page)
    b = boxed(page)
    ok(LEFT in s0 and acts(b) == ["swgo", "swback", "swkeep"] and len(dev_writes(st)) == w0 and all(x[0] == "GET" for x in reqs),
       "W43 keep a) reopened: the line says something was left, the A1 sheet has the stopped swap's box, the reopen sent nothing (%r %r %r)" % (s0[:110], b, dev_writes(st)[w0:]))
    q1, p1, s1 = press(page, st)
    ok(not q1 and not p1 and st["reqs"] == 0 and "저장 안 함 · 멈춘 자리 바꾸기 A1 CLEAN ↔ A3 LEAD" in s1 and "남은 키 1개" in s1,
       "W43 keep a) the first 저장 after the reopen asks nothing and sends nothing; the line names the stopped swap (%r %r %r %r)" % (q1, p1, st["reqs"], s1[:120]))
    st["answers"] = [False]
    q2, p2, s2 = press(page, st)
    ok(len(q2) == 1 and "멈춘 자리 바꾸기를 이대로 저장" in q2[0] and not p2,
       "W43 keep a) the next 저장 asks with the swap named; no sends nothing (%r %r)" % (q2, p2))
    ok(not errs, "W43 keep a) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ b) the same, 새 이름으로 저장
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    page, errs, reqs = reopen(ctx, page, st)
    q1, p1, s1 = press(page, st, True)
    ok(not q1 and not p1 and st["reqs"] == 0 and "저장 안 함 · 멈춘 자리 바꾸기 A1 CLEAN ↔ A3 LEAD" in s1,
       "W43 keep b) 새 이름으로 저장 after the reopen: no name asked, no request, the same stop (%r %r %r %r)" % (q1, p1, st["reqs"], s1[:100]))
    ok(not errs, "W43 keep b) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ c) 이어서 after the reopen
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    c["mute"] = ()
    page, errs, reqs = reopen(ctx, page, st)
    sheet1(page)
    k = len(fs_puts(st))
    tap(page, "#frr-pn [data-a='swgo']")
    line = ended(page)
    rec = held(page)
    ok("30개 가운데 30개 맞음" in line and len(fs_puts(st)) - k == 1 and boxed(page) == [] and rec is None,
       "W43 keep c) 이어서 after the reopen: the key left goes out (1 PUT), 30 of 30, the box and the record gone (%r %r %r)" % (line[:80], fs_puts(st)[k:], rec and rec.get("note")))
    st["answers"] = [True]
    q, p, s = press(page, st)
    ok(len(q) == 1 and "멈춘" not in q[0] and "이전 접속" not in q[0] and p == ["saveRig"] and "저장함" in s,
       "W43 keep c) 저장 then asks as usual and saves once (%r %r %r)" % (q, p, s[:60]))
    ok(not errs, "W43 keep c) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ d) 지금대로 after the reopen
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    page, errs, reqs = reopen(ctx, page, st)
    sheet1(page)
    n0 = len(st["log"])
    st["answers"] = [True]
    got = tap(page, "#frr-pn [data-a='swkeep']")
    until(page, lambda: boxed(page) == [] and held(page) is None)
    page.wait_for_timeout(150)
    ok(got and boxed(page) == [] and held(page) is None and len(st["log"]) == n0,
       "W43 keep d) 지금대로 after the reopen: the box and the record gone, no request (%r %r)" % (got, st["log"][n0:]))
    ok(not errs, "W43 keep d) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ e) the unit loaded the rig again: nothing left
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    st["fs"]["props"].update(dev_you()["fs"]["props"])
    page, errs, reqs = reopen(ctx, page, st)
    s0 = said(page)
    sheet1(page)
    b, rec = boxed(page), held(page)
    st["answers"] = [False]
    q, p, s = press(page, st)
    ok(b == [] and "이전 접속" not in s0 and rec is None and len(q) == 1 and "멈춘" not in q[0] and "이전 접속" not in q[0] and not p,
       "W43 keep e) every key back at its value from before: no box, no words, the record gone, 저장 asks as usual (%r %r %r %r)" % (b, s0[:80], rec and rec.get("rig"), q))
    ok(not errs, "W43 keep e) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ f) another rig on the unit: the record is left alone
    st = dev_you(names=["CLEAN-01", "YOU", "TST-YOU", "TST-OTHER"])
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    st["rigs"]["loadedName"] = "TST-OTHER"
    page, errs, reqs = reopen(ctx, page, st)
    s0 = said(page)
    sheet1(page)
    b = boxed(page)
    st["answers"] = [False]
    q, p, s = press(page, st)
    rec = held(page)
    ok("TST-OTHER" in page.locator("#frr-rn").inner_text() and b == [] and "이전 접속" not in s0 and len(q) == 1 and "멈춘" not in q[0] and not p,
       "W43 keep f) TST-OTHER on the unit: no box, no words, 저장 asks as usual (%r %r %r)" % (b, s0[:80], q))
    ok(bool(rec) and rec["rig"].get("loadedName") == "TST-YOU" and len((rec.get("sw") or {}).get("items", [])) == 30,
       "W43 keep f) the TST-YOU record stays (%r)" % (rec and rec.get("rig")))
    ok(not errs, "W43 keep f) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ g) a tampered record
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    swap(page)
    bent = page.evaluate("""(k) => { const r = JSON.parse(localStorage.getItem(k) || 'null'); if (!r || !r.sw) return false;
      r.sw.items[0].key = 'UserFootSwitchText1'; localStorage.setItem(k, JSON.stringify(r)); return true; }""", KEY)
    w0 = len(dev_writes(st))
    page, errs, reqs = reopen(ctx, page, st)
    s0 = said(page)
    sheet1(page)
    b, rec = boxed(page), held(page)
    ok(bent and b == [] and "이전 접속" not in s0 and rec is None and len(dev_writes(st)) == w0,
       "W43 keep g) a record with a key outside the scene keys: not taken, removed, nothing sent (%r %r %r)" % (bent, b, rec and rec.get("rig")))
    ok(not errs, "W43 keep g) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ h) one cell read back different
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (1,)
    page.locator("#frr [data-cell='1:8']").click()
    until(page, lambda: not busy(page) and "Graphic EQ" in stx(page))
    quiet(page, st)
    rec = held(page)
    page, errs, reqs = reopen(ctx, page, st)
    s0 = said(page)
    q1, p1, s1 = press(page, st)
    st["answers"] = [False]
    q2, p2, s2 = press(page, st)
    ok(bool(rec) and rec.get("sw") is None and [(x.get("key"), x.get("v")) for x in rec.get("hd") or []] == [("Scene1_7_Mode", 1)] and shape(rec),
       "W43 keep h) A1 8 Graphic EQ 켬 not taken: the key is kept with the value sent (%r)" % (rec and rec.get("hd")))
    ok(LEFT in s0 and not q1 and not p1 and "저장 안 함 · Scene 값 확인 안 됨: A1 8 Graphic EQ 켬 보냄, 읽음 끔" in s1,
       "W43 keep h) reopened: the first 저장 stops and names the key (%r %r %r)" % (s0[:80], q1, s1[:120]))
    ok(len(q2) == 1 and "확인 안 된 Scene 값은 기기 값으로 저장: A1 8 Graphic EQ 켬 보냄, 읽음 끔" in q2[0] and not p2,
       "W43 keep h) the next 저장 asks with the key named (%r)" % q2)
    ok(not errs, "W43 keep h) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ i) a note alone, 표식 지우기
    st = dev_you()
    note = "옮긴 뒤 대조 안 됨: 값 1개 다름"
    c, ctx, page, errs = opened(st, seed={"v": 1, "at": 0, "rig": {"loadedName": "TST-YOU", "loadedID": 7}, "sw": None, "hd": [], "note": note})
    s0 = said(page)
    q1, p1, s1 = press(page, st)
    rmenu(page)
    sec = page.locator("#frr-pn #frr-left")
    t = sec.inner_text() if sec.count() else ""
    seen.append(t)
    n0 = len(st["log"])
    got = tap(page, "#frr-pn [data-a='leftrm']")
    until(page, lambda: page.locator("#frr-pn #frr-left").count() == 0 and held(page) is None)
    page.wait_for_timeout(150)
    gone, rec, n1, s9 = page.locator("#frr-pn #frr-left").count() == 0, held(page), len(st["log"]), said(page)
    st["answers"] = [False]
    q2, p2, s2 = press(page, st)
    ok(LEFT in s0 and not q1 and not p1 and st["reqs"] == 0 and "저장 안 함 · 이전 접속에서 남은 것: " + note + " · 기기에서 확인 · 이대로 저장하려면 저장 한 번 더" in s1,
       "W43 keep i) a note from the page before: the first 저장 asks nothing and names it (%r %r %r)" % (s0[:80], q1, s1[:140]))
    ok("이전 접속" in t and "끝나지 않은 것" in t and note in t and "표식 지우기" in t and "글만 지움 · 기기 값은 그대로" in t,
       "W43 keep i) the menu has the section with the note and 표식 지우기 (%r)" % t)
    ok(got and gone and rec is None and n1 == n0 and "이전 접속 표식 지움" in s9,
       "W43 keep i) 표식 지우기: the section and the record gone, no request (%r %r %r %r)" % (got, gone, st["log"][n0:n1], s9[:60]))
    ok(len(q2) == 1 and "이전 접속" not in q2[0] and not p2, "W43 keep i) then 저장 asks as usual (%r)" % q2)
    ok(not errs, "W43 keep i) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ j) 연결 표시
    def ver(page):
        rmenu(page)
        page.wait_for_selector("#frr-pn .ver", timeout=5000)
        v = page.locator("#frr-pn .ver").inner_text()
        rclose(page)
        return v
    st = dev_you()
    st["status"] = 403
    ctx = browser.new_context(**kw)
    mock_dev(ctx, st)
    page, errs = remote_open(ctx, wait=False)
    until(page, lambda: "꺼져 있음" in stx(page))
    v0 = ver(page)
    st["status"] = 200
    rclose(page, "[data-a='reload']")
    page.wait_for_selector("#frr [data-slot='14']", timeout=5000)
    quiet(page, st)
    v1 = ver(page)
    st["fail_get"] = "API/Rigs"
    rclose(page, "[data-a='reload']")
    until(page, lambda: "다시 읽기" in page.locator("#frr-chip").inner_text())
    quiet(page, st)
    v2 = ver(page)
    st["fail_get"] = None
    st["blank"] = {"/Evil/API/Rigs": "{}"}
    rclose(page, "[data-a='reload']")
    until(page, lambda: "Rig 이름" in stx(page))
    quiet(page, st)
    v3 = ver(page)
    seen.extend([v0, v1, v2, v3])
    ok("연결 확인 안 됨" in v0 and "연결됨" not in v0, "W43 keep j) 403 before any read worked: the menu's line says 연결 확인 안 됨 (%r)" % v0)
    ok("연결됨" in v1 and "ms" in v1 and "연결 확인 안 됨" not in v1, "W43 keep j) after a read worked: 연결됨 <n>ms (%r)" % v1)
    ok("연결 확인 안 됨" in v2 and "연결됨" not in v2 and "연결 확인 안 됨" in v3 and "연결됨" not in v3,
       "W43 keep j) a failed read (stale) and a rig answer without a name: 연결 확인 안 됨 again (%r %r)" % (v2, v3))
    ok(not errs, "W43 keep j) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ k) storage refusing writes, then reads
    for init, what in (("Storage.prototype.setItem = function () { throw new DOMException('refused', 'QuotaExceededError'); };", "setItem throws"),
                       ("Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { throw new DOMException('denied', 'SecurityError'); } });", "localStorage throws")):
        st = dev_you()
        c, ctx, page, errs = opened(st, init=init)
        c["mute"] = (2,)
        line = swap(page)
        b = boxed(page)
        q1, p1, s1 = press(page, st)
        ok("30개 가운데 29개 맞음" in line and acts(b) == ["swgo", "swback", "swkeep"] and not q1 and not p1 and "저장 안 함 · 멈춘 자리 바꾸기" in s1,
           "W43 keep k) %s: the swap, its box and the save stop work as without storage (%r %r %r)" % (what, line[:60], b, s1[:60]))
        ok(not errs, "W43 keep k) %s: page errors: %s" % (what, errs[:3]))
        ctx.close()

    # ================================================================ l) closed in the middle of a swap
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["hold"] = c["n"] + 3
    sheet1(page, "[data-a='scswap'][data-v='3']")
    page.locator("#frr-pn [data-a='scswap'][data-v='3']").click()
    until(page, lambda: c["held"])
    page.wait_for_timeout(150)
    rec0 = held(page)
    w0 = len(dev_writes(st))
    page, errs, reqs = reopen(ctx, page, st)
    s0 = said(page)
    q1, p1, s1 = press(page, st)
    rmenu(page)
    t = page.locator("#frr-pn #frr-left").inner_text() if page.locator("#frr-pn #frr-left").count() else ""
    got = tap(page, "#frr-pn [data-a='leftrm']")
    until(page, lambda: held(page) is None)
    ok(bool(rec0) and rec0.get("job") == "A1 CLEAN ↔ A3 LEAD 자리 바꾸기" and shape(rec0),
       "W43 keep l) while the swap is on the way the record names it (%r)" % rec0)
    ok(LEFT in s0 and not q1 and not p1 and "저장 안 함 · 이전 접속에서 남은 것: 보내던 중 닫힘: A1 CLEAN ↔ A3 LEAD 자리 바꾸기 · 기기 값 확인" in s1 and len(dev_writes(st)) == w0,
       "W43 keep l) closed on the 3rd key, reopened: the first 저장 stops with the note, the reopen sent nothing (%r %r %r)" % (s0[:80], q1, s1[:140]))
    ok("보내던 중 닫힘" in t and got and held(page) is None and page.locator("#frr-pn #frr-left").count() == 0,
       "W43 keep l) the menu names it and 표식 지우기 clears it (%r %r)" % (t[:80], got))
    ok(not errs, "W43 keep l) page errors: %s" % errs[:3])
    ctx.close()

    # ================================================================ m) v0.25.2 merge (swap + keep): the stopped swap's
    # fingerprint (SW.pend.chk) goes through the record: slot 3 changed on the unit while the page was closed, 이어서 sends nothing
    st = dev_you()
    c, ctx, page, errs = opened(st)
    c["mute"] = (2,)
    line = swap(page)
    page.close()
    st["chain"][2] = 11
    dev_make(st, 3)
    w0 = len(dev_writes(st))
    page, errs2 = remote_open(ctx)
    ask(page, st)
    quiet(page, st)
    sheet1(page)
    b = boxed(page)
    tap(page, "#frr-pn [data-a='swgo']")
    page.wait_for_timeout(400)
    until(page, lambda: not busy(page))
    s1 = said(page)
    ok("30개 가운데 29개 맞음" in line and "swgo" in acts(b) and len(dev_writes(st)) == w0 and "3번 칸의 블록이 바뀜" in s1,
       "W43 keep m) the swap's slot check survives the reopen: 3 changed while closed, 이어서 sends nothing and says why (%r %r %r)" % (b, dev_writes(st)[w0:], s1[:160]))
    ok(not errs and not errs2, "W43 keep m) page errors: %s %s" % (errs[:3], errs2[:3]))
    ctx.close()

    bad = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(seen and not bad, "W43 keep no banned word or em dash in the lines, questions and menu (%r)" % bad[:3])


def w44_dev(browser, kw):
    """v0.26.0 dev (plan v0.26.0 A and dev): the 기기 tab shows the connection, the device and its firmware, the remote's
    version and address, the manual and 리모컨 닫기. API 확인 (read only) asks, one request at a time, object-meta of
    the 30 paths of A and subtree of 3 (33 GETs; never object-properties, never a write) and writes a report of names
    and types only (no value), with the /api/v1 addresses this page called before and the load line; a summary line;
    보고서 복사 (the Clipboard API, else the box selected and the old copy); 멈춤; a stop on 403 or three lost answers;
    nothing while a write is on the way; the report stays through 다시 읽기 and a tab change; nothing sideways at 320,
    375 and 390 px, buttons 44 px."""
    import urllib.parse as up
    SH = "document.getElementById('__flexrig_remote').shadowRoot"
    ROUTE = re.compile(r"^http://headrushflexprime\.local/")
    BAN = re.compile("꼭|바로|따로|보통|—")
    CHK = ["/Evil/Gui", "/Evil/API", "/Evil/API/Rigs", "/Evil/API/Blocks", "/Evil/API/Setlists", "/Evil/API/Setlist", "/Evil/API/Tuner",
           "/Evil/API/Looper", "/Evil/API/Settings", "/Evil/API/GlobalSettings", "/Evil/API/Presets", "/Evil/Engine", "/Evil/Engine/Patch",
           "/Evil/Engine/Patch/Chain", "/Evil/Engine/Patch/Rig", "/Evil/Engine/Patch/Tempo", "/Evil/Engine/FootSwitch", "/Evil/Engine/Pedal1",
           "/Evil/Engine/Pedal2", "/Evil/Engine/Tuner", "/Evil/Engine/Looper", "/Evil/Engine/Metronome", "/Evil/Engine/Tempo", "/Evil/Engine/Setlist",
           "/Evil/Engine/Global", "/Evil/Engine/GlobalEQ", "/Evil/Engine/Settings", "/Evil/Engine/Input", "/Evil/Engine/Output", "/Evil/Gui/Tuner"]
    CHT = ["/Evil/API", "/Evil/Gui", "/Evil/Engine"]
    WANT = [("GET", "/api/v1/object-meta" + p, None) for p in CHK] + [("GET", "/api/v1/subtree" + p, None) for p in CHT]
    RV = re.search(r"var RV = '([^']+)'", open(REMOTE_FILE, encoding="utf-8").read()).group(1)
    TREE = {"Rigs": {"RigNames": ["secret-rig"], "loadedName": "YOU"}, "Setlists": {"Names": ["gig"], "Ids": ["1"]}, "Count": 2}
    seen = []

    def state(rig="YOU"):
        st = dev_you(rig)
        st["extra"] = {"/Evil/Engine/Tuner": {"meta": {"type": "object", "properties": {"Active": {"type": "boolean"}, "Reference": {"type": "number", "minimum": 430, "maximum": 450},
                                                                                         "Note": {"type": "string", "readOnly": True}}},
                                              "props": {"Active": False, "Reference": 440, "Note": "E"}}}
        st["meta"] = {"/Evil/API/Rigs": {"type": "object", "properties": {"loadedName": {"type": "string"}, "RigNames": {"type": "array"}},
                                         "methods": {"loadRigConfirm": {"arguments": [{"type": "string"}]}}}}
        st["tree"] = {"/Evil/API": json.loads(json.dumps(TREE))}
        return st

    def until(page, fn, n=160):
        for _ in range(n):
            try:
                if fn():
                    return True
            except Exception:
                pass
            page.wait_for_timeout(50)
        try:
            return bool(fn())
        except Exception:
            return False

    def quiet(page, st, ms=400):
        """until no request came for ms (polled every 50 ms, at most 6 s)"""
        n, t = len(st["log"]), 0
        for _ in range(120):
            page.wait_for_timeout(50)
            if len(st["log"]) != n:
                n, t = len(st["log"]), 0
            else:
                t += 50
                if t >= ms:
                    return

    def is_chk(r):
        p = up.unquote(up.urlsplit(r.request.url).path)
        return p.startswith("/api/v1/object-meta/") or p.startswith("/api/v1/subtree/")

    def opened(st, size=None, hook=None, tab="dev"):
        k = dict(kw)
        if size:
            k["viewport"] = {"width": size[0], "height": size[1]}
        ctx = browser.new_context(**k)
        mock_dev(ctx, st)
        if hook:
            ctx.route(ROUTE, lambda r: hook(r) or st["_handle"](r))
        page, errs = remote_open(ctx, tab=tab)
        quiet(page, st)
        return ctx, page, errs

    def pane(page):
        return page.evaluate("""() => { const r = %s, p = r && r.getElementById('frr-t-dev'); if (!p) return null;
          const t = e => e ? e.textContent : null, ta = r.getElementById('frr-rep');
          return { rows: Array.from(p.querySelectorAll('.row')).map(x => [t(x.querySelector('b')), t(x.querySelector('span'))]),
            acts: Array.from(p.querySelectorAll('[data-a]')).map(b => b.getAttribute('data-a') + ':' + b.textContent.trim()),
            run: t(p.querySelector('#frr-ck p[role=status]')), cks: t(r.getElementById('frr-cks')), ckm: t(r.getElementById('frr-ckm')),
            rep: ta ? ta.value : null, ro: ta ? ta.readOnly : null, hidden: p.hidden, hint: Array.from(p.querySelectorAll('.hint')).map(t),
            link: Array.from(p.querySelectorAll('a')).map(a => [a.textContent, a.getAttribute('href'), a.getAttribute('target')]) }; }""" % SH)

    def tap(page, a):
        l = page.locator("#frr-t-dev [data-a='%s']" % a)
        if l.count():
            l.first.click()

    def ended(page):
        return until(page, lambda: page.locator("#frr-rep").count() == 1 and page.locator("#frr-t-dev [data-a='apistop']").count() == 0
                     and page.locator("#frr-t-dev [data-a='apichk']").count() == 1, 240)

    def check(page, st):
        """API 확인 tapped once: the requests it made, the report and the pane after it ended"""
        n0 = len(st["log"])
        tap(page, "apichk")
        ended(page)
        page.wait_for_timeout(300)
        p = pane(page)
        seen.extend([p["cks"] or "", p["ckm"] or ""] + p["hint"])
        return st["log"][n0:], (p["rep"] or "").split("\n"), p

    def sel(page):
        return page.evaluate("() => { const r = %s, t = r.getElementById('frr-rep'); return t ? [t.selectionStart, t.selectionEnd, t.value.length, r.activeElement === t] : null; }" % SH)

    # a) the rows: connection, device and firmware, the remote's version and address; the check, the manual, 리모컨 닫기
    st = state()
    ctx, page, errs = opened(st)
    p = pane(page)
    ok(p is not None and page.locator("#frr-t-dev [data-a='apichk']").count() == 1,
       "W44 dev a) the 기기 tab has API 확인 (%r)" % (p and p["acts"]))
    rows = p["rows"] if p else []
    ok(len(rows) == 3 and rows[0][0] == "연결" and re.match(r"^연결됨 \d+ms$", rows[0][1] or "") and rows[1] == ["기기", "FLEX PRIME · 펌웨어 5.2.0.2a405ee"]
       and rows[2] == ["리모컨", "판 " + RV + " · 주소 /api/v1"],
       "W44 dev a) rows 연결됨 <n>ms · FLEX PRIME · 펌웨어 5.2.0.2a405ee · 판 %s · 주소 /api/v1 (%r)" % (RV, rows))
    ok(p and p["acts"] == ["apichk:API 확인", "close:리모컨 닫기"] and p["link"] == [["리모컨 매뉴얼", "https://kshc11-art.github.io/investing/#remote", "_blank"]]
       and "기기에 무엇이 있는지 읽기만 함 · 값은 담지 않고 이름과 종류만 · 끝나면 보고서 복사 → 대화에 붙여넣기 · 공식 편집기 위에서 돌리면 편집기가 부른 주소도 담김" in p["hint"]
       and p["rep"] is None and not p["cks"],
       "W44 dev a) before a check: API 확인, the hint, the manual link, 리모컨 닫기, no report (%r)" % (p and [p["acts"], p["link"], p["hint"]]))

    # b) API 확인: exactly 33 GETs, the 30 object-meta in A's order, then subtree of /Evil/API, /Evil/Gui, /Evil/Engine
    # (the page itself called five addresses first, as the official editor would: the report names the two that are not
    # the remote's own reads or blocks)
    page.evaluate("() => Promise.all(['/api/v1/object-properties/Evil/Engine/Looper?x=1', '/api/v1/object-properties/Evil/Engine/Looper', '/api/v1/object-properties/Evil/Gui', '/api/v1/object-properties/Evil/Engine/Patch/Amp', '/api/v1/object-properties/Evil/Engine/Patch/Rig'].map(u => fetch(u).then(r => r.text())))")
    quiet(page, st)
    got, rep, p = check(page, st)
    ok(got == WANT, "W44 dev b) 33 GETs in the plan's order, no PUT, no POST, no object-properties (%d: %r)" % (len(got), [g for g in got if g not in WANT][:3] or got[len(WANT):][:3]))
    ok(not [g for g in got if g[0] != "GET" or "object-properties" in g[1]], "W44 dev b) nothing but GET object-meta and subtree (%r)" % got[:3])

    # c) the report: the lines of the extra Tuner, a 404, the methods of the Rigs meta, the subtree names, the sum, the load line
    n = len(json.dumps(TREE, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))
    want = ["M 200 /Evil/Engine/Tuner | top type,properties | props 3: Active:b, Reference:n, Note:sr",
            "M 404 /Evil/Engine/Looper",
            'M 200 /Evil/API/Rigs | top type,properties,methods | props 2: loadedName:s, RigNames:a | methods 1: loadRigConfirm({"arguments":[{"type":"string"}]})',
            "T 200 /Evil/API | %dB | Rigs{2: RigNames,loadedName} Setlists{2: Names,Ids} | keys 1" % n,
            "T 404 /Evil/Gui"]
    ok(all(w in rep for w in want), "W44 dev c) report lines %r" % [w for w in want if w not in rep])
    ok(len(rep) > 2 and re.match(r"^FLEXRIG-API 1 \| remote %s \| fw 5\.2\.0\.2a405ee \| page /api/v1 \| \d{4}-\d\d-\d\d$" % re.escape(RV), rep[0])
       and rep[1] == "sum | req 33 | 200 7 | 404 26 | other 0" and rep[-1] == "L form - | ok 0 | 504 id 0 name 0",  # v0.26.0 merge: rig's VIEW.loadNote fills the L line (no load tried yet)
       "W44 dev c) first lines and the last (%r, %r, %r)" % (rep[:1], rep[1:2], rep[-1:]))
    ok([x.split(" ")[2] for x in rep if x.startswith("M ")] == CHK and [x.split(" ")[2] for x in rep if x.startswith("T ")] == CHT
       and len(rep) == 2 + 33 + 2 and rep[-2].startswith("E 2: ")
       and sorted(rep[-2][5:].split(", ")) == ["/api/v1/object-properties/Evil/Engine/Looper", "/api/v1/object-properties/Evil/Engine/Patch/Rig"],
       "W44 dev c) one line per path in order; E: the addresses the page called that are not the remote's own (its reads, blocks), before the load line (%r)" % rep[-2:])
    ok(p["cks"] == "33건 · 있음 7 · 없음 26 · 그 밖 0" and p["ro"] is True and "apicopy:보고서 복사" in p["acts"] and p["acts"][0] == "apichk:API 확인",
       "W44 dev c) the summary %r, the box read only, 보고서 복사, API 확인 back (%r)" % (p["cks"], p["acts"]))
    # d) names and types only: no rig name, setlist name, device name or value
    txt = "\n".join(rep)
    ok(not [w for w in ("secret-rig", "gig", "CLEAN-01", "TST-YOU", "FLEX PRIME", "440", "Sustain") if w in txt] and len(txt) <= 16000,
       "W44 dev d) the report holds no value (%r)" % [w for w in ("secret-rig", "gig", "CLEAN-01", "TST-YOU", "FLEX PRIME", "440", "Sustain") if w in txt])

    # i) the report stays through 다시 읽기 and a tab change (the same box, the same text)
    page.evaluate("() => { %s.getElementById('frr-rep').__mark = 1; }" % SH)
    n0 = len(st["log"])
    page.locator("#frr [data-a='reload']").click()
    until(page, lambda: len(st["log"]) >= n0 + 4)
    quiet(page, st)
    p1 = pane(page)
    rtab(page, "edit")
    page.wait_for_timeout(150)
    rtab(page, "dev")
    page.wait_for_timeout(150)
    p2 = pane(page)
    mark = page.evaluate("() => { const t = %s.getElementById('frr-rep'); return !!(t && t.__mark); }" % SH)
    ok(len(st["log"]) > n0 + 3 and p1["rep"] == txt and p2["rep"] == txt and p2["cks"] == p["cks"] and mark and not p2["hidden"] and p1["rows"][0][1].startswith("연결됨"),
       "W44 dev i) the report and its summary stay through 다시 읽기 and 편집 → 기기 (same box %r, %d requests)" % (mark, len(st["log"]) - n0))

    # e) 보고서 복사: the Clipboard API; refused or missing: the box focused and selected, the old copy tried
    page.evaluate("() => Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {writeText: t => { window.__clip = t; return Promise.resolve(); }}})")
    n0 = len(st["log"])
    tap(page, "apicopy")
    until(page, lambda: pane(page)["ckm"] == "복사함 · 대화에 붙여넣기")
    clip = page.evaluate("() => window.__clip")
    ok(clip == txt and pane(page)["ckm"] == "복사함 · 대화에 붙여넣기" and len(st["log"]) == n0,
       "W44 dev e) 보고서 복사: the clipboard holds the box's text, 복사함 · 대화에 붙여넣기, no request (%r)" % pane(page)["ckm"])
    for name, js, ex in (("refused", "{configurable: true, value: {writeText: () => Promise.reject(new Error('no'))}}", "false"),
                         ("no API", "{configurable: true, value: undefined}", "false"),
                         ("no API, the old copy works", "{configurable: true, value: undefined}", "true")):
        page.evaluate("""() => { const r = %s, t = r.getElementById('frr-rep'), m = r.getElementById('frr-ckm'); m.textContent = ''; t.setSelectionRange(0, 0); t.blur();
          window.__ex = []; Object.defineProperty(navigator, 'clipboard', %s);
          document.execCommand = c => { window.__ex.push([c, t.selectionStart, t.selectionEnd]); return %s; }; }""" % (SH, js, ex))
        tap(page, "apicopy")
        until(page, lambda: pane(page)["ckm"])
        page.wait_for_timeout(100)
        m, s, x = pane(page)["ckm"], sel(page), page.evaluate("() => window.__ex")
        seen.append(m)
        if ex == "false":
            ok(m == "복사 못 함 · 글자를 길게 눌러 복사" and s == [0, len(txt), len(txt), True] and x == [["copy", 0, len(txt)]],
               "W44 dev e) %s: 복사 못 함 · 글자를 길게 눌러 복사, the box focused and its text selected (%r, %r, %r)" % (name, m, s, x))
        else:
            ok(m == "복사함 · 대화에 붙여넣기" and x == [["copy", 0, len(txt)]], "W44 dev e) %s: 복사함 by the old copy of the selected text (%r, %r)" % (name, m, x))
    ok(len(st["log"]) == n0, "W44 dev e) copying sends nothing (%r)" % st["log"][n0:][:3])
    ok(not errs, "W44 dev a~e, i) no page errors: %s" % errs[:3])
    ctx.close()

    # f) 멈춤: the second request held (멈춤 is there), then the sixth (none goes out while it waits: one at a time, and
    # 멈춤 is the same button), 멈춤, the sixth answered: no seventh
    st = state()
    c = {"n": 0, "hold": (), "held": [], "lost": False}

    def hook(r):
        if not is_chk(r):
            return None
        c["n"] += 1
        if c["lost"]:
            st["log"].append(("GET", up.unquote(up.urlsplit(r.request.url).path), None))
            r.abort("failed")
            return True
        if c["n"] in c["hold"]:
            c["held"].append(r)
            return True
        return None
    ctx, page, errs = opened(st, hook=hook)
    c["n"], c["hold"] = 0, (2, 6)
    n0 = len(st["log"])
    tap(page, "apichk")
    until(page, lambda: c["held"])
    stop = page.locator("#frr-t-dev [data-a='apistop']")
    page.evaluate("() => { const b = %s.querySelector(\"#frr-t-dev [data-a='apistop']\"); if (b) b.__mark = 1; }" % SH)
    r2 = pane(page)["run"]
    st["_handle"](c["held"].pop())
    until(page, lambda: c["held"])
    page.wait_for_timeout(400)
    mid = st["log"][n0:]
    p = pane(page)
    h = stop.bounding_box() if stop.count() else None
    same = page.evaluate("() => { const b = %s.querySelector(\"#frr-t-dev [data-a='apistop']\"); return !!(b && b.__mark); }" % SH)
    ok(r2 == "확인 중 2/33" and len(c["held"]) == 1 and mid == WANT[:5] and p["run"] == "확인 중 6/33" and stop.count() == 1 and stop.inner_text() == "멈춤" and h and h["height"] >= 44
       and same and page.locator("#frr-t-dev [data-a='apichk']").count() == 0,
       "W44 dev f) while the sixth waits: five answered, none after it, %r then %r, the same 멈춤 button (%r, %r, %r)" % (r2, p["run"], len(mid), same, h))
    stop.click()
    page.wait_for_timeout(200)
    r3, off = pane(page)["run"], stop.is_disabled()
    ok(r3 == "확인 중 6/33 · 멈추는 중" and off and len(st["log"]) == n0 + 5, "W44 dev f) 멈춤 pressed: %r, 멈춤 off, nothing more sent" % r3)
    seen.append(r3 or "")
    for r in c["held"]:
        st["_handle"](r)
    ended(page)
    page.wait_for_timeout(1000)
    got = st["log"][n0:]
    p = pane(page)
    rep = (p["rep"] or "").split("\n")
    seen.extend([p["cks"] or "", p["run"] or ""])
    ok(got == WANT[:6] and len(rep) > 1 and rep[1].endswith("| stopped 6/33 user") and rep[1].startswith("sum | req 6 |")
       and (p["cks"] or "").startswith("6/33건에서 멈춤 · 있음 ") and len([x for x in rep if x.startswith("M ")]) == 6,
       "W44 dev f) 멈춤: the sixth answered, no seventh after 1 s, %r, %r" % (rep[1:2], p["cks"]))

    # g) three lost answers in a row: it stops, 기기에 연결 안 됨
    c["n"], c["hold"], c["held"], c["lost"] = 0, (), [], True
    n0 = len(st["log"])
    tap(page, "apichk")
    ended(page)
    page.wait_for_timeout(400)
    got, p = st["log"][n0:], pane(page)
    rep = (p["rep"] or "").split("\n")
    seen.append(p["ckm"] or "")
    ok(got == WANT[:3] and len(rep) > 1 and rep[1] == "sum | req 3 | 200 0 | 404 0 | other 3 | stopped 3/33 0" and "기기에 연결 안 됨" in (p["ckm"] or "")
       and "M 0 /Evil/Gui" in rep,
       "W44 dev g) three lost answers: 3 requests, %r, %r" % (rep[1:2], p["ckm"]))
    c["lost"] = False
    ok(not errs, "W44 dev f, g) no page errors: %s" % errs[:3])
    ctx.close()

    # g) 403 (HeadRush Remote off): one request, the words of the remote's failure line, the status line as it was
    st = state()
    ctx, page, errs = opened(st)
    stx = page.evaluate("() => %s.getElementById('frr-st').textContent" % SH)
    st["status"] = 403
    n0 = len(st["log"])
    tap(page, "apichk")
    ended(page)
    page.wait_for_timeout(400)
    got, p = st["log"][n0:], pane(page)
    rep = (p["rep"] or "").split("\n")
    seen.append(p["ckm"] or "")
    st["status"] = 200
    ok(got == WANT[:1] and "HeadRush Remote가 꺼져 있음" in (p["ckm"] or "") and len(rep) > 1 and rep[1].endswith("| stopped 1/33 403")
       and page.evaluate("() => %s.getElementById('frr-st').textContent" % SH) == stx,
       "W44 dev g) 403: one request, %r, %r, the status line kept" % (p["ckm"], rep[1:2]))
    ok(not errs, "W44 dev g) 403 no page errors: %s" % errs[:3])
    ctx.close()

    # d) a device that answers values where names would go: a tree keyed by rig name, choices and a default in a method's
    # schema, a rig name in an address the page called: rig and device names are '~', other values their type letter
    st = state()
    st["meta"]["/Evil/API/Rigs"]["methods"]["loadRigConfirm"] = {"arguments": [{"type": "string", "x-options": {"strings": ["CLEAN-01", "YOU", "TST-YOU"]}, "default": "YOU", "minimum": 0}]}
    st["tree"]["/Evil/Engine"] = {"Rigs": {"CLEAN-01": {"Gain": 1}, "YOU": {}, "TST-YOU": {}}, "Patch": {"Amp": {"Gain": 0.5}}, "Name": "FLEX PRIME"}
    ctx, page, errs = opened(st)
    page.evaluate("() => fetch('/api/v1/object-properties/Evil/Rigs/TST-YOU').then(r => r.text())")
    quiet(page, st)
    got, rep, p = check(page, st)
    txt = "\n".join(rep)
    js = json.dumps({"arguments": [{"type": "string", "x-options": {"strings": ["s", "s", "s"]}, "default": "s", "minimum": "n"}]}, separators=(",", ":"))[:80]
    n = len(json.dumps(st["tree"]["/Evil/Engine"], separators=(",", ":"), ensure_ascii=False).encode("utf-8"))
    want = ["M 200 /Evil/API/Rigs | top type,properties,methods | props 2: loadedName:s, RigNames:a | methods 1: loadRigConfirm(%s)" % js,
            "T 200 /Evil/Engine | %dB | Rigs{3: ~,~,~} Patch{1: Amp} | keys 1" % n, "E 1: /api/v1/object-properties/Evil/Rigs/~"]
    ok(got == WANT and all(w in rep for w in want) and rep[1] == "sum | req 33 | 200 8 | 404 25 | other 0",
       "W44 dev d) values where names go are not written: %r" % [w for w in want if w not in rep])
    ok(not [w for w in ("CLEAN-01", "TST-YOU", "YOU(", "{YOU", "FLEX PRIME", "PRIME", "0.5") if w in txt], "W44 dev d) no rig name, device name or value (%r)" % [w for w in ("CLEAN-01", "TST-YOU", "YOU(", "{YOU", "FLEX PRIME", "PRIME", "0.5") if w in txt])
    ok(not errs, "W44 dev d) no page errors: %s" % errs[:3])
    ctx.close()

    # h) a write on the way (TST-YOU: a model change held, 저장 waiting for it): API 확인 sends nothing and says so
    st = state("TST-YOU")
    ctx, page, errs = opened(st, tab="edit")
    rslot(page, 4)
    page.wait_for_selector("#frr [data-k='Type'] select", timeout=5000)
    st["hold_put"] = True
    page.locator("#frr [data-k='Type'] select").select_option("2")
    until(page, lambda: st.get("held"))
    page.once("dialog", lambda d: d.accept())
    page.locator("#frr [data-a='save']").click()
    page.wait_for_timeout(300)
    rtab(page, "dev")
    page.wait_for_timeout(150)
    n0 = len(st["log"])
    tap(page, "apichk")
    page.wait_for_timeout(500)
    p = pane(page)
    seen.append(p["ckm"] or "")
    ok(st.get("held") and len(st["log"]) == n0 and p["ckm"] == "보내는 중 · 끝난 뒤 API 확인" and p["rep"] is None,
       "W44 dev h) a write on the way: API 확인 sends nothing, %r (%r)" % (p["ckm"], st["log"][n0:][:3]))
    held = st.pop("held", [])
    st["hold_put"] = False
    for r in held:
        st["_handle"](r)
    quiet(page, st)
    ok(not errs, "W44 dev h) no page errors: %s" % errs[:3])
    ctx.close()

    # j) sizes: nothing sideways (the report scrolls inside its box), buttons and the link 44 px
    MEASURE = """() => { const r = %s, f = r.getElementById('frr'), s = r.querySelector('.scr'), p = r.getElementById('frr-t-dev'), t = r.getElementById('frr-rep');
      const b = Array.from(p.querySelectorAll('button, a')).filter(e => e.getBoundingClientRect().height > 0).map(e => { const x = e.getBoundingClientRect(); return [e.textContent.trim(), Math.round(x.width), Math.round(x.height)]; });
      return { wide: [document.documentElement.scrollWidth, innerWidth, f.scrollWidth, f.clientWidth, s.scrollWidth, s.clientWidth, p.scrollWidth, p.clientWidth],
        box: t ? [t.scrollWidth > t.clientWidth, Math.round(t.getBoundingClientRect().right) <= innerWidth, getComputedStyle(t).whiteSpace, parseFloat(getComputedStyle(t).fontSize)] : null, b: b }; }""" % SH
    for size in ((320, 568), (375, 667), (390, 844)):
        w = "%dx%d" % size
        st = state()
        ctx, page, errs = opened(st, size)
        check(page, st)
        o = page.evaluate(MEASURE)
        ok(o["wide"][0] <= o["wide"][1] and o["wide"][2] <= o["wide"][3] and o["wide"][4] <= o["wide"][5] and o["wide"][6] <= o["wide"][7],
           "W44 dev j) %s nothing sideways %r" % (w, o["wide"]))
        ok(o["box"] and o["box"][0] and o["box"][1] and o["box"][2] == "pre" and o["box"][3] == 12,
           "W44 dev j) %s the report scrolls inside its box, 12 px, white-space pre (%r)" % (w, o["box"]))
        ok(len(o["b"]) >= 4 and all(x[1] >= 44 and x[2] >= 44 for x in o["b"]), "W44 dev j) %s buttons and the link 44 px (%r)" % (w, o["b"]))
        ok(not errs, "W44 dev j) %s no page errors: %s" % (w, errs[:3]))
        ctx.close()

    bad = [BAN.findall(x) for x in seen if BAN.search(x)]
    ok(seen and not bad, "W44 dev no banned word or em dash in the lines (%r)" % bad[:3])


def w39_num(browser, kw):
    """v0.23.1 (GPT review round 2): the tone card's number format keeps the minus sign between -1 and 0 and prints
    it as the app's minus sign (a correlation of -0.5 read as 0.50 before)."""
    src = open(os.path.join(ROOT, "web", "app.js"), encoding="utf-8").read()
    m = re.search(r"^  function tcNum\(v, f0\) \{.*\}$", src, re.M)
    ok(m is not None, "W39 tcNum found in app.js")
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.goto("about:blank")
    got = page.evaluate("(s) => { const f = new Function(s + '; return tcNum;')(); return [f(-0.0079, 2), f(-0.25, 2), f(-0.6, 2), f(-1.2, 2), f(0.25, 2), f(-0.001, 2), f(null, 2)]; }", m.group(0) if m else "function tcNum(){}")
    ok(got == ["−0.01", "−0.25", "−0.60", "−1.20", "0.25", "0.00", "—"], "W39 tcNum signs: %r" % got)
    ctx.close()


def w39_labels(browser, kw):
    """v0.23.1 (GPT review P1-07): buttons that open the virtual Flex Prime say so, so they are not read as the real
    device (the phone remote is the real one)."""
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    page.goto(URL)
    page.wait_for_timeout(200)
    b = page.locator("#view a[href^='#dev']", has_text="기기에서 열기")
    ok(b.count() >= 1 and all(t.startswith("가상 기기") for t in b.all_inner_texts()), "W39 home: the virtual device button says 가상 기기 (%r)" % b.all_inner_texts())
    src = open(os.path.join(ROOT, "web", "index.html"), encoding="utf-8").read()
    ok(not re.search(r"[^상] 기기에서 열기|'>기기에서 열기|\+ ' 기기에서 열기", src), "W39 no plain '기기에서 열기' button text is left in the page")
    ctx.close()


REMOTE_URL = "http://headrushflexprime.local/api/v1"


def txt(page, sel):
    """inner text of the first match, '' when there is none (a missing element is a failed check, not a 30 s wait)"""
    loc = page.locator(sel)
    return loc.first.inner_text().strip() if loc.count() else ""


def w40_home(browser, kw):
    """v0.24.0 첫 화면 재구성 (21 doc 6.1, user: "뭐가 실제고 뭐가 단순 설명 매뉴얼인지 헷갈림"): the web app cannot read the
    unit, only the phone remote talks to it, and the home screen says so first; the work starts from six task tiles."""
    M = hw_items()
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_timeout(200)
    go(page, "#home")
    # the 실제 기기 card: the only real-device element on home
    card = page.locator("#view section[aria-labelledby=real-t]")
    ok(card.count() == 1 and card.locator("h3").inner_text().strip() == "실제 기기", "W40 home has one 실제 기기 card")
    ct = card.inner_text() if card.count() else ""
    ok("기기 조작은 리모컨에서만 · 이 앱은 기기 상태를 읽지 못함" in ct, "W40 the card says only the remote works the unit (%r)" % ct[:90])
    ok(card.locator('a[href="%s"]' % REMOTE_URL, has_text="리모컨 열기").count() == 1, "W40 리모컨 열기 opens the device address")
    # v0.25.0 review: 설정 방법 sits in the folded '연결이 안 돼요' (the row wrapped at 375 px, w40_fix)
    ok(card.locator('details.remhelp a[href="#remote"]', has_text="설정 방법").count() == 1, "W40 설정 방법 opens the remote setup page, from '연결이 안 돼요'")
    ok(page.locator('#view a[href^="http://headrushflexprime"]').count() == 1, "W40 one device link on home")
    ok("마지막 내가 확인: 없음" in ct, "W40 no 장비 상태 entry yet: 마지막 내가 확인: 없음 (%r)" % ct[:160])
    # v0.24.1 the home-screen icon note became the X window line that names the compass button (plan A2, w40_remote)
    # v0.25.0 the line shows on iPhone/iPad only (GPT review v0.4.0 UX, w40_gpt4); this run is a desktop browser
    ok("나침반" not in ct, "W40 no X window note off iPhone/iPad")
    pend = card.locator('a[href="#diag--checks"]')
    ok(pend.count() == 1 and pend.inner_text().strip() == "먼저 확인할 것 5", "W40 먼저 확인할 것 5 opens the checks (%r)" % pend.all_inner_texts())
    # six task tiles, two columns
    # v0.25.0 '설계 → 리모컨 반영' became '기기에서 현재 Rig 편집' (GPT review v0.4.0 UX)
    # v0.25.1 the tile names #tone's design part first: '곡 설계 · 비교 · 파일' (GPT review v0.5.0 UX, w42_find)
    T = [["톤 만들기", "곡 설계 · 비교 · 파일", "#tone"], ["연습", "TAB · 곡 구간", "#tab"], ["레슨", "이펙터 · 기타 이론", "#learn"],
         ["합주 준비", "음량 · 볼륨 페달", "#rig--LEMON--pedal"], ["가상 기기", "실습용 · 기기 아님", "#dev"], ["문제 해결", "저역 · 증상 · 점검", "#diag"]]
    got = page.evaluate("""() => Array.from(document.querySelectorAll('#view .goals a')).map(a => [(a.querySelector('.gt b') || {}).textContent,
        (a.querySelector('.gt span') || {}).textContent, a.getAttribute('href'), !!a.querySelector('svg')])""")
    ok([g[:3] for g in got] == T, "W40 six task tiles in order: %r" % [g[:3] for g in got])
    ok(got and all(g[3] for g in got), "W40 every tile has its icon")
    cols = page.evaluate("() => { const g = document.querySelector('#view .goals'); return g ? getComputedStyle(g).gridTemplateColumns.split(' ').length : 0; }")
    ok(cols == 2, "W40 tiles in two columns at 390 px (%d)" % cols)
    # each tile's line fits on one line at 390 px (no line ending in a lone '·'), and the first two rows sit above the
    # tab bar on the first screen (390 x 844)
    lines = page.evaluate("""() => Array.from(document.querySelectorAll('#view .goals .gt span')).map(s => {
        const r = document.createRange(); r.selectNodeContents(s); return new Set(Array.from(r.getClientRects()).map(x => Math.round(x.top))).size; })""")
    ok(lines and all(n == 1 for n in lines), "W40 tile lines are one line each at 390 px (%r)" % lines)
    page.evaluate("() => window.scrollTo(0, 0)")
    fold = page.evaluate("""() => { const t = document.querySelector('[data-tab="home"]').parentElement.getBoundingClientRect().top;
        return [t, Array.from(document.querySelectorAll('#view .goals a')).slice(0, 4).map(a => Math.round(a.getBoundingClientRect().bottom))]; }""")
    ok(fold[1] and max(fold[1]) <= fold[0], "W40 the first four task tiles are on the first screen above the tab bar (tab bar %r, tiles %r)" % (fold[0], fold[1]))
    # the old home blocks are gone
    old = ["#learn--tut--F01", "#dev--task--P01", "#dev--task--P08", "#dev--task--P06", "#dev--conn", "#send"]
    ok(not [h for h in old if page.locator('#view .goals a[href="%s"]' % h).count()], "W40 the 8 old tiles are gone")
    ok(page.locator("#view .gear").count() == 0 and page.locator("#view .cue").count() == 0, "W40 no gear nav, no 다음 단계 cue on home")
    vh = page.inner_html("#view")
    ok("빠른 설정" not in vh and "검증 표시" not in vh and "불러온 Rig" not in vh, "W40 no 빠른 설정, 검증 표시 or 불러온 Rig on home")
    # 최근 곡 (설계): the old hero with its picture, scenes, stage and virtual device buttons
    ok("최근 곡 (설계)" in page.inner_text("#view") and page.locator("#view .nowrig .chainv").count() == 1 and page.locator("#view .nowrig .scb a").count() >= 1,
       "W40 최근 곡 (설계) keeps the chain picture and the scene buttons")
    ok(page.locator('#view .nowrig a[href="#play--LEMON"]', has_text="연주 시작").count() == 1 and page.locator('#view .nowrig a[href="#dev--LEMON"]', has_text="가상 기기에서 열기").count() == 1,
       "W40 최근 곡 keeps 연주 시작 and 가상 기기에서 열기")
    env = page.locator("#view details.envc")
    ok(env.count() == 1 and not env.evaluate("e => e.open") and all(page.locator("#env-" + k).count() == 1 for k in ("fsFn", "fs2", "fs3")),
       "W40 장비 상태 folded, with the three switch fields")
    tops = page.evaluate("""() => ['section[aria-labelledby=real-t]', '.goals', '.nowrig', 'ul.setlist', 'details.envc', '.zsel', ':scope > p.small.mut:last-child'].map(q => {
        const e = document.getElementById('view').querySelector(q); return e ? Math.round(e.getBoundingClientRect().top) : null; })""")
    ok(None not in tops and tops == sorted(tops), "W40 home order: 실제 기기, tiles, 최근 곡, 세트리스트, 장비 상태, 글자 크기, version (%r)" % tops)
    ok("매뉴얼 v" in page.inner_text("#view > p.small.mut:last-child"), "W40 the version line ends home")
    # tabs: names only, addresses as before
    tabs = page.evaluate("() => Array.from(document.querySelectorAll('.tabs a')).map(a => [a.textContent.trim(), a.getAttribute('href'), a.getAttribute('data-tab')])")
    ok(tabs == [["홈", "#home", "home"], ["레슨", "#learn", "learn"], ["가상 기기", "#dev", "dev"], ["톤·Rig", "#rig", "rig"], ["문제 해결", "#diag", "diag"]], "W40 tab names (%r)" % tabs)
    # header badge: 기기 확인 N/M
    b = page.locator("#hwbadge")
    ok(b.inner_text().strip() == "기기 확인 0/%d" % M, "W40 badge 기기 확인 0/%d (%r)" % (M, b.inner_text()))
    ttl = b.get_attribute("title") or ""
    ok("통과" in ttl and ("%d" % M) in ttl and "문서·정적·브라우저 검증은 포함하지 않음" in ttl, "W40 badge title keeps its meaning (%r)" % ttl)
    go(page, "#diag--item--H-01")
    page.select_option('select[data-f="st"]', "pass")
    page.wait_for_timeout(60)
    ok(b.inner_text().strip() == "기기 확인 1/%d" % M, "W40 a pass on H-01 counts (%r)" % b.inner_text())
    go(page, "#diag--item--S-05")
    page.select_option('select[data-f="st"]', "pass")
    page.wait_for_timeout(60)
    ok(b.inner_text().strip() == "기기 확인 1/%d" % M, "W40 a song check (S-05) is not a hardware item (%r)" % b.inner_text())
    go(page, "#home")
    ok(txt(page, '#view a[href="#diag--checks"]') == "먼저 확인할 것 4", "W40 the checks-to-do count follows the records")
    # 장비 상태: the THR-II safety banner stays first, 마지막 내가 확인 takes the newest entry time
    # v0.25.0 the real-device card's '연결이 안 돼요' is the first details on home now: open 장비 상태 by its class
    page.evaluate("() => { const d = document.querySelector('#view details.envc'); if (d) d.open = true; }")
    page.select_option("#env-thr", "THR10II Wireless")
    page.wait_for_timeout(60)
    tb = page.evaluate("""() => { const b = document.querySelector('#view .banner'), c = document.querySelector('#view section[aria-labelledby=real-t]');
        return b && c ? [b.getBoundingClientRect().top, c.getBoundingClientRect().top] : null; }""")
    ok(tb is not None and tb[0] < tb[1], "W40 the THR-II safety banner stays first (%r)" % tb)
    day = page.evaluate("() => { const d = new Date(window.FLEXAPP.REC().ts['env.thr'].replace(' ', 'T') + 'Z'); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }")
    ok("마지막 내가 확인: " + day in txt(page, "#view section[aria-labelledby=real-t]"), "W40 마지막 내가 확인 shows the 장비 상태 date (%s)" % day)
    # record times are UTC (stamp()); the line shows the phone's own date: 20:00 UTC on the 10th is the 11th in Seoul
    ctx2 = browser.new_context(timezone_id="Asia/Seoul", **kw)
    ctx2.add_init_script("localStorage.setItem('flexrig.v3', JSON.stringify({v: 3, env: {fw: '5.2.0'}, ts: {'env.fw': '2026-12-10 20:00:00'}}))")
    p2 = ctx2.new_page()
    p2.goto(URL)
    p2.wait_for_timeout(200)
    t2 = txt(p2, "#view section[aria-labelledby=real-t]")
    ok("마지막 내가 확인: 2026-12-11" in t2, "W40 마지막 내가 확인 in the phone's time zone (%r)" % t2[-120:])
    ctx2.close()
    # 합주 준비 follows the rig in use
    go(page, "#rig--YOU")
    go(page, "#home")
    ok(page.locator('#view .goals a[href="#rig--YOU--pedal"]', has_text="합주 준비").count() == 1, "W40 합주 준비 opens the pedal page of the rig in use")
    # the #tone hub
    go(page, "#tone")
    ok(txt(page, "#view > h2").startswith("톤 만들기"), "W40 #tone is 톤 만들기")
    secs = page.evaluate("""() => Array.from(document.querySelectorAll('#view h3.sech')).map(h => { const n = h.nextElementSibling;
        return [h.textContent.trim(), n && n.hasAttribute('data-src') ? n.textContent.trim() : null]; })""")
    # v0.25.0 '기기에 반영' became '기기에서 현재 Rig 편집' (GPT review v0.4.0 UX)
    # v0.25.1 '기기에서 열린 Rig 편집' (GPT review v0.5.0 UX, w42_find)
    ok(secs == [["앱에서 설계", "설계·파일 · 기기에 안 보냄"], ["기기에서 열린 Rig 편집", "실제 기기 · 리모컨에서만"]], "W40 #tone sections and their source lines (%r)" % secs)
    links = page.evaluate("() => Array.from(document.querySelectorAll('#view ul.setlist a')).map(a => [((a.querySelector('.rn') || {}).textContent || '').trim(), a.getAttribute('href')])")
    ok(links == [["곡 Rig 목록", "#rig"], ["AI 톤", "#ai"], ["원곡과 비교", "#rig--YOU--compare"], ["음량 맞추기", "#rig--YOU--level"], ["기기 입력표 · .rig", "#send"]],
       "W40 #tone design links (%r)" % links)
    # v0.25.0 review: 설정 방법 in '연결이 안 돼요' (w40_fix)
    ok(page.locator('#view a[href="%s"]' % REMOTE_URL, has_text="리모컨 열기").count() == 1 and page.locator('#view details.remhelp a[href="#remote"]', has_text="설정 방법").count() == 1,
       "W40 #tone 기기에 반영: 리모컨 열기, and 설정 방법 in '연결이 안 돼요'")
    ok("연결됨" not in page.inner_text("#view") and page.locator("#view .dot, #view [data-conn]").count() == 0, "W40 #tone shows no connection status")
    cur = page.evaluate("() => (document.querySelector('.tabs a[aria-current=page]') || {}).getAttribute && document.querySelector('.tabs a[aria-current=page]').getAttribute('data-tab')")
    ok(cur == "rig", "W40 #tone highlights the 톤·Rig tab (%r)" % cur)
    # 원곡과 비교 and 음량 맞추기 land on their place of the rig page
    go(page, "#rig--YOU--compare")
    page.wait_for_timeout(120)
    ok(page.locator("#tc").count() == 1 and page.locator('#view .seg button[aria-pressed="true"]').first.get_attribute("data-go") == "#rig--YOU--check", "W40 원곡과 비교 opens the 점검 tab with the compare card")
    src = page.locator("#tc [data-src]")
    ok(src.count() == 1 and src.inner_text().strip() == "분석 · 이 폰에서 내 파일로", "W40 원곡과 비교 source line")
    ok(page.evaluate("() => { const e = document.getElementById('tc'), r = e && e.getBoundingClientRect(); return !!r && r.top >= 0 && r.top < innerHeight; }"), "W40 원곡과 비교 is on screen")
    go(page, "#rig--YOU--level")
    ok(page.locator("#rg-level").count() == 1, "W40 음량 맞추기 opens the Scene별 음량 table")
    # source lines on the virtual device and the stage
    go(page, "#dev")
    s = page.evaluate("() => { const h = document.querySelector('#view > h2'), n = h && h.nextElementSibling; return n && n.hasAttribute('data-src') ? n.textContent.trim() : null; }")
    ok(s == "가상 실습 · 기기에 안 보냄", "W40 가상 기기 source line under the title (%r)" % s)
    go(page, "#play--YOU")
    st = page.locator("#stage [data-src]")
    ok(st.count() == 1 and st.inner_text().strip() == "수동 연주 안내 · 기기에 안 보냄" and st.is_visible(), "W40 stage source line")
    ok(page.evaluate("() => { const a = document.querySelector('#stage [data-src]'), b = document.querySelector('#stage .stbody'); return !!a && !!b && a.getBoundingClientRect().top < b.getBoundingClientRect().top; }"),
       "W40 the stage source line is above the section")
    go(page, "#home")
    # the moved blocks: 다음 단계 and 빠른 설정 on the first 레슨 screen, 검증 표시 at the end of the first 문제 해결 screen
    go(page, "#learn")
    cue = page.locator("#view .cue")
    ok(cue.count() == 1 and "다음 단계 F01" in cue.inner_text() and cue.locator('a[href="#learn--tut--F01"]', has_text="튜토리얼 열기").count() == 1, "W40 다음 단계 on #learn")
    qk = page.locator("#view .card", has=page.locator("h3", has_text="빠른 설정"))
    nq = len(json.load(open(os.path.join(ROOT, "data", "tutorials.json"), encoding="utf-8"))["quick"])
    ok(qk.count() == 1 and qk.locator("details").count() == nq, "W40 빠른 설정 on #learn (%d)" % nq)
    pos = page.evaluate("() => ['.cue', '.card', 'ul.list'].map(q => { const e = document.querySelector('#view ' + q); return e ? e.getBoundingClientRect().top : null; })")
    ok(None not in pos and pos[0] < pos[2] and pos[1] < pos[2], "W40 다음 단계 and 빠른 설정 above the tutorial list (%r)" % pos)
    ok(txt(page, "#view > h2") == "레슨", "W40 the 레슨 tab opens 레슨")
    go(page, "#learn--fx")
    ok(page.locator("#view .cue").count() == 0, "W40 다음 단계 only on the first 레슨 screen")
    go(page, "#learn--effects")
    ok(txt(page, '#view a[href="#learn"]') == "‹ 레슨", "W40 the back link to #learn says 레슨 (%r)" % txt(page, '#view a[href="#learn"]'))
    go(page, "#diag")
    last = page.evaluate("() => { const e = document.querySelector('#view').lastElementChild; return e ? [e.tagName, e.open, (e.querySelector('summary') || {}).textContent] : null; }")
    ok(last is not None and last[0] == "DETAILS" and last[1] is False and (last[2] or "").strip() == "검증 표시", "W40 검증 표시 folded at the end of #diag (%r)" % last)
    ok(page.locator("#view > details:last-child").count() == 1 and "HARDWARE TEST REQUIRED" in page.inner_html("#view > details:last-child"), "W40 검증 표시 keeps its rows")
    ok(txt(page, "#view > h2") == "문제 해결", "W40 the 문제 해결 tab opens 문제 해결")
    segs = page.evaluate("() => Array.from(document.querySelectorAll('#view .seg button, #view .seg a')).map(b => b.textContent.trim())")
    ok(segs[:4] == ["6번 현", "실기 체크", "증상별", "기록"], "W40 the 문제 해결 page's own parts do not repeat its name (%r)" % segs)
    # every old tile target within two taps from home
    def tap(sel):
        if page.locator(sel).count():
            page.locator(sel).first.click()
            page.wait_for_timeout(80)
    go(page, "#home")
    tap('#view .goals a[href="#dev"]')
    tap('#view .seg [data-go="#dev--tasks"]')
    ok(all(page.locator('#view [data-dv="task"][data-a="%s"]' % t).count() == 1 for t in ("P01", "P06", "P08")), "W40 Hardware Assign, Scene, Wham practice: 가상 기기 > 실습")
    go(page, "#home")
    tap('#view .goals a[href="#dev"]')
    tap('#view .seg [data-go="#dev--conn"]')
    ok(page.evaluate("location.hash") == "#dev--conn", "W40 무음 진단: 가상 기기 > 연결")
    go(page, "#home")
    tap('#view .goals a[href="#learn"]')
    ok(page.locator('#view a[href="#learn--tut--F01"]').count() >= 1, "W40 처음 연결 F01: 레슨")
    go(page, "#home")
    tap('#view .goals a[href="#tone"]')
    ok(page.locator('#view a[href="#send"]').count() == 1, "W40 기기 입력표: 톤 만들기")
    go(page, "#home")
    tap('#view .goals a[href="#diag"]')
    ok(page.locator("#view .tree").count() >= 1, "W40 6번 현 저역: 문제 해결")
    go(page, "#home")
    tap('#view .goals a[href="#tab"]')
    ok(page.evaluate("location.hash") == "#tab", "W40 탭 연습: 연습")
    # 320 px: no sideways scroll, the five tab names on one line and whole
    page.set_viewport_size({"width": 320, "height": 640})
    for r in ("#home", "#tone", "#learn", "#diag", "#dev", "#play--YOU"):
        go(page, r)
        sw = page.evaluate("() => [document.documentElement.scrollWidth, innerWidth]")
        ok(sw[0] <= sw[1], "W40 320 px %s: no horizontal overflow (%r)" % (r, sw))
    go(page, "#home")
    lab = page.evaluate("""() => Array.from(document.querySelectorAll('.tabs a span')).map(s => { const r = s.getBoundingClientRect();
        return [s.textContent, Math.round(r.height), s.scrollWidth <= s.clientWidth, r.left >= 0 && r.right <= innerWidth]; })""")
    ok(len(lab) == 5 and len(set(x[1] for x in lab)) == 1 and all(x[2] and x[3] for x in lab), "W40 320 px tab names on one line, not cut (%r)" % lab)
    hb = page.evaluate("() => { const r = document.getElementById('hwbadge').getBoundingClientRect(); return r.right <= innerWidth && r.height < 40; }")
    ok(hb, "W40 320 px header badge fits")
    ok(not errs, "W40 page errors: %s" % errs[:3])
    ctx.close()


def w40_review(browser, kw):
    """v0.24.0 final review: every screen shows one count of device checks; the home's 최근 곡, 합주 준비 and 톤 만들기
    follow the song rigs opened on design pages, not the virtual device (which keeps its own last rig); 마지막 내가 확인
    counts only fields read on the unit; old tab names no longer give directions; search knows 톤 만들기."""
    M = hw_items()
    T0 = "2026-12-01T00:00:00Z"
    rec = {"v": 3, "env": {}, "tut": {}, "steps": {}, "diag": {}, "lvl": {}, "bpm": {}, "ui": {}, "perf": {}, "prac": {}, "ts": {},
           "chk": {"H-01": {"st": "pass", "t": T0}, "E04": {"st": "pass", "t": T0}, "S-05@LEMON": {"st": "pass", "t": T0}}}
    ctx = browser.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(URL)
    # v0.25.2 (GPT review v0.6.0 W40R): seeded once after the first boot, then one reload, so the reload below keeps what the
    # page stored (an init script seeding while no record was found read an empty store on that reload under load and
    # wrote the seed again over the page's dvrig; the first boot stores nothing)
    page.evaluate("v => localStorage.setItem('flexrig.v3', v)", json.dumps(rec))
    page.reload()
    page.wait_for_timeout(200)
    # 1. one count: a hardware item, a diagnostic and a song check passed = 기기 확인 1/M on the header, 검증 표시 and 기록
    want = "기기 확인 1/%d" % M
    go(page, "#home")
    ok(page.inner_text("#hwbadge").strip() == want, "W40R header %s (%r)" % (want, page.inner_text("#hwbadge")))
    go(page, "#diag")
    vc = page.locator("#view details", has=page.locator("summary", has_text="검증 표시"))
    if vc.count():
        vc.locator("summary").click()
    v = vc.inner_text() if vc.count() else ""
    ok(want in v, "W40R 검증 표시 shows the header's count (%r)" % v[:160])
    go(page, "#diag--records")
    v = page.inner_text("#view")
    ok(want in v, "W40R 기록 요약 shows the header's count (%r)" % v[v.find("체크 기록"):][:120])
    # 2. the virtual device and a 범용 rig page do not move the home's song
    def tile():
        go(page, "#home")
        return page.evaluate("""() => { const a = Array.from(document.querySelectorAll('#view .goals a')).filter(x => /합주 준비/.test(x.textContent))[0]; return a ? a.getAttribute('href') : ''; }""")
    go(page, "#rig--YOU")
    ok(tile() == "#rig--YOU--pedal", "W40R a song rig page opened: 합주 준비 follows it")
    go(page, "#dev--CORE-ALT-LITE")
    page.wait_for_timeout(150)
    # v0.25.0: under load the rig can still be opening when the wait ends; the reload check below needs it loaded
    for _ in range(30):
        if (dv(page).get("cur") or {}).get("id") == "CORE-ALT-LITE":
            break
        page.wait_for_timeout(100)
    ok((dv(page).get("cur") or {}).get("id") == "CORE-ALT-LITE", "W40R #dev--CORE-ALT-LITE opens that rig in the virtual device (%r, %r)" % ((dv(page).get("cur") or {}).get("id"), page.evaluate("() => [location.hash, (JSON.parse(localStorage.getItem('flexrig.v3') || '{}').ui || {}).dvrig]")))
    ok(tile() == "#rig--YOU--pedal", "W40R a rig loaded in the virtual device does not move 합주 준비 (%r)" % tile())
    go(page, "#rig--CORE-ALT-LITE")
    ok(tile() == "#rig--YOU--pedal", "W40R a 범용 rig page does not move 합주 준비 (%r)" % tile())
    go(page, "#home")
    hero = page.inner_text("#view .nowrig") if page.locator("#view .nowrig").count() else ""
    ok("Lacuna" in hero, "W40R 최근 곡 (설계) stays the song rig YOU (%r)" % hero[:60])
    go(page, "#tone")
    ok(page.locator('#view a[href="#rig--YOU--compare"]').count() == 1, "W40R 톤 만들기 원곡과 비교 is the song rig's")
    # the virtual device keeps its own last rig across a reload
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#dev")
    # v0.24.1: under load the virtual device can still be opening when a fixed wait ends: wait for its rig (up to 3 s)
    for _ in range(30):
        if dv(page)["cur"]["id"] == "CORE-ALT-LITE":
            break
        page.wait_for_timeout(100)
    ok(dv(page)["cur"]["id"] == "CORE-ALT-LITE", "W40R the virtual device reopens the rig last loaded in it (%r, stored %r)" % (dv(page)["cur"]["id"], page.evaluate("() => { try { const u = JSON.parse(localStorage.getItem('flexrig.v3') || '{}').ui || {}; return [u.dvrig, u.rig, location.hash]; } catch (e) { return String(e); } }")))
    # 3. 마지막 내가 확인: only fields read on the unit (not 연결 방식, not 미확인)
    def pick(k, val):
        go(page, "#home")
        if not page.evaluate("document.querySelector('.envc').open"):
            page.click(".envc summary")
        page.select_option("#env-" + k, val)
        page.wait_for_timeout(100)
    def seen():
        go(page, "#home")
        c = page.inner_text("#view section[aria-labelledby=real-t]")
        return c[c.find("마지막 내가 확인"):].split("·")[0].strip()
    pick("conn", "방식 B")
    ok(seen() == "마지막 내가 확인: 없음", "W40R picking 연결 방식 (a plan) gives no date (%r)" % seen())
    pick("fsFn", "On Press")
    ok(re.match(r"마지막 내가 확인: \d{4}-\d{2}-\d{2}$", seen()), "W40R a field read on the unit gives the date (%r)" % seen())
    pick("fsFn", "미확인")
    ok(seen() == "마지막 내가 확인: 없음", "W40R back to 미확인: no date (%r)" % seen())
    # 4. search: 톤 만들기 is a shortcut; the symptom list is named 증상별 문제 해결
    go(page, "#find")
    page.fill("#q", "톤 만들기")
    page.wait_for_timeout(100)
    ok(page.locator('#results a[href="#tone"]').count() >= 1, "W40R search 톤 만들기 offers the hub")
    page.fill("#q", "증상")
    page.wait_for_timeout(100)
    ok("증상별 문제 해결" in page.inner_text("#results"), "W40R the symptom list shortcut is 증상별 문제 해결")
    # 5. the manual map's chips name the virtual device as such
    go(page, "#learn--map")
    chips = page.evaluate("() => Array.from(document.querySelectorAll('#view a[href=\"#dev\"]')).map(a => a.textContent.trim())")
    ok(chips and all(c != "기기" for c in chips), "W40R manual map chips to #dev are not just '기기' (%r)" % chips[:4])
    ok(not errs, "W40R page errors: %s" % errs[:3])
    ctx.close()
    # 6. docs and data no longer direct the user to the old tab names (history in 26 stays)
    old = re.compile(r"진단 탭|학습 탭|(?<!가상 )기기 탭|연주 탭|웹 진단|진단 > |(?<!이펙터 )학습 > |웹 학습")
    hits = []
    for f in sorted(os.listdir(ROOT)):
        if f.endswith(".md") and f != "26_CHANGELOG.md":
            for i, line in enumerate(open(os.path.join(ROOT, f), encoding="utf-8"), 1):
                if old.search(line):
                    hits.append("%s:%d" % (f, i))
    for f in ("data/tones.json", "data/tutorials.json", "tools/build.py"):
        for i, line in enumerate(open(os.path.join(ROOT, f), encoding="utf-8"), 1):
            if old.search(line):
                hits.append("%s:%d" % (f, i))
    ok(not hits, "W40R no old tab names as directions in docs and data (%r)" % hits[:12])


def w40_remote(browser, kw):
    """v0.24.1 (plan A2): the manual's way into the remote. Userscripts runs only in the Safari app, so a tap on
    리모컨 열기 from a home-screen icon or another app's window (X at the top left) shows the device's 404 without the
    remote. Home and 톤 만들기 offer 리모컨 열기 (http), Safari로 열기 (x-safari-http://, iPhone/iPad only, the main
    button in a home-screen app), 주소 복사 (works without the Clipboard API) and 설정 방법; one line names the compass
    button; #remote starts with '앱 안에서 열었을 때' and shows how to get a new remote version."""
    IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
    PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15"
    SAF = "x-safari-https://kshc11-art.github.io/investing/web/index.html?go=remote"  # v0.26.0 Safari로 열기 goes through the manual (x-safari-https)
    BAN = re.compile("꼭|바로|따로|보통|—")
    out = []

    def open_ctx(ua, init=None, perms=True, touch=True):
        k = dict(kw)
        k["user_agent"] = ua
        k["has_touch"] = touch
        if perms:
            k["permissions"] = ["clipboard-read", "clipboard-write"]
        c = browser.new_context(**k)
        def gate(route):
            u = route.request.url
            if u.startswith(("file:", "data:", "blob:", "about:")):
                route.continue_()
            else:
                out.append(u)
                route.abort()
        c.route("**/*", gate)
        if init:
            c.add_init_script(init)
        p = c.new_page()
        p.on("request", lambda q: out.append(q.url) if not q.url.startswith(("file:", "data:", "blob:", "about:")) else None)
        er = []
        p.on("pageerror", lambda e: er.append(str(e)))
        p.goto(URL)
        p.wait_for_timeout(200)
        return c, p, er

    def ctrls(page, scope):
        """[label, href or 'button', primary] of the remote buttons in scope, in screen order"""
        return page.evaluate("""s => { const e = document.querySelector(s); if (!e) return null;
            return Array.from(e.querySelectorAll('.remgo .btn')).map(b => [b.textContent.trim(), b.tagName === 'A' ? b.getAttribute('href') : 'button', b.classList.contains('pri')]); }""", scope)

    def tap(loc):
        """a missing control is a failed check, not a 30 s wait"""
        if loc.count():
            loc.first.click()
            loc.page.wait_for_timeout(150)

    HOME, TONE = "#view section[aria-labelledby=real-t]", "#view"
    # v0.25.0 주소 복사 moved into the folded '연결이 안 돼요' (GPT review v0.4.0 UX, w40_gpt4); v0.25.0 review: 설정 방법
    # followed it there, after 주소 복사 (the row wrapped at 375 px, w40_fix)
    FOUR = [["리모컨 열기", REMOTE_URL, True], ["Safari로 열기", SAF, False], ["주소 복사", "button", False], ["설정 방법", "#remote", False]]

    def unfold(page):
        """v0.25.0: open '연결이 안 돼요' (주소 복사 and the address field are inside it)"""
        page.evaluate("() => document.querySelectorAll('#view details.remhelp').forEach(d => d.open = true)")

    # 1. iPhone Safari: four controls on home and 톤 만들기, 리모컨 열기 the main one
    ctx, page, errs = open_ctx(IOS)
    go(page, "#home")
    ok(ctrls(page, HOME) == FOUR, "W40M iPhone home: 리모컨 열기, Safari로 열기, 주소 복사, 설정 방법 (%r)" % ctrls(page, HOME))
    card = page.inner_text(HOME)
    hint = page.evaluate("""() => { const c = document.querySelector('#view section[aria-labelledby=real-t]');
        return c ? Array.from(c.querySelectorAll('p')).map(p => p.textContent.trim()).filter(t => /나침반/.test(t)) : []; }""")
    ok(len(hint) == 1 and "Safari" in hint[0] and "X" in hint[0] and "리모컨" in hint[0], "W40M home hint line: X window, compass, Safari (%r)" % hint)
    ok("홈 화면 아이콘" not in card, "W40M the old home-screen icon line is gone (%r)" % card[:200])
    unfold(page)  # v0.25.0 every remote button measured, 주소 복사 too
    hs = page.evaluate("() => Array.from(document.querySelectorAll('#view .remgo .btn')).map(b => Math.round(b.getBoundingClientRect().height))")
    ok(hs and min(hs) >= 44, "W40M home remote buttons at least 44 px tall (%r)" % hs)
    page.evaluate("() => { document.querySelectorAll('#view details.remhelp').forEach(d => d.open = false); window.scrollTo(0, 0); }")  # v0.25.0 folded as it opens
    fold = page.evaluate("""() => { const t = document.querySelector('[data-tab="home"]').parentElement.getBoundingClientRect().top;
        return [t, Array.from(document.querySelectorAll('#view .goals a')).slice(0, 4).map(a => Math.round(a.getBoundingClientRect().bottom))]; }""")
    ok(fold[1] and max(fold[1]) <= fold[0], "W40M iPhone 390 x 844: the first four task tiles above the tab bar (tab bar %r, tiles %r)" % (fold[0], fold[1]))
    unfold(page)
    # 주소 복사: the address on the clipboard, an answer next to the button
    tap(page.locator(HOME + " [data-remaddr]"))
    clip = page.evaluate("() => navigator.clipboard.readText()")
    msg = page.inner_text(HOME + " .remmsg") if page.locator(HOME + " .remmsg").count() else ""
    ok(clip == REMOTE_URL, "W40M 주소 복사 puts the device address on the clipboard (%r)" % clip)
    ok("복사함" in msg and "Safari 주소창에 붙여넣기" in msg, "W40M 주소 복사 answers 복사함 · Safari 주소창에 붙여넣기 (%r)" % msg)
    newtxt = [card, msg]
    go(page, "#tone")
    ok(ctrls(page, TONE) == FOUR, "W40M iPhone #tone 기기에 반영: the same four controls (%r)" % ctrls(page, TONE))
    tl = page.evaluate("() => Array.from(document.querySelectorAll('#view p')).map(p => p.textContent.trim()).filter(t => /나침반/.test(t))")
    ok(len(tl) == 1 and "Safari" in tl[0], "W40M #tone has the compass line too (%r)" % tl)
    newtxt += tl
    # #remote: '앱 안에서 열었을 때' is the first card; the new-version step has its own card before the setup
    go(page, "#remote")
    cards = page.evaluate("() => Array.from(document.querySelectorAll('#view > .card, #view > details.card')).map(c => ((c.querySelector('h3, summary') || {}).textContent || '').trim())")
    ok(cards[:1] == ["앱 안에서 열었을 때"], "W40M #remote starts with the card 앱 안에서 열었을 때 (%r)" % cards[:3])
    app = page.locator("#view > .card", has=page.locator("h3", has_text="앱 안에서 열었을 때"))
    at = app.inner_text() if app.count() else ""
    ok(all(x in at for x in ("X", "나침반", "Safari", "Userscripts")), "W40M the card says why (Userscripts only in Safari) and names the compass (%r)" % at[:200])
    ok(ctrls(page, "#view > .card") == [["Safari로 열기", SAF, True], ["주소 복사", "button", False]], "W40M the card has Safari로 열기 and 주소 복사 (%r)" % ctrls(page, "#view > .card"))
    up = [c for c in cards if "새 판" in c]
    ok(len(up) == 1 and cards.index(up[0]) < cards.index("한 번만: 설정 (Userscripts)"), "W40M a card for a new remote version before the setup (%r)" % cards)
    ut = page.locator("#view > .card", has=page.locator("h3", has_text="새 판")).inner_text() if up else ""
    st = [ut.find(x) for x in ("≡", "Userscripts", "업데이트 확인")]
    ok(min(st) >= 0 and st == sorted(st), "W40M the new-version card says ≡ → Userscripts → 업데이트 확인 (%r)" % ut[:200])
    page.evaluate("() => navigator.clipboard.writeText('x')")
    tap(app.locator("[data-remaddr]"))
    ok(page.evaluate("() => navigator.clipboard.readText()") == REMOTE_URL and "복사함" in app.inner_text(), "W40M 주소 복사 on #remote works")
    newtxt += [at, ut]
    hs = page.evaluate("() => Array.from(document.querySelectorAll('#view .remgo .btn')).map(b => Math.round(b.getBoundingClientRect().height))")
    ok(hs and min(hs) >= 44, "W40M #remote buttons at least 44 px tall (%r)" % hs)
    # 320 px: nothing sideways, every button inside its card
    page.set_viewport_size({"width": 320, "height": 568})
    for r in ("#home", "#tone", "#remote"):
        go(page, r)
        unfold(page)  # v0.25.0
        sw = page.evaluate("""() => [document.documentElement.scrollWidth, innerWidth, Array.from(document.querySelectorAll('#view .remgo .btn')).filter(b => {
            const c = b.closest('.card, section, main').getBoundingClientRect(), x = b.getBoundingClientRect(); return x.left < c.left || x.right > c.right + 0.5; }).length,
            Math.min.apply(null, Array.from(document.querySelectorAll('#view .remgo .btn')).map(b => b.getBoundingClientRect().height))]""")
        ok(sw[0] <= sw[1] and sw[2] == 0 and sw[3] >= 44, "W40M 320 px %s: no horizontal overflow, buttons inside and 44 px (%r)" % (r, sw))
    ok(not errs, "W40M iPhone page errors: %s" % errs[:3])
    ctx.close()

    # 2. desktop (and a Mac without touch): no Safari로 열기, the other three stay
    for ua, touch, name in ((PC, True, "Windows"), (MAC, False, "Mac")):
        ctx, page, errs = open_ctx(ua, touch=touch)
        go(page, "#home")
        h = ctrls(page, HOME)
        go(page, "#tone")
        t = ctrls(page, TONE)
        go(page, "#remote")
        r = ctrls(page, "#view > .card")
        three = [FOUR[0], FOUR[2], FOUR[3]]
        # v0.25.1 '앱 안에서 열었을 때' (and its 주소 복사) only on iPhone/iPad (GPT review v0.5.0 UX, w42_find)
        ok(h == three and t == three and r == [] and page.locator('#view a[href^="x-safari"]').count() == 0,
           "W40M %s: no Safari로 열기 (home %r, tone %r, remote %r)" % (name, h, t, r))
        ok(not errs, "W40M %s page errors: %s" % (name, errs[:3]))
        ctx.close()

    # 3. the manual opened from its home-screen icon (navigator.standalone): Safari로 열기 is the main button, first
    ctx, page, errs = open_ctx(IOS, "Object.defineProperty(navigator, 'standalone', {value: true, configurable: true})")
    go(page, "#home")
    h = ctrls(page, HOME)
    go(page, "#tone")
    t = ctrls(page, TONE)
    want = [["Safari로 열기", SAF, True], ["리모컨 열기", REMOTE_URL, False], FOUR[2], FOUR[3]]
    ok(h == want and t == want, "W40M home-screen app: Safari로 열기 first and primary (home %r, tone %r)" % (h, t))
    ok(not errs, "W40M standalone page errors: %s" % errs[:3])
    ctx.close()

    # 4. no Clipboard API: the address comes up in a selected field; copied by the old way when it works
    NOCLIP = "Object.defineProperty(navigator, 'clipboard', {value: undefined, configurable: true});"
    for ex, name in (("false", "copy refused"), ("true", "copy works")):
        ctx, page, errs = open_ctx(IOS, NOCLIP + "document.execCommand = function () { window.__ex = (window.__ex || 0) + 1; return %s; };" % ex, perms=False)
        go(page, "#home")
        unfold(page)  # v0.25.0
        ok(page.locator(HOME + " input.remaddr").count() == 1 and not page.locator(HOME + " input.remaddr").is_visible(), "W40M %s: the address field waits hidden" % name)
        tap(page.locator(HOME + " [data-remaddr]"))
        f = page.evaluate("""() => { const i = document.querySelector('#view section[aria-labelledby=real-t] input.remaddr'), m = document.querySelector('#view section[aria-labelledby=real-t] .remmsg');
            return i ? [i.value, i.offsetParent !== null, document.activeElement === i, i.selectionStart, i.selectionEnd, i.readOnly, (m || {}).textContent || '', window.__ex || 0,
                Math.round(i.getBoundingClientRect().height)] : null; }""")
        if ex == "false":
            ok(f and f[0] == REMOTE_URL and f[1] and f[2] and f[3] == 0 and f[4] == len(REMOTE_URL) and f[5] and f[7] == 1 and f[8] >= 44,
               "W40M %s: the address shown in a selected read-only field (%r)" % (name, f))
            ok(f and "복사함" not in f[6] and "길게 눌러" in f[6], "W40M %s: the answer says to hold the field (%r)" % (name, f and f[6]))
        else:
            ok(f and f[7] == 1 and "복사함" in f[6] and "Safari 주소창에 붙여넣기" in f[6], "W40M %s: 복사함 by the old copy (%r)" % (name, f))
        newtxt.append(f[6] if f else "")
        ok(not errs, "W40M %s page errors: %s" % (name, errs[:3]))
        ctx.close()

    bad = [x for x in newtxt if BAN.search(x)]
    ok(not bad, "W40M no banned word or em dash in the new text (%r)" % [BAN.findall(x) for x in bad])
    ok(not out, "W40M no request leaves the page (%r)" % out[:5])


def w42_find(browser, kw):
    """v0.25.1 (GPT review v0.5.0 UX, DV01): search finds the remote for '리모컨 안됨', '리모콘', '404' and '리모컨 연결'
    (a 리모컨 task, a synonym, filler words); changelog sections are labelled 변경 이력 and come after other results of
    the same score; the 톤 만들기 tile and the #tone heading say what they open; #remote's '앱 안에서 열었을 때' card
    shows on iPhone/iPad only and names no cause for a 404. A stored virtual rig without a valid tempo threw in dvLoad:
    it is kept aside under 'bad', the built-in rig opens and the trace says so once."""
    IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
    BAN = re.compile("꼭|바로|따로|보통|—")
    out = []

    def fresh(ua=None):
        k = dict(kw)
        if ua:
            k["user_agent"] = ua
        c = browser.new_context(**k)
        p = c.new_page()
        p.on("request", lambda q: out.append(q.url) if not q.url.startswith(("file:", "data:", "blob:", "about:")) else None)
        er = []
        p.on("pageerror", lambda e: er.append(str(e)))
        # route() catches a view's exception and draws '화면을 그리지 못했습니다' (console.error): counted as an error too
        p.on("console", lambda m: er.append(m.text) if m.type == "error" else None)
        p.goto(URL)
        p.wait_for_timeout(200)
        return c, p, er

    ctx, page, errs = fresh()
    go(page, "#find")

    def rows(q):
        """[label, title, href] of every result row, in screen order"""
        page.fill("#q", q)
        page.wait_for_timeout(150)
        return page.evaluate("""() => Array.from(document.querySelectorAll('#results li a')).map(a => [((a.querySelector('.badge') || {}).textContent || '').trim(),
            ((a.querySelector('b') || {}).textContent || '').trim(), a.getAttribute('href')])""")

    REM = ["작업", "리모컨", "#remote"]  # v0.25.1 the tool label is 작업 (the user bans the word 바로 in UI text)
    r = rows("리모컨 안됨")
    ok(r[:1] == [REM], "W42F '리모컨 안됨' opens the 리모컨 task first (%r)" % r[:2])
    a, b = rows("리모콘"), rows("리모컨")
    ok(a and len(a) == len(b) and a[:1] == b[:1] == [REM], "W42F '리모콘' finds what '리모컨' finds, the task first (%d %r / %d %r)" % (len(a), a[:1], len(b), b[:1]))
    r = rows("404")
    ok(r[:1] == [REM] and any(x[1] == "4047 SV (LC)" for x in r), "W42F '404' opens the 리모컨 task first, 4047 SV (LC) still listed (%r)" % r[:3])
    # v0.25.1 review: filler words need not match, so a doc quoting '… 안됨' (this release's own notes) does not hide the rest
    for q in ("저장 안됨", "튜너 안됨", "페달 안됨", "딜레이 안됨"):
        x, y = rows(q), rows(q.split()[0])
        # v0.25.2 a symptom ('… 안됨') puts 문제 rows first among the same score: the other rows keep their order (w43_find)
        xn, yn, xt, yt = [r for r in x if r[0] != "문제"], [r for r in y if r[0] != "문제"], [r for r in x if r[0] == "문제"], [r for r in y if r[0] == "문제"]
        ok(x and len(x) == len(y) and xn == yn[:len(xn)] and xt[:len(yt)] == yt, "W42F '%s' finds what '%s' finds (%d %r / %d %r)" % (q, q.split()[0], len(x), x[:2], len(y), y[:2]))
    # v0.25.1 review: only a task's own key words lift it; a general word in its list does not put it above what the word names
    for q in ("음량", "설정", "파일", "블록", "앰프", "화면", "연결"):
        r = rows(q)
        ok(r and r[0][0] != "작업", "W42F '%s': the first result is not a task listed by a general word (%r)" % (q, r[:2]))
    for q in ("리모컨 연결", "볼륨 페달"):
        r = rows(q)
        if q == "리모컨 연결":
            ok(r[:1] == [REM], "W42F '리모컨 연결' opens the 리모컨 task first (%r)" % r[:2])
        ch = [x for x in r if x[1].startswith("26_CHANGELOG")]
        ok(r and not r[0][1].startswith("26_CHANGELOG") and r[0][0] != "변경 이력", "W42F '%s': the first result is not the changelog (%r)" % (q, r[:2]))
        # v0.25.2 changelog rows come after every other row, so a full list (60, '볼륨' also says 음량) may show none (w43_find)
        ok((ch or len(r) == 60) and all(x[0] == "변경 이력" for x in ch) and all(x[0] != "변경 이력" for x in r if not x[1].startswith("26_CHANGELOG")),
           "W42F '%s': changelog rows (%d) and only they carry 변경 이력 (%r)" % (q, len(ch), [x[0] for x in r[:6]]))
    ok(not BAN.search(" ".join(x[0] for x in rows("지판") + rows("리모컨"))), "W42F no banned word in the result labels")
    # 2. wording: the 톤 만들기 tile, the #tone heading, #remote off iPhone/iPad
    go(page, "#home")
    tl = page.evaluate("() => Array.from(document.querySelectorAll('#view .goals a')).map(a => [(a.querySelector('.gt b') || {}).textContent, (a.querySelector('.gt span') || {}).textContent, a.getAttribute('href')])")
    ok(tl[:1] == [["톤 만들기", "곡 설계 · 비교 · 파일", "#tone"]], "W42F the 톤 만들기 tile says 곡 설계 · 비교 · 파일 (%r)" % tl[:1])
    go(page, "#tone")
    secs = page.evaluate("() => Array.from(document.querySelectorAll('#view h3.sech')).map(h => h.textContent.trim())")
    ok(secs == ["앱에서 설계", "기기에서 열린 Rig 편집"], "W42F #tone headings (%r)" % secs)
    go(page, "#remote")
    vt = page.inner_text("#view")
    ok("나침반" not in vt and "앱 안에서 열었을 때" not in vt and "스크립트 고장" not in vt, "W42F desktop #remote: no '앱 안에서 열었을 때' card, no compass (%r)" % vt[:160])
    ok(not errs, "W42F page errors: %s" % errs[:3])
    ctx.close()
    c2, p2, e2 = fresh(IOS)
    go(p2, "#remote")
    app = p2.locator("#view > .card", has=p2.locator("h3", has_text="앱 안에서 열었을 때"))
    at = app.inner_text() if app.count() else ""
    ok(app.count() == 1 and "기기의 404 글자만 보일 수 있음 (404만으로는 원인을 알 수 없음 · 아래 연결이 안 돼요 순서로)" in at and "스크립트 고장" not in at and "나침반" in at,
       "W42F iPhone #remote: the card says a 404 can show and names no cause (%r)" % at[:220])
    ok(not BAN.search(at + " ".join(t[1] or "" for t in tl) + " ".join(secs)), "W42F no banned word or em dash in the changed text")
    ok(not e2, "W42F iPhone page errors: %s" % e2[:3])
    c2.close()
    # 3. DV01: YOU's stored virtual rig without tempo
    ctx, page, errs = fresh()

    def edit_save(rig, cut=True):
        """take slot 1's block out (when cut) and Save; a screen that did not draw is a failed check, not a 30 s wait"""
        go(page, "#dev--" + rig)
        if not page.locator('[data-dv="savemenu"]').count():
            return
        if cut:
            page.locator('[data-dslot="0"]').click()
            page.locator('[data-dslot="0"]').click()
            dvc(page, "bdel")
        dvc(page, "savemenu")
        dvc(page, "save")

    go(page, "#dev--YOU")
    name = dv(page)["cur"]["name"]
    edit_save("YOU")
    raw = page.evaluate("() => localStorage.getItem('flexrig.dev.v1')")
    o = json.loads(raw or "{}")
    you = json.loads(o.get("saved", {}).get("YOU", "{}"))
    ok(you.get("id") == "YOU" and isinstance(you.get("tempo"), dict), "W42F the page stored YOU with its tempo (%r)" % list(o.get("saved", {}))[:4])
    you.pop("tempo", None)
    broken = json.dumps(you, ensure_ascii=False)
    o["saved"]["YOU"] = broken
    page.evaluate("v => localStorage.setItem('flexrig.dev.v1', v)", json.dumps(o, ensure_ascii=False))
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#dev--YOU")
    page.wait_for_timeout(100)
    ok(not errs and "화면을 그리지 못했습니다" not in page.inner_text("#view"), "W42F a stored rig without tempo opens without an error (%s)" % errs[:2])
    d = dv(page) if not errs else {"cur": {}, "trace": []}
    shown = txt(page, '[data-dv="rigname"]')
    ok(d["cur"].get("id") == "YOU" and d["cur"].get("name") == name and name in shown and isinstance(d["cur"].get("tempo"), dict) and d["cur"].get("slots", [None])[0] is not None,
       "W42F the device shows YOU's built-in rig (%r, %r)" % (shown, d["cur"].get("tempo")))
    tr = [t["m"] for t in d["trace"] if "저장된 가상 Rig YOU" in t["m"]]
    ok(tr == ["저장된 가상 Rig YOU: 형식이 맞지 않아 내장 Rig로 시작 · 저장 자료는 그대로 둠"], "W42F the trace says it once (%r)" % tr)
    # the page saves again (another rig): the broken text is still there, under 'bad'
    edit_save("HYSTERIA")
    o2 = json.loads(page.evaluate("() => localStorage.getItem('flexrig.dev.v1')") or "{}")
    ok((o2.get("bad") or {}).get("YOU") == broken and "YOU" not in (o2.get("saved") or {}) and "HYSTERIA" in (o2.get("saved") or {}),
       "W42F after a save the broken YOU text is kept under bad (%r)" % sorted(o2))
    # other stored shapes: null, not JSON, a JSON string, a rig of another id; no exception, all kept
    o2["saved"].update({"MOTP": None, "LEMON": "{nope", "ANNIE": json.dumps("str"), "U9": broken})
    page.evaluate("v => localStorage.setItem('flexrig.dev.v1', v)", json.dumps(o2, ensure_ascii=False))
    page.reload()
    page.wait_for_timeout(200)
    for h in ("#dev--MOTP", "#dev--LEMON", "#dev--ANNIE", "#dev--YOU"):
        go(page, h)
    ok(not errs and "화면을 그리지 못했습니다" not in page.inner_text("#view"), "W42F null, broken and foreign stored rigs open without an error (%s)" % errs[:2])
    d = dv(page) if not errs else {"cur": {}, "trace": []}
    kept = {t["m"].split(":")[0] for t in d["trace"] if "형식이 맞지 않아" in t["m"]}
    ok(kept == {"저장된 가상 Rig " + i for i in ("YOU", "MOTP", "LEMON", "ANNIE", "U9")}, "W42F one line for each set-aside rig (%r)" % sorted(kept))
    edit_save("YOU", cut=False)
    o3 = json.loads(page.evaluate("() => localStorage.getItem('flexrig.dev.v1')") or "{}")
    bd = o3.get("bad") or {}
    ok(bd.get("YOU") == broken and bd.get("U9") == broken and "MOTP" in bd and bd["MOTP"] is None and bd.get("LEMON") == "{nope" and "HYSTERIA" in (o3.get("saved") or {}),
       "W42F every set-aside text is written back under bad (%r)" % sorted(bd))
    ok(not out, "W42F no request leaves the page (%r)" % out[:5])
    ctx.close()


def w43_find(browser, kw):
    """v0.25.2 (GPT review v0.6.0 U1): search answers the way people ask. A word matches without its particle
    ('리모컨이'), '안돼요' and '너무' are filler words, '씬'·'장면' say Scene and '볼륨' says 음량, '소리가 너무 커요' is read
    as 음량; a described symptom (filler words dropped, or the query read another way) puts 문제 rows first among the
    same score, and changelog sections come after every other row. #remote offers the device link (리모컨 열기,
    주소 복사 answering in its own box) above its cards on every platform, as home does. Nothing leaves the page."""
    IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
    BAN = re.compile("꼭|바로|따로|보통|—")
    out = []

    def fresh(ua=None, perms=False, init=None):
        k = dict(kw)
        if ua:
            k["user_agent"] = ua
        if perms:
            k["permissions"] = ["clipboard-read", "clipboard-write"]
        c = browser.new_context(**k)
        if init:
            c.add_init_script(init)
        p = c.new_page()
        p.on("request", lambda q: out.append(q.url) if not q.url.startswith(("file:", "data:", "blob:", "about:")) else None)
        er = []
        p.on("pageerror", lambda e: er.append(str(e)))
        p.on("console", lambda m: er.append(m.text) if m.type == "error" else None)
        p.goto(URL)
        p.wait_for_function("() => !!window.FLEXAPP && document.getElementById('view').children.length > 0", timeout=8000)
        return c, p, er

    ctx, page, errs = fresh()
    go(page, "#find")
    page.wait_for_selector("#q", state="attached", timeout=5000)

    def rows(q):
        """[label, title, href] of every result row, in screen order (the list is drawn on the input event itself)"""
        page.fill("#q", q)
        return page.evaluate("""() => Array.from(document.querySelectorAll('#results li a')).map(a => [((a.querySelector('.badge') || {}).textContent || '').trim(),
            ((a.querySelector('b') || {}).textContent || '').trim(), a.getAttribute('href')])""")

    def top3(r):
        return [x[2] for x in r[:3]]

    REM = ["작업", "리모컨", "#remote"]
    # 1. the way people ask (GPT review v0.6.0 U1: the first row, or the trouble among the first three)
    first = {}
    for q in ("리모컨이 안돼요", "화면 404"):
        r = rows(q)
        first[q] = r[:1]
        ok(r[:1] == [REM], "W43F '%s' opens the 리모컨 task first (%d %r)" % (q, len(r), r[:2]))
    r = rows("씬 볼륨")
    first["씬 볼륨"] = r[:1]
    ok(r and "#diag--trouble--P-05" in top3(r), "W43F '씬 볼륨' finds P-05 among the first three (%d %r)" % (len(r), r[:3]))
    r = rows("리드 소리가 너무 커요")
    first["리드 소리가 너무 커요"] = r[:1]
    ok(r and r[0][0] == "문제" and "#diag--trouble--P-05" in top3(r), "W43F '리드 소리가 너무 커요': a 문제 row first, P-05 among the first three (%d %r)" % (len(r), r[:3]))
    head = page.inner_text("#results p >> nth=0")
    ok("‘리드 음량’으로 찾음" in head, "W43F the screen says '소리가 너무 커요' was read as 음량 (%r)" % head)
    for q, p01 in (("소리 안남", "#diag--trouble--P-01"), ("소리가 안 나요", "#diag--trouble--P-01"), ("저장이 안돼요", "#diag--trouble--P-32")):
        r = rows(q)
        first[q] = r[:1]
        ok(r and r[0][0] == "문제" and p01 in top3(r), "W43F '%s': a 문제 row first, %s among the first three (%d %r)" % (q, p01[-4:], len(r), r[:3]))
    ok(all(f and f[0][0] != "변경 이력" for f in first.values()), "W43F none of these opens a changelog section first (%r)" % first)
    r = rows("4047")
    ok(r[:1] and r[0][:2] == ["모델", "4047 SV (LC)"] and not any(x[0] == "작업" for x in r), "W43F '4047' still opens 4047 SV (LC), no task (%r)" % r[:3])
    for q in ("404", "리모컨", "리모컨 안됨", "리모콘"):
        r = rows(q)
        ok(r[:1] == [REM], "W43F '%s' still opens the 리모컨 task first (%r)" % (q, r[:2]))
    # changelog sections after every other row, whatever their score (history, not an answer)
    for q in ("화면 404", "리모컨", "Tone Lab", "볼륨 페달", "지판"):
        r = rows(q)
        lab = [x[0] for x in r]
        i = lab.index("변경 이력") if "변경 이력" in lab else len(lab)
        ok(r and all(x == "변경 이력" for x in lab[i:]), "W43F '%s': changelog rows after every other row (%r)" % (q, lab[:8]))
    # 볼륨 and 음량 say the same; Scene 음량 keeps P-05 near the top
    a, b = rows("볼륨"), rows("음량")
    ok(a and b, "W43F '볼륨' and '음량' find rows (%d, %d)" % (len(a), len(b)))
    r = rows("Scene 음량")
    ok("#diag--trouble--P-05" in top3(r), "W43F 'Scene 음량' keeps P-05 among the first three (%r)" % r[:3])
    p05 = [x[1] for x in r if x[2] == "#diag--trouble--P-05"]
    ok(p05 == ["P-05 Scene을 바꾸면 음량이 튐 (리드·솔로가 너무 크거나 작음)"], "W43F P-05 names the lead and solo case (%r)" % p05)
    ok(not errs, "W43F page errors: %s" % errs[:3])
    ctx.close()
    # 2. #remote: the device link above the cards, on desktop Chromium and on iPhone (the iPhone card keeps its own row)
    SAF = "x-safari-https://kshc11-art.github.io/investing/web/index.html?go=remote"  # v0.26.0 Safari로 열기 goes through the manual (x-safari-https)
    newtxt = list(p05)
    for ua, name, want in ((None, "desktop", [["리모컨 열기", REMOTE_URL, True], ["주소 복사", "button", False]]),
                           (IOS, "iPhone", [["리모컨 열기", REMOTE_URL, True], ["Safari로 열기", SAF, False], ["주소 복사", "button", False]])):
        c, p, e = fresh(ua, perms=True)
        go(p, "#remote")
        p.wait_for_selector("#view .card", state="attached", timeout=5000)
        got = p.evaluate("""u => { const v = document.getElementById('view'), card = v.querySelector('.card'),
            links = Array.from(v.querySelectorAll('a.btn.pri[href="' + u + '"]')), box = links[0] && links[0].closest('.remgo');
            return { links: links.map(a => [a.textContent.trim(), !!card && !!(a.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING), !!a.closest('.card')]),
                     ctrls: box ? Array.from(box.querySelectorAll('.row .btn')).map(b => [b.textContent.trim(), b.tagName === 'A' ? b.getAttribute('href') : 'button', b.classList.contains('pri')]) : null,
                     boxes: v.querySelectorAll('.remgo').length, own: Array.from(v.querySelectorAll('.remgo')).indexOf(box), text: box ? box.innerText : '' }; }""", REMOTE_URL)
        ok(got["links"] == [["리모컨 열기", True, False]], "W43F %s #remote: one 리모컨 열기 link to the device, before the first card (%r)" % (name, got["links"]))
        ok(got["ctrls"] == want, "W43F %s #remote: the row is %r (%r)" % (name, [x[0] for x in want], got["ctrls"]))
        ok(got["boxes"] == (2 if ua else 1), "W43F %s #remote: %d remote box(es) (%r)" % (name, 2 if ua else 1, got["boxes"]))
        # 주소 복사 in that row answers in its own box (with the iPhone card's box on the page too)
        msgs, clip, i = [], "", got["own"]
        b = p.locator("#view .remgo").nth(i).locator("[data-remaddr]") if i >= 0 else None
        if b is not None and b.count() == 1:  # a missing control is a failed check, not a 30 s wait
            p.evaluate("() => navigator.clipboard.writeText('x')")
            b.click()
            try:
                p.wait_for_function("i => document.querySelectorAll('#view .remgo .remmsg')[i].textContent !== ''", arg=i, timeout=3000)
            except Exception:
                pass
            msgs = p.evaluate("() => Array.from(document.querySelectorAll('#view .remgo .remmsg')).map(m => m.textContent)")
            clip = p.evaluate("() => navigator.clipboard.readText()")
        ok(i >= 0 and len(msgs) > i and "복사함" in msgs[i] and all(m == "" for j, m in enumerate(msgs) if j != i) and clip == REMOTE_URL,
           "W43F %s #remote: 주소 복사 copies the address and answers in its own box (%r, %r)" % (name, msgs, clip))
        newtxt += [got["text"]] + msgs
        ok(not e, "W43F %s page errors: %s" % (name, e[:3]))
        c.close()
    # v0.25.2 merge: opened from the home-screen icon (navigator.standalone) a plain link opens the X window, so the top
    # row leads with Safari로 열기 there, as home does (w40_remote 3.)
    c, p, e = fresh(IOS, perms=True, init="Object.defineProperty(navigator, 'standalone', {value: true, configurable: true})")
    go(p, "#remote")
    p.wait_for_selector("#view .card", state="attached", timeout=5000)
    top = p.evaluate("""() => { const v = document.getElementById('view'), card = v.querySelector('.card'),
        box = Array.from(v.querySelectorAll('.remgo')).filter(b => card && (b.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING))[0];
        return box ? Array.from(box.querySelectorAll('.row .btn')).map(b => [b.textContent.trim(), b.tagName === 'A' ? b.getAttribute('href') : 'button', b.classList.contains('pri')]) : null; }""")
    ok(top == [["Safari로 열기", SAF, True], ["리모컨 열기", REMOTE_URL, False], ["주소 복사", "button", False]],
       "W43F iPhone home-screen icon #remote: the top row leads with Safari로 열기, as home does (%r)" % top)
    ok(not e, "W43F standalone page errors: %s" % e[:3])
    c.close()
    ok(not [t for t in newtxt if BAN.search(t)], "W43F no banned word or em dash in the changed text (%r)" % [BAN.findall(t) for t in newtxt if BAN.search(t)])
    ok(not out, "W43F no request leaves the page (%r)" % out[:5])


def w44_app(browser, kw):
    """v0.26.0 (plan A, H-16 2026-12-15): from the manual's home-screen icon x-safari-http:// answered '주소가 유효하지
    않기 때문에 Safari가 해당 페이지를 열 수 없습니다', and reports say only x-safari-https works (iOS 15, 17, 18). Every
    Safari로 열기 now opens the manual's https address in Safari with ?go=remote; the head script of that page sends
    Safari on to the device address (location.replace, not in a home-screen app). Still in sight 1.5 s after the tap,
    the row says to copy the address and shows it; home says where the page is going (or that the window is not
    Safari); #remote says the way needs the internet and how to put a remote icon on the Home Screen. The manual sends
    nothing to the device: the one navigation is the head script's."""
    IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
    WANT = "x-safari-https://kshc11-art.github.io/investing/web/index.html?go=remote"
    APP = "Object.defineProperty(navigator, 'standalone', {value: true, configurable: true})"
    BAN = re.compile("꼭|바로|따로|보통|—")
    HOME = "#view section[aria-labelledby=real-t]"
    FALL = "Safari가 안 열렸으면 주소 복사 → Safari 주소창에 붙여넣기"
    out, taps, newtxt = [], [], []

    def fresh(init=None, st=None, vp=None):
        k = dict(kw)
        k["user_agent"] = IOS
        if vp:
            k["viewport"] = {"width": vp[0], "height": vp[1]}
        c = browser.new_context(**k)
        if init:
            c.add_init_script(init)
        if st is not None:
            mock_dev(c, st)
        p = c.new_page()
        er = []
        p.on("pageerror", lambda e: er.append(str(e)))
        if st is None:
            # a tap on Safari로 열기 keeps its default action: Chromium reports the link (an unknown scheme, no host) as a
            # request and stays on the page; anything else would leave the manual
            p.on("request", lambda q: (taps if q.url.startswith("x-safari-") else out).append(q.url) if not q.url.startswith(("file:", "data:", "blob:", "about:")) else None)
        return c, p, er

    def ready(p):
        p.wait_for_function("() => !!window.FLEXAPP && document.getElementById('view').children.length > 0", timeout=8000)

    def going(p):
        """the line at the top of home's 실제 기기 card after ?go=remote ('' when there is none)"""
        return p.evaluate("""() => { const c = document.querySelector('#view section[aria-labelledby=real-t]'), g = c && c.querySelector('.remgoing');
            return g ? [g.textContent.trim(), g.previousElementSibling === c.querySelector('h3'), g.getAttribute('role')] : ''; }""")

    def boxes(p):
        """[.remmsg text, .remaddr shown, its value, its details open (null: none)] of every remote box on the screen"""
        return p.evaluate("""() => Array.from(document.querySelectorAll('#view .remgo')).map(b => { const m = b.querySelector('.remmsg'), f = b.querySelector('.remaddr'),
            d = f && f.closest('details'); return [m ? m.textContent : null, !!f && f.offsetParent !== null, f ? f.value : null, d && b.contains(d) ? d.open : null]; })""")

    def tap_safari(p, scope):
        """a tap on each Safari로 열기 in scope; the default action stays (an unknown scheme in Chromium leaves the page)"""
        n = p.locator(scope + " a", has_text="Safari로 열기").count()
        for i in range(n):
            p.locator(scope + " a", has_text="Safari로 열기").nth(i).dispatch_event("click")
        return n

    # a) every Safari로 열기 on home, 톤 만들기 and #remote opens the manual's https address in Safari with ?go=remote
    c, p, e = fresh()
    p.goto(URL)
    ready(p)
    hist = p.evaluate("() => history.length")  # a page opened by goto alone, for b)
    for r, n in (("#home", 1), ("#tone", 1), ("#remote", 2)):
        go(p, r)
        got = p.evaluate("""() => [Array.from(document.querySelectorAll('#view a')).filter(a => a.textContent.trim() === 'Safari로 열기').map(a => a.getAttribute('href')),
            Array.from(document.querySelectorAll('[href]')).filter(x => /^x-safari-http:\\/\\//.test(x.getAttribute('href'))).length]""")
        ok(len(got[0]) == n and all(h == WANT for h in got[0]) and got[1] == 0,
           "W44A a) %s: %d Safari로 열기, each %s, no x-safari-http:// (%r)" % (r, n, WANT, got))
    # e) #remote: step 2 of '앱 안에서 열었을 때' says the way goes through the manual (internet), '매일 쓰기' the icon
    go(p, "#remote")
    app = p.locator("#view > .card", has=p.locator("h3", has_text="앱 안에서 열었을 때"))
    steps = app.locator("ol > li").all_inner_texts() if app.count() else []
    daily = p.locator("#view .card", has_text="매일 쓰기").locator("li").all_inner_texts()
    icon = [x for x in daily if "웹 앱으로 열기" in x]
    ok(len(steps) == 3 and "Safari로 열기" in steps[1] and "매뉴얼을 Safari에서 다시 연 뒤 기기 주소로 넘어감" in steps[1] and "인터넷 필요" in steps[1] and "안 열리면 3번" in steps[1],
       "W44A e) #remote step 2: Safari로 열기 reopens the manual in Safari, then the device address (internet) (%r)" % steps[1:2])
    ok(len(icon) == 1 and all(x in icon[0] for x in ("홈 화면에 추가", "끄기", "단축어", "URL 열기")),
       "W44A e) #remote 매일 쓰기: the remote icon (홈 화면에 추가 with 웹 앱으로 열기 off, or a Shortcuts URL 열기) (%r)" % icon)
    vt = p.inner_text("#view")
    ok(all(x in vt for x in ("웹 앱으로 열기", "URL 열기", "인터넷 필요")), "W44A e) #remote holds 웹 앱으로 열기, URL 열기 and 인터넷 필요")
    newtxt += steps[1:2] + icon
    ok(not e, "W44A a) page errors: %s" % e[:3])
    c.close()

    # b) ?go=remote in Safari: the head script goes on to the device address, one navigation, nothing else asked
    st = dev_state("LEMON")
    c, p, e = fresh(st=st)
    try:
        p.goto(URL + "?go=remote", wait_until="commit")
        p.wait_for_url(REMOTE_URL, timeout=5000)
    except Exception:
        pass
    p.wait_for_timeout(300)
    ok(p.url == REMOTE_URL, "W44A b) ?go=remote in Safari ends at the device address (%r)" % p.url)
    ok(st["log"] == [("GET", "/api/v1", None)] and not [x for x in st["log"] if x[1].startswith("/api/v1/object-")],
       "W44A b) the mock's log holds that one navigation and no object- request (%r)" % st["log"][:5])
    ok(p.evaluate("() => history.length") == hist, "W44A b) location.replace: the manual is not left in the back history (%r, %r)" % (p.evaluate("() => history.length"), hist))
    c.close()
    # b2) the head script did not leave (Chromium, as Safari, stops this page's own load once a navigation starts, so
    # the manual draws only when none started; simulated: navigator.standalone reads true until the body's data is
    # read): home says where it is going, the parameter comes off the address, nothing is asked
    st = dev_state("LEMON")
    c, p, e = fresh(init="Object.defineProperty(navigator, 'standalone', {get: function () { return !window.FLEX; }, configurable: true})", st=st)
    p.goto(URL + "?go=remote")
    ready(p)
    p.wait_for_timeout(300)
    g = going(p)
    ok(g and g[0] == "기기 주소로 가는 중 · 안 열리면 아래 리모컨 열기" and g[1] and g[2] == "status",
       "W44A b2) the manual still here: home's 실제 기기 card starts with '기기 주소로 가는 중 · 안 열리면 아래 리모컨 열기' (%r)" % (g,))
    ok(p.evaluate("() => location.search") == "" and st["log"] == [], "W44A b2) the parameter is taken off, nothing asked (%r, %r)" % (p.evaluate("() => location.search"), st["log"][:3]))
    newtxt.append(g[0] if g else "")
    ok(not e, "W44A b2) page errors: %s" % e[:3])
    c.close()

    # c) the same address in a home-screen app: the page stays, says the window is not Safari, asks nothing
    st = dev_state("LEMON")
    c, p, e = fresh(init=APP, st=st)
    p.goto(URL + "?go=remote")
    ready(p)
    p.wait_for_timeout(600)
    g = going(p)
    ok(p.url.startswith("file:") and g and g[0] == "이 창은 Safari가 아님 · 주소 복사 → Safari 주소창에 붙여넣기" and g[1] and g[2] == "status",
       "W44A c) home-screen app: the manual stays and home says 이 창은 Safari가 아님 (%r, %r)" % (p.url, g))
    ok(p.evaluate("() => location.search") == "", "W44A c) the parameter is taken off the address (%r)" % p.evaluate("() => location.search"))
    ok(st["log"] == [], "W44A c) the mock's log is empty (%r)" % st["log"][:3])
    newtxt.append(g[0] if g else "")
    go(p, "#tone")
    go(p, "#home")
    ok(going(p) and going(p)[0] == g[0], "W44A c) the line stays on home after another screen (%r)" % (going(p),))
    ok(not e, "W44A c) page errors: %s" % e[:3])
    c.close()

    # d) home-screen app, a tap on home's Safari로 열기 and the page still in sight: the fallback after 1.5 s
    c, p, e = fresh(init=APP)
    p.goto(URL)
    ready(p)
    go(p, "#home")
    ok(going(p) == "", "W44A d) no going line without ?go=remote (%r)" % (going(p),))
    n = tap_safari(p, HOME)
    p.wait_for_timeout(800)
    early = boxes(p)
    try:
        p.wait_for_function("t => ((document.querySelector('#view section[aria-labelledby=real-t] .remmsg') || {}).textContent || '').indexOf(t) >= 0", arg="Safari가 안 열렸으면 주소 복사", timeout=2500)
    except Exception:
        pass
    got = boxes(p)
    ok(n == 1 and early and early[0][0] == "" and not early[0][1], "W44A d) nothing shown in the first 0.8 s after the tap (%r)" % early)
    ok(got and got[0][0] == FALL and got[0][1] and got[0][2] == REMOTE_URL and got[0][3] is True and p.url.startswith("file:"),
       "W44A d) still in sight after 1.5 s: '%s', the device address shown, its details open (%r, %r)" % (FALL, got, p.url))
    h = p.evaluate("() => Math.round(document.querySelector('#view section[aria-labelledby=real-t] .remaddr').getBoundingClientRect().height)")
    ok(h >= 44, "W44A d) the address field at least 44 px (%r)" % h)
    newtxt.append(got[0][0] if got else "")
    # the manual left sight 200 ms after the tap (Safari came up): no fallback
    p2 = c.new_page()
    e2 = []
    p2.on("pageerror", lambda x: e2.append(str(x)))
    p2.goto(URL)
    ready(p2)
    go(p2, "#home")
    tap_safari(p2, HOME)
    p2.wait_for_timeout(200)
    p2.evaluate("() => { Object.defineProperty(document, 'visibilityState', {value: 'hidden', configurable: true}); document.dispatchEvent(new Event('visibilitychange')); }")
    p2.wait_for_timeout(2000)
    got2 = boxes(p2)
    ok(got2 and got2[0][0] == "" and not got2[0][1], "W44A d) hidden 200 ms after the tap: no fallback after 2 s (%r)" % got2)
    ok(not e and not e2, "W44A d) page errors: %s %s" % (e[:3], e2[:3]))
    c.close()

    # f) 320, 375 and 390 px: home and #remote with the lines shown, nothing sideways
    for w, hh in ((320, 568), (375, 667), (390, 844)):
        c, p, e = fresh(init=APP, vp=(w, hh))
        p.goto(URL + "?go=remote")
        ready(p)
        for r, sc in (("#home", HOME), ("#remote", "#view")):
            go(p, r)
            tap_safari(p, sc)
            try:
                p.wait_for_function("t => Array.from(document.querySelectorAll('#view .remmsg')).some(m => m.textContent.indexOf(t) >= 0)", arg="Safari가 안 열렸으면", timeout=2500)
            except Exception:
                pass
            p.wait_for_timeout(100)
            sw = p.evaluate("""() => [document.documentElement.scrollWidth, innerWidth, Array.from(document.querySelectorAll('#view .remmsg')).filter(m => m.textContent.indexOf('Safari가 안 열렸으면') >= 0).length,
                Array.from(document.querySelectorAll('#view .remgoing, #view .remmsg, #view .remaddr')).filter(x => x.offsetParent !== null && x.getBoundingClientRect().right > innerWidth + 0.5).length]""")
            want = 1 if r == "#home" else 2
            ok(sw[0] <= sw[1] and sw[2] == want and sw[3] == 0, "W44A f) %d px %s: %d fallback line(s) shown, no horizontal scroll (%r)" % (w, r, want, sw))
        ok(not e, "W44A f) %d px page errors: %s" % (w, e[:3]))
        c.close()

    ok(not [t for t in newtxt if BAN.search(t)], "W44A no banned word or em dash in the new text (%r)" % [BAN.findall(t) for t in newtxt if BAN.search(t)])
    ok(taps and all(t == WANT for t in taps), "W44A the taps went to %s only (%d %r)" % (WANT, len(taps), sorted(set(taps))))
    ok(not out, "W44A no request leaves the manual (%r)" % out[:5])

def w40_gpt4(browser, kw):
    """v0.25.0, GPT review v0.4.0 (app side). T15: the tab's Scene line works out what to press from this bar's Scene to
    the next bar's in score order (YOU with 프리코러스 and 후렴 1 swapped read 유지 at 8→9 and FS2 at 16→17); the stage
    keeps the edited play order, 처음 순서로 and a rename keep the bars, LEMON's 'm1~5' ranges and Bank-change-impossible
    still hold. T11/T12: a score whose part ids do not match the list, or whose second part is a bar short, is not
    drawn. T13/T14: bar times after an hour, for some bars only, or starting after the song file ends play on the tempo
    grid with the reason. V09-V12: io Input Gain outside -60~12 dB (S01), io.inputs, a setting without a value and an
    input given twice are refused (AI) or left to the hand list unwritten (repository), the validator says the same,
    the in-range values are still written. A07: the stereo width note follows the direction; similar and excluded
    widths say nothing; a kept (-) doubler is never guessed. UX: the home Scene buttons open their own Scene and Bank
    (no request), 톤 만들기 says 기기에서 현재 Rig 편집 and that the app sends nothing, the compass line only on
    iPhone/iPad, 주소 복사 and the checks folded in '연결이 안 돼요' (official editor, Userscripts, IP), the four tiles
    still above the tab bar."""
    import io
    import zipfile
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import validate_rigdesign as VR
    db = VR.load_db(ROOT)
    R = rigs()
    IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
    BAN = re.compile("꼭|바로|따로|보통|—")
    out = []

    def fresh(rig=None, ua=None, init=None, downloads=False):
        k = dict(kw)
        if ua:
            k["user_agent"] = ua
        if downloads:
            k["accept_downloads"] = True
        c = browser.new_context(**k)

        def gate(route):
            u = route.request.url
            if u.startswith(("file:", "data:", "blob:", "about:")):
                route.continue_()
            else:
                out.append(u)
                route.abort()
        c.route("**/*", gate)
        if init:
            c.add_init_script(init)
        p = c.new_page()
        p.set_default_timeout(8000)
        er = []
        p.on("pageerror", lambda e: er.append(str(e)))
        p.goto(URL)
        p.wait_for_timeout(200)
        if rig:
            go(p, "#tab--" + rig)
            p.wait_for_selector("#tpjson", state="attached", timeout=5000)
        return c, p, er

    def pick(page, files):
        if page.locator("#tpjson").count():
            page.set_input_files("#tpjson", files=files)
        else:
            page.click("[data-tp=sheet]")
            page.wait_for_timeout(150)
            page.set_input_files("#tpjson2", files=files)

    def jbuf(name, data):
        return [{"name": name, "mimeType": "application/json", "buffer": json.dumps(data).encode("utf-8")}]

    def zbuf(name, entries):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            for n, t in entries:
                z.writestr(n, t if isinstance(t, str) else json.dumps(t))
        return [{"name": name, "mimeType": "application/zip", "buffer": buf.getvalue()}]

    def wait_bars(page, bars):
        try:
            page.wait_for_function("n => document.querySelectorAll('.tp-m').length === n", arg=bars, timeout=6000)
        except Exception:
            pass
        page.wait_for_timeout(300)

    def load(page, files, bars):
        pick(page, files)
        wait_bars(page, bars)

    def msg_now(page):
        return page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""

    def time_line(page):
        page.click("[data-tp=sheet]")
        page.wait_for_timeout(150)
        t = page.inner_text("#sheet")
        page.keyboard.press("Escape")
        page.wait_for_timeout(100)
        return "timeline" if "시간 마디별 시각" in t else ("grid" if "시간 고정 템포" in t else "?")

    def line_at(page, mi):
        page.click("[data-tp=seek][data-a='%d']" % mi)
        page.wait_for_timeout(200)
        return page.inner_text("#tpscene") if page.locator("#tpscene").count() else ""

    def plain_bars(sections, fret):
        return [{"measure": no, "section": sec, "events": [{"duration_eighths": 2, "notes": [{"string": 6, "fret": fret}]} for _ in range(4)]}
                for no, sec in sections]

    def song_bars(rid):
        # one bar a measure, sections from the song's own bar ranges ('1–8마디 · 0:01', '9–16 · 0:18', 'm1~5 · 0:00')
        lay = []
        for x in [s for s in json.load(open(os.path.join(ROOT, "data", "songs.json"), encoding="utf-8"))["songs"] if s["rig"] == rid][0]["perform"]["sections"]:
            m = re.match(r"^[mM]?(\d+)\s*[–~-]\s*(\d+)", x["sub"])
            lay += [(no, x["name"]) for no in range(int(m.group(1)), int(m.group(2)) + 1)]
        return lay

    def move(page, rid, i, d):
        go(page, "#rig--%s--cue" % rid)
        page.locator('[data-secedit="%d"]' % i).click()
        page.locator('[data-secmove="%d:%d"]' % (i, d)).click()
        page.wait_for_timeout(150)

    # ---- T15: YOU with 2 프리코러스 and 3 후렴 1 swapped on the rig page; the tab follows the score
    ctx, page, errs = fresh("YOU")
    lay = song_bars("YOU")
    load(page, jbuf("you.json", {"tempo_bpm": 110, "time_signature": [4, 4], "tracks": {"Lead": plain_bars(lay, 7)}}), 96)
    b8, b16 = line_at(page, 7), line_at(page, 15)
    ok("1마디 뒤 프리코러스 · FS2 → A2 DRIVE" in b8 and "1마디 뒤 후렴 1 · 유지" in b16, "W40G T15 before the edit: 8→9 FS2, 16→17 유지 (%r, %r)" % (b8, b16))
    move(page, "YOU", 1, 1)
    order = page.evaluate("() => ((window.FLEXAPP.REC().perf.YOU || {}).s || []).map(x => [x.name, x.sub])")
    ok([x[0] for x in order[:3]] == ["벌스 1", "후렴 1", "프리코러스"] and order[1][1].startswith("17–28"), "W40G T15 the play order is edited, bar ranges kept (%r)" % order[:3])
    row = page.evaluate("() => Array.from(document.querySelectorAll('.secs li .act')).slice(0, 3).map(e => e.textContent)")
    ok(row[:3] == ["Rig 불러온 상태 그대로 · A1 CLEAN", "FS2 → A2 DRIVE", "유지 · A2 DRIVE"], "W40G T15 the rig page keeps the stage's order and its presses (%r)" % row)
    go(page, "#play--YOU")
    page.wait_for_timeout(150)
    n0 = txt(page, "#stage .nxt b")
    if page.locator("#stage [data-pnext]").count():
        page.locator("#stage [data-pnext]").click()
        page.wait_for_timeout(150)
    s1, n1 = txt(page, "#stage h2.sec"), txt(page, "#stage .nxt b")
    ok(n0 == "후렴 1 · FS2" and s1 == "후렴 1" and n1 == "프리코러스 · 유지", "W40G T15 the stage plays the edited order with its own presses (%r, %r, %r)" % (n0, s1, n1))
    go(page, "#tab--YOU")
    wait_bars(page, 96)
    a8, a16 = line_at(page, 7), line_at(page, 15)
    ok("1마디 뒤 프리코러스 · FS2 → A2 DRIVE" in a8, "W40G T15 bar 8→9 after the swap: FS2 from A1 CLEAN to A2 DRIVE (%r)" % a8)
    ok("1마디 뒤 후렴 1 · 유지" in a16 and "FS2" not in a16, "W40G T15 bar 16→17 after the swap: 유지 (A2 DRIVE stays) (%r)" % a16)
    # a rename keeps the bars and the presses; 처음 순서로 brings the song's order back, the tab is the same
    go(page, "#rig--YOU--cue")
    page.locator('[data-secedit="2"]').click()
    page.fill("#se-name", "프리 고침")
    page.locator("[data-secsave]").click()
    page.wait_for_timeout(150)
    go(page, "#tab--YOU")
    wait_bars(page, 96)
    r8, r12 = line_at(page, 7), line_at(page, 11)
    ok("1마디 뒤 프리 고침 · FS2 → A2 DRIVE" in r8 and "프리 고침" in r12 and "A2 DRIVE" in r12, "W40G T15 a renamed section keeps its bars (%r, %r)" % (r8, r12))
    go(page, "#rig--YOU--cue")
    page.locator("[data-secreset]").click()
    page.locator("[data-secreset]").click()
    page.wait_for_timeout(150)
    ok(page.evaluate("() => !window.FLEXAPP.REC().perf.YOU"), "W40G T15 처음 순서로 drops the edited order")
    go(page, "#tab--YOU")
    wait_bars(page, 96)
    c8, c16 = line_at(page, 7), line_at(page, 15)
    ok("1마디 뒤 프리코러스 · FS2 → A2 DRIVE" in c8 and "1마디 뒤 후렴 1 · 유지" in c16, "W40G T15 restored: the same presses (%r, %r)" % (c8, c16))
    ok(not errs, "W40G T15 YOU page errors: %s" % errs[:3])
    ctx.close()
    # LEMON's 'm1~5' ranges, the order edited (프리코러스 1 below 후렴 1): 22→23 is still FS2 to A2 LEAD, 32→33 FS1
    ctx, page, errs = fresh("LEMON")
    load(page, jbuf("lemon.json", {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"Lead": plain_bars(song_bars("LEMON"), 5)}}), 92)
    l22 = line_at(page, 21)
    move(page, "LEMON", 3, 1)
    go(page, "#tab--LEMON")
    wait_bars(page, 92)
    m22, m32 = line_at(page, 21), line_at(page, 31)
    ok("1마디 뒤 후렴 1 · FS2 → A2 LEAD" in l22 and "1마디 뒤 후렴 1 · FS2 → A2 LEAD" in m22 and "1마디 뒤 간주 · FS1 → A1 ARP" in m32,
       "W40G T15 LEMON m1~5 ranges, edited order: the tab keeps the score's presses (%r, %r, %r)" % (l22, m22, m32))
    ok(not errs, "W40G T15 LEMON page errors: %s" % errs[:3])
    ctx.close()
    # Bank change impossible (switches read as On Press on the unit) still says so on the tab; On Release names the hold
    for fn, want in (("On Press", "1마디 뒤 S2 · Bank 전환 불가 → B1 FUZZ-SYNTH"), ("On Release", "1마디 뒤 S2 · FS2 길게 → Bank B, FS1")):
        rec = {"v": 3, "env": {"fsFn": fn}, "tut": {}, "steps": {}, "chk": {}, "diag": {}, "lvl": {}, "bpm": {}, "ui": {}, "prac": {}, "ts": {}, "perf": {"MOTP": {"t": "2026-12-12 00:00:00", "s": [
            {"name": "S2", "scene": "B1 FUZZ-SYNTH", "sub": "3–4"}, {"name": "S1", "scene": "A1 SYNTH-ARP", "sub": "1–2"}]}}}
        ctx, page, errs = fresh("MOTP", init="try{localStorage.setItem('flexrig.v3', %s)}catch(e){}" % json.dumps(json.dumps(rec)))
        load(page, jbuf("motp.json", {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"Lead": plain_bars([(1, "a"), (2, "a"), (3, "b"), (4, "b")], 3)}}), 4)
        s2 = line_at(page, 1)
        ok(want in s2, "W40G T15 MOTP %s: A1 → B1 on the tab (%r)" % (fn, s2))
        ok(not errs, "W40G T15 MOTP page errors: %s" % errs[:3])
        ctx.close()

    # ---- T11/T12: part ids and every part's bars
    ctx, page, errs = fresh("YOU")
    full = tab_sample_xml()
    p2 = full.index('<part id="P2">')
    for label, xml, want in (("a body under another id", full[:p2] + full[p2:].replace('<part id="P2">', '<part id="P9">'), "악보 파트 ID가 맞지 않음 (목록 P2에 본문 없음 · 본문 P9)"),
                             ("the second part a bar short", full[:p2] + full[p2:].replace('<measure number="8">', '<!--8-->').split('<!--8-->')[0] + '</part></score-partwise>',
                              "마디 수가 다름 (Rhythm: JSON 8, 악보 7)")):
        load(page, zbuf("x.zip", [("s/sample_v0.2.0.json", tab_sample()), ("s/sample_v0.2.0.musicxml", xml)]), 8)
        page.wait_for_timeout(800)
        msg = msg_now(page)
        ok(page.locator("#tpat").count() == 0 and page.locator(".tp-m").count() == 8 and want in msg,
           "W40G T11/T12 %s: not drawn, the simple tab and the reason (%r)" % (label, msg[:220]))
    load(page, zbuf("g.zip", [("s/sample_v0.2.0.json", tab_sample()), ("s/sample_v0.2.0.musicxml", full)]), 8)
    page.wait_for_timeout(800)
    ok("맞지 않아" not in msg_now(page), "W40G T11/T12 the matching score is taken (%r)" % msg_now(page)[:160])
    ok(not errs, "W40G T11/T12 page errors: %s" % errs[:3])
    ctx.close()

    # ---- T13/T14: bar times after an hour, for some bars only, after the song file's end
    ctx, page, errs = fresh("YOU")
    NOTE = "마디별 시각을 쓰지 않음"
    for label, val, want in (("a first bar at 700000 s", [700000 + 2 * i for i in range(8)], "3600초(1시간)보다 뒤"),
                             ("bar 2 without a time", [0, None, 4, 6, 8, 10, 12, 14], "8마디 가운데 1마디 시각 없음"),
                             ("times for two bars of eight", [0, 2], "8마디 가운데 6마디 시각 없음")):
        d = tab_sample()
        d["measure_start_seconds"] = val
        load(page, jbuf("tl.json", d), 8)
        msg = msg_now(page)
        ok(page.locator(".tp-m").count() == 8 and msg.count(NOTE) == 1 and want in msg and "고정 템포로 재생" in msg,
           "W40G T13/T14 %s: the file loads, the reason once (%r)" % (label, msg[:200]))
        ok(time_line(page) == "grid", "W40G T13/T14 %s: the tempo grid" % label)
    d = tab_sample()
    d["measure_start_seconds"] = [10 + 2 * i for i in range(8)]
    load(page, jbuf("late.json", d), 8)
    ok(NOTE not in msg_now(page) and time_line(page) == "timeline", "W40G T13 bars from 10 s without a song file: the bar timeline (%r)" % msg_now(page)[:120])
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.set_input_files("#tpaud2", files=[{"name": "short.wav", "mimeType": "audio/wav", "buffer": silent_wav(3)}])
    wait_bars(page, 8)
    page.wait_for_timeout(500)
    msg = msg_now(page)
    ok("첫 마디 10초, 음원 길이 3초보다 뒤" in msg and "고정 템포로 재생" in msg and time_line(page) == "grid",
       "W40G T13 bars from 10 s with a 3 s song file: the tempo grid and why (%r)" % msg[:200])
    ok(not errs, "W40G T13/T14 page errors: %s" % errs[:3])
    ctx.close()

    # ---- V09-V12 (AI answer refused, repository design: hand list, nothing written), the validator in step
    ctx, page, errs = fresh(downloads=True)
    good = lambda: {"rig": "REVIEW", "path": "Straight", "tempo": {"mode": "Current"}, "savedScene": "A1 CLEAN",
                    "blocks": [{"slot": 1, "block": "Amp", "params": {"Type": "65 Black SR"}, "control": "scene"}], "scenes": {"A1 CLEAN": {"1": "O"}}}

    def answer(d):
        go(page, "#ai")
        page.fill("#aibox", json.dumps(d, ensure_ascii=False))
        page.click("[data-aicheck]")
        page.wait_for_timeout(150)
        h, m = page.evaluate("location.hash"), (page.inner_text("#aimsg") if page.locator("#aimsg").count() else "")
        f = None
        if h.startswith("#ai--T"):
            with page.expect_download() as dl:
                page.click("[data-rigsave]")
            f = rig_open(open(dl.value.path(), encoding="utf-8").read())
            page.click("[data-aidel]")
            page.click("[data-aidel]")
            page.wait_for_timeout(150)
        return h, m, f

    def pycodes(d):
        tmp = tempfile.mkdtemp()
        try:
            p = os.path.join(tmp, "case.rigdesign.json")
            with open(p, "w", encoding="utf-8") as fh:
                json.dump(d, fh, ensure_ascii=False)
            return [i["code"] for i in VR.validate(p, db)[1].items if i["level"] == "ERROR"]
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    cases = (("V09 Input Gain 999 dB", lambda d: d.__setitem__("io", {"input": [{"label": "Input Gain", "kind": "physical", "value": 999, "unit": "dB"}]}),
              "io.input[0] Input Gain 999 dB: -60~12 dB 안의 숫자여야 함 [공식 S01]", "E-IO"),
             ("V09 Gate Thrsh 5 dB", lambda d: d.__setitem__("io", {"input": [{"label": "Gate Thrsh", "value": 5, "unit": "dB"}]}), "Gate Thrsh 5 dB: -120~0 dB", "E-IO"),
             # v0.25.0 review: a unit other than dB is named as the cause (w40_fix)
             ("V09 Input Gain in %", lambda d: d.__setitem__("io", {"input": [{"label": "Input Gain", "value": 2, "unit": "%"}]}), 'Input Gain 2: 단위 "%" (dB여야 함)', "E-IO"),
             ("V10 io.inputs", lambda d: d.__setitem__("io", {"inputs": [{"label": "Input Gain", "kind": "physical", "value": 2}]}), "io.inputs: input·output만", "E-TOP-TYPE"),
             ("V11 a setting without a value", lambda d: d["blocks"][0].__setitem__("settings", [{"key": "GainA", "label": "Gain", "kind": "physical"}]),
              '슬롯 1 Amp: settings[0] "Gain": value가 없음', "E-SETTING"),
             ("V11 an io entry without a value", lambda d: d.__setitem__("io", {"input": [{"label": "Gate Thrsh", "kind": "physical", "unit": "dB"}]}),
              'io.input[0] "Gate Thrsh": value가 없음', "E-SETTING"),
             ("V12 Input Gain 1 and 3", lambda d: d.__setitem__("io", {"input": [{"label": "Input Gain", "kind": "physical", "value": 1}, {"label": "Input Gain", "kind": "physical", "value": 3}]}),
              'io.input "Input Gain" 2번 (1, 3): 하나만', "E-IO"))
    for label, fn, want, code in cases:
        d = good()
        fn(d)
        h, m, f = answer(d)
        ok(h == "#ai" and "고칠 것 1건" in m and want in m, "W40G %s: an AI design is refused with the reason (%s %r)" % (label, h, m[:240]))
    d = good()
    d["io"] = {"input": [{"label": "Input Gain", "value": -60, "unit": "dB"}, {"label": "Gate Thrsh", "value": -120}]}
    h, m, f = answer(d)
    ok(f is not None and f["patch"]["children"]["Input"]["children"].get("InputGain") == {"type": 0, "value": -60}
       and f["patch"]["children"]["Input"]["children"].get("GateThresh") == {"type": 0, "value": -120},
       "W40G V09 the range ends are written (%r)" % (f and f["patch"]["children"]["Input"]["children"]))

    def repo(rid, d):
        page.evaluate("([id, d]) => { window.FLEX.rigfile.designs[id] = d; }", [rid, d])
        go(page, "#home")  # the same address twice draws nothing new
        go(page, "#send--" + rid)
        page.evaluate("document.querySelector('#view details.snd').open = true")
        sv = page.locator("#view details.snd").text_content()
        if "파일로 못 만듦" in sv or page.locator("[data-rigsave]").is_disabled():
            return sv, None
        with page.expect_download() as dl:
            page.click("[data-rigsave]")
        return sv, rig_open(open(dl.value.path(), encoding="utf-8").read())
    stock = json.loads(json.dumps(R["HYSTERIA"]))
    sv, f = repo("HYSTERIA", stock)
    ok(f is not None and f["patch"]["children"]["Input"]["children"].get("InputGain") == {"type": 0, "value": 0.0}
       and f["patch"]["children"]["Input"]["children"].get("GateThresh") == {"type": 0, "value": -60} and not pycodes(stock),
       "W40G V09 stock HYSTERIA: Input Gain 0 and Gate Thrsh -60 still written, no validator error (%r)" % (f and f["patch"]["children"]["Input"]["children"]))
    for label, fn, want, code in (("V09 Input Gain 999", lambda d: d["io"]["input"][0].__setitem__("value", 999), "io.input[0] Input Gain 999 dB: -60~12 dB 안의 숫자여야 함 [공식 S01] → 파일에 넣지 않음", "E-IO"),
                                  ("V12 Input Gain 0 and 3", lambda d: d["io"]["input"].append(dict(d["io"]["input"][0], value=3)), 'io.input "Input Gain" 2번 (0, 3): 하나만 → 파일에 넣지 않음', "E-IO"),
                                  ("V10 io.inputs", lambda d: d["io"].__setitem__("inputs", []), "io.inputs: input·output만", "E-TOP-TYPE"),
                                  ("V11 a setting without a value", lambda d: [b for b in d["blocks"] if b.get("settings")][0]["settings"][0].pop("value"), "value가 없음", "E-SETTING")):
        d = json.loads(json.dumps(R["HYSTERIA"]))
        fn(d)
        sv, f = repo("HYSTERIA", d)
        inp = f["patch"]["children"]["Input"]["children"] if f else {}
        ok(f is not None and want in sv and (code == "E-SETTING" or ("InputGain" not in inp) == label.startswith(("V09", "V12"))),
           "W40G %s on a repository design: the file is made, the value on the hand list, not written (%r, %r)" % (label, [x for x in sv.split("\n") if "input" in x or "value" in x][:2], inp))
        ok(code in pycodes(d), "W40G %s: the validator says %s (%r)" % (label, code, pycodes(d)))
    ok(not [rid for rid in R if pycodes(R[rid])], "W40G the ten repository rigs have no validator error")
    ok(not errs, "W40G V09-V12 page errors: %s" % errs[:3])
    ctx.close()

    # ---- A07: the width note follows the direction; similar and excluded say nothing; a kept (-) doubler is not guessed
    import random
    rnd = random.Random(7)
    times = []
    t = 0.3
    while t < 7.2:
        times.append(round(t, 3))
        t += rnd.choice([0.35, 0.45, 0.55, 0.7])
    wide = synth_wav("orig", notes=times, attack_ms=2, decay_db=10, stereo="wide")
    narrow = synth_wav("mine", notes=times, attack_ms=2, decay_db=10, stereo="narrow")
    mono = synth_wav("mono", notes=times, attack_ms=2, decay_db=10)
    ctx, page, errs = fresh()

    def compare(rid, a, b, sc):
        go(page, "#rig--%s--check" % rid)
        page.wait_for_selector("#tca", state="attached", timeout=5000)
        page.evaluate("() => { const o = document.getElementById('tcout'); if (o) o.value = ''; }")
        if a:
            page.set_input_files("#tca", files=[{"name": "orig.wav", "mimeType": "audio/wav", "buffer": a}])
        page.set_input_files("#tcb", files=[{"name": "mine.wav", "mimeType": "audio/wav", "buffer": b}])
        try:
            page.wait_for_function("() => ((document.getElementById('tcout') || {}).value || '').length > 0", timeout=30000)
        except Exception:
            pass
        page.select_option("#tcsc", sc)
        try:
            page.wait_for_function("(n) => ((document.getElementById('tcout') || {}).value || '').indexOf('· ' + n + ' · 강도') >= 0", arg=sc, timeout=5000)
        except Exception:
            pass
        o = page.input_value("#tcout") if page.locator("#tcout").count() else ""
        return [x for x in o.splitlines() if "넓음" in x or "Doubler" in x or "모노" in x], o
    w, o = compare("YOU", narrow, wide, "A1 CLEAN")
    ok(o and any("내 소리가 넓음: 이 Rig에는 Stereo Doubler가 없음" in x for x in w) and not [x for x in w if "원곡이 넓음" in x],
       "W40G A07 YOU (no doubler), original narrow, mine wide: '내 소리가 넓음', never '원곡이 넓음' (%r)" % w)
    w, o = compare("YOU", wide, narrow, "A1 CLEAN")
    ok(o and any("원곡이 넓음: 이 Rig에는 Stereo Doubler가 없음" in x for x in w) and not [x for x in w if "내 소리가 넓음" in x],
       "W40G A07 YOU, original wide, mine narrow: '원곡이 넓음' (%r)" % w)
    w, o = compare("YOU", wide, wide, "A1 CLEAN")
    ok(o and not [x for x in w if "넓음" in x], "W40G A07 YOU, the same width: no width note (%r)" % w)
    w, o = compare("YOU", wide, mono, "A1 CLEAN")
    ok(o and not [x for x in w if "넓음" in x] and any("내 녹음이 모노" in x for x in w), "W40G A07 YOU, my take mono: width not compared, said so (%r)" % w)
    # LEMON slot 9 Stereo Doubler: A1 ARP X, A2 LEAD O; mine wider
    w, o = compare("LEMON", narrow, wide, "A1 ARP")
    ok(o and any("내 소리가 넓음: 9 Stereo Doubler는 이 Scene에서 꺼짐" in x for x in w) and not [x for x in w if "X → O" in x or "원곡이 넓음" in x],
       "W40G A07 LEMON X in A1 ARP, mine wider: no 켜기, the doubler named off (%r)" % w)
    page.select_option("#tcsc", "A2 LEAD")
    page.wait_for_timeout(300)
    w = [x for x in page.input_value("#tcout").splitlines() if "Doubler" in x]
    ok(any(x.startswith("- 9 Stereo Doubler Width 70 → ") and "내 소리가 넓음" in x for x in w), "W40G A07 LEMON O in A2 LEAD, mine wider: Width down (%r)" % w)
    page.evaluate("() => { window.FLEX.rigfile.designs.LEMON.scenes['A1 ARP']['9'] = '-'; }")
    page.select_option("#tcsc", "A1 ARP")
    page.wait_for_timeout(300)
    w = [x for x in page.input_value("#tcout").splitlines() if "Doubler" in x or "넓음" in x]
    ok(not [x for x in w if x.startswith("- ") or "꺼짐" in x or "켜기" in x or "원곡이 넓음" in x] and any("유지(-)" in x and "9 Stereo Doubler" in x for x in w),
       "W40G A07 LEMON kept (-) in A1 ARP, mine wider: no candidate, no on/off said, only the unknown-state note (%r)" % w)
    page.evaluate("() => { window.FLEX.rigfile.designs.LEMON.scenes['A1 ARP']['9'] = 'X'; }")
    ok(not errs, "W40G A07 page errors: %s" % errs[:3])
    ctx.close()

    # ---- UX: home Scene buttons, 톤 만들기 wording, the compass line on iPhone/iPad only, '연결이 안 돼요'
    newtxt = []
    ctx, page, errs = fresh(ua=IOS)
    go(page, "#home")
    btns = page.evaluate("() => Array.from(document.querySelectorAll('#view .nowrig .scb a')).map(a => a.textContent)")
    ok(len(btns) == 3 and page.locator("#view .nowrig .scb a").first.get_attribute("href") == "#rig--LEMON", "W40G home 최근 곡 LEMON with three Scene buttons (%r)" % btns)
    for i, sc in ((2, "A3 SOLO"), (1, "A2 LEAD"), (0, "A1 ARP")):
        go(page, "#home")
        page.locator("#view .nowrig .scb a").nth(i).click()
        page.wait_for_timeout(150)
        cur = page.evaluate("() => [location.hash, (document.querySelector('.scn [data-scene][aria-pressed=true]') || {}).getAttribute ? document.querySelector('.scn [data-scene][aria-pressed=true]').getAttribute('data-scene') : null]")
        ok(cur == ["#rig--LEMON", sc], "W40G home %s button opens the rig page with %s picked (%r)" % (sc[:2], sc, cur))
    # the Bank goes along: HYSTERIA's page left on Bank B, then A2 from home shows Bank A with A2
    go(page, "#rig--HYSTERIA")
    page.locator('[data-bank="B"]').click()
    page.wait_for_timeout(100)
    go(page, "#home")
    page.locator("#view .nowrig .scb a").nth(1).click()
    page.wait_for_timeout(150)
    cur = page.evaluate("() => [location.hash, (document.querySelector('[data-bank][aria-pressed=true]') || {}).textContent, (document.querySelector('.scn [data-scene][aria-pressed=true]') || {}).textContent]")
    ok(cur[0] == "#rig--HYSTERIA" and cur[1] == "A" and "A2 CHORUS" in (cur[2] or ""), "W40G home A2 button on HYSTERIA: Bank A and A2 picked, not the Bank B left open (%r)" % cur)
    # 톤 만들기: the tile and the hub
    go(page, "#home")
    tl = page.evaluate("() => Array.from(document.querySelectorAll('#view .goals a')).map(a => [(a.querySelector('.gt b') || {}).textContent, (a.querySelector('.gt span') || {}).textContent])")
    # v0.25.1 '곡 설계 · 비교 · 파일' (GPT review v0.5.0 UX, w42_find)
    ok(tl[:1] == [["톤 만들기", "곡 설계 · 비교 · 파일"]], "W40G the 톤 만들기 tile says 곡 설계 · 비교 · 파일 (%r)" % tl[:1])
    card = page.locator("#view section[aria-labelledby=real-t]")
    hint = page.evaluate("() => Array.from(document.querySelectorAll('#view section[aria-labelledby=real-t] p')).map(p => p.textContent.trim()).filter(t => /나침반/.test(t))")
    ok(len(hint) == 1 and page.locator("#view section[aria-labelledby=real-t] p", has_text="나침반").first.is_visible(), "W40G iPhone: the compass line in sight on home (%r)" % hint)
    shown = """() => Array.from(document.querySelectorAll('#view section[aria-labelledby=real-t] .remgo .btn')).map(b => [b.textContent.trim(), b.offsetParent !== null && !b.closest('details:not([open])')])"""
    vis = page.evaluate(shown)
    # v0.25.0 review: 설정 방법 folded with 주소 복사 (the row wrapped at 375 px, w40_fix)
    ok(vis == [["리모컨 열기", True], ["Safari로 열기", True], ["주소 복사", False], ["설정 방법", False]], "W40G iPhone home: 리모컨 열기, Safari로 열기 in sight, 주소 복사 and 설정 방법 folded (%r)" % vis)
    det = card.locator("details.remhelp")
    ok(det.count() == 1 and not det.evaluate("e => e.open") and det.locator("summary").inner_text().strip() == "연결이 안 돼요", "W40G '연결이 안 돼요' folded")
    steps = det.locator("ol li").all_text_contents()
    ok(len(steps) == 3 and "headrushflexprime.local" in steps[0] and "공식 편집기" in steps[0] and "Userscripts" in steps[1] and "항상 허용" in steps[1]
       and "업데이트 확인" in steps[1] and "IP 주소" in steps[2], "W40G the checks in order: official editor, Userscripts and version, IP address (%r)" % [s[:30] for s in steps])
    if det.count():
        det.locator("summary").click()
        page.wait_for_timeout(100)
        det.locator("[data-remaddr]").click()
        page.wait_for_timeout(150)
    msg = det.locator(".remmsg").inner_text() if det.locator(".remmsg").count() else ""
    ok("Safari 주소창에 붙여넣기" in msg or "길게 눌러" in msg, "W40G 주소 복사 inside '연결이 안 돼요' answers (%r)" % msg)
    newtxt += [card.inner_text()] + steps
    page.evaluate("() => { const d = document.querySelector('#view .remhelp'); if (d) d.open = false; window.scrollTo(0, 0); }")
    fold = page.evaluate("""() => { const t = document.querySelector('[data-tab="home"]').parentElement.getBoundingClientRect().top;
        return [t, Array.from(document.querySelectorAll('#view .goals a')).slice(0, 4).map(a => Math.round(a.getBoundingClientRect().bottom))]; }""")
    ok(fold[1] and max(fold[1]) <= fold[0], "W40G iPhone 390 x 844: the first four tiles above the tab bar (%r)" % fold)
    go(page, "#tone")
    tt = page.inner_text("#view")
    secs = page.evaluate("() => Array.from(document.querySelectorAll('#view h3.sech')).map(h => h.textContent.trim())")
    # v0.25.1 '기기에서 열린 Rig 편집' (GPT review v0.5.0 UX, w42_find)
    ok(secs == ["앱에서 설계", "기기에서 열린 Rig 편집"] and "앱에서 기기로 자동 전송 없음" in tt and "리모컨 반영" not in tt and "반영은" not in tt,
       "W40G #tone: 기기에서 열린 Rig 편집 and the app sends nothing (%r)" % secs)
    ok(page.locator("#view details.remhelp").count() == 1 and len(page.evaluate("() => Array.from(document.querySelectorAll('#view p')).filter(p => /나침반/.test(p.textContent))")) == 1,
       "W40G iPhone #tone: the same fold and the compass line")
    newtxt += [tt]
    go(page, "#remote")
    rc = page.locator("#view > .card", has=page.locator("h3", has_text="연결이 안 돼요"))
    rs = rc.locator("ol li").all_text_contents() if rc.count() else []
    ok(rc.count() == 1 and rs == steps, "W40G #remote has the same '연결이 안 돼요' card (%r)" % [s[:20] for s in rs])
    ok(not errs, "W40G iPhone page errors: %s" % errs[:3])
    ctx.close()
    # desktop: no compass line on home and #tone; the fold stays (설정 방법 in it, v0.25.0 review); the tiles above the tab bar
    ctx, page, errs = fresh()
    go(page, "#home")
    ct = page.inner_text("#view section[aria-labelledby=real-t]")
    vis = page.evaluate(shown)
    # v0.25.0 review: 설정 방법 folded with 주소 복사 (w40_fix)
    ok("나침반" not in page.inner_html("#view section[aria-labelledby=real-t]") and vis == [["리모컨 열기", True], ["주소 복사", False], ["설정 방법", False]],
       "W40G desktop home: no compass line, 리모컨 열기 in sight, 주소 복사 and 설정 방법 folded (%r)" % vis)
    page.evaluate("() => window.scrollTo(0, 0)")
    fold = page.evaluate("""() => { const t = document.querySelector('[data-tab="home"]').parentElement.getBoundingClientRect().top;
        return [t, Array.from(document.querySelectorAll('#view .goals a')).slice(0, 4).map(a => Math.round(a.getBoundingClientRect().bottom))]; }""")
    ok(fold[1] and max(fold[1]) <= fold[0], "W40G desktop 390 x 844: the first four tiles above the tab bar (%r)" % fold)
    go(page, "#tone")
    ok("나침반" not in page.inner_html("#view") and page.locator("#view details.remhelp").count() == 1, "W40G desktop #tone: no compass line, the fold")
    page.set_viewport_size({"width": 320, "height": 568})
    for r in ("#home", "#tone", "#remote"):
        go(page, r)
        page.evaluate("() => document.querySelectorAll('#view details.remhelp').forEach(d => d.open = true)")
        sw = page.evaluate("""() => [document.documentElement.scrollWidth, innerWidth, Math.min.apply(null, Array.from(document.querySelectorAll('#view .remgo .btn')).filter(b => b.offsetParent).map(b => b.getBoundingClientRect().height))]""")
        ok(sw[0] <= sw[1] and sw[2] >= 44, "W40G 320 px %s with '연결이 안 돼요' open: no sideways scroll, buttons 44 px (%r)" % (r, sw))
    ok(not errs, "W40G desktop page errors: %s" % errs[:3])
    ctx.close()
    bad = [x for x in newtxt if BAN.search(x)]
    ok(not bad, "W40G no banned word or em dash in the changed text (%r)" % [BAN.findall(x) for x in bad])
    ok(not out, "W40G no request leaves the page (%r)" % out[:5])


def w42_app(browser, kw):
    """v0.25.1, GPT review v0.5.0 (app side). X01-X03: a score's tracks take its parts one to one (the same name first,
    then a name holding it, then the same place, never a part another track took), a <part> without an id is placed by
    its place and its bars counted, declared ids that repeat are refused, so a short second part is named in each case
    and the matching score is still drawn. X04: a bar timeline the song file offset (음원 맞춤) puts wholly before 0 s
    plays on the tempo grid with the reason. X05/X06: bar times all empty, or more times than bars, are said; a file
    without the list says neither. V01: an io unit that is not text (["dB"]) is refused. V03: a block's settings giving
    the same key (or label) for the same side twice write neither and say so (AI answer refused, repository design on
    the hand list), the validator reports it; the ten rigs stay clean. A03: a strictly repeating rhythm says that several
    lags fit (the lag and score kept); an irregular one does not. (A01/A02 held back: the start floor changed existing
    fixtures' note counts.)"""
    import io
    import random
    import zipfile
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import validate_rigdesign as VR
    db = VR.load_db(ROOT)
    R = rigs()
    BAN = re.compile("꼭|바로|따로|보통|—")
    out, newtxt = [], []

    def fresh(rig=None, downloads=False):
        k = dict(kw)
        if downloads:
            k["accept_downloads"] = True
        c = browser.new_context(**k)

        def gate(route):
            u = route.request.url
            if u.startswith(("file:", "data:", "blob:", "about:")):
                route.continue_()
            else:
                out.append(u)
                route.abort()
        c.route("**/*", gate)
        p = c.new_page()
        p.set_default_timeout(8000)
        er = []
        p.on("pageerror", lambda e: er.append(str(e)))
        p.goto(URL)
        p.wait_for_timeout(200)
        if rig:
            go(p, "#tab--" + rig)
            p.wait_for_selector("#tpjson", state="attached", timeout=5000)
        return c, p, er

    def pick(page, files):
        if page.locator("#tpjson").count():
            page.set_input_files("#tpjson", files=files)
        else:
            page.click("[data-tp=sheet]")
            page.wait_for_timeout(150)
            page.set_input_files("#tpjson2", files=files)

    def jbuf(name, data):
        return [{"name": name, "mimeType": "application/json", "buffer": json.dumps(data).encode("utf-8")}]

    def zbuf(name, entries):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            for n, t in entries:
                z.writestr(n, t if isinstance(t, str) else json.dumps(t))
        return [{"name": name, "mimeType": "application/zip", "buffer": buf.getvalue()}]

    def load(page, files, bars):
        pick(page, files)
        try:
            page.wait_for_function("n => document.querySelectorAll('.tp-m').length === n", arg=bars, timeout=6000)
        except Exception:
            pass
        page.wait_for_timeout(300)

    def msg_now(page):
        return page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""

    def time_line(page):
        page.click("[data-tp=sheet]")
        page.wait_for_timeout(150)
        t = page.inner_text("#sheet")
        page.keyboard.press("Escape")
        page.wait_for_timeout(100)
        return "timeline" if "시간 마디별 시각" in t else ("grid" if "시간 고정 템포" in t else "?")

    # ---- X01-X03: two tracks of two bars, scores whose second part is a bar short or whose ids repeat
    bar = lambda no: {"measure": no, "events": [{"duration_eighths": 8, "notes": [{"string": 1, "fret": 3}]}]}
    two = {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"lead": [bar(1), bar(2)], "rhythm": [bar(1), bar(2)]}}

    def score(head, bodies):
        # TAB parts as tab_sample_xml writes them, one whole note G4 (string 1, fret 3) a bar
        tun = "".join('<staff-tuning line="%d"><tuning-step>%s</tuning-step><tuning-octave>%d</tuning-octave></staff-tuning>' % (i + 1, st, o)
                      for i, (st, o) in enumerate([("E", 2), ("A", 2), ("D", 3), ("G", 3), ("B", 3), ("E", 4)]))
        att = ('<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>TAB</sign><line>5</line></clef>'
               '<staff-details><staff-lines>6</staff-lines>%s</staff-details></attributes><sound tempo="120"/>' % tun)
        meas = lambda n: "".join('<measure number="%d">%s<note><pitch><step>G</step><octave>4</octave></pitch><duration>8</duration><type>whole</type>'
                                 '<notations><technical><string>1</string><fret>3</fret></technical></notations></note></measure>' % (j + 1, att if not j else "") for j in range(n))
        return ('<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list>' +
                "".join('<score-part id="%s"><part-name>%s</part-name></score-part>' % (i, nm) for i, nm in head) + '</part-list>' +
                "".join((tag if pid is None else '<part id="%s">' % pid) + meas(n) + '</part>' for pid, n, tag in bodies) + '</score-partwise>')
    LR = [("P1", "lead"), ("P2", "rhythm")]
    SHORT = "마디 수가 다름 (rhythm: JSON 2, 악보 1)"
    ctx, page, errs = fresh("YOU")
    for label, head, bodies, want in (("X01 the first body without an id ('<part >'), the second a bar short", LR, [(None, 2, "<part >"), ("P2", 1, None)], SHORT),
                                      ("X01 the first body without an id ('<part>'), the second a bar short", LR, [(None, 2, "<part>"), ("P2", 1, None)], SHORT),
                                      ("X02 one part named 'lead rhythm', the part named 'rhythm' a bar short", [("P1", "lead rhythm"), ("P2", "rhythm")], [("P1", 2, None), ("P2", 1, None)], SHORT),
                                      ("X03 the declared ids P1, P1", [("P1", "lead"), ("P1", "rhythm")], [("P1", 2, None), ("P2", 2, None)], "악보 파트 ID가 겹침 (P1)")):
        load(page, zbuf("x.zip", [("s/two.json", two), ("s/two.musicxml", score(head, bodies))]), 2)
        page.wait_for_timeout(800)
        msg = msg_now(page)
        ok(page.locator("#tpat").count() == 0 and page.locator(".tp-m").count() == 2 and want in msg,
           "W42A %s: not drawn, the simple tab and the reason (%r)" % (label, msg[:220]))
        newtxt.append(msg)
    load(page, zbuf("g.zip", [("s/two.json", two), ("s/two.musicxml", score(LR, [("P1", 2, None), ("P2", 2, None)]))]), 2)
    try:
        page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface > *').length > 0", timeout=15000)
    except Exception:
        pass
    ok("맞지 않아" not in msg_now(page) and page.locator("#tpat .at-surface > *").count() > 0, "W42A X01-X03 the matching two-part score is drawn (%r)" % msg_now(page)[:160])
    # bodies without ids, placed by their place, pass the check (it said '본문이 모자람 (JSON 2, 악보 0)'); alphaTab's own
    # reading of such a file decides whether it draws (it falls back to the simple tab with its own note)
    load(page, zbuf("n.zip", [("s/two.json", two), ("s/two.musicxml", score(LR, [(None, 2, "<part>"), (None, 2, "<part>")]))]), 2)
    page.wait_for_timeout(800)
    ok("맞지 않아" not in msg_now(page) and page.locator(".tp-m").count() == 2, "W42A X01 two bodies without ids, placed by their place: not refused by the check (%r)" % msg_now(page)[:160])
    ok(not errs, "W42A X01-X03 page errors: %s" % errs[:3])
    ctx.close()

    # ---- X04-X06: the bar times of the same two bars
    def tl_json(val):
        d = json.loads(json.dumps(two))
        if val is not None:
            d["measure_start_seconds"] = val
        return d
    ctx, page, errs = fresh("YOU")
    load(page, jbuf("x05.json", tl_json([None, None])), 2)
    msg = msg_now(page)
    ok("마디별 시각이 모두 비어 있음 · 고정 템포로 재생" in msg and time_line(page) == "grid", "W42A X05 bar times all null: said, the tempo grid (%r)" % msg[:200])
    newtxt.append(msg)
    load(page, jbuf("x06.json", tl_json([0, 2, 3])), 2)
    msg = msg_now(page)
    ok("measure_start_seconds 3개 · 마디 2개보다 많아 앞 2개만 씀" in msg and time_line(page) == "timeline", "W42A X06 three times for two bars: said, the bar timeline still used (%r)" % msg[:200])
    newtxt.append(msg)
    load(page, jbuf("plain.json", tl_json(None)), 2)
    msg = msg_now(page)
    ok("모두 비어 있음" not in msg and "보다 많아" not in msg and "마디별 시각" not in msg, "W42A X05/X06 a file without measure_start_seconds says neither (%r)" % msg[:200])
    load(page, jbuf("x04.json", tl_json([0, 2])), 2)
    ok(time_line(page) == "timeline", "W42A X04 bars at 0 and 2 s, offset 0: the bar timeline")
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.evaluate("""() => { for (let i = 0; i < 100; i++) { const b = document.querySelector('#sheet [data-tp=off][data-a="-0.05"]'); if (b) b.click(); } }""")
    page.wait_for_timeout(600)
    sh = page.inner_text("#sheet")
    ok("음원 맞춤 -5.00초" in sh, "W42A X04 the song file offset moved to -5 s (%r)" % [x for x in sh.split("\n") if "맞춤" in x][:1])
    page.set_input_files("#tpaud2", files=[{"name": "ten.wav", "mimeType": "audio/wav", "buffer": silent_wav(10)}])
    page.wait_for_timeout(1200)
    msg = msg_now(page)
    ok("마디별 시각을 쓰지 않음 (음원 맞춤 -5.00초로 끝 마디가 0초보다 앞) · 고정 템포로 재생" in msg and time_line(page) == "grid",
       "W42A X04 offset -5 s with a 10 s song file: the last bar ends before 0 s, the tempo grid and why (%r)" % msg[:240])
    newtxt.append(msg)
    ok(not errs, "W42A X04-X06 page errors: %s" % errs[:3])
    ctx.close()

    # ---- V01, V03: the AI answer is refused, a repository design keeps its file with the value on the hand list
    ctx, page, errs = fresh(downloads=True)
    good = lambda: {"rig": "REVIEW", "path": "Straight", "tempo": {"mode": "Current"}, "savedScene": "A1 CLEAN",
                    "blocks": [{"slot": 1, "block": "Amp", "model": "65 Black SR", "control": "scene"}], "scenes": {"A1 CLEAN": {"1": "O"}}}

    def answer(d):
        go(page, "#ai")
        page.fill("#aibox", json.dumps(d, ensure_ascii=False))
        page.click("[data-aicheck]")
        page.wait_for_timeout(150)
        h, m = page.evaluate("location.hash"), (page.inner_text("#aimsg") if page.locator("#aimsg").count() else "")
        f = None
        if h.startswith("#ai--T"):
            with page.expect_download() as dl:
                page.click("[data-rigsave]")
            f = rig_open(open(dl.value.path(), encoding="utf-8").read())
            page.click("[data-aidel]")
            page.click("[data-aidel]")
            page.wait_for_timeout(150)
        return h, m, f

    def pyitems(d):
        tmp = tempfile.mkdtemp()
        try:
            p = os.path.join(tmp, "case.rigdesign.json")
            with open(p, "w", encoding="utf-8") as fh:
                json.dump(d, fh, ensure_ascii=False)
            return [(i["code"], i["msg"]) for i in VR.validate(p, db)[1].items if i["level"] == "ERROR"]
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    d = good()
    d["io"] = {"input": [{"label": "Input Gain", "kind": "physical", "value": 1, "unit": ["dB"]}]}
    h, m, f = answer(d)
    ok(h == "#ai" and f is None and "고칠 것 1건" in m and 'io.input[0] Input Gain 1: 단위 ["dB"] (dB여야 함)' in m, "W42A V01 unit [\"dB\"]: the AI answer is refused, no file (%s %r)" % (h, m[:240]))
    ok(any(c == "E-IO" for c, _ in pyitems(d)), "W42A V01 the validator says E-IO (%r)" % pyitems(d))
    newtxt.append(m)
    bass = lambda v: {"label": "Bass", "key": "Bass", "value": v, "kind": "normalized"}
    for label, sts, want in (("Bass 1 and Bass 3", [bass(1), bass(3)], "슬롯 1 Amp: settings Bass 2번 (1, 3): 하나만"),
                             ("Gain 40 and Gain 50 by label", [{"label": "Gain", "value": 40, "kind": "normalized"}, {"label": "Gain", "value": 50, "kind": "normalized"}], "슬롯 1 Amp: settings Gain 2번 (40, 50): 하나만")):
        d = good()
        d["blocks"][0]["settings"] = sts
        h, m, f = answer(d)
        ok(h == "#ai" and f is None and "고칠 것 1건" in m and want in m, "W42A V03 %s: the AI answer is refused once, no file (%s %r)" % (label, h, m[:240]))
        it = [x for x in pyitems(d) if x[0] == "E-SETTING" and "given 2 times" in x[1]]
        ok(len(it) == 1 and "slot 1 Amp" in it[0][1] and repr(sts[0].get("key") or sts[0]["label"]) in it[0][1], "W42A V03 %s: the validator says E-SETTING with the block and key (%r)" % (label, pyitems(d)))
        newtxt.append(m)
    d = good()
    d["blocks"][0]["settings"] = [bass(1)]
    h, m, f = answer(d)
    ok(f is not None and f["patch"]["children"]["Amp"]["children"].get("Bass") == {"type": 0, "value": 1} and not pyitems(d), "W42A V03 one Bass 1: written, no validator error (%r)" % (f and f["patch"]["children"]["Amp"]["children"].get("Bass")))

    def repo(rid, dd):
        page.evaluate("([id, d]) => { window.FLEX.rigfile.designs[id] = d; }", [rid, dd])
        go(page, "#home")
        go(page, "#send--" + rid)
        page.evaluate("document.querySelector('#view details.snd').open = true")
        sv = page.locator("#view details.snd").text_content()
        if "파일로 못 만듦" in sv or page.locator("[data-rigsave]").is_disabled():
            return sv, None
        with page.expect_download() as dl:
            page.click("[data-rigsave]")
        return sv, rig_open(open(dl.value.path(), encoding="utf-8").read())
    d = json.loads(json.dumps(R["HYSTERIA"]))
    amp = [b for b in d["blocks"] if b["block"] == "ReValver Amp"][0]
    amp["settings"].append(dict([s for s in amp["settings"] if s.get("key") == "Bass"][0], value=50))
    sv, f = repo("HYSTERIA", d)
    node = [v for k, v in (f["patch"]["children"] if f else {}).items() if k.startswith("ReValver Amp")]
    ok(f is not None and "슬롯 4 ReValver Amp: settings Bass 2번 (45, 50): 하나만 → 파일에 넣지 않음" in sv and node and "Bass" not in node[0]["children"] and "Mid" in node[0]["children"],
       "W42A V03 HYSTERIA with Bass 45 and 50: the file is made, Bass on the hand list and not written, Mid still written (%r)" % [x for x in sv.split("\n") if "Bass" in x][:2])
    ok([c for c, msg in pyitems(d) if c == "E-SETTING" and "'Bass'" in msg and "slot 4 ReValver Amp" in msg], "W42A V03 HYSTERIA: the validator says E-SETTING (%r)" % pyitems(d))
    clean = []
    for rid in sorted(R):
        sv, f = repo(rid, json.loads(json.dumps(R[rid])))
        if f is None or "하나만" in sv or pyitems(R[rid]):
            clean.append(rid)
    ok(len(R) == 10 and not clean, "W42A V01/V03 the ten repository rigs: a file each, nothing given twice, no validator error (%r)" % clean)
    ok(not errs, "W42A V01/V03 page errors: %s" % errs[:3])
    ctx.close()

    # ---- A03: the compare card (Rig > 점검) and FLEXAPP.tone.align (the card's code)
    ctx, page, errs = fresh()
    page.wait_for_function("() => window.FLEXAPP && window.FLEXAPP.tone")

    def compare(rid, a, b, sc):
        go(page, "#rig--%s--check" % rid)
        page.wait_for_selector("#tca", state="attached", timeout=5000)
        page.evaluate("() => { const o = document.getElementById('tcout'); if (o) o.value = ''; }")
        page.set_input_files("#tca", files=[{"name": "orig.wav", "mimeType": "audio/wav", "buffer": a}])
        page.set_input_files("#tcb", files=[{"name": "mine.wav", "mimeType": "audio/wav", "buffer": b}])
        try:
            page.wait_for_function("() => ((document.getElementById('tcout') || {}).value || '').length > 0", timeout=30000)
        except Exception:
            pass
        page.select_option("#tcsc", sc)
        page.wait_for_timeout(300)
        o = page.input_value("#tcout") if page.locator("#tcout").count() else ""
        al = page.inner_text("#tcalign") if page.locator("#tcalign").count() else ""
        rows = page.evaluate("() => Array.from(document.querySelectorAll('#tcfeat th[scope=row]')).map(t => t.textContent)")
        return o, al, rows

    # ---- A03: a click every 0.5 s to the end of an 8 s take, against the same clicks from 0.5 s later: several lags fit,
    # said where the alignment is shown
    REP = "반복 리듬이라 맞는 자리가 여럿일 수 있음 · 구간을 귀로 확인"
    o, al, rows = compare("YOU", synth_wav("rep", notes=[round(0.3 + 0.5 * k, 3) for k in range(16)], attack_ms=2, decay_db=30),
                          synth_wav("rep_late", notes=[round(0.8 + 0.5 * k, 3) for k in range(15)], attack_ms=2, decay_db=30), "A1 CLEAN")
    ok(al.startswith("정렬: ") and "점수" in al and REP in al and REP in o, "W42A A03 a strictly repeating click, one take 0.5 s late: the alignment line says several lags may fit (%r)" % al)
    newtxt.append(al)
    rnd = random.Random(7)
    times, t = [], 0.3
    while t < 7.2:
        times.append(round(t, 3))
        t += rnd.choice([0.35, 0.45, 0.55, 0.7])
    o, al, rows = compare("YOU", synth_wav("orig", notes=times, attack_ms=2, decay_db=10, stereo="wide"), synth_wav("mine", notes=times, attack_ms=2, decay_db=40, stereo="narrow", lead=0.7), "A1 CLEAN")
    ok("0.70초 지점" in al and "여럿일" not in al and "여럿일" not in o, "W42A A03 the irregular takes 0.7 s apart (w37): lined up, no such note (%r)" % al)
    g = page.evaluate("""() => { const per = Array.from({ length: 900 }, (_, i) => i % 50 === 25 ? 1 : 0), late = Array.from({ length: 900 }, (_, i) => i >= 50 ? per[i - 50] : 0);
        const a = Array(900).fill(0), d = Array(900).fill(0); for (const p of [51, 120, 225, 306, 360, 463, 547, 622, 685, 777]) { a[p + 37] = 1; d[p] = 1; }
        return [FLEXAPP.tone.align({ os: per }, { os: late }), FLEXAPP.tone.align({ os: a }, { os: d })]; }""")
    ok(g[0].get("ambiguous") is True and g[0]["score"] > 0.98 and g[1].get("ambiguous") is False and abs(g[1]["lag"] - 0.37) < 0.01 and g[1]["score"] > 0.98,
       "W42A A03 FLEXAPP.tone.align: a pulse every 0.5 s is ambiguous (lag and score kept), irregular starts 370 ms apart are not (%r)" % g)
    ok(not errs, "W42A A03 page errors: %s" % errs[:3])
    ctx.close()
    bad = [x for x in newtxt if BAN.search(x)]
    ok(not bad, "W42A no banned word or em dash in the changed text (%r)" % [BAN.findall(x) for x in bad])
    ok(not out, "W42A no request leaves the page (%r)" % out[:5])


def w43_app(browser, kw):
    """v0.25.2, GPT review v0.6.0 (app side). D1: a browser write of the virtual rigs (flexrig.dev.v1) that failed (quota)
    was dropped without a word and the rig lost its *: the * and the change mark stay, the banner and the trace say it,
    the next Save writes it and clears the banner; a new copy saved is the rig the device opens next time. D2: a stored
    virtual rig whose scenes, exp, fs or slots entries have the wrong shape drew '화면을 그리지 못했습니다', a Fixed tempo
    of -5 BPM was taken: set aside under 'bad' alone, the built-in rig opens, one trace line; what the app itself writes
    (the ten rigs, a new rig with a block added, an imported rig) still opens. V1: settings given twice are found by the
    file key they write (side B Bass and Bass2 both write Bass2, a Gain label and GainA both write GainA); a key that is
    not text or a side other than A and B is not written and is said; the validator says E-SETTING (no TypeError)."""
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import validate_rigdesign as VR
    db = VR.load_db(ROOT)
    R = rigs()
    BAN = re.compile("꼭|바로|따로|보통|—")
    out, newtxt = [], []
    LINE = "가상 Rig를 이 브라우저에 저장 못 함 (저장 공간) · 새로 고치면 사라짐 · 공간을 비운 뒤 Save 다시 · Rig 목록 > 내보내기"
    BANNER = "가상 Rig를 이 브라우저에 저장 못 함 · 저장 공간 확인 · Rig 목록 > 내보내기"
    ASIDE = "저장된 가상 Rig YOU: 형식이 맞지 않아 내장 Rig로 시작 · 저장 자료는 그대로 둠"
    newtxt += [LINE, BANNER]

    def fresh(downloads=False):
        k = dict(kw)
        if downloads:
            k["accept_downloads"] = True
        c = browser.new_context(**k)

        def gate(route):
            u = route.request.url
            if u.startswith(("file:", "data:", "blob:", "about:")):
                route.continue_()
            else:
                out.append(u)
                route.abort()
        c.route("**/*", gate)
        p = c.new_page()
        p.set_default_timeout(8000)
        er = []
        p.on("pageerror", lambda e: er.append(str(e)))
        # route() catches a view's exception and draws '화면을 그리지 못했습니다' (console.error): counted as an error too
        p.on("console", lambda m: er.append(m.text) if m.type == "error" else None)
        p.goto(URL)
        p.wait_for_timeout(200)
        return c, p, er

    def stored(page):
        return page.evaluate("() => localStorage.getItem('flexrig.dev.v1')")

    def edit_save(page, rig=None, cmd="save", cut=True):
        """take slot 1's block out (when cut) and Save (or Save New Rig); a screen that did not draw is a failed check"""
        if rig:
            go(page, "#dev--" + rig)
        if not page.locator('[data-dv="savemenu"]').count():
            return
        if cut:
            page.locator('[data-dslot="0"]').click()
            page.locator('[data-dslot="0"]').click()
            dvc(page, "bdel")
        dvc(page, "savemenu")
        dvc(page, cmd)

    def dvs(page):
        try:
            return dv(page) or {"cur": {}, "trace": []}
        except Exception as e:
            return {"cur": {}, "trace": [], "err": str(e)[:80]}

    # ---- D1: the browser refuses flexrig.dev.v1 (quota), every other key is written
    ctx, page, errs = fresh()
    go(page, "#dev--MOTP")
    page.evaluate("""() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) {
        if (k === 'flexrig.dev.v1') throw new DOMException('full', 'QuotaExceededError'); return window.__set.call(this, k, v); }; }""")
    edit_save(page, "MOTP")
    d = dvs(page)
    ban = page.locator("#storewarn")
    bt = ban.text_content() if ban.count() else ""
    ok(d.get("star") is True and d.get("changed") is True and "*" in txt(page, '[data-dv="rigname"]'),
       "W43A D1 a Save the browser did not keep: the rig keeps its * and change mark (%r %r %r)" % (d.get("star"), d.get("changed"), txt(page, '[data-dv="rigname"]')))
    ok(ban.count() == 1 and ban.is_visible() and BANNER in bt, "W43A D1 the banner says the virtual rig was not kept (%r)" % bt)
    ok(d["trace"][:1] and d["trace"][0]["m"] == LINE and d["trace"][0]["k"] == "c", "W43A D1 the newest trace line says 저장 못 함 (저장 공간) (%r)" % [t["m"] for t in d["trace"][:2]])
    ok(stored(page) is None, "W43A D1 nothing was stored (%r)" % (stored(page) or "")[:80])
    # the browser takes it again: the next Save writes it, the banner goes
    page.evaluate("() => { Storage.prototype.setItem = window.__set; }")
    edit_save(page, cmd="save", cut=False)
    d = dvs(page)
    o = json.loads(stored(page) or "{}")
    mo = json.loads((o.get("saved") or {}).get("MOTP") or "{}")
    ok(d.get("star") is False and d.get("changed") is False and ban.is_hidden(), "W43A D1 Save again with storage working: no *, the banner hidden (%r %r %r)" % (d.get("star"), d.get("changed"), ban.text_content()))
    ok(mo.get("id") == "MOTP" and (mo.get("slots") or [1])[0] is None, "W43A D1 the stored record holds MOTP with slot 1 taken out (%r)" % sorted(o.get("saved") or {}))
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#dev--MOTP")
    d = dvs(page)
    ok(d["cur"].get("id") == "MOTP" and (d["cur"].get("slots") or [1])[0] is None, "W43A D1 after a reload MOTP's slot 1 is still empty (%r)" % ((d["cur"].get("slots") or [None])[0] or {}).get("name"))
    # a new copy saved and stored is the rig the device opens next time
    edit_save(page, cmd="savenew", cut=False)
    nid = dvs(page)["cur"].get("id")
    go(page, "#dev")
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#dev")
    d = dvs(page)
    ok(nid == "U1" and d["cur"].get("id") == "U1" and "U1" in (json.loads(stored(page) or "{}").get("saved") or {}),
       "W43A D1 Save New Rig, reload: the device opens the new copy (%r, %r)" % (nid, d["cur"].get("id")))
    ok(not errs, "W43A D1 page errors: %s" % errs[:3])
    ctx.close()

    # ---- D2: YOU's stored text with one part of the wrong shape, one at a time
    ctx, page, errs = fresh()
    go(page, "#dev--YOU")
    name = dvs(page)["cur"].get("name")
    edit_save(page, "YOU")
    o = json.loads(stored(page) or "{}")
    you = (o.get("saved") or {}).get("YOU")
    ok(you and json.loads(you).get("slots", [1])[0] is None, "W43A D2 the page stored YOU with slot 1 taken out (%r)" % sorted(o.get("saved") or {}))
    you = you or "{}"

    def put(rec):
        page.evaluate("v => localStorage.setItem('flexrig.dev.v1', v)", json.dumps(rec, ensure_ascii=False))
        page.reload()
        page.wait_for_timeout(200)
        go(page, "#dev--YOU")
        page.wait_for_timeout(100)

    def at(i, v):
        def f(x):
            x["slots"][i] = v
        return f
    for label, cut in (("scenes=[None]", lambda x: x.update(scenes=[None])), ("exp={}", lambda x: x.update(exp={})), ("fs={}", lambda x: x.update(fs={})),
                       ("slots[1]={}", at(1, {})), ("slots[1]='X'", at(1, "X")), ("tempo Fixed -5 BPM", lambda x: x.update(tempo={"mode": "Fixed", "bpm": -5})),
                       ("no tempo (w42_find)", lambda x: x.pop("tempo", None))):
        x = json.loads(you)
        cut(x)
        broken = json.dumps(x, ensure_ascii=False)
        rec = json.loads(json.dumps(o))
        rec["saved"]["YOU"] = broken
        n0 = len(errs)
        put(rec)
        e = errs[n0:]
        v = page.inner_text("#view")
        d = dvs(page)
        c = d["cur"]
        ok(not e and "화면을 그리지 못했습니다" not in v and c.get("id") == "YOU" and c.get("name") == name and (c.get("slots") or [None])[0] is not None and name in txt(page, '[data-dv="rigname"]'),
           "W43A D2 YOU stored with %s: the built-in YOU opens without an error (%r, %r, slot 1 %r)" % (label, e[:2], c.get("tempo"), ((c.get("slots") or [None])[0] or {}).get("name")))
        tr = [t["m"] for t in d["trace"] if "저장된 가상 Rig YOU" in t["m"]]
        ok(tr == [ASIDE], "W43A D2 YOU stored with %s: one trace line says it is set aside (%r)" % (label, tr))
        edit_save(page, "HYSTERIA", cut=False)
        o2 = json.loads(stored(page) or "{}")
        ok((o2.get("bad") or {}).get("YOU") == broken and "YOU" not in (o2.get("saved") or {}), "W43A D2 YOU stored with %s: after another rig is saved the text is still under bad (%r)" % (label, sorted(o2)))
    # control: the stored YOU as the page wrote it opens with its edit
    n0 = len(errs)
    put(o)
    d = dvs(page)
    ok(not errs[n0:] and d["cur"].get("id") == "YOU" and (d["cur"].get("slots") or [1])[0] is None and not [t for t in d["trace"] if "형식이 맞지 않아" in t["m"]],
       "W43A D2 control: the stored YOU opens with slot 1 taken out, nothing set aside (%s)" % errs[n0:n0 + 2])
    # what the app writes still opens: a new rig with a block added, the same rig imported, the ten rigs (renamed, so stored)
    dvc(page, "plus")
    dvc(page, "newrig")
    page.locator('[data-dslot="0"]').click()
    dvc(page, "addsec", "DELAY")
    dvc(page, "addmodel", "STEREO DOUBLER")
    dvc(page, "savemenu")
    dvc(page, "save")
    page.locator('[data-dv="rigname"]').focus()
    page.keyboard.press("ArrowDown")
    page.wait_for_timeout(60)
    page.locator("details.s-xio").evaluate("el => el.open = true")
    dvc(page, "dvimp")
    mine = [i for i in json.loads(stored(page) or "{}").get("saved", {}) if i.startswith("U")]
    rec = json.loads(stored(page) or "{}")
    for rid in sorted(R):
        go(page, "#dev--" + rid)
        c = dvs(page)["cur"]
        c["name"] = c.get("name", "")[:20] + " v"
        rec["saved"][rid] = json.dumps(c, ensure_ascii=False)
    page.evaluate("v => localStorage.setItem('flexrig.dev.v1', v)", json.dumps(rec, ensure_ascii=False))
    go(page, "#dev")
    page.reload()
    page.wait_for_timeout(200)
    go(page, "#dev")
    d = dvs(page)
    ok(len(mine) == 2 and not errs[n0:] and not [t for t in d["trace"] if "형식이 맞지 않아" in t["m"]] and [t for t in d["trace"] if "가상 Rig 12개를 불러옴" in t["m"]],
       "W43A D2 the ten rigs, a new rig with a block added and its import, as the app writes them, all open (%r, %r)" % (mine, [t["m"] for t in d["trace"] if "불러옴" in t["m"] or "형식" in t["m"]][:3]))
    ok(not errs, "W43A D2 page errors: %s" % errs[:3])
    ctx.close()

    # ---- V1: the file key a setting writes; key and side types
    ctx, page, errs = fresh(downloads=True)
    good = lambda: {"rig": "REVIEW", "path": "Straight", "tempo": {"mode": "Current"}, "savedScene": "A1 CLEAN",
                    "blocks": [{"slot": 1, "block": "Amp", "model": "65 Black SR", "control": "scene"}], "scenes": {"A1 CLEAN": {"1": "O"}}}

    def answer(d):
        go(page, "#ai")
        page.fill("#aibox", json.dumps(d, ensure_ascii=False))
        page.click("[data-aicheck]")
        page.wait_for_timeout(150)
        h, m = page.evaluate("location.hash"), (page.inner_text("#aimsg") if page.locator("#aimsg").count() else "")
        f = None
        if h.startswith("#ai--T"):
            with page.expect_download() as dl:
                page.click("[data-rigsave]")
            f = rig_open(open(dl.value.path(), encoding="utf-8").read())
            page.click("[data-aidel]")
            page.click("[data-aidel]")
            page.wait_for_timeout(150)
        return h, m, f

    def pyitems(d):
        tmp = tempfile.mkdtemp()
        try:
            p = os.path.join(tmp, "case.rigdesign.json")
            with open(p, "w", encoding="utf-8") as fh:
                json.dump(d, fh, ensure_ascii=False)
            return [(i["code"], i["msg"]) for i in VR.validate(p, db)[1].items if i["level"] == "ERROR"]
        except Exception as e:
            return "%s: %s" % (type(e).__name__, str(e)[:80])
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    def repo(rid, dd):
        page.evaluate("([id, d]) => { window.FLEX.rigfile.designs[id] = d; }", [rid, dd])
        go(page, "#home")
        go(page, "#send--" + rid)
        page.evaluate("document.querySelector('#view details.snd').open = true")
        sv = page.locator("#view details.snd").text_content()
        if "파일로 못 만듦" in sv or page.locator("[data-rigsave]").is_disabled():
            return sv, None
        with page.expect_download() as dl:
            page.click("[data-rigsave]")
        return sv, rig_open(open(dl.value.path(), encoding="utf-8").read())

    def hyst(extra):
        """HYSTERIA, slot 4 ReValver Amp (Switch-Doubling) without its own side B Bass entry, plus extra settings"""
        d = json.loads(json.dumps(R["HYSTERIA"]))
        amp = [b for b in d["blocks"] if b["block"] == "ReValver Amp"][0]
        amp["settings"] = [s for s in amp["settings"] if not (s.get("side") == "B" and s.get("key") in ("Bass", "Bass2"))]
        amp["settings"] += extra
        sv, f = repo("HYSTERIA", d)
        node = [v for k, v in (f["patch"]["children"] if f else {}).items() if k.startswith("ReValver Amp")]
        ch = node[0]["children"] if node else {}
        val = lambda k: (ch.get(k) or {}).get("value")
        return d, sv, f, val, len(amp["settings"]) - 1
    B = lambda k, v, side="B": {"label": "Bass", "key": k, "value": v, "kind": "normalized", "side": side}
    T = "슬롯 4 ReValver Amp: "
    for label, extra, want, py in (("B Bass 10, B Bass2 30", [B("Bass", 10), B("Bass2", 30)], T + "settings B쪽 Bass 2번 (10, 30): 하나만 → 파일에 넣지 않음 · 기기에서 직접", "settings 'Bass' side B given 2 times"),
                                   ("B Bass2 30, B Bass 10", [B("Bass2", 30), B("Bass", 10)], T + "settings B쪽 Bass2 2번 (30, 10): 하나만 → 파일에 넣지 않음 · 기기에서 직접", "settings 'Bass2' side B given 2 times")):
        d, sv, f, val, n = hyst(extra)
        it = [m for c, m in (pyitems(d) if isinstance(pyitems(d), list) else []) if c == "E-SETTING" and "given 2 times" in m]
        ok(f is not None and val("Bass2") is None and val("Bass") == 45 and want in sv, "W43A V1 HYSTERIA %s: both write Bass2, neither is written, said once (Bass2 %r, %r)" % (label, val("Bass2"), [x for x in sv.split("하나만")][:1]))
        ok(len(it) == 1 and py in it[0] and "slot 4 ReValver Amp" in it[0], "W43A V1 HYSTERIA %s: the validator says E-SETTING given 2 times (%r)" % (label, pyitems(d)))
        newtxt.append(want)
    d, sv, f, val, n = hyst([B("Bass", 10)])
    ok(f is not None and val("Bass2") == 10 and val("Bass") == 45 and "하나만" not in sv and pyitems(d) == [], "W43A V1 HYSTERIA B Bass 10 alone: Bass2 10, no validator error (%r %r)" % (val("Bass2"), pyitems(d)))
    d, sv, f, val, n = hyst([{"label": "Gain", "key": "GainA", "value": 20, "kind": "normalized"}])
    it = [m for c, m in (pyitems(d) if isinstance(pyitems(d), list) else []) if c == "E-SETTING" and "given 2 times" in m]
    ok(f is not None and val("GainA") is None and T + "settings Gain 2번 (40, 20): 하나만 → 파일에 넣지 않음" in sv and len(it) == 1 and "settings 'Gain' side A given 2 times" in it[0],
       "W43A V1 HYSTERIA the Gain label 40 and key GainA 20 both write GainA: neither, said, E-SETTING (GainA %r, %r)" % (val("GainA"), pyitems(d)))
    d, sv, f, val, n = hyst([B("Bass", 10, "X")])
    want = T + 'settings[%d] side "X": A 또는 B → 이 칸 값은 기기에서 직접' % n
    py = pyitems(d)
    ok(f is not None and val("Bass") == 45 and val("Bass2") is None and want in sv and "하나만" not in sv, "W43A V1 HYSTERIA side \"X\": not written (not as side A), on the hand list (Bass %r, %r)" % (val("Bass"), [x for x in sv.split("→") if "side" in x][:1]))
    ok(isinstance(py, list) and [m for c, m in py if c == "E-SETTING" and "settings[%d]" % n in m], "W43A V1 HYSTERIA side \"X\": the validator says E-SETTING (%r)" % py)
    newtxt.append(want)
    d, sv, f, val, n = hyst([{"label": "Bass", "key": ["Bass"], "value": 12, "kind": "normalized"}])
    want = T + 'settings[%d] key ["Bass"]: 글자여야 함 → 이 칸 값은 기기에서 직접' % n
    py = pyitems(d)
    ok(f is not None and val("Bass") == 45 and want in sv and "하나만" not in sv, "W43A V1 HYSTERIA key [\"Bass\"]: not written (not as Bass), on the hand list (Bass %r, %r)" % (val("Bass"), [x for x in sv.split("→") if "key" in x][:1]))
    ok(isinstance(py, list) and ("E-SETTING", "slot 4 ReValver Amp settings[%d]: key must be text" % n) in py, "W43A V1 HYSTERIA key [\"Bass\"]: the validator returns E-SETTING key must be text (%r)" % py)
    newtxt.append(want)
    for label, st, want in (('key ["Bass"]', {"label": "Bass", "key": ["Bass"], "value": 12, "kind": "normalized"}, '슬롯 1 Amp: settings[0] key ["Bass"]: 글자여야 함'),
                            ('side "X"', {"label": "Bass", "key": "Bass", "value": 12, "kind": "normalized", "side": "X"}, '슬롯 1 Amp: settings[0] side "X": A 또는 B')):
        d = good()
        d["blocks"][0]["settings"] = [st]
        h, m, f = answer(d)
        py = pyitems(d)
        ok(h == "#ai" and f is None and "고칠 것 1건" in m and want in m, "W43A V1 AI answer %s: refused, no file (%s %r)" % (label, h, m[:240]))
        ok(isinstance(py, list) and [c for c, _ in py if c == "E-SETTING"], "W43A V1 AI answer %s: the validator says E-SETTING (%r)" % (label, py))
        newtxt.append(m)
    clean = []
    for rid in sorted(R):
        sv, f = repo(rid, json.loads(json.dumps(R[rid])))
        if f is None or "하나만" in sv or "글자여야 함" in sv or "A 또는 B" in sv or pyitems(R[rid]):
            clean.append(rid)
    ok(len(R) == 10 and not clean, "W43A V1 the ten repository rigs: a file each, nothing given twice, no validator error (%r)" % clean)
    ok(not errs, "W43A V1 page errors: %s" % errs[:3])
    ctx.close()
    bad = [x for x in newtxt if BAN.search(x)]
    ok(not bad, "W43A no banned word or em dash in the changed text (%r)" % [BAN.findall(x) for x in bad])
    ok(not out, "W43A no request leaves the page (%r)" % out[:5])


def w40_fix(browser, kw):
    """v0.25.0 review fixes (app side). T15 on rigs without bar ranges (MOTP, ASSASSIN, HYSTERIA): the tab maps the
    score's section runs by the rig's own section order (data/songs.json), not by the order edited on the rig page,
    which stays the stage's; Bank change impossible still shows. tpXmlFits takes the scores that drew in v0.24.1 (a
    score part with more bars than its track, a declared part no track uses and without a body), stored ones too,
    still refuses a part with fewer bars than its track, and says a missing body without an empty list. The home
    실제 기기 row is one line at 320/375/390 px on iPhone (설정 방법 moved into '연결이 안 돼요'). A wrong io unit is
    named as the cause, on an AI answer and a stored AI tone, and the AI request states the io rules. Moving the song
    file offset (음원 맞춤) redoes the bar timeline or tempo grid choice."""
    import io
    import zipfile
    IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
    BAN = re.compile("꼭|바로|따로|보통|—")
    out = []

    def fresh(rig=None, ua=None, init=None, vp=None):
        k = dict(kw)
        if ua:
            k["user_agent"] = ua
        if vp:
            k["viewport"] = {"width": vp[0], "height": vp[1]}
        c = browser.new_context(**k)

        def gate(route):
            u = route.request.url
            if u.startswith(("file:", "data:", "blob:", "about:")):
                route.continue_()
            else:
                out.append(u)
                route.abort()
        c.route("**/*", gate)
        if init:
            c.add_init_script(init)
        p = c.new_page()
        p.set_default_timeout(8000)
        er = []
        p.on("pageerror", lambda e: er.append(str(e)))
        p.goto(URL)
        p.wait_for_timeout(200)
        if rig:
            go(p, "#tab--" + rig)
            p.wait_for_selector("#tpjson", state="attached", timeout=5000)
        return c, p, er

    def pick(page, files):
        if page.locator("#tpjson").count():
            page.set_input_files("#tpjson", files=files)
        else:
            page.click("[data-tp=sheet]")
            page.wait_for_timeout(150)
            page.set_input_files("#tpjson2", files=files)

    def jbuf(name, data):
        return [{"name": name, "mimeType": "application/json", "buffer": json.dumps(data).encode("utf-8")}]

    def zbuf(name, entries):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            for n, t in entries:
                z.writestr(n, t if isinstance(t, str) else json.dumps(t))
        return [{"name": name, "mimeType": "application/zip", "buffer": buf.getvalue()}]

    def wait_bars(page, bars):
        try:
            page.wait_for_function("n => document.querySelectorAll('.tp-m').length === n", arg=bars, timeout=6000)
        except Exception:
            pass
        page.wait_for_timeout(300)

    def wait_score(page):
        # the score drawn by alphaTab, or the simple tab with the reason
        try:
            page.wait_for_function("() => document.querySelectorAll('#tpat .at-surface > *').length > 0 || document.querySelectorAll('.tp-m').length > 0", timeout=15000)
        except Exception:
            pass
        page.wait_for_timeout(300)
        return page.locator("#tpat .at-surface > *").count() > 0

    def msg_now(page):
        return page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""

    def sheet_text(page):
        page.click("[data-tp=sheet]")
        page.wait_for_timeout(150)
        return page.inner_text("#sheet")

    def line_at(page, mi):
        page.click("[data-tp=seek][data-a='%d']" % mi)
        page.wait_for_timeout(200)
        return page.inner_text("#tpscene") if page.locator("#tpscene").count() else ""

    def plain_bars(sections, fret):
        return [{"measure": no, "section": sec, "events": [{"duration_eighths": 2, "notes": [{"string": 6, "fret": fret}]} for _ in range(4)]}
                for no, sec in sections]

    def move(page, rid, i, d):
        go(page, "#rig--%s--cue" % rid)
        page.locator('[data-secedit="%d"]' % i).click()
        page.locator('[data-secmove="%d:%d"]' % (i, d)).click()
        page.wait_for_timeout(150)

    # ---- T15 without bar ranges: MOTP, 12 bars in six section runs, 리프 moved below 벌스 on the rig page
    runs = [s for s, n in (("Intro", 2), ("Riff", 2), ("Verse", 2), ("Chorus", 2), ("Synth", 2), ("Outro", 2)) for _ in range(n)]
    motp = {"tempo_bpm": 125, "time_signature": [4, 4], "tracks": {"Lead": plain_bars([(i + 1, s) for i, s in enumerate(runs)], 3)}}
    ctx, page, errs = fresh("MOTP")
    pick(page, jbuf("motp.json", motp))
    wait_bars(page, 12)
    b2, b3, b8 = line_at(page, 1), line_at(page, 2), line_at(page, 7)
    ok("1마디 뒤 리프 · FS3 → A3 RIFF" in b2 and "A3 RIFF" in b3 and "리프" in b3 and "1마디 뒤 신스 + 퍼즈 · FS2 길게 → Bank B, FS1" in b8,
       "W40F T15 MOTP before the edit: bar 2 → FS3 A3 RIFF, bar 3 리프, bar 8 → Bank B (%r, %r, %r)" % (b2, b3, b8))
    move(page, "MOTP", 1, 1)
    order = page.evaluate("() => ((window.FLEXAPP.REC().perf.MOTP || {}).s || []).map(x => x.name)")
    ok(order[:4] == ["인트로", "벌스", "리프", "후렴"], "W40F T15 MOTP play order edited: 리프 below 벌스 (%r)" % order)
    go(page, "#tab--MOTP")
    wait_bars(page, 12)
    a2, a3, a4 = line_at(page, 1), line_at(page, 2), line_at(page, 3)
    ok("1마디 뒤 리프 · FS3 → A3 RIFF" in a2, "W40F T15 MOTP edited order: bar 2's next press is still FS3 → A3 RIFF (%r)" % a2)
    ok(all("A3 RIFF" in x and "리프" in x and "A2 OCT-SEQ" not in x.split("뒤")[0] for x in (a3, a4)),
       "W40F T15 MOTP edited order: bars 3-4 still read A3 RIFF (%r, %r)" % (a3, a4))
    a5 = line_at(page, 4)
    ok("A2 OCT-SEQ" in a5 and "벌스" in a5 and "1마디 뒤" not in a5, "W40F T15 MOTP edited order: bar 5 is 벌스 on A2 OCT-SEQ (%r)" % a5)
    # the stage keeps the edited order: 인트로 → 벌스 → 리프
    go(page, "#play--MOTP")
    page.wait_for_timeout(150)
    n0 = txt(page, "#stage .nxt b")
    if page.locator("#stage [data-pnext]").count():
        page.locator("#stage [data-pnext]").click()
        page.wait_for_timeout(150)
    s1, n1 = txt(page, "#stage h2.sec"), txt(page, "#stage .nxt b")
    ok(n0 == "벌스 · FS2" and s1 == "벌스" and n1 == "리프 · FS3", "W40F T15 MOTP the stage plays the edited order (%r, %r, %r)" % (n0, s1, n1))
    # On Press confirmed on the unit: bar 8 (후렴, A3) to 신스 + 퍼즈 (B1) cannot change Bank, said on the tab
    go(page, "#home")
    page.evaluate("() => { const d = document.querySelector('#view details.envc'); if (d) d.open = true; }")
    if page.locator("#env-fsFn").count():
        page.select_option("#env-fsFn", "On Press")
        page.wait_for_timeout(100)
    go(page, "#tab--MOTP")
    wait_bars(page, 12)
    p8, p3 = line_at(page, 7), line_at(page, 2)
    ok("1마디 뒤 신스 + 퍼즈 · Bank 전환 불가 → B1 FUZZ-SYNTH" in p8 and "A3 RIFF" in p3,
       "W40F T15 MOTP On Press, edited order: Bank change impossible still shown, bar 3 A3 RIFF (%r, %r)" % (p8, p3))
    ok(not errs, "W40F T15 MOTP page errors: %s" % errs[:3])
    ctx.close()

    # ---- tpXmlFits: scores that drew in v0.24.1, imported and stored; a part with fewer bars stays refused
    full = tab_sample_xml()
    short = tab_sample()
    short["tracks"]["Rhythm"] = short["tracks"]["Rhythm"][:7]
    p2 = full.index('<part id="P2">')
    third = full.replace("</part-list>", '<score-part id="P3"><part-name>Bass</part-name></score-part></part-list>')
    ctx, page, errs = fresh("YOU")
    for label, data, xml in (("the JSON's Rhythm a bar shorter than Lead, the score's parts 8 bars each", short, full),
                             ("a third declared part (P3) without a body, two tracks", tab_sample(), third)):
        pick(page, zbuf("x.zip", [("s/sample_v0.2.0.json", data), ("s/sample_v0.2.0.musicxml", xml)]))
        drawn = wait_score(page)
        ok(drawn and "맞지 않아" not in msg_now(page), "W40F tpXmlFits %s: the score is drawn (%r)" % (label, msg_now(page)[:200]))
    for label, xml, want in (("the Rhythm part a bar short of its track (T12)", full[:p2] + full[p2:].split('<measure number="8">')[0] + "</part></score-partwise>",
                              "마디 수가 다름 (Rhythm: JSON 8, 악보 7)"),
                             ("the part matched to Rhythm (P2) without a body, P3's body there", third[:third.index('<part id="P2">')] + third[third.index('<part id="P2">'):].replace('<part id="P2">', '<part id="P3">'),
                              "악보 파트 ID가 맞지 않음 (목록 P2에 본문 없음)")):
        pick(page, zbuf("x.zip", [("s/sample_v0.2.0.json", tab_sample()), ("s/sample_v0.2.0.musicxml", xml)]))
        drawn = wait_score(page)
        msg = msg_now(page)
        ok(not drawn and page.locator(".tp-m").count() == 8 and want in msg and "· 본문 )" not in msg and "목록 에" not in msg,
           "W40F tpXmlFits %s: not drawn, the reason without an empty list (%r)" % (label, msg[:220]))
    # stored by v0.24.1 (it drew then): the same check on opening draws it
    PUT = """([d, x]) => new Promise(res => { const rq = indexedDB.open('flexrig-files', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('f'); rq.onerror = () => res(false);
      rq.onsuccess = () => { const tx = rq.result.transaction('f', 'readwrite'), s = tx.objectStore('f'); ['review', 'wave', 'audio'].forEach(k => s.delete('YOU:' + k));
        s.put({ name: 'old_v0.2.0.json', data: d, off: 0 }, 'YOU:json'); s.put({ name: 'old_v0.2.0.musicxml', text: x }, 'YOU:xml');
        tx.oncomplete = () => { rq.result.close(); res(true); }; tx.onerror = () => res(false); }; })"""
    for label, data, xml in (("the Rhythm a bar shorter", short, full), ("a third declared part without a body", tab_sample(), third)):
        put = page.evaluate(PUT, [data, xml])
        page.reload()
        go(page, "#tab--YOU")
        drawn = wait_score(page)
        ok(put and drawn and "맞지 않아" not in msg_now(page), "W40F tpXmlFits stored v0.24.1 transcription, %s: still drawn (%r)" % (label, msg_now(page)[:200]))
    ok(not errs, "W40F tpXmlFits page errors: %s" % errs[:3])
    ctx.close()

    # ---- the home 실제 기기 row on iPhone: one line at 320, 375 and 390 px; 설정 방법 in '연결이 안 돼요'
    ROW = """() => { const r = document.querySelector('#view .remgo > .row'); if (!r) return null;
        const b = Array.from(r.querySelectorAll('.btn')).map(e => { const q = e.getBoundingClientRect(); return [e.textContent.trim(), Math.round(q.top), Math.round(q.height)]; });
        return [b.map(x => x[0]), new Set(b.map(x => x[1])).size, Math.round(r.getBoundingClientRect().height)]; }"""
    TILES = """() => { const t = document.querySelector('[data-tab="home"]').parentElement.getBoundingClientRect().top;
        return [Math.round(t), Array.from(document.querySelectorAll('#view .goals a')).slice(0, 4).map(a => Math.round(a.getBoundingClientRect().bottom)),
          Array.from(document.querySelectorAll('#view .goals a .gt b')).slice(0, 2).map(b => Math.round(b.getBoundingClientRect().bottom))]; }"""
    newtxt = []
    for w, h, standalone in ((320, 568, False), (375, 667, False), (390, 844, False), (320, 568, True)):
        init = "Object.defineProperty(navigator, 'standalone', { get: () => true });" if standalone else None
        ctx, page, errs = fresh(ua=IOS, vp=(w, h), init=init)
        for r in ("#home", "#tone"):
            go(page, r)
            row = page.evaluate(ROW)
            want = ["Safari로 열기", "리모컨 열기"] if standalone else ["리모컨 열기", "Safari로 열기"]
            ok(row is not None and row[0] == want and row[1] == 1 and row[2] < 60,
               "W40F iPhone %s %d x %d%s: the remote row is one line, %s (%r)" % (r, w, h, " home-screen app" if standalone else "", " and ".join(want), row))
            fold = page.locator("#view details.remhelp")
            setup = fold.locator('a[href="#remote"]', has_text="설정 방법")
            ok(fold.count() == 1 and setup.count() == 1 and not setup.is_visible(), "W40F iPhone %s %d px: 설정 방법 inside the folded '연결이 안 돼요'" % (r, w))
        go(page, "#home")
        page.evaluate("() => window.scrollTo(0, 0)")
        tiles = page.evaluate(TILES)
        if (w, h) == (390, 844) and not standalone:
            ok(tiles[1] and max(tiles[1]) <= tiles[0], "W40F iPhone 390 x 844: the first four task tiles above the tab bar (%r)" % tiles)
        if (w, h) == (375, 667):
            # the first row in sight: both tiles' names above the tab bar (their second lines may sit under it on this
            # shorter screen; before v0.25.0's fix the row of three buttons wrapped and the names were under the tab bar)
            ok(len(tiles[2]) == 2 and max(tiles[2]) <= tiles[0], "W40F iPhone 375 x 667: the first row of task tiles in sight, names above the tab bar (%r)" % tiles)
        if (w, h) == (390, 844) and not standalone:
            # 설정 방법 opens the setup page from the fold
            page.locator("#view section[aria-labelledby=real-t] details.remhelp summary").click()
            page.wait_for_timeout(100)
            a = page.locator('#view section[aria-labelledby=real-t] details.remhelp a[href="#remote"]', has_text="설정 방법")
            vis = a.count() == 1 and a.is_visible()
            if vis:
                a.click()
                page.wait_for_timeout(150)
            ok(vis and page.evaluate("location.hash") == "#remote", "W40F 설정 방법 in the open fold leads to #remote (%r)" % page.evaluate("location.hash"))
            go(page, "#home")
            newtxt.append(page.inner_text("#view section[aria-labelledby=real-t]"))
        ok(page.evaluate("() => document.documentElement.scrollWidth <= innerWidth"), "W40F iPhone %d px: no sideways scroll" % w)
        ok(not errs, "W40F iPhone %d px page errors: %s" % (w, errs[:3]))
        ctx.close()
    ctx, page, errs = fresh()
    go(page, "#home")
    row = page.evaluate(ROW)
    ok(row is not None and row[0] == ["리모컨 열기"], "W40F desktop home row: 리모컨 열기 alone, 설정 방법 in the fold (%r)" % row)
    ok(not errs, "W40F desktop page errors: %s" % errs[:3])
    ctx.close()

    # ---- io unit: the unit named as the cause; the AI request states the io rules; a stored AI tone says the same
    def good():
        return {"rig": "REVIEW", "path": "Straight", "tempo": {"mode": "Current"}, "savedScene": "A1 CLEAN",
                "blocks": [{"slot": 1, "block": "Amp", "params": {"Type": "65 Black SR"}, "control": "scene"}], "scenes": {"A1 CLEAN": {"1": "O"}}}
    old = good()
    old["io"] = {"input": [{"label": "Input Gain", "kind": "physical", "value": 2, "unit": ""}]}
    seed = json.dumps([{"id": "TOLD1", "name": "OLD UNIT", "d": old}])
    ctx, page, errs = fresh(init="try{if(!localStorage.getItem('flexrig.aitones')){localStorage.setItem('flexrig.aitones', %s)}}catch(e){}" % json.dumps(seed))

    def answer(d):
        go(page, "#ai")
        page.fill("#aibox", json.dumps(d, ensure_ascii=False))
        page.click("[data-aicheck]")
        page.wait_for_timeout(150)
        return page.evaluate("location.hash"), (page.inner_text("#aimsg") if page.locator("#aimsg").count() else "")
    for label, io_, want, no in (("unit \"\"", {"input": [{"label": "Input Gain", "value": 2, "unit": ""}]}, 'io.input[0] Input Gain 2: 단위 "" (dB여야 함)', "-60~12 dB 안의"),
                                 ("unit %", {"input": [{"label": "Gate Thrsh", "value": -30, "unit": "%"}]}, 'io.input[0] Gate Thrsh -30: 단위 "%" (dB여야 함)', "-120~0 dB 안의"),
                                 ("dB out of range", {"input": [{"label": "Gate Thrsh", "value": 5, "unit": "dB"}]}, "io.input[0] Gate Thrsh 5 dB: -120~0 dB 안의 숫자여야 함 [공식 S01]", "단위")):
        d = good()
        d["io"] = io_
        h, m = answer(d)
        ok(h == "#ai" and "고칠 것 1건" in m and want in m and no not in m, "W40F io %s: the AI answer is refused, the cause named (%r)" % (label, m[:200]))
        newtxt.append(m)
    go(page, "#ai")
    req = page.input_value("#aireq") if page.locator("#aireq").count() else ""
    line = [x for x in req.split("\n") if "Input Gain -60~12 dB" in x]
    ok(len(line) == 1 and all(k in line[0] for k in ("Gate Thrsh -120~0 dB", 'unit은 "dB"', "label은 한 번만", "input·output만")),
       "W40F the AI request has one line with the io ranges, unit, each label once, input and output keys only (%r)" % line)
    newtxt += line
    go(page, "#ai--TOLD1")
    fix = page.input_value("#aifix") if page.locator("#aifix").count() else ""
    ok('io.input[0] Input Gain 2: 단위 "" (dB여야 함)' in fix, "W40F a stored AI tone with unit \"\": the fix text names the unit (%r)" % fix[:200])
    ok(not errs, "W40F io unit page errors: %s" % errs[:3])
    ctx.close()

    # ---- the song file offset (음원 맞춤) redoes the timeline-or-grid choice: bars from 2.9 s, a 3 s song file
    ctx, page, errs = fresh("YOU")
    d = tab_sample()
    d["measure_start_seconds"] = [round(2.9 + 2 * i, 2) for i in range(8)]
    pick(page, jbuf("off.json", d))
    wait_bars(page, 8)
    page.click("[data-tp=sheet]")
    page.wait_for_timeout(150)
    page.set_input_files("#tpaud2", files=[{"name": "three.wav", "mimeType": "audio/wav", "buffer": silent_wav(3)}])
    wait_bars(page, 8)
    page.wait_for_timeout(500)
    t0 = sheet_text(page)
    ok("시간 마디별 시각" in t0 and "음원 맞춤 +0.00초" in t0, "W40F offset 0: first bar 2.9 s inside the 3 s song file, the bar timeline (%r)" % t0[t0.find("음원 맞춤"):][:30])
    for _ in range(3):
        if page.locator('#sheet [data-tp=off][data-a="0.05"]').count():
            page.locator('#sheet [data-tp=off][data-a="0.05"]').click()
            page.wait_for_timeout(120)
    t1 = page.inner_text("#sheet")
    ok("음원 맞춤 +0.15초" in t1 and "시간 고정 템포" in t1, "W40F offset +0.15: the first bar at 3.05 s of the song file, past its end: the tempo grid (%r)" % [x for x in t1.split("\n") if "시간" in x or "맞춤" in x][:3])
    for _ in range(3):
        if page.locator('#sheet [data-tp=off][data-a="-0.05"]').count():
            page.locator('#sheet [data-tp=off][data-a="-0.05"]').click()
            page.wait_for_timeout(120)
    t2 = page.inner_text("#sheet")
    ok("음원 맞춤 +0.00초" in t2 and "시간 마디별 시각" in t2, "W40F offset back to 0: the bar timeline again (%r)" % [x for x in t2.split("\n") if "시간" in x or "맞춤" in x][:3])
    ok(not errs, "W40F offset page errors: %s" % errs[:3])
    ctx.close()
    bad = [x for x in newtxt if BAN.search(x)]
    ok(not bad, "W40F no banned word or em dash in the changed text (%r)" % [BAN.findall(x) for x in bad])
    ok(not out, "W40F no request leaves the page (%r)" % out[:5])


def w43_score(browser, kw):
    """v0.25.2, GPT review v0.6.0 X1, A1 (app side). X1: the drawn track follows the part list: a <score-part> without
    a <part-name>, or with <part-name/>, keeps its place, so the track rhythm draws the part named rhythm (it drew the
    first part), on a track switch and on opening with rhythm chosen; a score-partwise file giving one part's body twice
    is refused with the reason (its bars were added up and it passed), a score-timewise file keeps one <part> a bar and
    is refused only for the same part twice in one bar; the matching score is still drawn. A1: note starts without a
    level rise around them (weak starts) are counted beside the starts, none dropped and the count unchanged, and the
    tone compare says so in one line for a side where half or more are weak (a steady tone), not for plucked takes."""
    import base64
    import io
    import random
    import zipfile
    BAN = re.compile("꼭|바로|따로|보통|—")
    out, newtxt = [], []

    def fresh(rig=None):
        c = browser.new_context(**kw)

        def gate(route):
            u = route.request.url
            if u.startswith(("file:", "data:", "blob:", "about:")):
                route.continue_()
            else:
                out.append(u)
                route.abort()
        c.route("**/*", gate)
        p = c.new_page()
        p.set_default_timeout(8000)
        er = []
        p.on("pageerror", lambda e: er.append(str(e)))
        p.goto(URL)
        p.wait_for_function("() => window.FLEXAPP && window.FLEXAPP.tone")
        if rig:
            go(p, "#tab--" + rig)
            p.wait_for_selector("#tpjson", state="attached", timeout=5000)
        return c, p, er

    def pick(page, files):
        if page.locator("#tpjson").count():
            page.set_input_files("#tpjson", files=files)
        else:
            page.click("[data-tp=sheet]")
            page.wait_for_selector("#tpjson2", state="attached")
            page.set_input_files("#tpjson2", files=files)

    def zbuf(name, entries):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            for n, t in entries:
                z.writestr(n, t if isinstance(t, str) else json.dumps(t))
        return [{"name": name, "mimeType": "application/zip", "buffer": buf.getvalue()}]

    def msg_now(page):
        return page.inner_text("#tpmsg") if page.locator("#tpmsg").count() else ""

    def load(page, files, bars):
        # the file is read: the simple tab with a reason, or the score drawn by alphaTab (its fret numbers are text nodes)
        page.evaluate("() => { const t = document.getElementById('tpat'); if (t) t.setAttribute('data-old', '1'); const m = document.getElementById('tpmsg'); if (m) m.textContent = ''; }")
        pick(page, files)
        try:
            page.wait_for_function("""n => { const t = document.getElementById('tpat'), m = (document.getElementById('tpmsg') || {}).textContent || '';
                return (t && !t.hasAttribute('data-old') && t.querySelectorAll('.at-surface text').length > 0) ||
                  (!t && document.querySelectorAll('.tp-m').length === n && /맞지 않아|그리지 못해/.test(m)); }""", arg=bars, timeout=15000)
        except Exception:
            pass
        page.wait_for_timeout(300)
        return page.locator("#tpat .at-surface text").count() > 0

    def frets(page):
        return page.evaluate("() => [...document.querySelectorAll('#tpat .at-surface text')].map(t => t.textContent.trim()).filter(t => t === '3' || t === '5')")

    def choose(page, k):
        # the track buttons; a score already drawn is drawn again for the track (wait for its new surface)
        if page.get_attribute("[data-tp=track][data-a=%s]" % k, "aria-pressed") == "true":
            return
        page.evaluate("() => document.querySelectorAll('#tpat .at-surface > *').forEach(x => x.setAttribute('data-old', '1'))")
        page.click("[data-tp=track][data-a=%s]" % k)
        try:
            page.wait_for_function("() => !document.querySelector('#tpat .at-surface [data-old]') && document.querySelectorAll('#tpat .at-surface text').length > 0", timeout=15000)
        except Exception:
            pass
        page.wait_for_timeout(300)

    # TAB parts as tab_sample_xml writes them (w42_app's score), one whole note a bar on string 1: fret 3 (G4), or fret 5
    # (A4) for the parts named in five; a name None writes no <part-name>, '' writes <part-name/>; tw: score-timewise
    def score(head, bodies, five=(), tw=False):
        tun = "".join('<staff-tuning line="%d"><tuning-step>%s</tuning-step><tuning-octave>%d</tuning-octave></staff-tuning>' % (i + 1, st, o)
                      for i, (st, o) in enumerate([("E", 2), ("A", 2), ("D", 3), ("G", 3), ("B", 3), ("E", 4)]))
        att = ('<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>TAB</sign><line>5</line></clef>'
               '<staff-details><staff-lines>6</staff-lines>%s</staff-details></attributes><sound tempo="120"/>' % tun)
        note = lambda fr: ('<note><pitch><step>%s</step><octave>4</octave></pitch><duration>8</duration><type>whole</type><notations><technical><string>1</string><fret>%d</fret></technical></notations></note>'
                           % ("A" if fr == 5 else "G", fr))
        pn = lambda nm: "" if nm is None else "<part-name/>" if nm == "" else "<part-name>%s</part-name>" % nm
        root = "score-timewise" if tw else "score-partwise"
        x = '<?xml version="1.0" encoding="UTF-8"?><%s version="4.0"><part-list>' % root + "".join('<score-part id="%s">%s</score-part>' % (i, pn(nm)) for i, nm in head) + '</part-list>'
        if tw:
            # bodies: the ids of each bar's <part>s
            x += "".join('<measure number="%d">' % (j + 1) + "".join('<part id="%s">%s%s</part>' % (pid, att if not j else "", note(5 if pid in five else 3)) for pid in ids) + '</measure>'
                         for j, ids in enumerate(bodies))
        else:
            x += "".join((tag if pid is None else '<part id="%s">' % pid) + "".join('<measure number="%d">%s%s</measure>' % (j + 1, att if not j else "", note(5 if pid in five else 3)) for j in range(n)) + '</part>'
                         for pid, n, tag in bodies)
        return x + '</%s>' % root
    bar = lambda no, fr=3: {"measure": no, "events": [{"duration_eighths": 8, "notes": [{"string": 1, "fret": fr}]}]}
    two = {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"lead": [bar(1), bar(2)], "rhythm": [bar(1), bar(2)]}}
    LR = [("P1", "lead"), ("P2", "rhythm")]
    TWICE = "악보 파트 본문이 겹침 (P2)"

    # ---- X1b: score-partwise, P2's one-bar body given twice (its bars were added up to the two the track needs)
    ctx, page, errs = fresh("YOU")
    drawn = load(page, zbuf("x.zip", [("s/two.json", two), ("s/two.musicxml", score(LR, [("P1", 2, None), ("P2", 1, None), ("P2", 1, None)]))]), 2)
    msg = msg_now(page)
    ok(not drawn and page.locator("#tpat").count() == 0 and page.locator(".tp-m").count() == 2 and TWICE in msg,
       "W43S X1 partwise P2 body twice: not drawn, the simple tab and the reason (%r)" % msg[:220])
    newtxt.append(msg)
    drawn = load(page, zbuf("g.zip", [("s/two.json", two), ("s/two.musicxml", score(LR, [("P1", 2, None), ("P2", 2, None)]))]), 2)
    ok(drawn and "맞지 않아" not in msg_now(page), "W43S X1 control: the matching partwise score (w42_app) is still drawn (%r)" % msg_now(page)[:160])
    # score-timewise writes one <part> a part in every bar: two bars of P1 and P2 pass the check; P2 twice in one bar does not
    load(page, zbuf("t.zip", [("s/two.json", two), ("s/two.musicxml", score(LR, [("P1", "P2"), ("P1", "P2")], tw=True))]), 2)
    ok("맞지 않아" not in msg_now(page), "W43S X1 timewise, P1 and P2 in each of two bars: not refused by the check (%r)" % msg_now(page)[:160])
    drawn = load(page, zbuf("t2.zip", [("s/two.json", two), ("s/two.musicxml", score(LR, [("P1", "P2"), ("P1", "P2", "P2")], tw=True))]), 2)
    msg = msg_now(page)
    ok(not drawn and page.locator(".tp-m").count() == 2 and TWICE in msg, "W43S X1 timewise, P2 twice in bar 2: not drawn, the same reason (%r)" % msg[:220])
    newtxt.append(msg)
    ok(not errs, "W43S X1b page errors: %s" % errs[:3])
    ctx.close()

    # ---- X1a: the first <score-part> without a name; P2 named rhythm on fret 5, lead on fret 3, the JSON alike
    lr = {"tempo_bpm": 120, "time_signature": [4, 4], "tracks": {"lead": [bar(1), bar(2)], "rhythm": [bar(1, 5), bar(2, 5)]}}
    ctx, page, errs = fresh("YOU")
    for label, nm in (("no <part-name>", None), ("<part-name/>", "")):
        drawn = load(page, zbuf("a.zip", [("s/lr.json", lr), ("s/lr.musicxml", score([("P1", nm), ("P2", "rhythm")], [("P1", 2, None), ("P2", 2, None)], five=("P2",)))]), 2)
        now = "rhythm" if page.get_attribute("[data-tp=track][data-a=rhythm]", "aria-pressed") == "true" else "lead"
        f0 = frets(page)
        if now == "lead":
            ok(drawn and f0 and set(f0) == {"3"}, "W43S X1 first part %s, track lead: part 1 drawn, fret 3 only (%r %r)" % (label, f0, msg_now(page)[:160]))
            choose(page, "rhythm")
        f1 = frets(page)
        ok(page.get_attribute("[data-tp=track][data-a=rhythm]", "aria-pressed") == "true" and f1 and set(f1) == {"5"} and "다른 마디" not in msg_now(page),
           "W43S X1 first part %s, track rhythm (%s): the part named rhythm drawn, fret 5 only, no bar named as different (%r %r)" % (label, "switched" if now == "lead" else "opened with it", f1, msg_now(page)[:200]))
    ok(not errs, "W43S X1a page errors: %s" % errs[:3])
    ctx.close()

    # ---- A1: weak starts counted on FLEXAPP.tone.spec (the card's code), the one line on LEMON's compare card
    ctx, page, errs = fresh()

    def spec(buf):
        return page.evaluate("""async (b64) => {
          const buf = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
          const ab = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(buf);
          const chs = []; for (let c = 0; c < ab.numberOfChannels; c++) chs.push(new Float32Array(ab.getChannelData(c)));
          if (chs.length === 2) { let same = true; for (let i = 0; i < chs[0].length; i += 97) if (chs[0][i] !== chs[1][i]) { same = false; break; } if (same) chs.pop(); }
          const S = FLEXAPP.tone.spec(chs, ab.sampleRate);
          return { f: S.f, ch: S.ch };
        }""", base64.b64encode(buf).decode())
    rnd = random.Random(7)
    times, t = [], 0.3
    while t < 7.2:
        times.append(round(t, 3))
        t += rnd.choice([0.35, 0.45, 0.55, 0.7])
    steady, pl = synth_wav("steady", secs=4.0), synth_wav("pl", notes=times, attack_ms=2.0)
    fs, fp = spec(steady)["f"], spec(pl)["f"]
    ok(fs["notes"] >= 8 and fs.get("weak") == fs["notes"], "W43S A1 steady tone: every start weak (notes %r, weak %r)" % (fs["notes"], fs.get("weak")))
    ok(isinstance(fp.get("weak"), int) and fp["weak"] * 2 < fp["notes"] and fp["notes"] == 15,
       "W43S A1 plucked take (w37's times, 2 ms attack): fewer than half weak, the start count as at 856bb5c (notes %r, weak %r)" % (fp["notes"], fp.get("weak")))

    def card(a, b):
        page.reload()
        page.wait_for_function("() => window.FLEXAPP && window.FLEXAPP.tone")
        go(page, "#rig--LEMON--check")
        page.wait_for_selector("#tca", state="attached", timeout=5000)
        page.set_input_files("#tca", files=[{"name": "orig.wav", "mimeType": "audio/wav", "buffer": a}])
        page.set_input_files("#tcb", files=[{"name": "mine.wav", "mimeType": "audio/wav", "buffer": b}])
        try:
            page.wait_for_function("() => ((document.getElementById('tcout') || {}).value || '').length > 0", timeout=30000)
        except Exception:
            pass
        return page.evaluate("() => [...document.querySelectorAll('#tcres [data-tcweak]')].map(x => [x.textContent, x.className, !!x.closest('#tcres') && !!document.querySelector('#tcfeat') && !!(document.querySelector('#tcfeat').compareDocumentPosition(x) & 4)])"), page.locator("#tcout").count()
    w, n = card(steady, pl)
    ok(n == 1 and len(w) == 1 and w[0][0].startswith("원곡: 음 시작 ") and "곳 가운데 " in w[0][0] and "곳은 음량이 오르지 않음 (지속음·떨림일 수 있음) · 어택·감쇠·첫 타격은 참고만" in w[0][0]
       and w[0][1] == "small mut" and w[0][2], "W43S A1 card, steady original and plucked take: one line for the original under the measures (%r)" % w)
    newtxt += [x[0] for x in w]
    # w37's take: narrow, 40 dB/s, 0.7 s late (w37's let-ring original, 10 dB/s, has 10 weak starts of 22: under half)
    w, n = card(pl, synth_wav("mine", notes=times, attack_ms=2, decay_db=40, stereo="narrow", lead=0.7))
    ok(n == 1 and not w, "W43S A1 card, two plucked takes: no such line (%r)" % w)
    ok(not errs, "W43S A1 page errors: %s" % errs[:3])
    ctx.close()
    bad = [x for x in newtxt if BAN.search(x)]
    ok(not bad, "W43S no banned word or em dash in the new text (%r)" % [BAN.findall(x) for x in bad])
    ok(not out, "W43S no request leaves the page (%r)" % out[:5])


def w38(browser, kw):
    """v0.23.0: the remote's scene panel (22 doc 3.2 Scene 판) on the mock FootSwitch (S166)."""
    w38_read(browser, kw)
    w38_write(browser, kw)
    w38_review(browser, kw)
    w38_web(browser, kw)
    w38_gpt(browser, kw)


def main():
    names = "chromium,webkit"
    for a in sys.argv[1:]:
        if a.startswith("--browsers="):
            names = a.split("=", 1)[1]
    shots = "--shots" in sys.argv
    R = rigs()
    ran = []
    with sync_playwright() as p:
        for name in names.split(","):
            try:
                browser = getattr(p, name).launch()
            except Exception as e:
                print("## %s: SKIP (%s)" % (name, str(e).split("\n")[0][:80]))
                continue
            ran.append(name)
            print("## %s %s" % (name, browser.version))
            if name == "webkit":
                browser = SafariLike(p, browser, tempfile.mkdtemp(prefix="flexrig-webkit-"))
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
            w13(browser, kw, R)
            w14(browser, kw, R)
            w15(browser, kw, R)
            w16(browser, kw)
            w17(browser, kw)
            w18(browser, kw)
            w19(browser, kw)
            w20(browser, kw)
            w21(browser, kw)
            w22(browser, kw)
            w23(browser, kw)
            w24(browser, kw)
            w25(browser, kw)
            w26(browser, kw)
            w27(browser, kw)
            w28(browser, kw)
            w29(browser, kw)
            w30(browser, kw)
            w31(browser, kw)
            w32(browser, kw, R)
            w34(browser, kw)
            w35(browser, kw)
            w37(browser, kw)
            w36(browser, kw)
            w38(browser, kw)
            w39_labels(browser, kw)
            w39_num(browser, kw)
            w40_home(browser, kw)
            w40_review(browser, kw)
            # v0.24.1 (GPT review v0.3.0)
            w19_gpt3(browser, kw)
            w19_origin(browser, kw)
            w19_review(browser, kw)
            w32_gpt3(browser, kw)
            w32_review(browser, kw)
            w37_gpt3(browser, kw)
            w40_remote(browser, kw)
            w40_gpt4(browser, kw)
            w40_fix(browser, kw)
            w42_find(browser, kw)
            w42_app(browser, kw)
            w43_app(browser, kw)
            w43_score(browser, kw)
            w43_find(browser, kw)
            w44_app(browser, kw)
            w38_gpt3(browser, kw)
            w38_save_review(browser, kw)
            w38_gpt4(browser, kw)
            w41_remote(browser, kw)
            w41_t1(browser, kw)
            w41_t2(browser, kw)
            w41_t3(browser, kw)
            w41_t4(browser, kw)
            w41_fix(browser, kw)
            w42_hold(browser, kw)
            w42_move(browser, kw)
            w42_gain(browser, kw)
            w43_swap(browser, kw)
            w43_keep(browser, kw)
            w43_gain(browser, kw)
            w43_move(browser, kw)
            w44_mock(browser, kw)
            w44_tabs(browser, kw)
            w44_play(browser, kw)
            w44_rig(browser, kw)
            w44_dev(browser, kw)
            w8(browser, name, shots)
            print("  %s: %d assertions" % (name, COUNT[0] - before))
            browser.close()
    # a run where no browser started, or nothing was checked, is not a pass
    if not ran:
        FAILS.append("no browser engine ran (%s)" % names)
    elif COUNT[0] == 0:
        FAILS.append("no assertions ran")
    print("\nengines: %s" % (", ".join(ran) or "none"))
    print("\n%d assertions, %d failed" % (COUNT[0], len(FAILS)))
    for f in FAILS[:40]:
        print("- " + f)
    sys.exit(1 if FAILS else 0)


if __name__ == "__main__":
    main()
