#!/usr/bin/env python3
"""run_tests.py v0.3.0 - runs every automated check of the project and writes
the raw log to tests/results/latest.txt.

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

None of these touch the hardware: passing them is not HARDWARE VERIFIED.
Usage: python3 tests/run_tests.py [--skip-web]
"""
import copy
import datetime
import glob
import json
import os
import platform
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VAL = os.path.join(ROOT, "tools", "validate_rigdesign.py")
LOG = []
RESULTS = []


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
    files = sorted(glob.glob(os.path.join(HERE, "fixtures", group, "*.rigdesign.json")))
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
    p = subprocess.run([sys.executable, t], capture_output=True, text=True)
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
            "tutorials": {"tutorials": [], "order": []}, "tones": {"tones": []}}
    errors = []
    B.check_routes(data, errors)
    record("T8", "route id with '--' rejected", any("BAD--ID" in e for e in errors), (errors or ["no error"])[0][:110])
    errors = []
    B.cross_check(copy.deepcopy(D0), errors)
    record("T8", "project data passes the same cross-checks", not errors, "; ".join(errors)[:110])


def main():
    log("# run_tests v0.3.0 log")
    log("- time (UTC): %s" % datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M:%S"))
    log("- python: %s on %s" % (platform.python_version(), platform.platform()))
    log("- scope: static/document/browser checks only; HARDWARE TEST REQUIRED items are not covered")
    t1()
    t2()
    t3()
    t4()
    t5()
    t6()
    t8()
    if "--skip-web" not in sys.argv:
        t7()
    fails = [r for r in RESULTS if not r[2]]
    log("\n## Summary\n- %d checks, %d PASS, %d FAIL" % (len(RESULTS), len(RESULTS) - len(fails), len(fails)))
    for r in fails:
        log("- FAIL %s %s" % (r[0], r[1]))
    os.makedirs(os.path.join(HERE, "results"), exist_ok=True)
    with open(os.path.join(HERE, "results", "latest.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(LOG) + "\n")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
