#!/usr/bin/env python3
"""make_fixtures.py v0.3.0 - writes tests/fixtures/{good,warn,bad}/*.rigdesign.json.

Each fixture is the small BASE rig below with one change. "_expect" holds the
codes tools/validate_rigdesign.py must report (top-level "_" keys are ignored
by the validator). Re-run after changing BASE: python3 tests/make_fixtures.py
"""
import copy
import json
import os
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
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
    "override": (lambda d: (blk(d, 2)["params"].__setitem__("Freq1", 70), blk(d, 2).__setitem__("overrides", ["Freq1"])), []),
    "split-path": (split_ok, []),
    "on-press-bank-a-only": (lambda d: (d["footswitch"].__setitem__("function", "On Press"), d["scenes"].pop("B1 HEAVY")), []),
    "hw-verified-with-evidence": (hw_setting(True), []),
    "variant-declared": (lambda d: d.__setitem__("variant", {"of": "FIXTURE", "slots": [1], "note": "fixture"}), []),
}


def main():
    root = os.path.join(HERE, "fixtures")
    if os.path.isdir(root):
        shutil.rmtree(root)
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
    print("wrote %d fixtures" % (n + 3))


if __name__ == "__main__":
    main()
