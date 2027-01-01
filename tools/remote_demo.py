#!/usr/bin/env python3
"""web/remote-demo.html: the phone remote (web/flexrig.user.js) on a page of the manual's own address, against a pretend
unit that lives in the page (tools/remote_demo.html). tools/build.py writes it: the table of the blocks (keys, ranges and
option lists of data/block_params_community.json), and the Rigs LEMON and YOU with the values and Scenes of their designs."""
import json
import math
import re

# the one block the unit's list is known to name a second time as an entry of its own; TST-YOU and both designs use it
SECOND = ("Para EQ 2",)
# a wide range above 0 runs on the exponential curve (6), but not these; AIR Reverb's Time (0.45 to 144) has its own (10); else a line (0)
WIDE = 20
LINE = r"^(Depth|Ratio|Separation|Tracking|Resampling)\d?$"
UNITS = (("Hz", r"Freq|Frequency|(Hi|Lo|High|Low)-?Cut\d?$|HighCut|LowCut|(High|Low)pass|^(Rate|Speed|LFO|LFORate|VibRate|TremRate|TremSpeed)\d?$"),
         ("ms", r"^(Delay|DelayTime|Delay[12]|Interval|Length|Pre-Delay|PreDelay|Attack|Release)$"))
REVERB_TIME = (0.45, 144)


def key(s):
    return re.sub(r"[^a-z0-9]", "", str(s).lower())


def shape(p):
    """[key, min, max, step, curve, unit] of a number key; the unit is the range's (dB: across 0, at most 30 above it)"""
    a, b, g = (float("%.4g" % p[k]) for k in ("min", "max", "step"))
    curve = 10 if (a, b) == REVERB_TIME else 6 if a > 0 and b / a >= WIDE and not re.search(LINE, p["key"]) else 0
    unit = next((u for u, r in UNITS if re.search(r, p["key"]) and (u != "Hz" or a > 0)), "")
    if not unit and re.search(r"Gain|Level|Trim|Volume|Out|Thres", p["key"]) and a < 0 and abs(b) <= 30:
        unit = "dB"
    if curve == 10:
        unit = "s"
    out = [p["key"]] + [int(x) if x == int(x) else x for x in (a, b, g)] + [curve, unit]
    while out[-1] in (0, "") and len(out) > 4:
        out.pop()
    return out


def norm(row, d):
    a, b, c = row[1], row[2], row[4] if len(row) > 4 else 0
    v = math.log(d / a) / math.log(b / a) if c == 6 else (d - 0.45) / (1 + d) if c == 10 else (d - a) / (b - a)
    return round(min(1, max(0, v)), 5)


def table(blocks):
    """(option lists, block -> its keys): a text is on/off, [key, n] a choice from list n, [key, 0] a text, else shape()"""
    lists, out = [None], {}
    for b in blocks:
        ks = []
        for p in b["params"]:
            if p["type"] == "boolean":
                ks.append(p["key"])
            elif p["type"] == "string":
                ks.append([p["key"], 0])
            elif p["type"] == "integer":
                o = "|".join(p.get("options") or [str(i) for i in range(p["min"], p["max"] + 1)])
                if o not in lists:
                    lists.append(o)
                ks.append([p["key"], lists.index(o)])
            else:
                ks.append(shape(p))
        out[b["block"]] = ks
    return lists[1:], out


def values(b, spec, keys, lists, errors, where):
    """a design's block -> the values the unit holds: 0~1 of a number, the number of a choice, on/off (off is left out)"""
    second = {p["key"]: (p.get("options") or ["", "On"])[1] for p in spec if p["type"] == "boolean"}
    rows = {k if isinstance(k, str) else k[0]: k for k in keys}
    want = dict(b.get("params") or {})
    for s in b.get("settings") or []:
        if s.get("key") and s.get("value") is not None:
            want[s["key"] + ("2" if s.get("side") == "B" else "")] = s["value"]
        elif s.get("label") == "Gain" and s.get("value") is not None:
            want["GainA" + ("2" if s.get("side") == "B" else "")] = s["value"]
    for k, f in (("Type", "model"), ("Type2", "modelB"), ("CabType", "cab"), ("CabType2", "cabB"), ("MicType", "mic"), ("MicType2", "micB")):
        if b.get(f):
            want[k] = b[f]
    if b.get("doubling") == "switch":
        want.update(Doubling=True, DoubleMode=True)
    out = {}
    for k, v in want.items():
        r = rows.get(k)
        if r is None:
            continue  # a key of the official list that the unit was not read with (BBD Delay's Mode)
        if isinstance(r, str):
            out[k] = v is True or v == second[k]
        elif len(r) == 2:
            o = [key(x) for x in lists[r[1] - 1].split("|")]
            if key(v) not in o:
                errors.append("remote-demo: %s %s has no choice %r" % (where, k, v))
            else:
                out[k] = o.index(key(v))
        else:
            out[k] = norm(r, v)
    return {k: v for k, v in out.items() if v is not False}


def rig(d, specs, blocks, lists, errors, keep=()):
    """a design -> {c: the 14 blocks by name ('' free), v: slot -> values, s: [[Scene's name, its 14 states, amp A/B]], t: its own tempo or 0};
    keep: slots every Scene leaves as they are"""
    chain, vals, seen = [""] * 14, {}, {}
    for b in d["blocks"]:
        n = b["block"]
        seen[n] = seen.get(n, 0) + 1
        chain[b["slot"] - 1] = "%s 2" % n if seen[n] == 2 and "%s 2" % n in SECOND else n
        vals[b["slot"]] = values(b, specs[n], blocks[n], lists, errors, "%s slot %d %s" % (d["rig"], b["slot"], n))
        if n == "Volume":
            vals[b["slot"]]["Volume"] = 1
    scenes = [[n.split(" ", 1)[1], "".join("0" if s in keep else {"O": "1", "X": "2"}.get(st.get(str(s)), "0") for s in range(1, 15)),
               {"A": 1, "B": 2}.get(st.get("doubling"), 0)] for n, st in d["scenes"].items()]
    tempo = d.get("tempo") or {}
    return {"c": chain, "v": vals, "s": scenes, "t": tempo.get("bpm") if tempo.get("mode") == "Fixed" else 0}


def data(D, errors):
    lists, blocks = table(D["blocks"])
    specs = {b["block"]: b["params"] for b in D["blocks"]}
    make = lambda name, n, keep=(): dict(rig(D["rigs"][name], specs, blocks, lists, errors, keep), n=n)  # n: the Scene it was left on
    rigs = {"LEMON": make("LEMON", 1), "TST-YOU": make("YOU", 3, (7,)), "YOU": make("YOU", 1)}
    return {"o": lists, "b": blocks, "r": rigs, "two": list(SECOND)}


def page(tpl, D, version, errors):
    for x in ("/*__UNIT__*/", "__VERSION__"):
        if x not in tpl:
            errors.append("tools/remote_demo.html: %s required" % x)
    blob = json.dumps(data(D, errors), ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    out = tpl.replace("__VERSION__", version).replace("/*__UNIT__*/null", blob, 1)
    if "headrushflexprime" in out or re.search(r"https?://", out):
        errors.append("web/remote-demo.html: an address of the unit or of another site")
    if len(out.encode("utf-8")) > 250000:
        errors.append("web/remote-demo.html: over 250 KB")
    return out
