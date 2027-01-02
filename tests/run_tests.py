#!/usr/bin/env python3
"""run_tests.py v0.19.0 - runs every automated check of the project and writes
the raw log to tests/results/latest.txt. The validator fixtures (65 small rigs, each
the BASE rig below with one change) are generated into a temporary folder at run time
(v0.3.1: tests/fixtures/ and make_fixtures.py were folded into this file).

T1  validator on rigs/*.rigdesign.json: no ERROR, exit 0
T2  bad fixtures: exit 1 and every expected code reported
T3  warn fixtures: exit 0, verdict STATIC PASS WITH WARNINGS, --strict exit 2
T4  good fixtures: exit 0, verdict STATIC PASS
T5  the v0.2.0 counterexamples of the external review (R10-R12) on HYSTERIA: now detected
T6  tools/build.py --check: generated MD regions and web/index.html are up to date,
    data cross-references are consistent
T7  tests/test_web.py: the generated page in a headless browser (needs playwright)
T8  build.py cross-checks catch the v0.3.0 review counterexamples: an undeclared variant drift
    (LEMON-DT amp settings missing, scene state changed), a route id with "--", a bad step minFw
T9  no sentence dash in project text (v0.6.2, build.py dash_hits: colon or comma instead)
T10 feature inventory (v0.23.2, data/features.json): a row naming a test that tests/test_web.py does not define
    (def name( at the top level), an unknown status, a repeated or malformed ID stops the build; the 25 doc
    table has one row per feature. v0.24.1: a helper (ok, go, main) or a test named twice in a row stops it too,
    and a file whose top level is not an object gives an error line, not a traceback. v0.25.0: a top-level function of
    tests/test_web.py (a test or a helper) defined twice stops it
T11 the offline worker (v0.32.0, sw.js written by tools/build.py): one of the outputs of --check, the four kept files are
    there, the remote's file is not among them, its hash is that of the alphaTab files (a release of the page alone leaves
    sw.js as it is), OFFLINE = False writes the off form (in a scratch copy). A tree built with OFFLINE = False: its sw.js is
    the off form, the rest runs in the scratch copy
T12 the model table of the phone remote (remote_models in tools/build.py, var MD in web/flexrig.user.js): a row for every
    model the unit's own lists name, the maker and the original of each; an edit by hand, a missing line and a count that
    does not fit stop --check

None of these touch the hardware: passing them is not HARDWARE VERIFIED.
Usage: python3 tests/run_tests.py [--skip-web]
"""
import copy
import datetime
import glob
import hashlib
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VAL = os.path.join(ROOT, "tools", "validate_rigdesign.py")
LOG = []
RESULTS = []
FIXDIR = None  # set in main(): temporary folder with the generated fixtures


def log(s=""):
    LOG.append(s)
    print(s)


def validate(files, strict=False):
    cmd = [sys.executable, VAL, "--root", ROOT, "--json"] + (["--strict"] if strict else []) + files
    p = subprocess.run(cmd, capture_output=True, text=True)
    try:
        data = json.loads(p.stdout)["results"]
    except ValueError:
        data = []
    return p.returncode, data, p.stdout + p.stderr


def record(tid, name, ok, detail=""):
    RESULTS.append((tid, name, ok))
    log("%s %-58s %s%s" % (tid, name, "PASS" if ok else "FAIL", ("  " + detail) if detail else ""))



# ---- validator fixtures (formerly tests/make_fixtures.py)
BASE = {
    "schema": "rigdesign/0.3", "version": "0.1.0", "status": "TEST FIXTURE", "values": "test", "rig": "FIXTURE",
    "path": "Straight",
    "footswitch": {"function": "On Release", "fs2Hold": "Bank A/B", "fs3Hold": "Tuner"},
    "savedScene": "A1 CLEAN",
    "tempo": {"mode": "Fixed", "bpm": 120},
    "blocks": [
        {"slot": 1, "block": "Wham", "control": "auto-engage", "params": {"Mode": "+ 1 Oct"}},
        {"slot": 2, "block": "Para EQ", "control": "manual", "preset": "PRE-LOW",
         "params": {"Type1": "12dB", "Freq1": 75, "Freq2": 140, "Gain2": -3, "Q2": 1.0}},
        {"slot": 3, "block": "Amp", "doubling": "switch", "model": "64 BLACK LUX NORM", "modelB": "82 LEAD 800 100W",
         "settings": [{"label": "Gain", "key": None, "side": "A", "value": 35, "unit": "", "kind": "normalized",
                       "verification": "UNVERIFIED", "source": "fixture"},
                      {"label": "Gain", "key": None, "side": "B", "value": 55, "unit": "", "kind": "normalized",
                       "verification": "UNVERIFIED", "source": "fixture"}]},
        {"slot": 4, "block": "Cab", "doubling": "switch", "cab": "1X12 BLACK PANEL LUX", "cabB": "4X12 GREEN 25W",
         "mic": "DYN 57", "micB": "DYN 421", "params": {"OnAxis": True}},
        {"slot": 5, "block": "Tape Echo", "params": {"Sync": True, "Delay_Synced": "1/8", "Feedback": 25, "Mix": 15, "Tails": True}},
    ],
    "scenes": {
        "A1 CLEAN": {"1": "X", "2": "-", "3": "O", "4": "O", "5": "O", "doubling": "A"},
        "B1 HEAVY": {"1": "X", "2": "-", "3": "O", "4": "O", "5": "X", "doubling": "B"},
    },
    "expression": {"mode": "Auto-Engage", "savedPedal": "A",
                   "pedals": {"A": {"offPos": "Toe Up", "offDelay_ms": 300, "targets": [{"slot": 1, "param": "Pitch", "heel": 0, "toe": 100}]}}},
}


def blk(d, slot):
    return [b for b in d["blocks"] if b["slot"] == slot][0]


def scenes(d, fn):
    for s in d["scenes"].values():
        fn(s)


def slot99(d):
    blk(d, 5)["slot"] = 99
    scenes(d, lambda s: s.__setitem__("99", s.pop("5")))


def manual_missing(d):
    scenes(d, lambda s: s.pop("2"))


def split_no_switch(d):
    d["path"] = "Immediate Split"


def split_ok(d):
    d["path"] = "Immediate Split"
    scenes(d, lambda s: s.__setitem__("path", "A"))


def too_many_blocks(d):
    for i in range(6, 16):
        d["blocks"].append({"slot": i if i <= 14 else 14, "block": "Gray Comp", "params": {"Sustain": 40, "Level": 50}})


def classic_two(d):
    d["expression"] = {"mode": "Classic", "pedals": {"A": {"targets": [
        {"slot": 5, "param": "Mix", "heel": 15, "toe": 40}, {"slot": 5, "param": "Feedback", "heel": 25, "toe": 50}]}}}
    blk(d, 1)["control"] = "scene"
    scenes(d, lambda s: s.__setitem__("1", "X"))


def heel_bool(d):
    d["expression"]["pedals"]["A"]["targets"][0]["heel"] = True


def exp_bool_target(d):
    d["expression"] = {"mode": "Advanced", "savedPedal": "A", "pedals": {"A": {"targets": [
        {"slot": 5, "param": "Tails", "heel": 0, "toe": 100}]}}}
    blk(d, 1)["control"] = "scene"
    scenes(d, lambda s: s.__setitem__("1", "X"))


def hw_setting(evidence):
    def fn(d):
        st = blk(d, 3)["settings"][0]
        st["verification"] = "HARDWARE VERIFIED"
        if evidence:
            st["evidence"] = "H-01 기록 2026-12-01 (fixture)"
    return fn


def tone_t(**kw):
    """v0.21.0: a song tone target for one scene (rigdesign toneTargets, 19 doc 1.7)."""
    t = {"src": "test stem", "section": "m1~4", "use": ["bands", "attack"], "bands": [0.0] * 22,
         "features": {"centroid": 1200, "attack": 15.0, "width": None}}
    t.update(kw)
    return t


BAD = {
    "num-param-string": (lambda d: blk(d, 5)["params"].__setitem__("Feedback", "25"), ["E-PARAM-TYPE"]),
    "num-param-null": (lambda d: blk(d, 5)["params"].__setitem__("Feedback", None), ["E-PARAM-TYPE"]),
    "num-param-bool": (lambda d: blk(d, 5)["params"].__setitem__("Feedback", True), ["E-PARAM-TYPE"]),
    "option-param-number": (lambda d: blk(d, 1)["params"].__setitem__("Mode", 3), ["E-PARAM-OPTION"]),
    "option-param-label": (lambda d: blk(d, 1)["params"].__setitem__("Mode", "+ 9 Oct"), ["E-PARAM-OPTION"]),
    "param-range": (lambda d: blk(d, 5)["params"].__setitem__("Feedback", 150), ["E-PARAM-RANGE"]),
    "bool-param-number": (lambda d: blk(d, 5)["params"].__setitem__("Tails", 1), ["E-PARAM-TYPE"]),
    "slot-99": (slot99, ["E-SLOT-RANGE"]),
    "slot-string": (lambda d: blk(d, 5).__setitem__("slot", "5"), ["E-SLOT-TYPE"]),
    "slot-dup": (lambda d: blk(d, 5).__setitem__("slot", 4), ["E-SLOT-DUP"]),
    "block-count-15": (too_many_blocks, ["E-BLOCK-COUNT"]),
    "control-typo": (lambda d: blk(d, 5).__setitem__("control", "typo"), ["E-CONTROL"]),
    "scene-extra-key": (lambda d: d["scenes"]["A1 CLEAN"].__setitem__("42", "O"), ["E-SCENE-KEY"]),
    "scene-bad-value": (lambda d: d["scenes"]["A1 CLEAN"].__setitem__("5", "On"), ["E-SCENE-VALUE", "E-R2"]),
    "scene-name": (lambda d: d["scenes"].__setitem__("VERSE", dict(d["scenes"]["A1 CLEAN"])), ["E-SCENE-NAME"]),
    "scene-pos-dup": (lambda d: d["scenes"].__setitem__("A1 OTHER", dict(d["scenes"]["A1 CLEAN"])), ["E-SCENE-POS"]),
    "mic-category": (lambda d: blk(d, 4).__setitem__("mic", "64 BLACK LUX NORM"), ["E-CATEGORY"]),
    "cab-category": (lambda d: blk(d, 4).__setitem__("cabB", "DYN 57"), ["E-CATEGORY"]),
    "amp-family": (lambda d: blk(d, 3).__setitem__("model", "03 Herr Demon Ch3"), ["E-CATEGORY"]),
    "field-place": (lambda d: blk(d, 5).__setitem__("model", "64 BLACK LUX NORM"), ["E-FIELD-PLACE"]),
    "bpm-negative": (lambda d: d["tempo"].__setitem__("bpm", -10), ["E-BPM-RANGE"]),
    "bpm-bool": (lambda d: d["tempo"].__setitem__("bpm", True), ["E-BPM-TYPE"]),
    "tempo-mode": (lambda d: d["tempo"].__setitem__("mode", "Sync"), ["E-TEMPO-MODE"]),
    "manual-missing": (manual_missing, ["E-R3"]),
    "managed-dash": (lambda d: d["scenes"]["A1 CLEAN"].__setitem__("5", "-"), ["E-R2"]),
    "auto-on": (lambda d: d["scenes"]["A1 CLEAN"].__setitem__("1", "O"), ["E-R6"]),
    "doubling-missing": (lambda d: d["scenes"]["B1 HEAVY"].pop("doubling"), ["E-R4"]),
    "split-no-switch": (split_no_switch, ["E-R4"]),
    "path-typo": (lambda d: d.__setitem__("path", "Diagonal"), ["E-PATH"]),
    "path-on-straight": (lambda d: d["scenes"]["A1 CLEAN"].__setitem__("path", "A"), ["E-R4-UNUSED"]),
    "bank-b-on-press": (lambda d: d["footswitch"].__setitem__("function", "On Press"), ["E-BANK"]),
    "bank-b-no-hold": (lambda d: d["footswitch"].__setitem__("fs2Hold", "Looper"), ["E-BANK"]),
    "saved-scene": (lambda d: d.__setitem__("savedScene", "A9 NONE"), ["E-R5"]),
    "preset-drift": (lambda d: blk(d, 2)["params"].__setitem__("Freq1", 70), ["E-PRESET-VALUE"]),
    "preset-block": (lambda d: blk(d, 5).__setitem__("preset", "PRE-LOW"), ["E-PRESET-BLOCK"]),
    "exp-classic-two": (classic_two, ["E-EXP"]),
    "exp-heel-bool": (heel_bool, ["E-EXP"]),
    "setting-side": (lambda d: blk(d, 5).__setitem__("settings", [{"label": "Level", "side": "B", "value": 1, "kind": "normalized"}]), ["E-SETTING"]),
    "setting-null-value": (lambda d: blk(d, 5).__setitem__("settings", [{"label": "Level", "value": None, "kind": "normalized"}]), ["E-SETTING"]),
    "doubling-non-amp": (lambda d: blk(d, 5).__setitem__("doubling", "switch"), ["E-DOUBLING"]),
    "amp-no-model": (lambda d: blk(d, 3).pop("model"), ["E-FIELD-MISSING"]),
    "cab-no-mic": (lambda d: blk(d, 4).pop("mic"), ["E-FIELD-MISSING"]),
    "exp-bool-target": (exp_bool_target, ["E-EXP"]),
    "setting-hw-no-evidence": (hw_setting(False), ["E-EVIDENCE"]),
    "status-hw-no-evidence": (lambda d: d.__setitem__("status", "HARDWARE VERIFIED"), ["E-EVIDENCE"]),
    "variant-malformed": (lambda d: d.__setitem__("variant", {"of": 5, "slots": ["1"]}), ["E-VARIANT"]),
    "tone-scene": (lambda d: d.__setitem__("toneTargets", {"B9 NONE": tone_t()}), ["E-TONE"]),
    "tone-bands": (lambda d: d.__setitem__("toneTargets", {"A1 CLEAN": tone_t(bands=[0.0] * 21)}), ["E-TONE"]),
    "tone-feature": (lambda d: d.__setitem__("toneTargets", {"A1 CLEAN": tone_t(features={"loud": 3})}), ["E-TONE"]),
}
WARN = {
    "bpm-unset": (lambda d: d["tempo"].__setitem__("bpm", None), ["W-BPM"]),
    "bpm-outside-sanity": (lambda d: d["tempo"].__setitem__("bpm", 400), ["W-BPM"]),
    "preset-undefined": (lambda d: blk(d, 5).__setitem__("preset", "NOT-DEFINED"), ["W-PRESET-UNDEF"]),
    "no-saved-scene": (lambda d: d.pop("savedScene"), ["W-R5"]),
    "no-footswitch": (lambda d: d.pop("footswitch"), ["W-FS"]),
    "unknown-param-key": (lambda d: blk(d, 5)["params"].__setitem__("Colour", 3), ["W-PARAM-KEY"]),
    "doubling-b-same": (lambda d: blk(d, 3).__setitem__("modelB", "64 BLACK LUX NORM"), ["W-DOUBLING"]),
    "saved-pedal-b-empty": (lambda d: d["expression"].__setitem__("savedPedal", "B"), ["W-EXP"]),
    "current-with-bpm": (lambda d: d["tempo"].__setitem__("mode", "Current"), ["W-BPM"]),
    "exp-option-target": (lambda d: d["expression"]["pedals"]["A"]["targets"][0].__setitem__("param", "Mode"), ["W-EXP"]),
}
GOOD = {
    "base": (lambda d: None, []),
    "tone-target": (lambda d: d.__setitem__("toneTargets", {"A1 CLEAN": tone_t()}), []),
    "override": (lambda d: (blk(d, 2)["params"].__setitem__("Freq1", 70), blk(d, 2).__setitem__("overrides", ["Freq1"])), []),
    "split-path": (split_ok, []),
    "on-press-bank-a-only": (lambda d: (d["footswitch"].__setitem__("function", "On Press"), d["scenes"].pop("B1 HEAVY")), []),
    "hw-verified-with-evidence": (hw_setting(True), []),
    "variant-declared": (lambda d: d.__setitem__("variant", {"of": "FIXTURE", "slots": [1], "note": "fixture"}), []),
}


def write_fixtures(root):
    """Writes the 65 fixtures (good/warn/bad) into root - one BASE rig with one change each.
    "_expect" holds the codes the validator must report (top-level "_" keys are ignored by it)."""
    n = 0
    for group, cases in (("bad", BAD), ("warn", WARN), ("good", GOOD)):
        os.makedirs(os.path.join(root, group))
        for name, (fn, expect) in cases.items():
            d = copy.deepcopy(BASE)
            fn(d)
            d["_expect"] = expect
            d["rig"] = "FIXTURE-" + name
            with open(os.path.join(root, group, name + ".rigdesign.json"), "w", encoding="utf-8") as f:
                json.dump(d, f, ensure_ascii=False, indent=1)
                f.write("\n")
            n += 1
    with open(os.path.join(root, "bad", "invalid-json.rigdesign.json"), "w", encoding="utf-8") as f:
        f.write('{"rig": "FIXTURE-invalid-json", "_expect": ["E-JSON"], ')
    # strict JSON: a duplicate key silently drops a value, NaN is not JSON at all
    base = json.dumps(dict(BASE, rig="FIXTURE-dup-key", _expect=["E-JSON"]), ensure_ascii=False, indent=1)
    with open(os.path.join(root, "bad", "dup-key.rigdesign.json"), "w", encoding="utf-8") as f:
        f.write(base.replace('"path": "Straight",', '"path": "Straight",\n "path": "Immediate Split",', 1) + "\n")
    nan = copy.deepcopy(BASE)
    nan["rig"], nan["_expect"] = "FIXTURE-nan", ["E-JSON"]
    blk(nan, 5)["params"]["Feedback"] = float("nan")
    with open(os.path.join(root, "bad", "nan-value.rigdesign.json"), "w", encoding="utf-8") as f:
        f.write(json.dumps(nan, ensure_ascii=False, indent=1) + "\n")
    return n + 3

def t1():
    log("\n## T1 validator on project rigs")
    code, data, raw = validate([])
    for x in data:
        s = x["summary"]
        log("   %-16s %-26s E%d W%d  SCHEMA %s | CATALOG %s | RULES %s | minFw %s" % (
            x["rig"], s["verdict"], s["errors"], s["warnings"], s["SCHEMA"], s["CATALOG"], s["RULES"], s.get("minFw") or "-"))
        for i in x["items"]:
            if i["level"] != "INFO":
                log("      %s %s %s" % (i["level"], i["code"], i["msg"]))
    record("T1", "all rigs: no ERROR, exit 0 (%d rigs)" % len(data), code == 0 and all(x["summary"]["errors"] == 0 for x in data))


def fixture_group(group):
    files = sorted(glob.glob(os.path.join(FIXDIR, group, "*.rigdesign.json")))
    out = []
    for f in files:
        try:
            expect = json.load(open(f, encoding="utf-8")).get("_expect", [])
        except ValueError:
            expect = ["E-JSON"]
        out.append((f, expect))
    return out


def t2():
    log("\n## T2 bad fixtures -> ERROR + exit 1")
    for f, expect in fixture_group("bad"):
        code, data, raw = validate([f])
        got = {i["code"] for i in data[0]["items"]} if data else set()
        ok = code == 1 and set(expect) <= got and data and data[0]["summary"]["verdict"] == "FAIL"
        record("T2", os.path.basename(f).replace(".rigdesign.json", ""), ok,
               "exit=%d expect=%s got=%s" % (code, expect, sorted(c for c in got if c.startswith("E"))))


def t3():
    log("\n## T3 warn fixtures -> STATIC PASS WITH WARNINGS, exit 0, --strict exit 2")
    for f, expect in fixture_group("warn"):
        code, data, raw = validate([f])
        code2, _, _ = validate([f], strict=True)
        got = {i["code"] for i in data[0]["items"]} if data else set()
        ok = code == 0 and code2 == 2 and set(expect) <= got and data[0]["summary"]["verdict"] == "STATIC PASS WITH WARNINGS"
        record("T3", os.path.basename(f).replace(".rigdesign.json", ""), ok, "exit=%d strict=%d got=%s" % (code, code2, sorted(got)))


def t4():
    log("\n## T4 good fixtures -> STATIC PASS")
    for f, expect in fixture_group("good"):
        code, data, raw = validate([f])
        ok = code == 0 and data[0]["summary"]["verdict"] == "STATIC PASS"
        record("T4", os.path.basename(f).replace(".rigdesign.json", ""), ok,
               "exit=%d %s" % (code, [i["code"] for i in data[0]["items"] if i["level"] != "INFO"]))


def t5():
    log("\n## T5 external review counterexamples (v0.2.0 passed them silently)")
    base = json.load(open(os.path.join(ROOT, "rigs", "HYSTERIA.rigdesign.json"), encoding="utf-8"))

    def blk(d, slot):
        return [b for b in d["blocks"] if b["slot"] == slot][0]

    def slot99(d):
        blk(d, 10)["slot"] = 99
        for s in d["scenes"].values():
            s["99"] = s.pop("10")

    def manual_missing(d):
        blk(d, 7)["control"] = "manual"
        for s in d["scenes"].values():
            s.pop("7", None)

    cases = [
        ("R10 numeric param '999'", lambda d: blk(d, 3)["params"].__setitem__("Sustain", "999"), "E-PARAM-TYPE"),
        ("R10 numeric param null", lambda d: blk(d, 3)["params"].__setitem__("Sustain", None), "E-PARAM-TYPE"),
        ("R10 option param 123", lambda d: blk(d, 9)["params"].__setitem__("Mode", 123), "E-PARAM-OPTION"),
        ("R10 option param 3 (in range)", lambda d: blk(d, 9)["params"].__setitem__("Mode", 3), "E-PARAM-OPTION"),
        ("R10 numeric param true", lambda d: blk(d, 3)["params"].__setitem__("Tone", True), "E-PARAM-TYPE"),
        ("R11 slot 99 with matching scene keys", slot99, "E-SLOT-RANGE"),
        ("R11 mic = amp model name", lambda d: blk(d, 5).__setitem__("mic", "03 Herr Demon Ch3"), "E-CATEGORY"),
        ("R12 control typo", lambda d: blk(d, 7).__setitem__("control", "typo"), "E-CONTROL"),
        ("R12 extra scene key", lambda d: d["scenes"]["A1 RIFF"].__setitem__("42", "O"), "E-SCENE-KEY"),
        ("R12 Fixed bpm -10", lambda d: d["tempo"].__setitem__("bpm", -10), "E-BPM-RANGE"),
        ("R12 Fixed bpm true", lambda d: d["tempo"].__setitem__("bpm", True), "E-BPM-TYPE"),
        ("R12 manual state missing", manual_missing, "E-R3"),
        ("R12 split path without path switch", lambda d: d.__setitem__("path", "Immediate Split"), "E-R4"),
        ("R12 path typo", lambda d: d.__setitem__("path", "Diagonal"), "E-PATH"),
    ]
    tmp = tempfile.mkdtemp(prefix="flexrig-t5-")
    for name, fn, code_expected in cases:
        d = copy.deepcopy(base)
        fn(d)
        f = os.path.join(tmp, "case.rigdesign.json")
        json.dump(d, open(f, "w", encoding="utf-8"), ensure_ascii=False)
        code, data, raw = validate([f])
        got = {i["code"] for i in data[0]["items"]}
        record("T5", name, code == 1 and code_expected in got, "exit=%d expect=%s" % (code, code_expected))


def t6():
    log("\n## T6 build --check (generated files and cross-references)")
    b = os.path.join(ROOT, "tools", "build.py")
    if not os.path.exists(b):
        record("T6", "tools/build.py present", False)
        return
    p = subprocess.run([sys.executable, b, "--check"], capture_output=True, text=True)
    for line in (p.stdout + p.stderr).strip().splitlines():
        log("   " + line)
    record("T6", "build.py --check exit 0", p.returncode == 0, "exit=%d" % p.returncode)


def t7():
    log("\n## T7 web page in a headless browser")
    t = os.path.join(HERE, "test_web.py")
    # v0.29.0: in up to four processes (40 minutes in one)
    p = subprocess.run([sys.executable, t, "--jobs=%d" % min(4, os.cpu_count() or 1)], capture_output=True, text=True)
    for line in (p.stdout + p.stderr).strip().splitlines():
        log("   " + line)
    record("T7", "test_web.py exit 0", p.returncode == 0, "exit=%d" % p.returncode)


def t8():
    log("\n## T8 build cross-checks (v0.3.0 review counterexamples)")
    import importlib.util
    spec = importlib.util.spec_from_file_location("flexbuild", os.path.join(ROOT, "tools", "build.py"))
    B = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(B)
    D0 = B.load_all()

    def run(name, mutate, fn, want):
        D = copy.deepcopy(D0)
        mutate(D)
        errors = []
        fn(D, errors)
        hit = [e for e in errors if want in e]
        record("T8", name, bool(hit), (hit or errors or ["no error"])[0][:110])

    def drop_settings(D):
        [b for b in D["rigs"]["LEMON-DT"]["blocks"] if b["slot"] == 7][0].pop("settings")

    def scene_drift(D):
        sc = D["rigs"]["LEMON-DT"]["scenes"]
        n = sorted(sc)[0]
        k = [k for k in sc[n] if k.isdigit() and k != "1"][0]
        sc[n][k] = "X" if sc[n][k] == "O" else "O"

    def bad_fw(D):
        D["tut"]["tutorials"][0]["steps"][0]["minFw"] = "5.1"

    run("variant drift: LEMON-DT amp settings missing", drop_settings, B.check_variants, "LEMON-DT slot 7 differs")
    run("variant drift: LEMON-DT scene state changed", scene_drift, B.check_variants, "state differs from LEMON")
    run("tutorial step minFw format", bad_fw, B.cross_check, "minFw '5.1'")
    data = {"rigs": [{"id": "BAD--ID"}], "models": [{"k": "ok-key"}], "docs": [], "files": [], "checks": [], "troubles": [],
            "tutorials": {"tutorials": [], "order": []}, "tones": {"tones": []}, "theory": {"lessons": []}}
    errors = []
    B.check_routes(data, errors)
    record("T8", "route id with '--' rejected", any("BAD--ID" in e for e in errors), (errors or ["no error"])[0][:110])
    errors = []
    B.cross_check(copy.deepcopy(D0), errors)
    record("T8", "project data passes the same cross-checks", not errors, "; ".join(errors)[:110])


def t9():
    log("\n## T9 sentence dash in project text (v0.6.2)")
    import importlib.util
    spec = importlib.util.spec_from_file_location("flexbuild9", os.path.join(ROOT, "tools", "build.py"))
    B = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(B)
    hits = B.dash_hits()
    record("T9", "no sentence dash (table empty value and code comments allowed)", not hits,
           ("%d: %s" % (len(hits), ", ".join(hits[:5]))) if hits else "0")
    # v0.31.0: the marks a release is written with (counts and results filled in after the test run)
    left = []
    for p in sorted(glob.glob(os.path.join(ROOT, "*.md")) + glob.glob(os.path.join(ROOT, "data", "*.json")) + [os.path.join(ROOT, "web", "index.html")]):
        left += ["%s %s" % (os.path.basename(p), m) for m in re.findall(r"@@\w+", open(p, encoding="utf-8").read())]
    record("T9", "no fill-in mark left in the documents or the page", not left, ", ".join(left[:5]) or "0")


def t10():
    log("\n## T10 feature inventory (v0.23.2): data/features.json names real tests")
    import importlib.util
    spec = importlib.util.spec_from_file_location("flexbuild10", os.path.join(ROOT, "tools", "build.py"))
    B = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(B)
    D0 = B.load_all()
    row = {"id": "F-Z01", "area": "시험", "name": "시험 행", "route": "#home", "pass": "시험 기준", "tests": ["w1"], "status": "시험 있음"}

    def check(F):
        # the same cross-checks main() runs, on the project data with only the inventory replaced; v0.24.1 (review
        # 12.3): also the 25 doc table, and a traceback in either is a miss (a build error line is wanted)
        D = dict(D0)
        D["features"] = F
        errors = []
        try:
            B.cross_check(D, errors)
            B.gen_features(D)
        except Exception as e:  # noqa: BLE001 - the case under test
            errors.append("traceback %s: %s" % (type(e).__name__, e))
        return errors

    def run(name, rows, want, names=(), roots=None):
        # roots: whole files in place of {"schema", "features": rows}, each must give only the wanted error
        miss, said = [], []
        for F in (roots if roots is not None else [{"schema": "flexrig-features/1", "features": rows}]):
            errors = check(F)
            hit = [e for e in errors if "features.json" in e and want in e]
            if hit and len(hit) == len(errors) and all(any("%r" % n in e for e in hit) for n in names):
                said.append(hit[0])
            else:
                miss.append((errors or ["no error: the build accepts it"])[0])
        record("T10", name, not miss, (miss or said)[0][:110])

    run("a test name tests/test_web.py does not define", [dict(row, tests=["w1", "w99_missing"])], "w99_missing")
    run("a nested helper is not a test (pick)", [dict(row, tests=["pick"])], "pick")
    run("status outside 시험 있음/일부/없음/실기 필요", [dict(row, status="통과")], "통과")
    run("the same ID twice", [row, dict(row, name="다른 행")], "F-Z01")
    run("an ID without F- and two digits", [dict(row, id="R08")], "R08")
    run("시험 있음 without a test", [dict(row, tests=[])], "F-Z01")
    run("a missing field", [{k: v for k, v in row.items() if k != "pass"}], "pass")
    # v0.24.1 (review 12.3): only test functions (w and a digit), each once in a row; a root that is not an object
    run("a top-level helper is not a test (ok, go, main)", [dict(row, tests=["w1", "ok", "go", "main"])], "not a test", names=("ok", "go", "main"))
    run("the same test twice in one row", [dict(row, tests=["w1", "w12", "w1"])], "'w1' twice")
    run("a top-level list instead of the object", None, "top level is a list", roots=[[row]])
    run("a top-level text, number or null", None, "top level is", roots=["flexrig-features/1", 42, None])
    # v0.25.0 (GPT review v0.4.0 W38): a test function defined twice in tests/test_web.py runs only as its last
    # definition, so the first one's checks are lost without a word; the build refuses it
    D = dict(D0)
    D["testDefs"] = list(D0.get("testDefs") or []) + ["w1"]
    errors = []
    B.cross_check(D, errors)
    hit = [e for e in errors if "w1" in e and "twice" in e]
    record("T10", "a test function defined twice is a build error", len(hit) == 1, (hit or errors or ["no error: the build accepts it"])[0][:110])
    # v0.25.0 review: a top-level helper defined twice (a second "def go(" at the end of the file) is refused as well,
    # not only a w-name; the names come from the file's text as the build reads it
    errors = []
    try:
        src = open(os.path.join(ROOT, "tests", "test_web.py"), encoding="utf-8").read()
        D = dict(D0)
        D["testDefs"] = B.test_defs(src + "\n\ndef go(page, h):\n    pass\n")
        B.cross_check(D, errors)
    except Exception as e:  # noqa: BLE001 - the case under test
        errors.append("traceback %s: %s" % (type(e).__name__, e))
    hit = [e for e in errors if e.startswith("tests/test_web.py: go defined twice")]
    record("T10", "a top-level helper defined twice is a build error (go)", len(hit) == 1 and len(errors) == 1, (hit or errors or ["no error: the build accepts it"])[0][:110])
    errors = []
    B.cross_check(D0, errors)
    feats = (D0.get("features") or {}).get("features") or []
    record("T10", "data/features.json passes the build checks (%d rows)" % len(feats), bool(feats) and not errors, "; ".join(errors)[:110])
    doc = open(os.path.join(ROOT, "25_VALIDATION_REPORT.md"), encoding="utf-8").read()
    m = re.search(r"<!-- BEGIN GENERATED features -->(.*?)<!-- END GENERATED features -->", doc, re.S)
    ids = re.findall(r"^\| (F-[A-Z]\d{2}) \|", m.group(1), re.M) if m else []
    want = sorted(f["id"] for f in feats)
    record("T10", "25 doc feature table: one row per feature", bool(want) and sorted(ids) == want, "doc %d rows, data %d" % (len(ids), len(want)))


def t11_on(sw, page, want):
    m = re.search(r"KEEP = \[([^\]]*)\]", sw)
    keep = re.findall(r"'([^']*)'", m.group(1)) if m else []
    gone = [k for k in keep if not os.path.isfile(os.path.join(ROOT, *(k + "index.html" if k.endswith("/") else k).split("/")))]
    record("T11", "keeps the redirect page, the manual and the two alphaTab files, all in the tree", keep == want and not gone, "%s, not there: %s" % (keep, gone or 0))
    record("T11", "the remote's file is not in it", bool(sw) and not re.search(r"flexrig[.](?:user|meta)", sw), "%d bytes" % len(sw))
    h = hashlib.sha256()
    for k in want[2:]:
        h.update(open(os.path.join(ROOT, *k.split("/")), "rb").read())
    m = re.search(r"VENDOR = '([0-9a-f]{12})'", sw)
    record("T11", "its hash is that of the two alphaTab files", bool(m) and m.group(1) == h.hexdigest()[:12], "%s, files %s" % (m and m.group(1), h.hexdigest()[:12]))
    m = re.search(r"/(<title>[^/]+)/[.]test", sw)
    record("T11", "both kept pages have the title it asks for before it keeps a page", bool(m) and m.group(1) in page and m.group(1) in open(os.path.join(ROOT, "index.html"), encoding="utf-8").read(), m.group(1) if m else "no title in sw.js")


def t11():
    log("\n## T11 offline worker (v0.32.0): sw.js")
    f = os.path.join(ROOT, "sw.js")
    sw = open(f, encoding="utf-8").read() if os.path.exists(f) else ""
    want = ["./", "web/index.html", "web/vendor/alphatab/alphaTab.min.js", "web/vendor/alphatab/Bravura.woff2"]
    page = open(os.path.join(ROOT, "web", "index.html"), encoding="utf-8").read()
    on = bool(re.search(r"^OFFLINE = True$", open(os.path.join(ROOT, "tools", "build.py"), encoding="utf-8").read(), re.M))
    off = lambda sw, page: "caches.delete" in sw and "registration.unregister" in sw and "'fetch'" not in sw and '"offline":false' in page
    if on:
        t11_on(sw, page, want)
    else:
        record("T11", "OFFLINE = False: sw.js is there in its off form, the page knows", off(sw, page), "%d bytes" % len(sw))
        log("- SKIP: OFFLINE = False in tools/build.py, the checks of the on form's sw.js are not run")
    m = re.search(r'<meta name="flexrig-build" content="([^"+]+)[+]([0-9a-f]{12})">', page[:6000])
    record("T11", "the page's head says its build (version + 12 hex)", bool(m), m.group(0) if m else "no stamp")
    tmp = tempfile.mkdtemp(prefix="flexrig-offline-")
    try:
        d = os.path.join(tmp, "t")
        shutil.copytree(ROOT, d, ignore=shutil.ignore_patterns(".git", ".claude", "__pycache__", "raw", "node_modules"))

        def build(*a):
            p = subprocess.run([sys.executable, os.path.join(d, "tools", "build.py")] + list(a), capture_output=True, text=True)
            return p.returncode, p.stdout + p.stderr

        def read(*p):
            q = os.path.join(d, *p)
            return open(q, encoding="utf-8").read() if os.path.exists(q) else ""

        def edit(fn, *p):
            s = read(*p)
            n = fn(s)
            open(os.path.join(d, *p), "w", encoding="utf-8", newline="\n").write(n)
            return n != s
        # the copy starts in the on form, whatever the tree has
        edit(lambda s: re.sub(r"^OFFLINE = False$", "OFFLINE = True", s, flags=re.M), "tools", "build.py")
        build()
        # a copy without sw.js, or with an edited one, is out of date
        if os.path.exists(os.path.join(d, "sw.js")):
            os.remove(os.path.join(d, "sw.js"))
        rc, out = build("--check")
        record("T11", "--check names a missing sw.js", rc == 1 and "STALE sw.js" in out, "exit=%d %s" % (rc, [x.strip() for x in out.splitlines() if "STALE" in x][:3]))
        build()
        a = read("sw.js"), read("web", "index.html")
        rc, out = build("--check")
        record("T11", "built again: the same bytes", rc == 0 and bool(a[0]) and "STALE" not in out, "exit=%d" % rc)
        # another page, the same sw.js and another stamp
        def stamp(s):
            m = re.search(r'name="flexrig-build" content="([^"]*)"', s[:6000])
            return m.group(1) if m else ""
        edit(lambda s: s + "\n// another page\n", "web", "app.js")
        build()
        b = read("sw.js"), read("web", "index.html")
        record("T11", "a release of the page alone: sw.js byte for byte, the page's stamp new", bool(a[0]) and a[0] == b[0] and stamp(a[1]) != stamp(b[1]), "%s, %s" % (stamp(a[1]) or "-", stamp(b[1]) or "-"))
        # OFFLINE = False
        ch = edit(lambda s: re.sub(r"^OFFLINE = True$", "OFFLINE = False", s, flags=re.M), "tools", "build.py")
        rc, out = build()
        s = read("sw.js")
        record("T11", "OFFLINE = False: sw.js still written, it deletes and unregisters and answers nothing",
               ch and rc == 0 and off(s, read("web", "index.html")), "exit=%d, %d bytes" % (rc, len(s)))
        record("T11", "OFFLINE = False: the page knows", '"offline":false' in read("web", "index.html") and '"offline":true' in a[1], "")
        # a kept file that is not there
        edit(lambda s: re.sub(r"^OFFLINE = False$", "OFFLINE = True", s, flags=re.M), "tools", "build.py")
        os.remove(os.path.join(d, "web", "vendor", "alphatab", "Bravura.woff2"))
        rc, out = build()
        record("T11", "a kept file missing from the tree: the build stops, sw.js not written", rc == 1 and "Bravura.woff2" in out and read("sw.js") == s, "exit=%d %s" % (rc, [x for x in out.splitlines() if "ERROR" in x][:2]))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def t12():
    log("\n## T12 the remote's model table (remote_models, var MD)")
    import importlib.util
    spec = importlib.util.spec_from_file_location("flexbuild12", os.path.join(ROOT, "tools", "build.py"))
    B = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(B)
    D = B.load_all()
    M = B.remote_models(D)
    js = open(os.path.join(ROOT, "web", "flexrig.user.js"), encoding="utf-8").read()
    line = re.findall(r"^  var MD = (\{.*\});$", js, re.M)
    record("T12", "the remote has the table once, as the build writes it", len(line) == 1 and json.loads(line[0]) == M, "%d" % len(line))
    n = {k: len(v) for k, v in M.items()}
    record("T12", "six lists, the unit's 53 amps, 47 of ReValver, 15 and 67 cabs, 8 and 31 mics all in them",
           n == {"amp": 55, "ramp": 47, "cab": 15, "rcab": 67, "mic": 10, "rmic": 33}, json.dumps(n))
    lists = {("Amp", "Type"): "amp", ("ReValver Amp", "Type"): "ramp", ("Cab", "CabType"): "cab", ("ReValver Cab", "CabType"): "rcab",
             ("Cab", "MicType"): "mic", ("ReValver Cab", "MicType"): "rmic"}
    miss, order = [], []
    for (blk_, key), k in lists.items():
        o = [q for q in D["cat"][B.norm(blk_)]["params"] if q["key"] == key][0]["options"]
        have = [r[0] for r in M[k]]
        miss += [x for x in o if have.count(x) != 1]
        order += [k] if have[:len(o)] != o else []
    record("T12", "every name of the unit's lists has one row, spelled and ordered as there", not miss and not order, ", ".join(miss + order) or "0")
    rows = [r for v in M.values() for r in v]
    record("T12", "each row: name, maker, original; no mark, no line break", all(len(r) == 3 and all(r) and not re.search(r"[®™\s]{2}|[®™\n\t]", " ".join(r)) for r in rows))
    mk = sorted(set(r[1] for r in rows))
    record("T12", "one spelling a maker", len(mk) == len(set(re.sub("[^a-z0-9]", "", m.lower()) for m in mk)) and "Mesa/Boogie" in mk and "Engl" in mk, ", ".join(mk))
    by = {k: {r[0]: r for r in v} for k, v in M.items()}
    record("T12", "05 Peavey 6505 Clean and 05 Peavey 6505+ Clean are two originals",
           by["ramp"]["05 Peavey 6505 Clean"][2] == "Peavey 6505 (Clean Channel)" and by["ramp"]["05 Peavey 6505+ Clean"][2] == "Peavey 6505+ (Clean Channel)")
    record("T12", "both spellings of the four names the unit writes another way",
           all(x in by[k] and y in by[k] and by[k][x][1:] == by[k][y][1:] for k, x, y in (("amp", "05 Tangerine 30 Ch1", "05 Tangerine 30 Channel 1"),
               ("amp", "05 Tangerine 30 Ch2", "05 Tangerine 30 Channel 2"), ("rmic", "4047 SV", "4047 SC"), ("rmic", "Rezlo", "Rezio"))))

    def errs(text=None, models=None):
        D2 = dict(D)
        if models is not None:
            D2["models"] = models
        e = []
        B.check_models(D2, js if text is None else text, e)
        return e
    record("T12", "the check is silent on this tree", errs() == [], "; ".join(errs()))
    record("T12", "no line for the table in the remote: an error", any("var MD" in e for e in errs(js.replace("var MD = ", "var MDX = "))))
    record("T12", "a model of the unit's list without a row: an error", any("59 Deluxe Gain Mod" in e for e in errs(models=[m for m in D["models"] if m["name"] != "59 DELUXE GAIN MOD"])))
    hand = js.replace('["59 Deluxe Gain Mod","Fender"', '["59 Deluxe Gain Mod","Fendr"')
    # v0.38.0 what the other blocks were made after (remote_originals, var BO)
    e = []
    O = B.remote_originals(e)
    line = re.findall(r"^  var BO = (\{.*\});$", js, re.M)
    record("T12", "the originals of the blocks: the line of the remote is the build's, no error", len(line) == 1 and json.loads(line[0]) == O and not e, "; ".join(e))
    record("T12", "blocks of the catalog alone, no mark, none that HeadRush or ReValver made itself, none said twice",
           len(O["o"]) > 75 and set(O["o"]) <= {b["block"] for b in json.load(open(os.path.join(ROOT, "data", "block_params_community.json"), encoding="utf-8"))["blocks"]} and not [k for k, v in O["o"].items() if re.search(r"[®™\n\t]|  |\\bOriginal\\b", v) or B.md_key(k) == B.md_key(v)], "%d" % len(O["o"]))
    record("T12", "TS808, Klon, Rat, Big Muff, DS-1 and the four names the unit writes shorter", [O["o"].get(k) for k in ("Green JRC-OD", "K Drive", "Black Op", "Tri Fuzz", "D1 Dist", "Acoust Sim", "Ten Freq EQ", "Bud Wah")]
           == ["Ibanez TS808", "Klon Centaur", "ProCo Rat", "EHX Big Muff Pi", "Boss DS-1", "Boss Acoustic Simulator", "MXR M108 Ten Band EQ", "Budda BudWah"], str([O["o"].get(k) for k in ("D1 Dist", "Acoust Sim", "Ten Freq EQ", "Bud Wah")]))
    e = []
    B.remote_originals(e, [m for m in D["models"] if m["name"] not in ("D1 Distortion", "K Drive")])
    record("T12", "an alias or a Korean word whose original is gone: an error each", any("D1 Dist" in x for x in e) and any("Klon" in x for x in e), "; ".join(e)[:120])
    record("T12", "an edit of the line by hand is not the build's table (T6: --check exits 1)", hand != js and json.loads(re.findall(r"^  var MD = (\{.*\});$", hand, re.M)[0]) != M)


def source_hash():
    """One hash over the files the web page is built from, so a test log can be matched to any commit."""
    h = hashlib.sha256()
    files = [os.path.join(ROOT, "web", "template.html"), os.path.join(ROOT, "web", "app.js")]
    files += sorted(glob.glob(os.path.join(ROOT, "data", "*.json"))) + sorted(glob.glob(os.path.join(ROOT, "rigs", "*.json")))
    for f in files:
        h.update(os.path.relpath(f, ROOT).encode("utf-8"))
        h.update(open(f, "rb").read())
    return h.hexdigest()[:16]


def main():
    if "--hash" in sys.argv:
        print(source_hash())
        return
    global FIXDIR
    FIXDIR = tempfile.mkdtemp(prefix="flexrig-fixtures-")
    nfix = write_fixtures(FIXDIR)
    # the version is read from the build, so the log header cannot lag behind the page it tested (review v0.2.0 13.2)
    vm = re.search(r'^VERSION = "([^"]+)"', open(os.path.join(ROOT, "tools", "build.py"), encoding="utf-8").read(), re.M)
    log("# run_tests v%s log" % (vm.group(1) if vm else "?"))
    log("- time (UTC): %s" % datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M:%S"))
    log("- python: %s on %s" % (platform.python_version(), platform.platform()))
    log("- scope: static/document/browser checks only; HARDWARE TEST REQUIRED items are not covered")
    log("- fixtures: %d generated in a temporary folder" % nfix)
    # GPT review C23: say exactly which build was tested (commit and page hash), not only how many checks ran
    import hashlib
    page = os.path.join(ROOT, "web", "index.html")
    log("- web/index.html sha256: %s (%d bytes)" % (hashlib.sha256(open(page, "rb").read()).hexdigest(), os.path.getsize(page)))
    # v0.27.2 (GPT review v0.9.0): the remote is not in index.html, so its file gets a hash line of its own
    us = os.path.join(ROOT, "web", "flexrig.user.js")
    log("- web/flexrig.user.js sha256: %s (%d bytes)" % (hashlib.sha256(open(us, "rb").read()).hexdigest(), os.path.getsize(us)))
    log("- sources sha256: %s (web/template.html, web/app.js, data/*.json, rigs/*.json: recompute with python3 tests/run_tests.py --hash)" % source_hash())
    try:
        head = subprocess.run(["git", "-C", ROOT, "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip()
        dirty = subprocess.run(["git", "-C", ROOT, "status", "--porcelain"], capture_output=True, text=True).stdout.strip()
        log("- git HEAD: %s%s" % (head or "?", " + uncommitted changes" if dirty else ""))
    except OSError:
        log("- git HEAD: not available")
    t1()
    t2()
    t3()
    t4()
    t5()
    t6()
    t8()
    t9()
    t10()
    t11()
    t12()
    if "--skip-web" not in sys.argv:
        t7()
    fails = [r for r in RESULTS if not r[2]]
    log("\n## Summary\n- %d checks, %d PASS, %d FAIL" % (len(RESULTS), len(RESULTS) - len(fails), len(fails)))
    for r in fails:
        log("- FAIL %s %s" % (r[0], r[1]))
    os.makedirs(os.path.join(HERE, "results"), exist_ok=True)
    with open(os.path.join(HERE, "results", "latest.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(LOG) + "\n")
    shutil.rmtree(FIXDIR, ignore_errors=True)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
