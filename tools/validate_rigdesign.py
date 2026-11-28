#!/usr/bin/env python3
"""validate_rigdesign.py v0.2.0 - static checks for *.rigdesign.json files.

This does NOT create or read HeadRush .rig files. It checks the project's own
rig design files against the project databases:
  data/flexprime_models.json        (official model names, DOCUMENT VERIFIED)
  data/block_params_community.json  (community parameter keys/ranges, HARDWARE TEST REQUIRED)

Checks
  1. every block/model/cab/mic name exists in the official list or param catalog
     (official names stored under a shorter catalog name are mapped by CATALOG_ALIAS)
  2. parameter keys exist in the community catalog (warning if unknown)
  3. numeric values within catalog min/max, option values in catalog options
  4. slot count <= 14, slots unique
  5. every scene gives O or X to every scene-managed block (rule R2),
     '-' (No Change) only for manual blocks (rule R3),
     Doubling A/B given in every scene when a block uses Switch-Doubling (rule R4),
     auto-engage blocks are X in every scene (rule R6), at most 6 scenes
  6. rig tempo mode is Current or Fixed (the only two Rig Tempo options)
  7. expression assignments (manual 4.6.3):
     mode Classic / Advanced / Auto-Engage, targets per pedal <= 1 / 4 / 2,
     target slot exists, parameter key known (warning if not),
     heel/toe are percentages 0..100 of the parameter's full range,
     Auto-Engage targets are auto-engage blocks and every auto-engage block
     is a target, Off Pos in Toe Up/Toe Down/Stop, Off Delay 0..5000 ms,
     a static block value that the pedal overrides must equal the heel value
     (otherwise the scene table would describe a value that is never heard)

Usage: python3 validate_rigdesign.py [--root PROJECT_ROOT] [FILE_OR_GLOB ...]
       (no file argument = every rigs/*.rigdesign.json under the project root)
Exit code 1 when any ERROR is found.
"""
import argparse
import glob
import json
import os
import re
import sys

VERSION = "0.2.0"


def norm(s):
    return re.sub(r"[^a-z0-9+\-]+", "", str(s).lower())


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
    official = {norm(m["name"]) for m in models["models"]}
    catalog = {norm(b["block"]): b for b in params["blocks"]}
    for off, cat in CATALOG_ALIAS.items():
        if cat in catalog and off not in catalog:
            catalog[off] = catalog[cat]
    return official, catalog


def check_value(spec, value):
    if "options" in spec and isinstance(value, str):
        opts = {norm(o) for o in spec["options"]}
        return norm(value) in opts, "option not in catalog list"
    if spec.get("type") == "boolean":
        return isinstance(value, bool), "must be true or false"
    if "min" in spec and isinstance(value, (int, float)) and not isinstance(value, bool):
        ok = spec["min"] - 1e-6 <= value <= spec["max"] + 1e-6
        return ok, "out of range %s..%s" % (spec["min"], spec["max"])
    return True, ""


def validate(path, official, catalog):
    errors, warns, infos = [], [], []
    d = json.load(open(path, encoding="utf-8"))
    rig = d.get("rig", os.path.basename(path))
    blocks = d.get("blocks", [])
    slots = [b["slot"] for b in blocks]
    if len(set(slots)) != len(slots):
        errors.append("duplicate slot numbers")
    if len(blocks) > 14:
        errors.append("more than 14 blocks (%d)" % len(blocks))
    uses_doubling = any(b.get("doubling") == "switch" for b in blocks)

    for b in blocks:
        name = b["block"]
        tag = "slot %s %s" % (b["slot"], name)
        in_official = norm(name) in official
        spec = catalog.get(norm(name))
        if not in_official and spec is None and norm(name) in KNOWN_NO_CATALOG:
            warns.append("%s: %s - no catalog entry, parameters not checked" % (tag, KNOWN_NO_CATALOG[norm(name)]))
        elif not in_official and spec is None:
            errors.append("%s: block name not found in official list or catalog" % tag)
        elif not in_official:
            infos.append("%s: container/catalog name (not a model-list entry)" % tag)
        for key in ("model", "modelB", "cab", "cabB"):
            if key in b and norm(b[key]) not in official:
                errors.append("%s: %s '%s' not in official model list" % (tag, key, b[key]))
        for key in ("mic", "micB"):
            if key in b and norm(b[key]) not in official:
                errors.append("%s: %s '%s' not in official mic list" % (tag, key, b[key]))
        pspecs = {p["key"]: p for p in (spec or {}).get("params", [])}
        if spec is None and b.get("params") and norm(name) not in KNOWN_NO_CATALOG:
            warns.append("%s: no community catalog entry, parameters not checked" % tag)
        for k, v in (b.get("params") or {}).items():
            if spec is None:
                break
            if k not in pspecs:
                warns.append("%s: param '%s' not in community catalog (check on device)" % (tag, k))
                continue
            ok, why = check_value(pspecs[k], v)
            if not ok:
                errors.append("%s: %s=%s %s" % (tag, k, v, why))

    scenes = d.get("scenes", {})
    managed = [b for b in blocks if b.get("control", "scene") == "scene"]
    manual = [b for b in blocks if b.get("control") == "manual"]
    auto = [b for b in blocks if b.get("control") == "auto-engage"]
    for sname, states in scenes.items():
        for b in managed + auto:
            st = states.get(str(b["slot"]))
            if st not in ("O", "X"):
                errors.append("scene %s: slot %s %s must be O or X (rule R2), got %r" % (sname, b["slot"], b["block"], st))
        for b in auto:
            if states.get(str(b["slot"])) != "X":
                errors.append("scene %s: auto-engage slot %s must be X (rule R6)" % (sname, b["slot"]))
        for b in manual:
            if states.get(str(b["slot"])) not in (None, "-"):
                errors.append("scene %s: manual slot %s must be '-' (rule R3)" % (sname, b["slot"]))
        if uses_doubling and states.get("doubling") not in ("A", "B"):
            errors.append("scene %s: doubling must be A or B (rule R4)" % sname)
    if not scenes:
        warns.append("no scenes defined")
    if len(scenes) > 6:
        errors.append("more than 6 scenes (%d)" % len(scenes))

    tempo = d.get("tempo") or {}
    if tempo.get("mode") not in ("Current", "Fixed"):
        errors.append("tempo mode must be Current or Fixed, got %r" % tempo.get("mode"))
    elif tempo.get("mode") == "Fixed" and not isinstance(tempo.get("bpm"), (int, float)):
        warns.append("tempo Fixed but bpm not set yet")

    check_expression(d.get("expression"), blocks, catalog, errors, warns, infos)
    return rig, errors, warns, infos


EXP_LIMIT = {"Classic": 1, "Advanced": 4, "Auto-Engage": 2}
OFF_POS = ("Toe Up", "Toe Down", "Stop")


def check_expression(exp, blocks, catalog, errors, warns, infos):
    by_slot = {b["slot"]: b for b in blocks}
    auto_slots = {b["slot"] for b in blocks if b.get("control") == "auto-engage"}
    if not exp:
        if auto_slots:
            errors.append("auto-engage blocks %s but no expression section" % sorted(auto_slots))
        return
    mode = exp.get("mode")
    if mode not in EXP_LIMIT:
        errors.append("expression mode must be Classic, Advanced or Auto-Engage, got %r" % mode)
        return
    targeted = set()
    for pedal, cfg in (exp.get("pedals") or {}).items():
        if pedal not in ("A", "B"):
            errors.append("expression pedal must be A or B, got %r" % pedal)
            continue
        targets = cfg.get("targets", [])
        if len(targets) > EXP_LIMIT[mode]:
            errors.append("EXP %s: %d targets, %s allows %d" % (pedal, len(targets), mode, EXP_LIMIT[mode]))
        if mode == "Auto-Engage":
            if cfg.get("offPos") not in OFF_POS:
                errors.append("EXP %s: offPos must be one of %s" % (pedal, ", ".join(OFF_POS)))
            od = cfg.get("offDelay_ms")
            if not isinstance(od, (int, float)) or not 0 <= od <= 5000:
                errors.append("EXP %s: offDelay_ms must be 0..5000" % pedal)
        for t in targets:
            slot = t.get("slot")
            b = by_slot.get(slot)
            tag = "EXP %s -> slot %s" % (pedal, slot)
            if b is None:
                errors.append("%s: no block in that slot" % tag)
                continue
            targeted.add(slot)
            ctl = b.get("control", "scene")
            if mode == "Auto-Engage" and ctl != "auto-engage":
                errors.append("%s %s: Auto-Engage target must be an auto-engage block (rule R6)" % (tag, b["block"]))
            if mode != "Auto-Engage" and ctl == "auto-engage":
                errors.append("%s %s: auto-engage block used in %s mode" % (tag, b["block"], mode))
            if mode == "Classic" and ctl == "scene":
                warns.append("%s %s: Classic toe switch bypasses this block, which can fight the scene O/X state" % (tag, b["block"]))
            heel, toe = t.get("heel"), t.get("toe")
            for name, v in (("heel", heel), ("toe", toe)):
                if not isinstance(v, (int, float)) or not 0 <= v <= 100:
                    errors.append("%s: %s must be 0..100 (%% of parameter range)" % (tag, name))
            key = t.get("param")
            spec = catalog.get(norm(b["block"]))
            if key is None:
                warns.append("%s %s: parameter not in community catalog, choose it on the device" % (tag, b["block"]))
                continue
            pspec = {p["key"]: p for p in (spec or {}).get("params", [])}.get(key)
            if pspec is None:
                warns.append("%s %s: param '%s' not in community catalog (check on device)" % (tag, b["block"], key))
                continue
            static = (b.get("params") or {}).get(key)
            if isinstance(static, (int, float)) and not isinstance(static, bool) and "min" in pspec \
                    and isinstance(heel, (int, float)):
                heel_val = pspec["min"] + (pspec["max"] - pspec["min"]) * heel / 100.0
                if abs(heel_val - static) > 1e-6:
                    warns.append("%s %s: static %s=%s is replaced by the pedal (heel gives %g)"
                                 % (tag, b["block"], key, static, heel_val))
            if norm(b["block"]) == "volume" and isinstance(heel, (int, float)) and heel == 0:
                infos.append("%s Volume: set Global Settings > Expression Pedal > Engage Tuner when Vol. is at 0%% = Off for swells" % tag)
    missing = auto_slots - targeted
    if missing:
        errors.append("auto-engage blocks %s are not expression targets" % sorted(missing))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    ap.add_argument("files", nargs="*", help="rigdesign files or glob patterns (default: ROOT/rigs/*.rigdesign.json)")
    a = ap.parse_args()
    # Windows cmd does not expand wildcards, so expand them here.
    pats = a.files or [os.path.join(a.root, "rigs", "*.rigdesign.json")]
    files = []
    for p in pats:
        files.extend(sorted(glob.glob(p)) if any(c in p for c in "*?[") else [p])
    if not files:
        print("no rigdesign files found")
        sys.exit(1)
    a.files = files
    official, catalog = load_db(a.root)
    total_err = 0
    print("# validate_rigdesign v%s report\n" % VERSION)
    for f in a.files:
        rig, errs, warns, infos = validate(f, official, catalog)
        total_err += len(errs)
        status = "STATIC VERIFIED (names/ranges/scenes/expression)" if not errs else "FAILED"
        print("## %s - %s" % (rig, status))
        for e in errs:
            print("- ERROR: " + e)
        for w in warns:
            print("- WARN: " + w)
        for i in infos:
            print("- info: " + i)
        print()
    sys.exit(1 if total_err else 0)


if __name__ == "__main__":
    main()
