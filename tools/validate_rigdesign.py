#!/usr/bin/env python3
"""validate_rigdesign.py v0.3.1 - static checks for *.rigdesign.json files.

This does NOT create or read HeadRush .rig files. It checks the project's own
rig design files against the project databases:
  data/flexprime_models.json        official model names + category (DOCUMENT VERIFIED)
  data/block_params_community.json  community parameter keys/types/ranges (HARDWARE TEST REQUIRED)
  data/presets.json                 the project's shared block presets

Every finding has a level (ERROR / WARN / INFO), a code and a stage.
Stages and the per-file verdict
  SCHEMA   structure and types (built-in checks equivalent to a JSON Schema)
  CATALOG  names, categories, parameter types/ranges/options, preset consistency
  RULES    scene rules R1-R6 (15 doc), bank access, doubling/path switch, expression, tempo
  DEVICE SUPPORT  always UNKNOWN: the model list is the Prime list and the
                  parameter catalog was dumped from a HeadRush Core
  HARDWARE        always TEST REQUIRED: nothing here proves sound, CPU or menus
  verdict  FAIL (any ERROR) / STATIC PASS WITH WARNINGS / STATIC PASS

Top-level keys that start with "_" are ignored (used by test fixtures).
Duplicate JSON keys and NaN/Infinity are rejected (E-JSON).
Each rig also gets minFw: the highest firmware a used model or feature needs (I-FW items,
release notes S02-S05) - the device itself is not checked.

Usage: python3 validate_rigdesign.py [--root ROOT] [--json] [--strict] [FILE_OR_GLOB ...]
       (no file argument = every rigs/*.rigdesign.json under the project root)
Exit code: 1 when any ERROR, 2 with --strict when only WARNs, else 0.
"""
import argparse
import glob
import json
import os
import re
import sys

VERSION = "0.3.1"

# code -> (stage, meaning). Kept here so the 22 and 25 docs can cite codes.
CODES = {
    "E-JSON": ("SCHEMA", "file is not valid JSON"),
    "E-TOP-TYPE": ("SCHEMA", "top-level value has the wrong type"),
    "E-TOP-MISSING": ("SCHEMA", "required top-level key missing"),
    "W-TOP-KEY": ("SCHEMA", "unknown top-level key"),
    "E-PATH": ("SCHEMA", "path is not one of the manual 4.3.2 signal paths"),
    "E-BLOCK-TYPE": ("SCHEMA", "block entry has the wrong type or a field has the wrong type"),
    "W-BLOCK-KEY": ("SCHEMA", "unknown block key"),
    "E-SLOT-TYPE": ("SCHEMA", "slot is not an integer"),
    "E-SLOT-RANGE": ("SCHEMA", "slot outside 1..14"),
    "E-SLOT-DUP": ("SCHEMA", "slot used twice"),
    "E-BLOCK-COUNT": ("SCHEMA", "more than 14 blocks"),
    "E-CONTROL": ("SCHEMA", "control is not scene / manual / auto-engage"),
    "E-FIELD-PLACE": ("SCHEMA", "model fields on a non-amp block or cab/mic fields on a non-cab block"),
    "E-FIELD-MISSING": ("SCHEMA", "Amp block without model, or Cab block without cab/mic"),
    "E-EVIDENCE": ("SCHEMA", "HARDWARE VERIFIED declared without evidence"),
    "E-VARIANT": ("SCHEMA", "variant section malformed"),
    "E-SETTING": ("SCHEMA", "settings entry malformed, or one key given twice for one side"),
    "E-IO": ("SCHEMA", "io entry given twice, or outside its official range or unit"),
    "E-SCENE-TYPE": ("SCHEMA", "scene is not an object of slot -> O/X/-"),
    "E-SCENE-NAME": ("SCHEMA", "scene name does not start with A1..A3 / B1..B3"),
    "E-SCENE-POS": ("SCHEMA", "two scenes on the same footswitch position"),
    "E-SCENE-COUNT": ("SCHEMA", "more than 6 scenes"),
    "E-SCENE-KEY": ("SCHEMA", "scene key is not an existing slot, 'doubling' or 'path'"),
    "E-SCENE-VALUE": ("SCHEMA", "scene value is not O, X or -"),
    "E-TEMPO-MODE": ("SCHEMA", "tempo mode is not Current or Fixed"),
    "E-BPM-TYPE": ("SCHEMA", "bpm is not a number (booleans are rejected)"),
    "E-BPM-RANGE": ("SCHEMA", "bpm is zero or negative"),
    "E-FS": ("SCHEMA", "footswitch section has an unknown value"),
    "E-EXP-TYPE": ("SCHEMA", "expression section has the wrong type"),
    "E-TONE": ("SCHEMA", "toneTargets malformed (scene, 22 bands, features, use)"),
    "E-NAME": ("CATALOG", "block name not in the official list or the catalog"),
    "W-NAME-NOCAT": ("CATALOG", "documented block without catalog entry, parameters unchecked"),
    "E-CATEGORY": ("CATALOG", "model/cab/mic name is from another category"),
    "E-PARAM-TYPE": ("CATALOG", "parameter value has the wrong type"),
    "E-PARAM-RANGE": ("CATALOG", "parameter value outside the catalog range"),
    "E-PARAM-OPTION": ("CATALOG", "option parameter value is not one of the option labels"),
    "W-PARAM-KEY": ("CATALOG", "parameter key not in the community catalog"),
    "W-SETTING-KEY": ("CATALOG", "settings key not in the community catalog"),
    "E-PRESET-BLOCK": ("CATALOG", "preset belongs to another block type"),
    "E-PRESET-VALUE": ("CATALOG", "block value differs from its preset and is not listed in overrides"),
    "W-PRESET-UNDEF": ("CATALOG", "preset not defined in data/presets.json"),
    "E-OVERRIDE": ("CATALOG", "overrides lists a key the block does not set"),
    "E-R2": ("RULES", "scene-managed block not O or X (rule R2)"),
    "E-R3": ("RULES", "manual block not '-' in a scene (rule R3, '-' must be written)"),
    "E-R4": ("RULES", "doubling or path switch not A/B in a scene (rule R4)"),
    "E-R4-UNUSED": ("RULES", "doubling/path given but the rig has no switch-doubling block / split path"),
    "E-R5": ("RULES", "savedScene is not one of the scenes (rule R5)"),
    "W-R5": ("RULES", "savedScene not declared (rule R5)"),
    "E-R6": ("RULES", "auto-engage block not X in a scene (rule R6)"),
    "E-DOUBLING": ("RULES", "doubling value/fields inconsistent"),
    "W-DOUBLING": ("RULES", "doubling B side not fully set, or B is the same as A"),
    "E-BANK": ("RULES", "bank B scenes cannot be reached with the declared footswitch settings"),
    "W-FS": ("RULES", "footswitch settings not declared"),
    "W-BPM": ("RULES", "bpm unset with Fixed tempo, bpm set with Current tempo, or outside 20..300"),
    "E-EXP": ("RULES", "expression rule violated (manual 4.6.3)"),
    "W-EXP": ("RULES", "expression assignment needs a device check"),
    "W-NOSCENE": ("RULES", "no scenes defined"),
    "I-DEP": ("RULES", "block needs an external file (NAM/IR/clone/C-Verb)"),
    "I-FW": ("RULES", "minimum firmware needed by a model or feature (release notes)"),
    "I-INFO": ("RULES", "information"),
}

TOP_KEYS = {"schema", "version", "status", "values", "rig", "title", "path", "footswitch", "savedScene",
            "tempo", "tuning", "role", "io", "blocks", "scenes", "expression", "note", "variant", "evidence", "toneTargets"}
# v0.3.1: toneTargets = per scene, what the web tone analyzer measured on the original (22 doc 3.4)
TONE_USE = ("bands", "bright", "dens", "attack", "decay", "tail", "punch", "even", "stereo")
TONE_FEATURES = ("centroid", "rolloff", "flat", "attack", "decay", "tail", "punch", "even", "width", "corr", "rms", "notes")
REQUIRED_TOP = ("rig", "path", "tempo", "blocks", "scenes")
PATHS = ("Straight", "Middle Split 3-4-3", "Middle Split 5-3-3", "Middle Split 7-2-3", "Immediate Split")
CONTROLS = ("scene", "manual", "auto-engage")
BLOCK_KEYS = {"slot", "block", "control", "role", "model", "modelB", "cab", "cabB", "mic", "micB",
              "preset", "overrides", "params", "paramNotes", "settings", "advanced", "note", "doubling", "expression"}
SETTING_KEYS = {"label", "key", "side", "value", "unit", "kind", "verification", "source", "note", "evidence"}
SETTING_KINDS = ("normalized", "physical", "default", "unknown")
VERIFICATION = ("UNVERIFIED", "DOCUMENT", "HARDWARE VERIFIED")
FS_FUNCTION = ("On Release", "On Press")
FS2_HOLD = ("Looper", "Bank A/B", "Drum Machine", "Practice Tool")
FS3_HOLD = ("Tuner", "Bank A/B", "Drum Machine", "Practice Tool")
EXP_LIMIT = {"Classic": 1, "Advanced": 4, "Auto-Engage": 2}
OFF_POS = ("Toe Up", "Toe Down", "Stop")
SCENE_RE = re.compile(r"^([AB])([1-3])(\s|$)")

AMP_FAMILY = {"amp": {"amplifier"}, "revalveramp": {"revalver-amp-models"}}
CAB_FAMILY = {"cab": {"cabinet"}, "revalvercab": {"revalver-cabs"}}
MIC_FAMILY = {"cab": {"microphone"}, "revalvercab": {"revalver-cab-mics"}}
# Manual 4.1.4 (amp, cab or IR) and the NAM section of 4.4.2 (Switch Doubling in a NAM A2 block).
DOUBLING_BLOCKS = {"amp", "revalveramp", "cab", "revalvercab", "ir", "ir1024", "ir1024samples", "ir2048samples", "nam"}
# Firmware that introduced a block type or feature (official release notes; 01 문서 S02-S05).
FW_BLOCKS = {"nam": ("5.1.0", "S03 5.1.0 NAM support"), "cverb": ("4.1.0", "S04 4.1.0 C-Verb"),
             "c-verb": ("4.1.0", "S04 4.1.0 C-Verb"), "superclone": ("4.0.0", "S05 4.0.0 SuperClones"),
             "pedalclone": ("4.0.0", "S05 4.0.0 Pedal Clone")}
DEPENDENCY = {"nam": "NAM model file (.nam)", "ir": "IR wav file", "ir1024samples": "IR wav file",
              "ir2048samples": "IR wav file", "ampclone": "Amp Clone file", "pedalclone": "Pedal Clone file",
              "superclone": "SuperClone file", "cverb": "C-Verb impulse file", "c-verb": "C-Verb impulse file"}


def norm(s):
    return re.sub(r"[^a-z0-9+\-]+", "", str(s).lower())


def is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


# Official model names that the community catalog stores under a shorter name.
CATALOG_ALIAS = {
    "hybridsynth": "hybrid", "db-33organ": "db-33", "electricpiano": "electric",
    "buddabudwah": "budwah", "cverb": "c-verb", "d1distortion": "d1dist",
    "acousticsim": "acoustsim", "10freqeq": "tenfreqeq",
    "ir2048samples": "ir", "ir1024samples": "ir1024",
}
# Blocks documented by the manual/firmware notes but absent from both the model
# page and the community catalog: accepted with a warning, parameters unchecked.
KNOWN_NO_CATALOG = {
    "nam": "NAM block (fw 5.1.0, manual 4.4.2)",
    "graphicbasseq": "Graphic Bass EQ (fw 5.1.0)",
}


def load_db(root):
    models = json.load(open(os.path.join(root, "data", "flexprime_models.json"), encoding="utf-8"))
    params = json.load(open(os.path.join(root, "data", "block_params_community.json"), encoding="utf-8"))
    category = {}
    fw = {}
    for m in models["models"]:
        category.setdefault(norm(m["name"]), set()).add(m["categoryClass"])
        if m.get("addedInFirmware"):
            fw[norm(m["name"])] = (m["addedInFirmware"], m.get("firmwareSource") or "release notes")
    catalog = {norm(b["block"]): b for b in params["blocks"]}
    for off, cat in CATALOG_ALIAS.items():
        if cat in catalog and off not in catalog:
            catalog[off] = catalog[cat]
    presets = {}
    pp = os.path.join(root, "data", "presets.json")
    if os.path.exists(pp):
        for p in json.load(open(pp, encoding="utf-8"))["presets"]:
            presets[p["name"]] = p
    return {"category": category, "catalog": catalog, "presets": presets, "fw": fw}


def check_value(spec, v):
    """Return (code, message) or None. Strict: no silent pass for an unexpected type."""
    t = spec.get("type")
    opts = spec.get("options") or []
    if v is None:
        return "E-PARAM-TYPE", "null is not a value"
    if t == "boolean":
        if isinstance(v, bool):
            return None
        if opts and isinstance(v, str) and norm(v) in {norm(o) for o in opts}:
            return None
        return "E-PARAM-TYPE", "must be true/false" + (" or one of %s" % opts if opts else "")
    if t == "string":
        return None if isinstance(v, str) else ("E-PARAM-TYPE", "must be text")
    if t in ("number", "integer"):
        if opts:
            if isinstance(v, str):
                return None if norm(v) in {norm(o) for o in opts} else ("E-PARAM-OPTION", "not one of %s" % opts)
            return "E-PARAM-OPTION", "write the option label, not %r (index order is unverified)" % (v,)
        if not is_num(v):
            return "E-PARAM-TYPE", "must be a number, got %s" % type(v).__name__
        if t == "integer" and isinstance(v, float) and not v.is_integer():
            return "E-PARAM-TYPE", "must be a whole number"
        if "min" in spec and "max" in spec:
            lo, hi = sorted((spec["min"], spec["max"]))
            if not lo - 1e-6 <= v <= hi + 1e-6:
                return "E-PARAM-RANGE", "outside %g..%g" % (lo, hi)
        return None
    return None if isinstance(v, (str, bool, int, float)) else ("E-PARAM-TYPE", "unexpected value type")


class Report:
    def __init__(self, path):
        self.path = path
        self.items = []
        self.fw = []

    def add(self, code, msg):
        level = {"E": "ERROR", "W": "WARN", "I": "INFO"}[code[0]]
        self.items.append({"level": level, "code": code, "stage": CODES[code][0], "msg": msg})

    def stage(self, name):
        lv = [i["level"] for i in self.items if i["stage"] == name]
        if "ERROR" in lv:
            return "FAIL"
        return "PASS WITH WARNINGS" if "WARN" in lv else "PASS"

    def need_fw(self, fw, why):
        self.fw.append((fw, why))
        self.add("I-FW", "firmware %s or later: %s" % (fw, why))

    def min_fw(self):
        return max((f for f, _ in self.fw), key=fw_key) if self.fw else None

    def summary(self):
        errs = sum(i["level"] == "ERROR" for i in self.items)
        warns = sum(i["level"] == "WARN" for i in self.items)
        verdict = "FAIL" if errs else ("STATIC PASS WITH WARNINGS" if warns else "STATIC PASS")
        return {"SCHEMA": self.stage("SCHEMA"), "CATALOG": self.stage("CATALOG"), "RULES": self.stage("RULES"),
                "DEVICE SUPPORT": "UNKNOWN", "HARDWARE": "TEST REQUIRED", "verdict": verdict,
                "errors": errs, "warnings": warns, "minFw": self.min_fw()}


def fw_key(v):
    return tuple(int(x) for x in v.split("."))


def _no_dup(pairs):
    out = {}
    for k, v in pairs:
        if k in out:
            raise ValueError("duplicate key %r" % k)
        out[k] = v
    return out


def _no_const(c):
    raise ValueError("%s is not valid JSON" % c)


def load_strict(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f, object_pairs_hook=_no_dup, parse_constant=_no_const)


def validate(path, db):
    r = Report(path)
    try:
        d = load_strict(path)
    except (ValueError, OSError) as e:
        r.add("E-JSON", str(e))
        return None, r
    if not isinstance(d, dict):
        r.add("E-TOP-TYPE", "file must hold one JSON object")
        return None, r
    rig = d.get("rig") if isinstance(d.get("rig"), str) else os.path.basename(path)
    for k in d:
        if k not in TOP_KEYS and not k.startswith("_"):
            r.add("W-TOP-KEY", "unknown top-level key %r" % k)
    for k in REQUIRED_TOP:
        if k not in d:
            r.add("E-TOP-MISSING", "missing %r" % k)
    types = {"rig": str, "path": str, "tempo": dict, "blocks": list, "scenes": dict, "footswitch": dict,
             "savedScene": str, "expression": dict}
    for k, t in types.items():
        if k in d and d[k] is not None and not isinstance(d[k], t):
            r.add("E-TOP-TYPE", "%s must be %s" % (k, t.__name__))
    path_v = d.get("path")
    if isinstance(path_v, str) and path_v not in PATHS:
        r.add("E-PATH", "path %r, expected one of %s" % (path_v, ", ".join(PATHS)))
    split = isinstance(path_v, str) and path_v in PATHS and path_v != "Straight"

    blocks = [b for b in (d.get("blocks") if isinstance(d.get("blocks"), list) else []) if isinstance(b, dict)]
    if isinstance(d.get("blocks"), list) and len(blocks) != len(d["blocks"]):
        r.add("E-BLOCK-TYPE", "every block entry must be an object")
    if len(blocks) > 14:
        r.add("E-BLOCK-COUNT", "%d blocks, the limit is 14" % len(blocks))
    seen = {}
    slots = set()
    for b in blocks:
        s = b.get("slot")
        if not isinstance(s, int) or isinstance(s, bool):
            r.add("E-SLOT-TYPE", "slot %r of %s is not an integer" % (s, b.get("block")))
            continue
        if not 1 <= s <= 14:
            r.add("E-SLOT-RANGE", "slot %d of %s outside 1..14" % (s, b.get("block")))
        if s in seen:
            r.add("E-SLOT-DUP", "slot %d used by %s and %s" % (s, seen[s], b.get("block")))
        seen[s] = b.get("block")
        slots.add(s)

    check_blocks(blocks, db, r)
    check_io(d.get("io"), r)
    check_scenes(d, blocks, slots, split, r)
    check_tempo(d.get("tempo"), r)
    check_expression(d.get("expression"), blocks, db["catalog"], r)
    check_tone(d.get("toneTargets"), d.get("scenes") if isinstance(d.get("scenes"), dict) else {}, r)
    check_meta(d, r)
    check_firmware(d, blocks, db, r)
    return rig, r


def check_meta(d, r):
    """variant and evidence: HARDWARE VERIFIED must point at a record."""
    v = d.get("variant")
    if v is not None:
        ok = isinstance(v, dict) and isinstance(v.get("of"), str) and isinstance(v.get("slots", []), list) \
            and all(isinstance(x, int) and not isinstance(x, bool) and 1 <= x <= 14 for x in v.get("slots", [])) \
            and all(k in ("of", "slots", "note") for k in v)
        if not ok:
            r.add("E-VARIANT", "variant must be {of: rig id, slots: [1..14], note: text}")
    st = d.get("status")
    if isinstance(st, str) and "HARDWARE VERIFIED" in st and not d.get("evidence"):
        r.add("E-EVIDENCE", "status says HARDWARE VERIFIED but there is no evidence (record ID, file or date)")


def check_firmware(d, blocks, db, r):
    """Minimum firmware from the official release notes. Informational: the device is not checked."""
    fwm = db.get("fw", {})
    for b in blocks:
        name = b.get("block")
        if not isinstance(name, str):
            continue
        n = norm(name)
        tag = "slot %s %s" % (b.get("slot"), name)
        if n in FW_BLOCKS:
            r.need_fw(FW_BLOCKS[n][0], "%s (%s)" % (tag, FW_BLOCKS[n][1]))
        elif n in fwm:
            r.need_fw(fwm[n][0], "%s (%s)" % (tag, fwm[n][1]))
        for k in ("model", "modelB", "cab", "cabB"):
            if isinstance(b.get(k), str) and norm(b[k]) in fwm:
                f, src = fwm[norm(b[k])]
                r.need_fw(f, "%s %s %s (%s)" % (tag, k, b[k], src))
        params = b.get("params") if isinstance(b.get("params"), dict) else {}
        if n == "bbddelay" and "Mode" in params:
            r.need_fw("5.1.0", "%s Mode parameter (S03 5.1.0)" % tag)
        if any(norm(k).startswith("arp") for k in params):
            r.need_fw("4.0.0", "%s arpeggiator parameters (S05 4.0.0)" % tag)
        adv = b.get("advanced") if isinstance(b.get("advanced"), dict) else {}
        if adv:
            r.need_fw("4.0.0", "%s Advanced Block Edit page (S05 4.0.0)" % tag)
        if any("blockmix" in norm(k) for k in adv):
            r.need_fw("5.0.0", "%s Block Mix (S03 5.0.0)" % tag)
        if any("phase" in norm(k) for k in adv):
            r.need_fw("5.1.0", "%s Phase Invert (S03 5.1.0)" % tag)
    fs = d.get("footswitch") if isinstance(d.get("footswitch"), dict) else {}
    if fs.get("function") == "On Press":
        r.need_fw("4.0.0", "Footswitch Function On Press (S05 4.0.0)")
    if any(b.get("doubling") == "switch" for b in blocks):
        r.need_fw("4.0.0", "Switch-Doubling by footswitch or scene (S05 4.0.0)")
    exp = d.get("expression") if isinstance(d.get("expression"), dict) else {}
    if exp.get("mode") == "Auto-Engage":
        r.need_fw("5.0.0", "expression Auto-Engage mode (S03 5.0.0)")


def check_blocks(blocks, db, r):
    cat_of, catalog, presets = db["category"], db["catalog"], db["presets"]
    for b in blocks:
        name = b.get("block")
        tag = "slot %s %s" % (b.get("slot"), name)
        for k in b:
            if k not in BLOCK_KEYS:
                r.add("W-BLOCK-KEY", "%s: unknown key %r" % (tag, k))
        if not isinstance(name, str):
            r.add("E-BLOCK-TYPE", "%s: block name must be text" % tag)
            continue
        for k in ("model", "modelB", "cab", "cabB", "mic", "micB", "preset", "role", "note"):
            if k in b and not isinstance(b[k], str):
                r.add("E-BLOCK-TYPE", "%s: %s must be text" % (tag, k))
        for k, t in (("params", dict), ("advanced", dict), ("settings", list), ("overrides", list)):
            if k in b and b[k] is not None and not isinstance(b[k], t):
                r.add("E-BLOCK-TYPE", "%s: %s must be %s" % (tag, k, t.__name__))
        ctl = b.get("control", "scene")
        if ctl not in CONTROLS:
            r.add("E-CONTROL", "%s: control %r, expected scene / manual / auto-engage" % (tag, ctl))
        n = norm(name)
        spec = catalog.get(n)
        in_official = n in cat_of
        if not in_official and spec is None:
            if n in KNOWN_NO_CATALOG:
                r.add("W-NAME-NOCAT", "%s: %s" % (tag, KNOWN_NO_CATALOG[n]))
            else:
                r.add("E-NAME", "%s: block name not found in the official list or the catalog" % tag)
        if n in DEPENDENCY:
            r.add("I-DEP", "%s: needs %s on the device" % (tag, DEPENDENCY[n]))
        # field placement and category
        amp_fam, cab_fam = AMP_FAMILY.get(n), CAB_FAMILY.get(n)
        for k in ("model", "modelB"):
            if k in b and isinstance(b[k], str):
                if amp_fam is None:
                    r.add("E-FIELD-PLACE", "%s: %s is only for Amp / ReValver Amp blocks" % (tag, k))
                elif not cat_of.get(norm(b[k]), set()) & amp_fam:
                    r.add("E-CATEGORY", "%s: %s %r is not a %s model" % (tag, k, b[k], name))
        for k in ("cab", "cabB"):
            if k in b and isinstance(b[k], str):
                if cab_fam is None:
                    r.add("E-FIELD-PLACE", "%s: %s is only for Cab / ReValver Cab blocks" % (tag, k))
                elif not cat_of.get(norm(b[k]), set()) & cab_fam:
                    r.add("E-CATEGORY", "%s: %s %r is not a %s cabinet" % (tag, k, b[k], name))
        for k in ("mic", "micB"):
            if k in b and isinstance(b[k], str):
                fam = MIC_FAMILY.get(n)
                if fam is None:
                    r.add("E-FIELD-PLACE", "%s: %s is only for Cab / ReValver Cab blocks" % (tag, k))
                elif not cat_of.get(norm(b[k]), set()) & fam:
                    r.add("E-CATEGORY", "%s: %s %r is not a %s microphone" % (tag, k, b[k], name))
        # doubling
        dbl = b.get("doubling")
        if dbl is not None and dbl != "switch":
            r.add("E-DOUBLING", "%s: doubling must be \"switch\" (Switch-Doubling) when present" % tag)
        for k in ("modelB", "cabB", "micB"):
            if k in b and dbl != "switch":
                r.add("E-DOUBLING", "%s: %s set but the block is not Switch-Doubling" % (tag, k))
        if dbl == "switch" and n not in DOUBLING_BLOCKS:
            r.add("E-DOUBLING", "%s: Switch-Doubling is only for amp, cab, IR or NAM blocks (manual 4.1.4)" % tag)
        if amp_fam and not isinstance(b.get("model"), str):
            r.add("E-FIELD-MISSING", "%s: amp model not set" % tag)
        if cab_fam:
            for k in ("cab", "mic"):
                if not isinstance(b.get(k), str):
                    r.add("E-FIELD-MISSING", "%s: %s not set" % (tag, k))
        if dbl == "switch":
            for a_k, b_k in (("model", "modelB"), ("cab", "cabB")):
                if isinstance(b.get(b_k), str) and b.get(b_k) == b.get(a_k) and \
                        (b_k != "cabB" or b.get("micB") == b.get("mic")):
                    r.add("W-DOUBLING", "%s: %s is the same as %s - the A/B switch changes nothing" % (tag, b_k, a_k))
            if amp_fam and "modelB" not in b:
                r.add("W-DOUBLING", "%s: B amp model not set" % tag)
            if cab_fam and "cabB" not in b:
                r.add("W-DOUBLING", "%s: B cabinet not set" % tag)
            if cab_fam and "micB" not in b:
                r.add("W-DOUBLING", "%s: B microphone not set (the B side has its own mic)" % tag)
        # parameters
        pspecs = {p["key"]: p for p in (spec or {}).get("params", [])}
        params = b.get("params") if isinstance(b.get("params"), dict) else {}
        for k, v in params.items():
            if spec is None:
                if n not in KNOWN_NO_CATALOG:
                    r.add("W-PARAM-KEY", "%s: no catalog entry, %s not checked" % (tag, k))
                continue
            if k not in pspecs:
                r.add("W-PARAM-KEY", "%s: param %r not in the community catalog (check on the device)" % (tag, k))
                continue
            bad = check_value(pspecs[k], v)
            if bad:
                r.add(bad[0], "%s: %s=%r %s" % (tag, k, v, bad[1]))
        # settings (screen-label values whose internal key is not confirmed)
        check_settings(b.get("settings") if isinstance(b.get("settings"), list) else [], tag, spec, pspecs, dbl, r)
        if "paramNotes" in b and not (isinstance(b["paramNotes"], dict)
                                      and all(isinstance(v, str) for v in b["paramNotes"].values())):
            r.add("E-BLOCK-TYPE", "%s: paramNotes must map keys to text" % tag)
        # presets
        pname = b.get("preset")
        if isinstance(pname, str):
            pre = presets.get(pname)
            if pre is None:
                r.add("W-PRESET-UNDEF", "%s: preset %r is not defined in data/presets.json" % (tag, pname))
            else:
                if norm(pre["block"]) != n:
                    r.add("E-PRESET-BLOCK", "%s: preset %r is a %s preset" % (tag, pname, pre["block"]))
                over = set(b.get("overrides") or [])
                for k, pv in pre.get("params", {}).items():
                    if k in over:
                        continue
                    if params.get(k) != pv:
                        r.add("E-PRESET-VALUE", "%s: preset %r has %s=%r, block has %r (list it in overrides or "
                                                "use a variant preset name)" % (tag, pname, k, pv, params.get(k)))
        for k in (b.get("overrides") if isinstance(b.get("overrides"), list) else []):
            if k not in params:
                r.add("E-OVERRIDE", "%s: overrides %r but the block does not set it" % (tag, k))


def check_settings(sts, tag, spec, pspecs, dbl, r, twice=True):
    # v0.25.1 (GPT review v0.5.0 V03), kept in step with the web writer (rigPlan): a block's settings giving the same key
    # for one side twice (side A when left out, an entry without a key by its label, kind default aside) wrote the last
    # one there; io reports its own labels given twice (E-IO), so check_io turns this off.
    # v0.25.2 (GPT review v0.6.0 V1): grouped by the file key an entry writes, as the writer resolves it (side B Bass and
    # side B Bass2 both write Bass2 on a Switch-Doubling block, a Gain label without a key GainA / GainA2), else by side and
    # key or label; an entry the writer does not write (a key that is not text, a side other than A / B) is left out here
    # and said below; a key that is not text no longer reaches the lookups that hash it (TypeError)
    def text_key(st):
        return st.get("key") if isinstance(st.get("key"), str) and st.get("key") else None

    def file_key(st):
        k = text_key(st) or ("GainA" if st.get("label") == "Gain" and "GainA" in pspecs else None)
        if k and st.get("side") == "B":
            if dbl != "switch":
                k = None
            elif k + "2" in pspecs:
                k = k + "2"
            elif not (k.endswith("2") and k in pspecs and k[:-1] in pspecs):
                k = None
        return k if k and k in pspecs else None
    seen, first = {}, {}
    for i, st in enumerate(sts):
        if not twice or not isinstance(st, dict) or st.get("kind") == "default":
            continue
        if (st.get("key") is not None and not isinstance(st.get("key"), str)) or st.get("side", "A") not in ("A", "B"):
            continue
        name = text_key(st) or st.get("label")
        fk = file_key(st)
        if fk:
            g = ("K", fk)
        elif isinstance(name, str):
            g = ("B" if st.get("side") == "B" else "A", name)
        else:
            continue
        seen.setdefault(g, []).append(i)
        first.setdefault(g, st)
    for g, at in seen.items():
        if len(at) > 1:
            st = first[g]
            r.add("E-SETTING", "%s: settings %r side %s given %d times (settings %s): keep one"
                  % (tag, text_key(st) or st.get("label"), "B" if st.get("side") == "B" else "A", len(at), ", ".join(map(str, at))))
    for i, st in enumerate(sts):
        stag = "%s settings[%d]" % (tag, i)
        if not isinstance(st, dict) or not isinstance(st.get("label"), str):
            r.add("E-SETTING", "%s: needs an object with a text label" % stag)
            continue
        if st.get("key") is not None and not isinstance(st.get("key"), str):
            r.add("E-SETTING", "%s: key must be text" % stag)
        for k in st:
            if k not in SETTING_KEYS:
                r.add("E-SETTING", "%s: unknown field %r" % (stag, k))
        if st.get("kind") not in SETTING_KINDS:
            r.add("E-SETTING", "%s: kind must be one of %s" % (stag, ", ".join(SETTING_KINDS)))
        if st.get("verification", "UNVERIFIED") not in VERIFICATION:
            r.add("E-SETTING", "%s: verification must be one of %s" % (stag, ", ".join(VERIFICATION)))
        if st.get("verification") == "HARDWARE VERIFIED" and not st.get("evidence"):
            r.add("E-EVIDENCE", "%s: HARDWARE VERIFIED needs evidence (record ID, file or date)" % stag)
        if st.get("side", "A") not in ("A", "B") or (st.get("side") == "B" and dbl != "switch"):
            r.add("E-SETTING", "%s: side B only on a Switch-Doubling block" % stag)
        v = st.get("value")
        if isinstance(v, (dict, list)) or (v is None and st.get("kind") != "default"):
            r.add("E-SETTING", "%s: value must be a number/text (null only for kind=default)" % stag)
        if isinstance(st.get("key"), str) and spec is not None and st["key"] not in pspecs:
            r.add("W-SETTING-KEY", "%s: key %r not in the community catalog" % (stag, st["key"]))


# Official ranges of the In and Out screens (S01, 07 doc 5; the web virtual device's faders use the same).
IO_RANGE = {"input": {"Input Gain": (-60, 12, "dB"), "Gate Thrsh": (-120, 0, "dB"), "Gate": (1, 3000, "ms"), "Noise Filt": (-120, -60, "dB")},
            "output": {"Rig Vol": (-60, 36, "dB"), "Rig Width": (0, 100, "%")}}


def check_io(io, r):
    # The web writer (rigPlan) puts only io.input Input Gain and Gate Thrsh in the file; an io.output entry is never
    # written to the input node (hand list). v0.25.0 (GPT review v0.4.0 V09/V12), kept in step with it: a label given
    # twice on one side (Input Gain 1 and 3: the writer kept the last) and a value outside its official range or unit
    # are errors. Shape: io.inputs and other keys E-TOP-TYPE (V10), a value left out E-SETTING (V11).
    if io is None:
        return
    if not isinstance(io, dict) or any(k not in ("input", "output") or not isinstance(v, list) for k, v in io.items()):
        r.add("E-TOP-TYPE", "io must be {input: [...], output: [...]}")
        return
    for k, v in io.items():
        check_settings(v, "io." + k, None, {}, None, r, twice=False)
        seen = {}
        for i, st in enumerate(v):
            if not isinstance(st, dict) or not isinstance(st.get("label"), str):
                continue
            seen.setdefault(st["label"], []).append(i)
            rg, val, unit = IO_RANGE[k].get(st["label"]), st.get("value"), st.get("unit")
            if rg and st.get("kind") != "default" and is_num(val):
                if unit is not None and str(unit).lower() != rg[2].lower():
                    r.add("E-IO", "io.%s settings[%d] %s: unit %r, the device shows %s" % (k, i, st["label"], unit, rg[2]))
                elif not rg[0] <= val <= rg[1]:
                    r.add("E-IO", "io.%s settings[%d] %s = %r: outside %s..%s %s (S01)" % (k, i, st["label"], val, rg[0], rg[1], rg[2]))
        for lb, at in seen.items():
            if len(at) > 1:
                r.add("E-IO", "io.%s %r given %d times (settings %s): keep one" % (k, lb, len(at), ", ".join(map(str, at))))


def check_scenes(d, blocks, slots, split, r):
    scenes = d.get("scenes") if isinstance(d.get("scenes"), dict) else {}
    fs = d.get("footswitch") if isinstance(d.get("footswitch"), dict) else None
    if fs is None:
        r.add("W-FS", "footswitch section (function / hold assignments) not declared")
    else:
        if fs.get("function") not in FS_FUNCTION:
            r.add("E-FS", "footswitch.function must be On Release or On Press")
        if "fs2Hold" in fs and fs["fs2Hold"] not in FS2_HOLD:
            r.add("E-FS", "footswitch.fs2Hold must be one of %s" % ", ".join(FS2_HOLD))
        if "fs3Hold" in fs and fs["fs3Hold"] not in FS3_HOLD:
            r.add("E-FS", "footswitch.fs3Hold must be one of %s" % ", ".join(FS3_HOLD))
    uses_doubling = any(b.get("doubling") == "switch" for b in blocks)
    managed = [b for b in blocks if b.get("control", "scene") == "scene"]
    manual = [b for b in blocks if b.get("control") == "manual"]
    auto = [b for b in blocks if b.get("control") == "auto-engage"]
    if not scenes:
        r.add("W-NOSCENE", "no scenes defined")
    if len(scenes) > 6:
        r.add("E-SCENE-COUNT", "%d scenes, 2 banks x 3 footswitches = 6" % len(scenes))
    pos = {}
    bank_b = []
    for sname, states in scenes.items():
        if not isinstance(states, dict):
            r.add("E-SCENE-TYPE", "scene %s must be an object" % sname)
            continue
        m = SCENE_RE.match(sname)
        if not m:
            r.add("E-SCENE-NAME", "scene %r must start with A1..A3 or B1..B3" % sname)
        else:
            p = m.group(1) + m.group(2)
            if p in pos:
                r.add("E-SCENE-POS", "scenes %r and %r both on %s" % (pos[p], sname, p))
            pos[p] = sname
            if m.group(1) == "B":
                bank_b.append(sname)
        for key, val in states.items():
            if key in ("doubling", "path"):
                continue
            if not key.isdigit() or int(key) not in slots:
                r.add("E-SCENE-KEY", "scene %s: key %r is not an existing slot" % (sname, key))
            if val not in ("O", "X", "-"):
                r.add("E-SCENE-VALUE", "scene %s slot %s: %r, expected O, X or -" % (sname, key, val))
        for b in managed + auto:
            st = states.get(str(b.get("slot")))
            if st not in ("O", "X"):
                r.add("E-R2", "scene %s: slot %s %s must be O or X, got %r" % (sname, b.get("slot"), b.get("block"), st))
        for b in auto:
            if states.get(str(b.get("slot"))) == "O":
                r.add("E-R6", "scene %s: auto-engage slot %s must be X" % (sname, b.get("slot")))
        for b in manual:
            if states.get(str(b.get("slot"))) != "-":
                r.add("E-R3", "scene %s: manual slot %s must be written as '-' (No Change)" % (sname, b.get("slot")))
        if uses_doubling and states.get("doubling") not in ("A", "B"):
            r.add("E-R4", "scene %s: doubling must be A or B" % sname)
        if not uses_doubling and "doubling" in states:
            r.add("E-R4-UNUSED", "scene %s: doubling given but no block is Switch-Doubling" % sname)
        if split and states.get("path") not in ("A", "B"):
            r.add("E-R4", "scene %s: path switch must be A or B on a split path rig" % sname)
        if not split and "path" in states:
            r.add("E-R4-UNUSED", "scene %s: path switch given but the rig path is Straight" % sname)
    if bank_b and fs is not None:
        if fs.get("function") == "On Press":
            r.add("E-BANK", "bank B scenes %s: hold functions are not available with On Press (manual 4.6.1)" % bank_b)
        elif "Bank A/B" not in (fs.get("fs2Hold"), fs.get("fs3Hold")):
            r.add("E-BANK", "bank B scenes %s but neither FS2 nor FS3 hold is Bank A/B" % bank_b)
    if uses_doubling:
        free = 6 - len(pos)
        r.add("I-INFO", "Switch-Doubling by scene: Doubling Switch A/B in the Scene Editor (manual 4.6.2 step 5; "
                        "4.0.0 notes: 'a footswitch or scene' [S05]). Manual 4.1.4 also describes a footswitch on "
                        "Signal Chain > Doubling: A <Switch> B - optional here (%d free position(s)); scene-only "
                        "switching is H-07" % free)
    if fs is not None and fs.get("function") == "On Press":
        r.add("I-INFO", "On Press: hold functions (tuner, looper, mode menu) are not available from the footswitches")
    saved = d.get("savedScene")
    if saved is None:
        r.add("W-R5", "savedScene not declared: the rig should be saved while this scene is active")
    elif isinstance(saved, str) and saved not in scenes:
        r.add("E-R5", "savedScene %r is not a scene of this rig" % saved)


def check_tempo(t, r):
    if not isinstance(t, dict):
        return
    mode = t.get("mode")
    if mode not in ("Current", "Fixed"):
        r.add("E-TEMPO-MODE", "tempo mode %r, the Rig Tempo options are Current and Fixed" % mode)
    bpm = t.get("bpm")
    if bpm is None:
        if mode == "Fixed":
            r.add("W-BPM", "tempo Fixed but bpm not set yet")
        return
    if mode == "Current":
        r.add("W-BPM", "tempo Current uses the running tempo, so bpm %r is not loaded with the rig - "
                       "use Fixed or move the value to a note" % (bpm,))
    if not is_num(bpm):
        r.add("E-BPM-TYPE", "bpm %r must be a number" % (bpm,))
        return
    if bpm <= 0:
        r.add("E-BPM-RANGE", "bpm %g must be positive" % bpm)
    elif not 20 <= bpm <= 300:
        r.add("W-BPM", "bpm %g outside the project sanity range 20..300 (device range not documented)" % bpm)


def check_tone(tt, scenes, r):
    """toneTargets: {scene: {bands: 22 numbers, features: {name: number|null}, use: [...], src, section, ...}}."""
    if tt is None:
        return
    if not isinstance(tt, dict):
        r.add("E-TONE", "toneTargets must be an object")
        return
    for sc, t in tt.items():
        if sc not in scenes:
            r.add("E-TONE", "toneTargets %r is not a scene" % sc)
        if not isinstance(t, dict):
            r.add("E-TONE", "toneTargets %r must be an object" % sc)
            continue
        b = t.get("bands")
        if not (isinstance(b, list) and len(b) == 22 and all(is_num(x) for x in b)):
            r.add("E-TONE", "toneTargets %r: bands must be 22 numbers (80 Hz~10 kHz, 1/3 octave)" % sc)
        f = t.get("features")
        if not isinstance(f, dict) or any(k not in TONE_FEATURES or not (x is None or is_num(x)) for k, x in f.items()):
            r.add("E-TONE", "toneTargets %r: features must map %s to numbers or null" % (sc, "/".join(TONE_FEATURES)))
        u = t.get("use")
        if not (isinstance(u, list) and u and all(x in TONE_USE for x in u)):
            r.add("E-TONE", "toneTargets %r: use must list some of %s" % (sc, "/".join(TONE_USE)))
        for k in ("src", "section"):
            if not isinstance(t.get(k), str) or not t.get(k):
                r.add("E-TONE", "toneTargets %r: %s must say where the values come from" % (sc, k))


def check_expression(exp, blocks, catalog, r):
    by_slot = {b.get("slot"): b for b in blocks}
    auto_slots = {b.get("slot") for b in blocks if b.get("control") == "auto-engage"}
    if not exp:
        if auto_slots:
            r.add("E-EXP", "auto-engage blocks %s but no expression section" % sorted(auto_slots))
        return
    if not isinstance(exp, dict):
        r.add("E-EXP-TYPE", "expression must be an object")
        return
    mode = exp.get("mode")
    if mode not in EXP_LIMIT:
        r.add("E-EXP", "expression mode must be Classic, Advanced or Auto-Engage, got %r" % mode)
        return
    if "savedPedal" in exp and exp["savedPedal"] not in ("A", "B"):
        r.add("E-EXP-TYPE", "expression.savedPedal must be A or B")
    pedals = exp.get("pedals") if isinstance(exp.get("pedals"), dict) else {}
    if exp.get("savedPedal") == "B" and not (isinstance(pedals.get("B"), dict) and pedals["B"].get("targets")):
        r.add("W-EXP", "savedPedal B but pedal B has no targets - the rig loads with a pedal that does nothing")
    targeted = set()
    for pedal, cfg in pedals.items():
        if pedal not in ("A", "B") or not isinstance(cfg, dict):
            r.add("E-EXP-TYPE", "expression pedal %r must be A or B with an object" % pedal)
            continue
        targets = cfg.get("targets", [])
        if not isinstance(targets, list):
            r.add("E-EXP-TYPE", "EXP %s: targets must be a list" % pedal)
            continue
        if len(targets) > EXP_LIMIT[mode]:
            r.add("E-EXP", "EXP %s: %d targets, %s allows %d" % (pedal, len(targets), mode, EXP_LIMIT[mode]))
        if mode == "Auto-Engage":
            if cfg.get("offPos") not in OFF_POS:
                r.add("E-EXP", "EXP %s: offPos must be one of %s" % (pedal, ", ".join(OFF_POS)))
            od = cfg.get("offDelay_ms")
            if not is_num(od) or not 0 <= od <= 5000:
                r.add("E-EXP", "EXP %s: offDelay_ms must be a number 0..5000" % pedal)
        for t in targets:
            if not isinstance(t, dict):
                r.add("E-EXP-TYPE", "EXP %s: target must be an object" % pedal)
                continue
            slot = t.get("slot")
            b = by_slot.get(slot)
            tag = "EXP %s -> slot %s" % (pedal, slot)
            if b is None:
                r.add("E-EXP", "%s: no block in that slot" % tag)
                continue
            targeted.add(slot)
            ctl = b.get("control", "scene")
            if mode == "Auto-Engage" and ctl != "auto-engage":
                r.add("E-EXP", "%s %s: Auto-Engage target must be an auto-engage block (rule R6)" % (tag, b["block"]))
            if mode != "Auto-Engage" and ctl == "auto-engage":
                r.add("E-EXP", "%s %s: auto-engage block used in %s mode" % (tag, b["block"], mode))
            if mode == "Classic" and ctl == "scene":
                r.add("W-EXP", "%s %s: the Classic toe switch bypasses this block and can fight the scene O/X state"
                      % (tag, b["block"]))
            heel, toe = t.get("heel"), t.get("toe")
            for nm, v in (("heel", heel), ("toe", toe)):
                if not is_num(v) or not 0 <= v <= 100:
                    r.add("E-EXP", "%s: %s must be a number 0..100 (%% of the parameter range)" % (tag, nm))
            key = t.get("param")
            spec = catalog.get(norm(b["block"]))
            if key is None:
                r.add("W-EXP", "%s %s: parameter not in the community catalog, choose it on the device" % (tag, b["block"]))
                continue
            pspec = {p["key"]: p for p in (spec or {}).get("params", [])}.get(key)
            if pspec is None:
                r.add("W-EXP", "%s %s: param %r not in the community catalog (check on the device)" % (tag, b["block"], key))
                continue
            if pspec.get("type") == "boolean":
                r.add("E-EXP", "%s %s: %r is an On/Off parameter - Heel/Toe are %% of a numeric range (manual 4.6.3)"
                      % (tag, b["block"], key))
                continue
            if pspec.get("options"):
                r.add("W-EXP", "%s %s: %r is an option list - how Heel/Toe %% map to options is not documented (H-10)"
                      % (tag, b["block"], key))
            static = (b.get("params") or {}).get(key) if isinstance(b.get("params"), dict) else None
            if is_num(static) and "min" in pspec and is_num(heel):
                heel_val = pspec["min"] + (pspec["max"] - pspec["min"]) * heel / 100.0
                if abs(heel_val - static) > 1e-6:
                    r.add("W-EXP", "%s %s: static %s=%s is replaced by the pedal (heel gives %g)"
                          % (tag, b["block"], key, static, heel_val))
            if norm(b["block"]) == "volume" and is_num(heel) and heel == 0:
                r.add("I-INFO", "%s Volume: Global Settings > Expression Pedal > Engage Tuner when Vol. is at 0%% = Off "
                                "for swells (On opens the tuner at heel)" % tag)
    missing = auto_slots - targeted
    if missing:
        r.add("E-EXP", "auto-engage blocks %s are not expression targets" % sorted(missing))


def expand(patterns, root):
    pats = patterns or [os.path.join(root, "rigs", "*.rigdesign.json")]
    files = []
    for p in pats:  # Windows cmd does not expand wildcards, so expand them here.
        files.extend(sorted(glob.glob(p)) if any(c in p for c in "*?[") else [p])
    return files


def run(files, root):
    db = load_db(root)
    out = []
    for f in files:
        rig, rep = validate(f, db)
        out.append({"file": os.path.relpath(f, root).replace(os.sep, "/"), "rig": rig,
                    "summary": rep.summary(), "items": rep.items})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    ap.add_argument("--json", action="store_true", help="print machine-readable results")
    ap.add_argument("--strict", action="store_true", help="exit 2 when only warnings are found")
    ap.add_argument("files", nargs="*", help="rigdesign files or glob patterns (default: ROOT/rigs/*.rigdesign.json)")
    a = ap.parse_args()
    files = expand(a.files, a.root)
    if not files:
        print("no rigdesign files found")
        sys.exit(1)
    res = run(files, a.root)
    if a.json:
        print(json.dumps({"validator": VERSION, "results": res}, ensure_ascii=False, indent=1))
    else:
        print("# validate_rigdesign v%s report\n" % VERSION)
        for x in res:
            s = x["summary"]
            print("## %s - %s" % (x["rig"], s["verdict"]))
            print("- SCHEMA %s | CATALOG %s | RULES %s | DEVICE SUPPORT %s | HARDWARE %s"
                  % (s["SCHEMA"], s["CATALOG"], s["RULES"], s["DEVICE SUPPORT"], s["HARDWARE"]))
            for i in x["items"]:
                print("- %s %s: %s" % (i["level"], i["code"], i["msg"]))
            print()
    errs = sum(x["summary"]["errors"] for x in res)
    warns = sum(x["summary"]["warnings"] for x in res)
    sys.exit(1 if errs else (2 if a.strict and warns else 0))


if __name__ == "__main__":
    main()
