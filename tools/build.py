#!/usr/bin/env python3
"""build.py v0.3.0 - the single build of the project.

One source, many outputs. The data under data/ and rigs/ is the only place a
value is written; this script copies it into the Markdown documents (between
<!-- BEGIN GENERATED name --> / <!-- END GENERATED name --> markers), writes
the fully generated documents (11, 12) and builds web/index.html and sw.js.

Sources
  rigs/*.rigdesign.json           rig designs (checked by tools/validate_rigdesign.py)
  data/songs.json                 song metadata, level targets, cues, performance sections, setlist
  data/presets.json               shared block presets
  data/checks.json                check tables (E, H, S, X, N, M)
  data/troubles.json              troubleshooting tables (doc 24)
  data/tutorials.json             step-by-step procedures (doc 07 12장, web 배우기)
  data/theory.json                the course 기타 이론 (web #learn--theory, doc 23 6장)
  data/rhythm.json                the patterns, drums and steps of 리듬 (web #learn--rhythm)
  data/param_glossary.json        parameter meanings (doc 11, web)
  data/flexprime_models.json      official model list (doc 11, 12, web)
  data/block_params_community.json community parameter catalog
  data/midi_cc.json               MIDI CC list (web)
  data/features.json              feature inventory (doc 25 기능 점검표, v0.23.2), its test names checked against
                                  the top-level test functions of tests/test_web.py (w and a digit, v0.24.1)

The build fails (exit 1) on: validator ERRORs, a rig without a song entry or a
song without a rig, level/LED keys that are not scenes, unknown check/preset
references, duplicate IDs, empty groups, broken relative links in the docs,
missing or unknown generated markers, a feature row naming a test that tests/test_web.py does not define.

Usage: python3 tools/build.py            write every output
       python3 tools/build.py --check    fail if any output is out of date (writes nothing)
"""
import argparse
import glob
import hashlib
import importlib.util
import json
import os
import re
import sys

from markdown_it import MarkdownIt

VERSION = "0.38.0"
DATE = "2027-01-02"
# v0.32.0: the manual opens without the network (sw.js). To turn it off: OFFLINE = False, build, one commit; sw.js is then
# written in its off form (it deletes its copies and unregisters) and the page does the same. sw.js is never deleted from the
# repository, also when a release is taken back: a missing sw.js leaves the old worker and its copy on the phones.
# v0.32.2: off. On the user's iPhone (2026-12-30) the manual stayed white in Safari's normal tab and opened in a private one: the worker
# did not answer there. It stays off until a worker that can never hold a page is proven on that phone (21 doc section 2)
OFFLINE = False
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
MINUS = "−"


def rel(*p):
    return os.path.join(ROOT, *p)


def jload(*p):
    with open(rel(*p), encoding="utf-8") as f:
        return json.load(f)


def readf(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


spec_v = importlib.util.spec_from_file_location("validate_rigdesign", rel("tools", "validate_rigdesign.py"))
V = importlib.util.module_from_spec(spec_v)
spec_v.loader.exec_module(V)
norm = V.norm
spec_d = importlib.util.spec_from_file_location("remote_demo", rel("tools", "remote_demo.py"))
DEMO = importlib.util.module_from_spec(spec_d)
spec_d.loader.exec_module(DEMO)


# ---------------------------------------------------------------- data ----

def load_all():
    D = {}
    models = jload("data", "flexprime_models.json")
    D["models"] = models["models"]
    D["modelBy"] = {}
    for m in D["models"]:
        D["modelBy"].setdefault(norm(m["name"]), m)
    cat = {norm(b["block"]): b for b in jload("data", "block_params_community.json")["blocks"]}
    for off, c in V.CATALOG_ALIAS.items():
        if c in cat and off not in cat:
            cat[off] = cat[c]
    D["cat"] = cat
    D["rigfiles"] = sorted(glob.glob(rel("rigs", "*.rigdesign.json")))
    D["rigs"] = {}
    for f in D["rigfiles"]:
        d = json.load(open(f, encoding="utf-8"))
        D["rigs"][d.get("rig")] = d
    songs = jload("data", "songs.json")
    D["songs"] = songs["songs"]
    D["setlist"] = songs.get("setlist", [])
    D["presets"] = jload("data", "presets.json")["presets"]
    D["checks"] = jload("data", "checks.json")["groups"]
    D["troubles"] = jload("data", "troubles.json")["groups"]
    D["tut"] = jload("data", "tutorials.json")
    D["tones"] = jload("data", "tones.json")
    D["theory"] = jload("data", "theory.json")
    D["rhythm"] = jload("data", "rhythm.json")
    D["gloss"] = jload("data", "param_glossary.json")
    D["midi"] = jload("data", "midi_cc.json")
    D["features"] = jload("data", "features.json")
    D["testNames"] = test_names()
    D["testDefs"] = test_defs()
    D["validation"] = V.run(D["rigfiles"], ROOT)
    D["perform"], D["performErrors"] = build_perform(D)
    D["usedBy"] = {}
    for rig, d in D["rigs"].items():
        for b in d["blocks"]:
            for k in ("block", "model", "modelB", "cab", "cabB", "mic", "micB"):
                if isinstance(b.get(k), str):
                    D["usedBy"].setdefault(norm(b[k]), set()).add(rig)
    return D


def spec_of(D, block):
    return D["cat"].get(norm(block))


def gloss_key(D, key, spec=None):
    """Name of the glossary entry that explains key (exact, B side, '#' pattern), or None."""
    G = D["gloss"]["keys"]
    keys = {p["key"] for p in (spec or {}).get("params", [])}
    if not key:
        return None
    if key in G:
        return key
    if "Doubling" in keys and key.endswith("2") and key[:-1] in keys and key[:-1] in G:
        return key[:-1]
    pat = re.sub(r"\d+$", "#", key)
    if pat in G:
        return pat
    if key.endswith("2") and key[:-1] in G:
        return key[:-1]
    return None


def gloss_for(D, key, spec=None):
    k = gloss_key(D, key, spec)
    return D["gloss"]["keys"][k] if k else None


def screen_label(D, block, key):
    sl = D["gloss"]["screenLabels"].get(block, {})
    return sl.get(key)


def inspired(D, name):
    m = D["modelBy"].get(norm(name))
    return re.sub(r"\s+", " ", m["inspiredBy"]).strip() if m and m.get("inspiredBy") else None


def fv(v):
    if isinstance(v, bool):
        return "On" if v else "Off"
    if isinstance(v, float):
        return "%g" % v
    if v is None:
        return "기본값"
    return str(v)


def sdb(v):
    if v is None:
        return "—"
    if v == 0:
        return "0 dB"
    return ("+%g dB" % v) if v > 0 else ("%s%g dB" % (MINUS, abs(v)))


def esc(s):
    return str(s).replace("|", "/").replace("\n", " ")


def song_of(D, rig):
    for s in D["songs"]:
        if s["rig"] == rig:
            return s
    return None


def exp_pedal_of(rigd, slot):
    exp = rigd.get("expression") or {}
    for p, cfg in (exp.get("pedals") or {}).items():
        for t in cfg.get("targets", []):
            if t.get("slot") == slot:
                return p
    return None


def control_label(rigd, b):
    c = b.get("control", "scene")
    if c == "manual":
        return "수동 (No Change)"
    if c == "auto-engage":
        return "Auto-Engage (EXP %s)" % (exp_pedal_of(rigd, b["slot"]) or "?")
    return "Scene"


def block_title(D, b, with_insp=True):
    name = b["block"]
    if b.get("model"):
        if b.get("modelB"):
            t = "%s (Switch-Doubling) A: %s / B: %s" % (name, b["model"], b["modelB"])
        else:
            t = "%s: %s" % (name, b["model"])
        if with_insp:
            ins = [x for x in (inspired(D, b.get("model", "")), inspired(D, b.get("modelB", ""))) if x]
            if ins:
                t += " (%s)" % " / ".join(ins)
        return t
    if b.get("cab"):
        if b.get("cabB"):
            return "%s (Switch-Doubling) A: %s / B: %s" % (name, b["cab"], b["cabB"])
        return "%s: %s" % (name, b["cab"])
    ins = inspired(D, name) if with_insp else None
    return "%s (%s)" % (name, ins) if ins else name


def preset_by(D, name):
    for p in D["presets"]:
        if p["name"] == name:
            return p
    return None


def start_values(D, b):
    parts = []
    params = b.get("params") or {}
    shown = set()
    if b.get("preset"):
        pre = preset_by(D, b["preset"])
        over = b.get("overrides") or []
        s = "프리셋 %s" % b["preset"]
        if over:
            s += " (변경: %s)" % ", ".join("%s %s" % (k, fv(params.get(k))) for k in over)
        parts.append(s)
        if pre:
            shown |= set(pre.get("params", {}))
    for k, v in params.items():
        if k in shown:
            continue
        parts.append("%s %s" % (k, fv(v)))
    if b.get("mic"):
        parts.append("Mic %s" % b["mic"] + (" / B Mic %s" % b["micB"] if b.get("micB") else ""))
    for st in b.get("settings") or []:
        side = "B " if st.get("side") == "B" else ""
        val = fv(st.get("value")) if st.get("kind") != "default" else "기본값"
        unit = (" " + st["unit"]) if st.get("unit") and st.get("value") is not None else ""
        parts.append("%s%s %s%s" % (side, st["label"], val, unit))
    for k, v in (b.get("advanced") or {}).items():
        if k == "OutputGain_dB":
            parts.append("Output Gain %s (Advanced)" % sdb(v))
        else:
            parts.append("%s %s (Advanced)" % (k, fv(v)))
    return ", ".join(parts) if parts else "기본값"


# ------------------------------------------------- performance sections ----
# songs.json "perform": the order of song sections with the scene to call, chords, what to play.
# A variant can borrow another song's sections with a chord-shape shift (LEMON-DT plays the
# LEMON sections a semitone up, Drop Tune Down 1). The switch to press is worked out here from
# the rig's footswitch settings, so the doc table, the web rig screen and the stage view agree.

NOTE_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
NOTE_FLAT = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"]
NOTE_IDX = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
ROOT_RE = re.compile(r"(?<![A-Za-z0-9#♯♭])([A-G])([#♯b♭]?)")


def transpose_chords(text, n):
    """'G#m F# E B' +1 -> 'Am G F C'; a flat in the source keeps flat spelling."""
    def one(m):
        acc = m.group(2)
        i = (NOTE_IDX[m.group(1)] + (1 if acc in "#♯" and acc else 0) - (1 if acc in "b♭" and acc else 0) + n) % 12
        return (NOTE_FLAT if acc in ("b", "♭") else NOTE_SHARP)[i]
    return ROOT_RE.sub(one, text) if text else text


def scene_pos(name):
    m = V.SCENE_RE.match(name or "")
    return (m.group(1), int(m.group(2))) if m else (None, None)


def switch_action(d, prev, scene):
    """Footswitch action that takes the rig from scene `prev` to `scene` (None = cannot)."""
    fs = d.get("footswitch") or {}
    bank, pos = scene_pos(scene)
    pbank, _ = scene_pos(prev)
    if scene == prev:
        return "유지"
    if bank == pbank:
        return "FS%d" % pos
    hold = [k for k in ("fs2Hold", "fs3Hold") if fs.get(k) == "Bank A/B"]
    if fs.get("function") != "On Release" or not hold:
        return None
    return "FS%s 길게 → Bank %s, FS%d" % (hold[0][2], bank, pos)


def build_perform(D):
    out, errs = {}, []
    by = {s["rig"]: s for s in D["songs"]}
    for s in D["songs"]:
        p = s.get("perform")
        if not p:
            continue
        base, shift = p, 0
        if p.get("from"):
            base = (by.get(p["from"]) or {}).get("perform")
            if not base or base.get("from"):
                errs.append("songs.json %s: perform.from %r has no own sections" % (s["rig"], p["from"]))
                continue
            shift = int(p.get("shift", 0))
        d = D["rigs"].get(s["rig"])
        if d is None:
            continue
        secs, prev = [], d.get("savedScene")
        for i, x in enumerate(base.get("sections", [])):
            if x.get("scene") not in d["scenes"]:
                errs.append("songs.json %s perform %d (%s): scene %r not in the rig" % (s["rig"], i + 1, x.get("name"), x.get("scene")))
                continue
            if not x.get("name") or not x.get("play"):
                errs.append("songs.json %s perform %d: name and play are required" % (s["rig"], i + 1))
            act = switch_action(d, prev, x["scene"])
            if act is None:
                errs.append("songs.json %s perform %d (%s): %s -> %s needs a bank change this rig's footswitch settings do not allow"
                            % (s["rig"], i + 1, x.get("name"), prev, x["scene"]))
                act = "불가"
            if i == 0 and x["scene"] == d.get("savedScene"):
                act = "Rig 불러온 상태 그대로"
            y = dict(x)
            if shift and y.get("chords"):
                y["chords"] = transpose_chords(y["chords"], shift)
            y.pop("roman", None) if shift else None
            bank, pos = scene_pos(x["scene"])
            y.update({"act": act, "bank": bank, "pos": pos})
            secs.append(y)
            prev = x["scene"]
        out[s["rig"]] = {"src": base.get("src"), "key": base.get("key"), "bpm": base.get("bpm"), "meter": base.get("meter"),
                         "end": p.get("end", base.get("end") if not shift else p.get("end")), "note": p.get("note"),
                         "from": p.get("from"), "shift": shift, "sections": secs}
    return out, errs


# ------------------------------------------------------- md generators ----

def md_table(header, rows):
    out = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    for r in rows:
        out.append("| " + " | ".join(esc(c) for c in r) + " |")
    return out


def gen_rig_blocks(D, rig):
    d = D["rigs"][rig]
    rows = []
    for b in d["blocks"]:
        rows.append([str(b["slot"]), block_title(D, b), control_label(d, b), b.get("role", ""), start_values(D, b)])
    lines = ["- 원천: `rigs/%s.rigdesign.json` (%s 블록, 경로 %s, 스위치 %s), 값은 시작값 [실험값]"
             % (rig, len(d["blocks"]), d.get("path"), (d.get("footswitch") or {}).get("function", "미지정"))]
    lines.append("- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기: 의미는 11 문서·웹 블록 상세")
    lines.append("")
    lines += md_table(["슬롯", "블록 (기기 표기)", "제어", "역할", "시작값 [실험값]"], rows)
    return lines


def scene_state_label(st):
    return {"O": "O", "X": "X", "-": MINUS}.get(st, "?")


def gen_rig_scenes(D, rig):
    d = D["rigs"][rig]
    song = song_of(D, rig) or {}
    names = list(d["scenes"])
    lines = ["- O = On, X = Off, %s = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])" % MINUS]
    lines.append("- Rig 저장 상태 = **%s** (R5) · 스위치 %s" % (d.get("savedScene", "미지정"), (d.get("footswitch") or {}).get("function", "미지정")))
    lines.append("")
    rows = []
    for b in d["blocks"]:
        lab = "%d %s" % (b["slot"], b["block"])
        if b.get("preset"):
            lab += " " + b["preset"]
        if b.get("control") == "auto-engage":
            lab += " (Auto)"
        if b.get("control") == "manual":
            lab += " (수동)"
        rows.append([lab] + [scene_state_label(d["scenes"][n].get(str(b["slot"]))) for n in names])
    if any(b.get("doubling") == "switch" for b in d["blocks"]):
        rows.append(["Doubling Switch"] + [d["scenes"][n].get("doubling", "?") for n in names])
    if d.get("path") != "Straight":
        rows.append(["Path Switch"] + [d["scenes"][n].get("path", "?") for n in names])
    if song.get("led"):
        rows.append(["LED 색 (권장)"] + [song["led"].get(n, "—") for n in names])
    if song.get("levels"):
        rows.append(["목표 음량 (%s 대비, 목표값)" % song.get("levelRef")] + [sdb(song["levels"].get(n)) for n in names])
    lines += md_table(["블록"] + names, rows)
    if song.get("levels"):
        lines.append("")
        lines.append("- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]")
    return lines


TONE_COLS = (("bright", "밝기 · 고역 끝 (Hz)", ("centroid", "rolloff")), ("dens", "배음 밀도 (dB)", ("flat",)),
             ("attack", "어택 (ms)", ("attack",)), ("decay", "감쇠 (dB/s)", ("decay",)), ("tail", "잔향 끝 (dB/s)", ("tail",)),
             ("punch", "첫 타격 (dB)", ("punch",)),
             ("even", "음량 흔들림 (dB)", ("even",)), ("stereo", "좌우 폭 (dB) · 상관", ("width", "corr")))


def gen_tone_targets(D, rig):
    """v0.21.0: song tone targets measured from the original stems (rigdesign toneTargets), the web 'compare' card's reference."""
    tt = D["rigs"][rig].get("toneTargets") or {}
    lines = ["- 원천: `rigs/%s.rigdesign.json` toneTargets, 웹 매뉴얼 Rig 화면 \"원곡과 비교\"의 기준 \"곡 목표값\"이 같은 값을 씀" % rig,
             "- 비교에 쓰지 않는 항목은 —, 대역 22칸(80 Hz~10 kHz, 1/3옥타브)은 파일에만 있음", ""]
    rows = []
    for name, x in tt.items():
        f, use = x.get("features", {}), x.get("use", [])
        cells = []
        for key, _, ks in TONE_COLS:
            if key not in use or any(f.get(k) is None for k in ks):
                cells.append("—")
            else:
                nds = {"centroid": 0, "rolloff": 0, "corr": 2}
                cells.append(" · ".join((("%." + str(nds.get(k, 1)) + "f") % f[k]).replace("-", MINUS) for k in ks))
        rows.append([name, "%s (%.0f초, 음 %s개)" % (x.get("section", ""), x.get("length_s", 0), f.get("notes", "?")), "대역" if "bands" in use else "—"] + cells)
    lines += md_table(["Scene", "원곡 구간", "대역"] + [c[1] for c in TONE_COLS], rows)
    lines.append("")
    for name, x in tt.items():
        lines.append("- %s: %s · %s" % (name, x.get("src", ""), x.get("note", "")))
    return lines


def gen_rig_diff(D, a, b):
    A, B = D["rigs"][a], D["rigs"][b]
    lines = ["- `%s` 대비 `%s`의 차이 (자동 비교)" % (a, b)]
    ba = {x["slot"]: x for x in A["blocks"]}
    bb = {x["slot"]: x for x in B["blocks"]}
    diffs = []
    for s in sorted(set(ba) | set(bb)):
        x, y = ba.get(s), bb.get(s)
        if x is None or y is None:
            diffs.append("슬롯 %d: %s → %s" % (s, x and x["block"], y and y["block"]))
            continue
        for k in ("block", "control", "model", "modelB", "cab", "cabB", "mic", "micB", "preset", "params", "settings", "advanced"):
            if x.get(k) != y.get(k):
                diffs.append("슬롯 %d %s: %s 다름" % (s, x["block"], k))
    lines.append("- 블록: " + ("동일" if not diffs else "; ".join(diffs)))
    sdiff = []
    for n in list(A["scenes"]) + [n for n in B["scenes"] if n not in A["scenes"]]:
        if n not in B["scenes"]:
            sdiff.append("%s 없음" % n)
        elif n not in A["scenes"]:
            sdiff.append("%s 추가" % n)
        elif A["scenes"][n] != B["scenes"][n]:
            ch = [k for k in B["scenes"][n] if A["scenes"][n].get(k) != B["scenes"][n].get(k)]
            sdiff.append("%s: 슬롯 %s 상태 다름" % (n, ", ".join(ch)))
    lines.append("- Scene: " + ("동일" if not sdiff else "; ".join(sdiff)))
    for k in ("footswitch", "tempo", "expression"):
        if A.get(k) != B.get(k):
            lines.append("- %s: %s `%s` → %s `%s`" % (k, a, brief(k, A.get(k)), b, brief(k, B.get(k))))
    return lines


def brief(k, v):
    """One readable line for a footswitch / tempo / expression section (no truncated JSON)."""
    if not v:
        return "없음"
    if k == "footswitch":
        return " · ".join("%s %s" % (x, v[x]) for x in ("function", "fs2Hold", "fs3Hold") if v.get(x))
    if k == "tempo":
        return v.get("mode", "?") + ((" %s BPM" % v["bpm"]) if v.get("bpm") else "")
    out = [v.get("mode", "?")]
    for p, cfg in (v.get("pedals") or {}).items():
        t = ", ".join("%s %s %s~%s%%" % (x.get("slot"), x.get("param") or "?", x.get("heel"), x.get("toe")) for x in cfg.get("targets", []))
        extra = (" Off Pos %s %s ms" % (cfg.get("offPos"), cfg.get("offDelay_ms"))) if cfg.get("offPos") else ""
        out.append("EXP %s: %s%s" % (p, t or "할당 없음", extra))
    return " · ".join(out)


def gen_perform(D, rig):
    p = D["perform"][rig]
    kids = [r for r, x in D["perform"].items() if x.get("from") == rig]
    head = ["순서", "구간", "스위치 → Scene", "코드" + (" (소리)" if kids else ""), "연주 · 픽업 · 페달"]
    head[4:4] = ["%s 손 모양" % k for k in kids]
    rows = []
    for i, x in enumerate(p["sections"]):
        play = x["play"] + ("" if not x.get("pickup") else " · 픽업 " + x["pickup"]) + ("" if not x.get("pedal") else " · " + x["pedal"])
        if x.get("src"):
            play += " " + x["src"]
        ch = (x.get("chords") or "—") + (" (%s)" % x["roman"] if x.get("roman") else "")
        row = [str(i + 1), x["name"] + (" · " + x["sub"] if x.get("sub") else ""), "%s → %s" % (x["act"], x["scene"]) if x["act"] not in ("유지",) else "유지 (%s)" % x["scene"], ch]
        row += [((D["perform"][k]["sections"][i].get("chords") or "—") if i < len(D["perform"][k]["sections"]) else "—") for k in kids]
        rows.append(row + [play])
    meta = [v for v in (p.get("key"), ("♩ = %s" % p["bpm"]) if p.get("bpm") else None, p.get("meter")) if v]
    lines = ["- 원천: `data/songs.json` perform, 웹 매뉴얼 Rig 화면 \"구간\"과 연주 화면이 같은 표를 씀 (웹에서 고친 순서는 그 휴대폰·계정 기록에만 저장, 이 표는 그대로)",
             "- " + (" · ".join(meta) if meta else "키·템포 미확인") + ", 출처: " + (p.get("src") or "—"), ""]
    lines += md_table(head, rows)
    for k in kids:
        if D["perform"][k].get("note"):
            lines += ["", "- %s: %s" % (k, D["perform"][k]["note"])]
    if p.get("end"):
        lines += ["", "- " + p["end"]]
    return lines


def gen_setlist(D):
    rows = []
    for i, x in enumerate(D["setlist"]):
        s = song_of(D, x["rig"]) or {}
        rows.append([str(i + 1), x["rig"] + ((" (또는 %s)" % x["alt"]) if x.get("alt") else ""), s.get("title", x["rig"]), x.get("tuning", "")])
    return ["- 원천: `data/songs.json` setlist, 웹 매뉴얼 연주 화면의 \"다음 곡\" 순서", ""] + md_table(["순서", "Rig", "곡", "튜닝 확인"], rows)


def gen_checks(D, gid):
    g = [x for x in D["checks"] if x["id"] == gid][0]
    rows = [[it["id"]] + it["cells"] for it in g["items"]]
    lines = ["- 원천: `data/checks.json` 그룹 %s, 결과(통과·실패·측정값·환경·증거)는 웹 매뉴얼에서 기록해 내보냄" % gid, ""]
    lines += md_table(["ID"] + g["columns"], rows)
    per = [it["id"] for it in g["items"] if it.get("perRig")]
    if per:
        lines += ["", "- Rig마다 따로 기록하는 항목 (체크 1개로 전 Rig 완료가 아님): %s" % ", ".join(per)]
    return lines


def gen_troubles(D, idx):
    g = D["troubles"][idx - 1]
    return md_table(["ID"] + g["columns"], [[it["id"]] + it["cells"] for it in g["items"]])


def gen_presets(D):
    rows = []
    for p in D["presets"]:
        users = sorted(r for r, d in D["rigs"].items() if any(b.get("preset") == p["name"] for b in d["blocks"]))
        prm = ", ".join("%s %s" % (k, fv(v)) for k, v in p.get("params", {}).items())
        desc = p.get("desc", "")
        if p.get("pending"):
            desc += ": " + p["pending"]
        rows.append([p["name"], p["block"], "%s (%s)" % (desc, prm), p.get("use", ""), ", ".join(users) or "—"])
    return ["- 원천: `data/presets.json`, 같은 이름은 모든 Rig에서 같은 값 (검사기 E-PRESET-VALUE), 값이 다르면 변형 이름(PRE-LOW-70 등)", ""] + \
        md_table(["프리셋 이름", "블록", "설정 [실험값]", "용도", "쓰는 Rig"], rows)


def gen_validation(D):
    rows = []
    for x in D["validation"]:
        s = x["summary"]
        w = "; ".join("%s %s" % (i["code"], i["msg"][:90]) for i in x["items"] if i["level"] == "WARN") or "—"
        rows.append([x["rig"], s["verdict"], s["SCHEMA"], s["CATALOG"], s["RULES"], s.get("minFw") or "—", w])
    errs = sum(x["summary"]["errors"] for x in D["validation"])
    return ["- 실행: `python3 tools/validate_rigdesign.py` (v%s), ERROR %d건, 모든 Rig의 DEVICE SUPPORT = UNKNOWN, HARDWARE = TEST REQUIRED" % (V.VERSION, errs),
            "- 판정 단계: SCHEMA(구조·자료형·중복 키·증거) → CATALOG(이름·분류·파라미터·프리셋) → RULES(Scene R2~R6·Bank·더블링·익스프레션·템포·펌웨어)",
            "- 최소 FW = 쓰는 모델·기능이 처음 들어온 펌웨어(릴리스 노트 S02~S05, I-FW 항목): 기기 확인 아님", ""] + \
        md_table(["Rig", "판정", "SCHEMA", "CATALOG", "RULES", "최소 FW", "WARN"], rows) + \
        ["", "- 부정 입력 fixture 시험: `python3 tests/run_tests.py` → tests/results/latest.txt"]


def gen_features(D):
    """25 doc 5장: the feature inventory (data/features.json), one row per feature, sorted by ID. A malformed row is
    reported by check_features (the build then fails); here it only must not stop the build with a traceback."""
    F = D.get("features")
    rows = F.get("features") if isinstance(F, dict) else None
    rows = [f for f in rows if isinstance(f, dict)] if isinstance(rows, list) else []
    rows = sorted(({k: f.get(k) or ([] if k == "tests" else "") for k in FEATURE_KEYS} for f in rows), key=lambda f: str(f["id"]))
    for f in rows:
        f["tests"] = [str(t) for t in f["tests"]] if isinstance(f["tests"], list) else []
    count = ", ".join("%s %d" % (s, sum(1 for f in rows if f["status"] == s)) for s in FEATURE_STATUS)
    return ["## 5. 기능 점검표", "",
            "- 원천: `data/features.json` (%d행), 판마다 건드린 기능을 더함 · 시험 이름은 `tests/test_web.py`의 시험 함수, 없는 이름이면 빌드 오류" % len(rows),
            "- 상태: 시험 있음 = 합격 기준을 단언하는 자동 시험, 일부 = 기준 일부만 시험, 없음 = 자동 시험 없음, 실기 필요 = 기기에서만 확인",
            "- 집계: " + count,
            "- 자동 시험은 모의 기기와 합성 자료 기준, 실기 확인(HARDWARE VERIFIED) 아님", ""] + \
        md_table(["ID", "영역", "기능 · 주소", "합격 기준", "시험", "상태"],
                 [[f["id"], f["area"], "%s · `%s`" % (f["name"], f["route"]), f["pass"],
                   ", ".join("`%s`" % t for t in f["tests"]) or "—", f["status"]] for f in rows])


def gen_rigsummary(D):
    rows = []
    vby = {x["rig"]: x["summary"]["verdict"] for x in D["validation"]}
    fwby = {x["rig"]: x["summary"].get("minFw") or "—" for x in D["validation"]}
    for rig, d in D["rigs"].items():
        rows.append([rig, d.get("path", ""), str(len(d["blocks"])), str(len(d["scenes"])),
                     ", ".join(str(b["slot"]) for b in d["blocks"] if b.get("doubling") == "switch") or "—",
                     ", ".join("%d %s" % (b["slot"], b["block"]) for b in d["blocks"] if b.get("control") == "auto-engage") or "—",
                     ", ".join("%d %s" % (b["slot"], b["block"]) for b in d["blocks"] if b.get("control") == "manual") or "—",
                     (d.get("footswitch") or {}).get("function", "—"), fwby.get(rig, "—"), vby.get(rig, "—")])
    return md_table(["Rig", "경로", "블록", "Scene", "Switch-Doubling 슬롯", "Auto-Engage", "수동 블록", "스위치 방식",
                     "최소 펌웨어 (I-FW)", "정적 검사"], rows)


def gen_tutorials(D):
    T = D["tut"]
    lines = []
    for ci, cat in enumerate(T["order"], 1):
        lines += ["### 12.%d %s" % (ci, T["categories"][cat]), ""]
        for t in [x for x in T["tutorials"] if x["cat"] == cat]:
            lines += ["#### %s %s%s" % (t["id"], t["title"], (" (펌웨어 %s 이상)" % t["minFw"]) if t.get("minFw") else ""), ""]
            lines += ["- 무엇: " + t["what"], "- 왜: " + t["why"], "- 메뉴: " + t["menu"], "- 단계"]
            for i, s in enumerate(t["steps"], 1):
                tail = [lab + v for lab, v in (("성공: ", s["ok"]), ("안 되면: ", s["fail"])) if v and v not in ("—", "-")]
                lines.append("  %d. %s%s%s" % (i, s["do"], (" (펌웨어 %s 이상)" % s["minFw"]) if s.get("minFw") else "",
                                               (" → " + " / ".join(tail)) if tail else ""))
            if t.get("values"):
                lines.append("- 값의 의미")
                lines += ["  - %s: %s" % (v["name"], v["meaning"]) for v in t["values"]]
            lines.append("- 예상 결과: " + t["expect"])
            if t.get("conflicts"):
                lines.append("- 충돌·주의")
                lines += ["  - " + c for c in t["conflicts"]]
            lines.append("- 근거: %s · 검증: %s%s" % (", ".join(t["sources"]), t["verify"],
                                                      (" · 실기 항목 " + ", ".join(t["hw"])) if t.get("hw") else ""))
            lines.append("")
    return lines


AMP_CATS = {"amplifier", "revalver-amp-models"}
CAB_CATS = {"cabinet", "revalver-cabs"}
MIC_CATS = {"microphone", "revalver-cab-mics"}


def tone_chain(D, t):
    parts = ["%s (%s)" % (n, s) for n, s in t["pre"]]
    parts.append("**Amp %s** (%s)" % (t["amp"][0], t["amp"][1]))
    parts.append("**Cab %s** · %s · %s" % (t["cab"][0], t["cab"][1], t["cab"][2]))
    parts += ["%s (%s)" % (n, s) for n, s in t["post"]]
    return " → ".join(parts)


def gen_tones(D):
    T = D["tones"]
    c = T["common"]
    L = ["- 원천: `data/tones.json` (%d종), 블록·앰프·캐비닛·마이크 이름은 build.py가 공식 목록과 대조, 값은 모두 시작값 [실험값], 소리는 HARDWARE TEST REQUIRED" % len(T["tones"]),
         "- 서식: 요약 서식 (레시피마다 목적·픽업·기타 노브·튜닝·체인·시작값·익스프레션·스테레오·DSP·주의). 아래 공통 항목은 모든 레시피에 적용", ""]
    for k, label in (("input", "Input"), ("gate", "Gate"), ("output", "Output·음량 정합"), ("room", "THR 보정"), ("thr", "THR-II AUX"),
                     ("realAmp", "일반 기타 앰프 연결 시"), ("verify", "검증 절차"), ("scenes", "Scene")):
        L.append("- %s: %s" % (label, c[k]))
    L.append("")
    for g, title in T["groups"].items():
        items = [t for t in T["tones"] if t["group"] == g]
        L += ["### 6.%d %s (%d종)" % (list(T["groups"]).index(g) + 1, title, len(items)), ""]
        L += md_table(["ID", "음색", "목적", "앰프 (원본)", "픽업 · 기타", "DSP"],
                      [[t["id"], t["name"], t["purpose"], "%s (%s)" % (t["amp"][0], inspired(D, t["amp"][0]) or "—"), "%s · %s" % (t["pickup"], t["guitar"]), t["dsp"]] for t in items])
        L.append("")
        for t in items:
            L += ["#### %s %s" % (t["id"], t["name"]), "",
                  "- 체인: " + tone_chain(D, t),
                  "- 튜닝: %s%s" % (t["tuning"], (" · 가상 튜닝: " + t["virtual"]) if t.get("virtual") else ""),
                  "- 익스프레션: %s · 스테레오: %s · DSP 예상: %s [추론]" % (t["exp"], t["stereo"], t["dsp"]),
                  "- 주의: " + t["note"], ""]
    return L


def check_tones(D, errors):
    ids = [t["id"] for t in D["tones"]["tones"]]
    if len(set(ids)) != len(ids):
        errors.append("tones.json: duplicate IDs")
    for t in D["tones"]["tones"]:
        if t["group"] not in D["tones"]["groups"]:
            errors.append("tones.json %s: unknown group" % t["id"])
        for name, _ in t["pre"] + t["post"]:
            if norm(name) not in D["modelBy"] and norm(name) not in D["cat"]:
                errors.append("tones.json %s: block %r not in the official list or catalog" % (t["id"], name))
        for key, cats, what in ((t["amp"][0], AMP_CATS, "amp"), (t["cab"][0], CAB_CATS, "cab"), (t["cab"][1], MIC_CATS, "mic")):
            m = D["modelBy"].get(norm(key))
            if not m or m["categoryClass"] not in cats:
                errors.append("tones.json %s: %s %r is not a %s model in the official list" % (t["id"], what, key, what))


# ---- 이펙터 학습: starting points, knobs, questions (lessons.cats[*].uses/turn/deep/fix/ear, v0.36.0)
LESSON_WORDS = re.compile(r"\u2014|꼭|바로|따로|보통")
LESSON_BEATS = {"1/16": 0.25, "1/8T": 1 / 3.0, "1/8": 0.5, "1/4T": 2 / 3.0, "3/16": 0.75, "1/8D": 0.75, "1/4": 1, "1/2T": 4 / 3.0, "3/8": 1.5, "1/4D": 1.5,
                "1/2": 2, "2/4": 2, "3/4": 3, "Bar": 4, "4/4": 4}


def lesson_spec(D, model):
    """The parameters of the block a model of a lesson lives in, or None: an amp or a cabinet is a Type of its block."""
    sec = (D["modelBy"].get(norm(model)) or {}).get("section", "")
    if "AMP MODELS" in sec:
        return spec_of(D, "ReValver Amp" if "REVALVER" in sec else "Amp")
    if "CAB" in sec:
        return spec_of(D, "ReValver Cab" if "REVALVER" in sec else "Cab")
    return spec_of(D, model)


def lesson_turn(D, cat, model, key):
    """(name, entry) that says what this knob of this model does, or (None, None). Looked for in this order: 'key@model', 'key', the key with
    its numbers as '#', the key of the B side without its 2; in the kind, then in lessons.turn. A word instead of an entry = look there."""
    les = D["gloss"]["lessons"]
    for T in (les["cats"][cat].get("turn") or {}, les.get("turn") or {}):
        for k in (key + "@" + model, key, re.sub(r"\d+", "#", key), re.sub(r"\d+", "#", key) + "@" + model, re.sub(r"2$", "", key) + "@" + model, re.sub(r"2$", "", key)):
            e, n = T.get(k), k
            while isinstance(e, str):
                e, n = T.get(e), e
            if e:
                return n, e
    return None, None


def check_lessons(D, errors):
    """Every name, key, value, range and option of the lessons against the catalog of the unit's blocks; every knob of every block has its word."""
    les = D["gloss"].get("lessons") or {}
    eng = les.get("engine") or {}

    def bad(c, m):
        errors.append("lessons.%s: %s" % (c, m))

    def words(c, o):
        if isinstance(o, dict):
            for k, v in o.items():
                words(c, v)
        elif isinstance(o, list):
            for v in o:
                words(c, v)
        elif isinstance(o, str) and LESSON_WORDS.search(o):
            bad(c, "word not used here: %r" % o[:60])

    def demo(c, d, what):
        e = eng.get(d.get("id"))
        e = eng.get(e) if isinstance(e, str) else e
        if not isinstance(e, dict):
            bad(c, "%s: engine %r has no knobs" % (what, d.get("id")))
            return
        for k, v in (d.get("set") or {}).items():
            r = e.get(k)
            if not r:
                bad(c, "%s: %s has no %r" % (what, d["id"], k))
            elif isinstance(r[0], str):
                if v not in r:
                    bad(c, "%s: %s.%s = %r is not one of %s" % (what, d["id"], k, v, r))
            elif len(r) > 5 and v in r[5]:
                continue
            elif isinstance(v, bool) or not isinstance(v, (int, float)) or not r[0] <= v <= r[1]:
                bad(c, "%s: %s.%s = %r outside %s..%s" % (what, d["id"], k, v, r[0], r[1]))

    words("turn", les.get("turn"))
    for c in les.get("order", []):
        L = les["cats"][c]
        if "uses" not in L:
            bad(c, "no starting points")
            continue
        for k, lo, hi in (("uses", 3, 5), ("deep", 3, 5), ("fix", 3, 5), ("ear", 3, 6)):
            if not lo <= len(L.get(k) or []) <= hi:
                bad(c, "%s has %d, not %d to %d" % (k, len(L.get(k) or []), lo, hi))
            words(c, L.get(k))
        words(c, L.get("turn"))
        ids = {d["id"] for d in L["demo"]} | {u["demo"]["id"] for u in L["uses"]}
        for i, d in enumerate(L["demo"]):
            demo(c, d, "demo %d" % i)
        # starting points: a block of this kind, its own keys, values the block takes, a time that says the same twice
        for u in L["uses"]:
            at, sp = "uses %s" % u.get("n"), lesson_spec(D, u.get("m"))
            if u.get("m") not in L["models"] or not sp:
                bad(c, "%s: %r is not a block of this kind with a catalog entry" % (at, u.get("m")))
                continue
            by = {p["key"]: p for p in sp["params"]}
            for k, v in u["s"].items():
                e = V.check_value(by[k], v) if k in by else ("KEY", "%s has no %r" % (u["m"], k))
                if e:
                    bad(c, "%s: %s = %r: %s" % (at, k, v, e[1]))
            if u.get("t"):
                t, sy = u["t"], [k for k in by if k == u["t"]["k"] + "_Synced"]
                if t["u"] not in ("ms", "Hz") or "min" not in by.get(t["k"], {}) or not sy or True not in (u["s"].get("Sync"), u["s"].get("LFOSync")) or \
                        abs(LESSON_BEATS.get(u["s"].get(sy[0]), 0) - t["b"]) > 1e-3:
                    bad(c, "%s: t %r does not say what %s says" % (at, t, sy))
            if not u.get("why"):
                bad(c, "%s: no why" % at)
            demo(c, u["demo"], at)
        # knobs: a word for each one of each block; nothing in the table that no block has
        used = {}
        for m in L["models"] + L.get("also", []):  # also: blocks of this kind that are no model (a file of a cabinet, a capture)
            sp = lesson_spec(D, m)
            if not sp and m in L.get("also", []):
                bad(c, "also: %r is no block" % m)
            for p in (sp or {}).get("params", []):
                n, e = lesson_turn(D, c, m, p["key"])
                if not e or not e.get("w"):
                    if p["key"] not in SKIP_KEYS:
                        bad(c, "no word for %s of %s" % (p["key"], m))
                    continue
                used.setdefault(n, []).append((m, p))
        for n, e in L["turn"].items():
            if isinstance(e, str):
                if not isinstance(L["turn"].get(e), (dict, str)):
                    bad(c, "turn %s: %r is not there" % (n, e))
                continue
            if n not in used:
                bad(c, "turn %s: no block of this kind has it" % n)
                continue
            nums = [p for m, p in used[n] if "min" in p and not p.get("options")]
            if "ok" in e and not (len(e["ok"]) == 2 and e["ok"][0] < e["ok"][1] and nums and all(min(max(p["min"], p["max"]), e["ok"][1]) - max(min(p["min"], p["max"]), e["ok"][0]) >= (e["ok"][1] - e["ok"][0]) * .6 and not (e["ok"][0] < 0 <= min(p["min"], p["max"])) for p in nums)):
                bad(c, "turn %s: ok %s: too much of it lies outside the range of one of %s" % (n, e["ok"], ", ".join(m for m, p in used[n])))
            if nums and not ("ok" in e and e.get("up") and e.get("down")):
                bad(c, "turn %s: a number needs up, down and ok" % n)
            for o in e.get("pick") or {}:
                if not any(o in (p.get("options") or []) for m, p in used[n]):
                    bad(c, "turn %s: no option %r" % (n, o))
            if "d" in e and not (len(e["d"]) in (1, 3) and any(e["d"][0] in (eng.get(eng[i]) if isinstance(eng.get(i), str) else eng.get(i) or {}) for i in ids)):
                bad(c, "turn %s: no demo of this kind has %r" % (n, e["d"]))
        for f in L["fix"]:
            if not f.get("see") or not 2 <= len(f.get("do") or []) <= 4:
                bad(c, "fix %r: what is heard and two to four steps" % f.get("see"))
        # questions: three levels, each a pair of sounds the engine can make, the right one first
        for q in L["ear"]:
            at = "ear %s" % q.get("ask")
            if len(q.get("lv") or []) != 3 or not q.get("tell"):
                bad(c, at + ": three levels and what gives it away")
                continue
            for a, b in q["lv"]:
                for z in (a, b):
                    demo(c, {"id": q["id"], "set": dict(q.get("set") or {}, **{q["k"]: z})} if "k" in q else z, at)
                if a == b:
                    bad(c, at + ": both sides the same")


REGIONS = [
    ("04_GUITAR_SETUP_AND_DIAGNOSTICS.md", "checks:E", lambda D: gen_checks(D, "E")),
    ("25_VALIDATION_REPORT.md", "checks:H", lambda D: gen_checks(D, "H")),
    ("25_VALIDATION_REPORT.md", "validation:summary", gen_validation),
    ("25_VALIDATION_REPORT.md", "features", gen_features),
    ("19_SONG_TONE_LIBRARY.md", "checks:S", lambda D: gen_checks(D, "S")),
    ("16_EXPRESSION_PEDAL.md", "checks:X", lambda D: gen_checks(D, "X")),
    ("18_NAM_CLONE_IR.md", "checks:N", lambda D: gen_checks(D, "N")),
    ("20_MAP_OF_THE_PROBLEMATIQUE.md", "checks:M", lambda D: gen_checks(D, "M")),
    ("19_SONG_TONE_LIBRARY.md", "presets", gen_presets),
    ("19_SONG_TONE_LIBRARY.md", "rigdiff:LEMON:LEMON-DT", lambda D: gen_rig_diff(D, "LEMON", "LEMON-DT")),
    ("19_SONG_TONE_LIBRARY.md", "tone:LEMON", lambda D: gen_tone_targets(D, "LEMON")),
    ("19_SONG_TONE_LIBRARY.md", "tone:YOU", lambda D: gen_tone_targets(D, "YOU")),
    ("19_SONG_TONE_LIBRARY.md", "tone:ANNIE", lambda D: gen_tone_targets(D, "ANNIE")),
    ("14_MASTER_RIG_DESIGN.md", "rig:MASTER-D:blocks", lambda D: gen_rig_blocks(D, "MASTER-D")),
    ("14_MASTER_RIG_DESIGN.md", "rig:MASTER-D:scenes", lambda D: gen_rig_scenes(D, "MASTER-D")),
    ("20_MAP_OF_THE_PROBLEMATIQUE.md", "rig:MOTP:blocks", lambda D: gen_rig_blocks(D, "MOTP")),
    ("20_MAP_OF_THE_PROBLEMATIQUE.md", "rig:MOTP:scenes", lambda D: gen_rig_scenes(D, "MOTP")),
    ("20_MAP_OF_THE_PROBLEMATIQUE.md", "perform:MOTP", lambda D: gen_perform(D, "MOTP")),
    ("19_SONG_TONE_LIBRARY.md", "setlist", gen_setlist),
    ("13_CORE_RIG_LIBRARY.md", "rig:CORE-ALT-LITE:blocks", lambda D: gen_rig_blocks(D, "CORE-ALT-LITE")),
    ("13_CORE_RIG_LIBRARY.md", "rig:CORE-ALT-LITE:scenes", lambda D: gen_rig_scenes(D, "CORE-ALT-LITE")),
    ("13_CORE_RIG_LIBRARY.md", "rigdiff:CORE-ALT-LITE:CORE-ALT-LITE-6", lambda D: gen_rig_diff(D, "CORE-ALT-LITE", "CORE-ALT-LITE-6")),
    ("13_CORE_RIG_LIBRARY.md", "rig:CORE-ALT-LITE-6:scenes", lambda D: gen_rig_scenes(D, "CORE-ALT-LITE-6")),
    ("09_SIGNAL_CHAIN_ENGINEERING.md", "rigsummary", gen_rigsummary),
    ("07_FLEX_PRIME_MANUAL.md", "tutorials", gen_tutorials),
    ("13_CORE_RIG_LIBRARY.md", "tones", gen_tones),
]
for _rig in ("LEMON", "YOU", "ANNIE", "ASSASSIN", "HYSTERIA"):
    REGIONS.append(("19_SONG_TONE_LIBRARY.md", "rig:%s:blocks" % _rig, (lambda r: lambda D: gen_rig_blocks(D, r))(_rig)))
    REGIONS.append(("19_SONG_TONE_LIBRARY.md", "rig:%s:scenes" % _rig, (lambda r: lambda D: gen_rig_scenes(D, r))(_rig)))
    REGIONS.append(("19_SONG_TONE_LIBRARY.md", "perform:%s" % _rig, (lambda r: lambda D: gen_perform(D, r))(_rig)))
for _k in range(1, 5):
    REGIONS.append(("24_TROUBLESHOOTING.md", "troubles:%d" % _k, (lambda k: lambda D: gen_troubles(D, k))(_k)))

MARK_RE = re.compile(r"<!-- (BEGIN|END) GENERATED ([^ ]+) -->")


def apply_regions(D, errors):
    by_file = {}
    for f, name, fn in REGIONS:
        by_file.setdefault(f, []).append((name, fn))
    out = {}
    for f, regs in by_file.items():
        text = readf(rel(f))
        names = {n for n, _ in regs}
        found = MARK_RE.findall(text)
        for kind, n in found:
            if n not in names:
                errors.append("%s: unknown generated marker %s" % (f, n))
        for name, fn in regs:
            b = "<!-- BEGIN GENERATED %s -->" % name
            e = "<!-- END GENERATED %s -->" % name
            if text.count(b) != 1 or text.count(e) != 1:
                errors.append("%s: marker %s missing or repeated" % (f, name))
                continue
            i = text.index(b) + len(b)
            j = text.index(e)
            body = "\n".join(fn(D))
            text = text[:i] + "\n" + body + "\n" + text[j:]
        out[f] = text
    return out


# ------------------------------------------------------ doc 11 and 12 ----

USE_NOTES = {
    "graycomp": "상시 컴프의 기본값, 클린 아르페지오 균일화 (공통 프리셋 COMP-ROSS)",
    "dyniiicomp": "수치형 컴프 (Threshold·Ratio·Attack), 6번 줄 피크 다듬기 실험(10 문서 3.3)",
    "paraeq": "PRE-LOW·ROOM-THR·ROOM-FLAT 공통 프리셋, Band1·Band4만 형식 선택, Band2·3은 Peak 고정",
    "graphiceq": "LEAD+3 (솔로 음량 목표 +3 dB) 공통 프리셋",
    "palaceod": "부스트·OD 겸용, 리듬 드라이브 (5.0.0~)",
    "jimmyod": "투명한 OD, 가벼운 부스트 (5.0.0~, 리드용으로는 게인이 모자람: YOU v0.21.2에서 뺌)",
    "blackdeath": "RAT 계열 디스토션, 강한 드라이브 (v0.21.2 YOU 솔로에 썼다가 v0.21.3에 앰프 드라이브로 바꿈)",
    "kdrive": "가벼운 크런치·부스트",
    "trifuzz": "두꺼운 퍼즈, Muse 계열 퍼즈 근사(Fuzz Factory 모델 없음)",
    "roundfuzz": "빈티지 퍼즈, 솔로용",
    "octfuzz": "옥타브 업 퍼즈, 옥타브 느낌이 필요한 리프",
    "tapeecho": "기본 딜레이, Sync 시 점8분음표는 3/16 표기",
    "bbddelay": "모듈레이션 딜레이, Mode는 5.1.0 추가(카탈로그에 없음)",
    "stereodoubler": "좌우 더블링, 원곡 L/R 두 기타 대체, 모노 출력에서는 위상 주의",
    "airreverb": "기본 리버브 (Room·Hall 등 8모드)",
    "elevenreverb": "모드가 많은 리버브 (Concert Hall 등), LEMON A2·A3 현악 홀",
    "shimmer": "옥타브 잔향 패드, CPU 확인",
    "cverb": "컨볼루션 리버브, Rig당 1개만",
    "c2chorus": "얕은 클린 코러스",
    "detune": "듀얼 디튠, 현악 합주 같은 두께",
    "vibrato": "피치 비브라토, annie. 로파이 흔들림",
    "airvibrato": "모양(Shape)·오프셋까지 조절되는 비브라토",
    "flanger": "Map of the Problematique 플랜징",
    "blackwah": "와우, 위치 파라미터 이름은 덤프에 없음(16 문서 X-04)",
    "wham": "와미 (+1 Oct·Dive 등), Auto-Engage로 페달을 쓸 때만 켬 (켜지는 조건은 [추론])",
    "chordwham": "폴리포닉 와미, Hysteria 코러스 피치 흔들기",
    "octaves": "옥타브 아래 (OC-2), 베이스 리프·저음 보강",
    "octavesup": "옥타브 위 겹침",
    "droptune": "가상 다운 튜닝 (모든 줄 함께), Refined/Legacy는 5.0.1~",
    "smartharm": "키·스케일 기반 화음, 2성부 선율",
    "hybridsynth": "기타 → 신스, 아르페지에이터(4.0.0~), MOTP 아르페지오 (LEMON 현악 패드는 v0.21.0에 뺌)",
    "killseq": "리듬 게이트 + 피치 모듈레이션(Toggle +12 등), MOTP 옥타브 토글",
    "splicer": "리듬 슬라이스 효과",
    "autoswell": "자동 볼륨 스웰, 바이올린처럼 어택 제거 (느린 선율용 STR-BOW, LEMON B1은 v0.21.0에 뺌)",
    "hold": "프리즈, 화음을 붙잡아 패드처럼",
    "volume": "볼륨 페달 블록, Engage Tuner when Vol. is at 0% 설정 주의",
    "feedback": "앰프 피드백 흉내 (Unity·4th·5th·Octave)",
    "gate": "노이즈 게이트",
}
SKIP_SECTIONS = ("AMP MODELS", "CAB MODELS", "CAB MICS", "REVALVER CABS", "IMPULSE RESPONSE", "VOCAL FX")
SKIP_KEYS = {"In-Bus", "Out-Bus"}


def effect_models(D):
    return [m for m in D["models"] if not any(s in m["section"] for s in SKIP_SECTIONS)]


def gen_doc11(D):
    ms = effect_models(D)
    secs = {}
    for m in ms:
        secs.setdefault(m["section"].strip(), []).append(m)
    with_spec = sum(1 for m in ms if spec_of(D, m["name"]))
    L = ["# 11_EFFECTS_ENCYCLOPEDIA: 이펙트 사전 (v%s)" % VERSION, "",
         "- 문서 버전: v%s (%s), `tools/build.py`가 데이터에서 생성, 손으로 고치지 말고 data/·스크립트를 고친 뒤 다시 생성" % (VERSION, DATE),
         "- 수록 모델: **%d개** (이펙트 분류, 아래 표 행 수에서 계산), 파라미터 카탈로그가 있는 모델 %d개" % (len(ms), with_spec),
         "- 필드 구분",
         "  - 모델 이름·Inspired by: HeadRush **Prime** 공식 모델 페이지 [공식 S07]",
         "  - Flex Prime 지원: 모델별로 공식 확인되지 않음 → 전 모델 \"미확인\" (FAQ: 보컬 FX 없음, 그 외 목록 동일 여부 [실기확인])",
         "  - 내부 키·범위: 커뮤니티 덤프(HeadRush Core) [커뮤니티 S12], 화면 라벨·단위와 다를 수 있음",
         "  - 화면명: 매뉴얼·모델 가이드에서 확인된 것만, 나머지 \"—\"",
         "  - 의미·반응: 일반 원리 [추론] (data/param_glossary.json), Flex DSP 실측이 아님",
         "  - 쓰는 Rig: rigs/*.rigdesign.json에서 자동 집계, 메모: 프로젝트 사용 조언 [추론]",
         "- 앰프·캐비닛·마이크·IR은 12 문서, 웹 매뉴얼 배우기 > 이펙터 사전에서 검색·비교", ""]
    les = D["gloss"].get("lessons", {}) or {}
    orig = {k: v for k, v in (D["gloss"].get("origins", {}) or {}).items() if not k.startswith("_")}
    if les.get("order"):
        L += ["## 이펙터 학습 과정 (v0.10.0, 웹 레슨 > 이펙터 학습)", "",
              "- 원천: `data/param_glossary.json` lessons, 종류마다 하는 일·노브·체인 위치·조합·Flex Prime 적용·시연음(휴대폰 합성 원리음), 순서·직렬·병렬은 별도 화면 (근거는 09 문서)", ""]
        L += md_table(["종류", "한 줄", "블록 수", "시연음"], [[les["cats"][c]["t"], les["cats"][c]["one"], str(len(les["cats"][c].get("models", []))),
                                                         ", ".join(x.get("label", x["id"]) for x in les["cats"][c].get("demo", []))] for c in les["order"]]) + [""]
    if orig:
        L += ["- 원본 장비 카드: %d개 모델 (`data/param_glossary.json` origins, 출처 01 문서 S110~), 각 모델 아래 '원본' 줄" % len(orig), ""]
    for sec, items in secs.items():
        L += ["## %s (%d개)" % (re.sub(r"\s*\(\d+\)\s*$", "", sec), len(items)), ""]
        for m in items:
            k = norm(m["name"])
            spec = spec_of(D, m["name"])
            fw = " · 펌웨어 %s~" % m["addedInFirmware"] if m.get("addedInFirmware") else ""
            use = ", ".join(sorted(D["usedBy"].get(k, []))) or "—"
            L += ["### %s" % m["name"], "",
                  "- Inspired by: %s%s · Prime 목록: 있음 [공식 S07] · Flex Prime 지원: 미확인 · 쓰는 Rig: %s" % (inspired(D, m["name"]) or "—", fw, use)]
            if USE_NOTES.get(k):
                L.append("- 메모: " + USE_NOTES[k])
            og = orig.get(m["name"])
            if og:
                L.append("- 원본: %s, %s (%s, 확인 수준 %s)" % (og.get("gear", ""), og.get("what", ""), ", ".join(og.get("refs", [])), og.get("check", "")))
            if not spec:
                L += ["- 파라미터: 카탈로그 없음 (기기 화면에서 확인)", ""]
                continue
            rows = []
            for p in spec["params"]:
                if p["key"] in SKIP_KEYS:
                    continue
                g = gloss_for(D, p["key"], spec) or {}
                if p.get("options"):
                    rng = "%s" % "·".join(p["options"][:6]) + ("·… (%d개)" % len(p["options"]) if len(p["options"]) > 6 else "")
                elif "min" in p:
                    lo, hi = sorted((p["min"], p["max"]))
                    rng = "%g ~ %g" % (lo, hi)
                else:
                    rng = "On/Off" if p.get("type") == "boolean" else (p.get("type") or "—")
                rows.append([p["key"], screen_label(D, m["name"], p["key"]) or "—", rng, g.get("unit", "단위 미확인"),
                             g.get("meaning", "—"), g.get("response", "—")])
            L += [""] + md_table(["내부 키", "화면명", "범위·옵션", "단위", "의미 [추론]", "음향 반응 [추론]"], rows) + [""]
    return "\n".join(L).rstrip() + "\n"


AMP_SECTIONS = [("HEADRUSH AMP MODELS", "HeadRush 앰프 모델", "Amp 블록"), ("REVALVER AMP MODELS", "ReValver 앰프 모델", "ReValver Amp 블록"),
                ("HEADRUSH CAB MODELS", "HeadRush 캐비닛", "Cab 블록"), ("HEADRUSH CAB MICS", "HeadRush 캐비닛 마이크", "Cab 블록 Mic Type"),
                ("REVALVER CABS", "ReValver 캐비닛", "ReValver Cab 블록"), ("REVALVER CAB MICS", "ReValver 캐비닛 마이크", "ReValver Cab 블록"),
                ("CHOPTONES IMPULSE RESPONSE", "ChopTones IR", "IR 블록"), ("HEADRUSH IMPULSE RESPONSE", "HeadRush IR 묶음", "IR 블록")]


def gen_doc12(D):
    L = ["# 12_AMP_AND_CAB_DATABASE: 앰프·캐비닛·마이크·IR 목록 (v%s)" % VERSION, "",
         "- 문서 버전: v%s (%s), `tools/build.py`가 data/flexprime_models.json에서 생성" % (VERSION, DATE),
         "- 이름·Inspired by: HeadRush **Prime** 공식 모델 페이지 [공식 S07], Flex Prime 지원은 모델별 미확인 [실기확인]",
         "- 쓰는 Rig와 역할: rigs/*.rigdesign.json에서 자동 집계",
         "- 고르는 순서 [추론]: ① 곡의 원래 앰프 계열(Inspired by) → ② 게인 구간(클린/크런치/하이게인) → ③ 캐비닛 크기(1x12 = 가볍고 중역, 4x12 = 저역·압력) → ④ 마이크(Dyn = 단단한 중역, Ribbon = 부드러운 고역)",
         "- 6번 현 부풂이 있으면 4x12·저역 강한 모델보다 1x12/2x12부터 비교 (04 E09) [추론]", ""]
    for key, title, blk in AMP_SECTIONS:
        items = [m for m in D["models"] if m["section"].strip().startswith(key)]
        if not items:
            continue
        L += ["## %s: %d개 (%s)" % (title, len(items), blk), ""]
        rows = []
        for m in items:
            k = norm(m["name"])
            roles = []
            for rig, d in D["rigs"].items():
                for b in d["blocks"]:
                    if k in (norm(b.get("model", "")), norm(b.get("modelB", "")), norm(b.get("cab", "")), norm(b.get("cabB", "")),
                             norm(b.get("mic", "")), norm(b.get("micB", ""))):
                        roles.append("%s %d" % (rig, b["slot"]))
            rows.append([m["name"] + ((" (fw %s~)" % m["addedInFirmware"]) if m.get("addedInFirmware") else ""),
                         inspired(D, m["name"]) or "—", ", ".join(sorted(set(roles))) or "—"])
        L += md_table(["모델", "Inspired by", "쓰는 Rig 슬롯"], rows) + [""]
    counts = jload("data", "flexprime_models.json")["sectionCounts"]
    rows = []
    for key, title, blk in AMP_SECTIONS:
        n = sum(1 for m in D["models"] if m["section"].strip().startswith(key))
        hdr = [v for k, v in counts.items() if k.strip().startswith(key)]
        hv = hdr[0] if hdr else None
        rows.append([title, str(n), "—" if hv is None else str(hv),
                     "같음" if hv == n else ("헤더에 개수 없음" if hv is None else "차이 %+d: 25 문서 1장 (펌웨어 추가 모델·분류 확인)" % (n - hv))])
    L += ["## 수량 확인 (표 행 수 vs 공식 페이지 섹션 헤더)", ""] + md_table(["섹션", "표 행 수", "헤더 수", "판정"], rows)
    return "\n".join(L).rstrip() + "\n"


# ------------------------------------------------------------ web data ----

DOUBLE_BLOCKS = {"amp", "revalveramp", "cab", "revalvercab", "ir", "ir1024samples", "ir2048samples"}


def side_view(D, b, side):
    """Resolve what the block holds on side A or B (R05). None when the block has no B side."""
    spec = spec_of(D, b["block"])
    pspecs = {p["key"]: p for p in (spec or {}).get("params", [])}
    dbl = b.get("doubling") == "switch"
    if side == "B" and not dbl:
        return None
    v = {"side": side, "unset": []}
    if b.get("model") or b.get("modelB"):
        v["model"] = b.get("model") if side == "A" else b.get("modelB")
        if v["model"] is None:
            v["unset"].append("model")
        v["modelInsp"] = inspired(D, v["model"] or "")
    if b.get("cab") or b.get("cabB"):
        v["cab"] = b.get("cab") if side == "A" else b.get("cabB")
        if v["cab"] is None:
            v["unset"].append("cab")
        v["cabInsp"] = inspired(D, v["cab"] or "")
    if norm(b["block"]) in ("cab", "revalvercab"):
        v["mic"] = b.get("mic") if side == "A" else b.get("micB")
        if v["mic"] is None:
            v["unset"].append("mic")
    ps = []
    for k, val in (b.get("params") or {}).items():
        is_b = dbl and k.endswith("2") and k[:-1] in pspecs and norm(b["block"]) in DOUBLE_BLOCKS
        if (side == "B") != is_b:
            continue
        sp = pspecs.get(k, {})
        g = gloss_for(D, k, spec) or {}
        rng = None
        if "min" in sp and not sp.get("options"):
            rng = sorted((sp["min"], sp["max"]))
        ps.append({"key": k, "label": screen_label(D, b["block"], k), "value": val, "unit": g.get("unit"),
                   "kind": "unknown", "range": rng, "nopt": len(sp.get("options") or []) or None, "g": gloss_key(D, k, spec),
                   "note": (b.get("paramNotes") or {}).get(k), "ver": "UNVERIFIED", "src": "rig"})
    for st in b.get("settings") or []:
        if st.get("side", "A") != side:
            continue
        ps.append({"key": st.get("key"), "label": st["label"], "value": st.get("value"), "unit": st.get("unit"),
                   "kind": st.get("kind"), "range": None, "nopt": None, "g": gloss_key(D, st.get("key") or st["label"], spec),
                   "note": st.get("note"), "ver": st.get("verification", "UNVERIFIED"), "src": st.get("source"),
                   "ev": st.get("evidence")})
    v["params"] = ps
    if side == "B" and not ps:
        v["unset"].append("params")
    return v


def web_rigs(D):
    out = []
    vres = {x["rig"]: x for x in D["validation"]}
    for rig, d in D["rigs"].items():
        song = song_of(D, rig) or {}
        blocks = []
        for b in d["blocks"]:
            blocks.append({"slot": b["slot"], "block": b["block"], "title": block_title(D, b, with_insp=False),
                           "insp": inspired(D, b["block"]), "control": b.get("control", "scene"), "ctlLabel": control_label(d, b),
                           "role": b.get("role", ""), "preset": b.get("preset"), "overrides": b.get("overrides") or [],
                           "doubling": b.get("doubling") == "switch", "note": b.get("note"),
                           "advanced": [{"key": k, "value": v} for k, v in (b.get("advanced") or {}).items()],
                           "sides": {"A": side_view(D, b, "A"), "B": side_view(D, b, "B")},
                           "dep": V.DEPENDENCY.get(norm(b["block"])), "pedal": exp_pedal_of(d, b["slot"]),
                           "start": start_values(D, b)})
        scenes = []
        for n, st in d["scenes"].items():
            m = V.SCENE_RE.match(n)
            scenes.append({"name": n, "bank": m.group(1) if m else "?", "pos": int(m.group(2)) if m else 0,
                           "states": {k: v for k, v in st.items() if k.isdigit()}, "doubling": st.get("doubling"), "path": st.get("path"),
                           "target": (song.get("levels") or {}).get(n), "led": (song.get("led") or {}).get(n)})
        exp = d.get("expression")
        wexp = None
        if exp:
            wexp = {"mode": exp.get("mode"), "savedPedal": exp.get("savedPedal", "A"), "note": exp.get("note"), "pedals": {}}
            for p, cfg in (exp.get("pedals") or {}).items():
                tl = []
                for t in cfg.get("targets", []):
                    bb = [x for x in d["blocks"] if x["slot"] == t.get("slot")]
                    spec = spec_of(D, bb[0]["block"]) if bb else None
                    sp = {q["key"]: q for q in (spec or {}).get("params", [])}.get(t.get("param"), {})
                    g = gloss_for(D, t.get("param") or "", spec) or {}
                    tl.append({"slot": t.get("slot"), "block": bb[0]["block"] if bb else "?", "param": t.get("param"),
                               "heel": t.get("heel"), "toe": t.get("toe"), "note": t.get("note"),
                               "range": sorted((sp["min"], sp["max"])) if "min" in sp else None, "unit": g.get("unit")})
                wexp["pedals"][p] = {"offPos": cfg.get("offPos"), "offDelay": cfg.get("offDelay_ms"), "targets": tl}
        v = vres.get(rig, {})
        out.append({"id": rig, "file": "rigs/%s.rigdesign.json" % rig, "title": song.get("title", rig), "artist": song.get("artist", ""),
                    "kind": song.get("kind", "song"), "role": song.get("role", ""), "tempoText": song.get("tempoText", ""),
                    "tuning": song.get("tuning", ""), "path": d.get("path"), "tempo": d.get("tempo"), "footswitch": d.get("footswitch"),
                    "savedScene": d.get("savedScene"), "status": d.get("status"), "rigVersion": d.get("version"),
                    "blocks": blocks, "scenes": scenes, "expression": wexp, "levelRef": song.get("levelRef"), "cues": song.get("cues", []),
                    "perform": D["perform"].get(rig), "docs": song.get("docs", []), "io": d.get("io"), "variant": d.get("variant"),
                    "minFw": (v.get("summary") or {}).get("minFw"),
                    "fwWhy": [i["msg"] for i in v.get("items", []) if i["code"] == "I-FW"],
                    "validation": {"summary": v.get("summary"), "items": [i for i in v.get("items", []) if i["level"] != "INFO"],
                                   "info": [i for i in v.get("items", []) if i["level"] == "INFO"]}})
    order = [s["rig"] for s in D["songs"]]
    out.sort(key=lambda r: order.index(r["id"]) if r["id"] in order else 99)
    return out


def web_models(D):
    out = []
    keys = set()
    for m in D["models"]:
        k = re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", m["name"].lower())).strip("-") or "m"
        while k in keys:
            k += "-x"
        keys.add(k)
        spec = spec_of(D, m["name"])
        ps = []
        if spec and not any(s in m["section"] for s in ("CAB MICS",)):
            for p in spec["params"]:
                if p["key"] in SKIP_KEYS:
                    continue
                ps.append([p["key"], p.get("type"), p.get("min"), p.get("max"), (p.get("options") or [])[:40]])
        out.append({"n": m["name"], "i": re.sub(r"\s+", " ", m.get("inspiredBy") or "").strip(), "s": re.sub(r"\s*\(.*$", "", m["section"].strip()),
                    "k": k, "c": m["categoryClass"], "fw": m.get("addedInFirmware"), "fwSrc": m.get("firmwareSource"),
                    "u": sorted(D["usedBy"].get(norm(m["name"]), [])),
                    "note": USE_NOTES.get(norm(m["name"])), "p": ps if not any(s in m["section"] for s in ("AMP MODELS", "CAB MODELS", "REVALVER CABS")) else
                    ([] if not spec else ps), "vocal": "VOCAL FX" in m["section"]})
    return out


def slugify(text):
    t = re.sub(r"<[^>]+>", "", text).strip().lower()
    t = re.sub(r"[^\w\- ]", "", t, flags=re.UNICODE)
    return t.replace(" ", "-")


DOC_SKIP = {"11_EFFECTS_ENCYCLOPEDIA.md", "12_AMP_AND_CAB_DATABASE.md"}


ROUTE_RE = re.compile(r"^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$")  # one route part: no "--", ASCII only


def doc_key(f):
    """Route key of a document: the two-digit number, otherwise the lowercase file stem."""
    base = os.path.basename(f)[:-3]
    m = re.match(r"^(\d{2})_", base)
    return m.group(1) if m else re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-")


def file_key(path):
    return re.sub(r"[^a-z0-9]+", "-", path.lower()).strip("-")


def render_docs(D, md_texts, errors, files_out):
    md = MarkdownIt("commonmark", {"html": False}).enable("table")
    files = sorted(f for f in md_texts if f.endswith(".md"))
    keys = {f: doc_key(f) for f in files}
    if len(set(keys.values())) != len(keys):
        errors.append("docs: two documents share a route key %s" % sorted(keys.values()))
    docs = []
    for f in files:
        if os.path.basename(f) in DOC_SKIP:
            docs.append({"file": f, "k": keys[f], "title": md_texts[f].split("\n", 1)[0].lstrip("# ").strip(), "html": None,
                         "anchors": [], "generatedView": "effects" if f.startswith("11") else "amps"})
            continue
        src = "\n".join(l for l in md_texts[f].split("\n") if not MARK_RE.match(l.strip()))
        tokens = md.parse(src)
        anchors = []
        seen = {}
        for i, t in enumerate(tokens):
            if t.type == "heading_open":
                txt = tokens[i + 1].content
                s = slugify(txt)
                if s in seen:
                    seen[s] += 1
                    s = "%s-%d" % (s, seen[s])
                else:
                    seen[s] = 0
                t.attrSet("id", s)
                anchors.append([s, txt, int(t.tag[1])])
            if t.type == "inline" and t.children:
                for c in t.children:
                    if c.type == "link_open":
                        href = c.attrGet("href") or ""
                        if re.match(r"^https?:", href):
                            c.attrSet("target", "_blank")
                            c.attrSet("rel", "noopener noreferrer")
                        elif href.startswith("#"):
                            c.attrSet("href", "#doc--" + keys[f])
                            c.attrSet("data-a", href[1:])
                        elif href and not re.match(r"^[a-z]+:", href):
                            path, _, frag = href.partition("#")
                            target = os.path.normpath(os.path.join(os.path.dirname(f), path)).replace(os.sep, "/")
                            if not os.path.exists(rel(target)):
                                errors.append("%s: broken link %s" % (f, href))
                            if target.endswith(".md"):
                                if target not in keys:
                                    errors.append("%s: link to %s, which is not part of the web manual" % (f, target))
                                    continue
                                c.attrSet("href", "#doc--" + keys[target])
                                if frag:
                                    c.attrSet("data-a", frag)
                            else:
                                k = file_key(target)
                                c.attrSet("href", "#file--" + k)
                                if k not in files_out and os.path.exists(rel(target)):
                                    txt = readf(rel(target))
                                    files_out[k] = {"k": k, "path": target, "text": txt if len(txt) < 20000 else None,
                                                    "size": len(txt.encode("utf-8"))}
        html = md.renderer.render(tokens, md.options, {})
        docs.append({"file": f, "k": keys[f], "title": md_texts[f].split("\n", 1)[0].lstrip("# ").strip(), "html": html,
                     "anchors": anchors})
    return docs


def rigfile_data(D):
    """What the web .rig writer needs (22 doc 2.1): the block catalog with the keys a file holds (no
    live-only In-Bus; *_Synced kept, its stored form is a guess), the alias table, and each rig design as written."""
    blocks = {}
    for b in jload("data", "block_params_community.json")["blocks"]:
        ps = []
        for p in b["params"]:
            if p["key"] == "In-Bus":
                continue
            ps.append([p["key"], {"number": "n", "integer": "i", "boolean": "b", "string": "s"}[p["type"]],
                       p.get("min"), p.get("max"), p.get("options") or None])
        blocks[b["block"]] = {"g": b["group"], "p": ps}
    alias = {norm(n): n for n in blocks}
    for off, c in V.CATALOG_ALIAS.items():
        for n in blocks:
            if norm(n) == c and off not in alias:
                alias[off] = n
    designs = {rig: d for rig, d in D["rigs"].items()}
    return {"format": "8.0.2", "blocks": blocks, "alias": alias, "designs": designs}


REMOTE_URL = "https://kshc11-art.github.io/investing/web/flexrig.user.js"


def remote_gloss(D):
    """Key -> short Korean meaning for the remote's value rows (22 doc 3.2 B link): the meaning up to its first
    ' · ', ' (' or ' [', or its own 'short' where that is no line for a player ('' none)."""
    out = {}
    for k, v in sorted(D["gloss"].get("keys", {}).items()):
        m = isinstance(v, dict) and v.get("meaning")
        if m and v.get("short", m):
            out[k] = v.get("short") or re.split(r" · | \(| \[", m, maxsplit=1)[0].strip()
    return out


def remote_units(D):
    """Key -> dB, Hz or ms where the glossary's unit is that one alone (not 'per block'); the remote shows it where the unit
    itself names none and the range fits (unitGuess)."""
    out = {}
    for k, v in sorted(D["gloss"].get("keys", {}).items()):
        m = re.match(r"(?:−12\.0~\+12\.0 )?(dB|Hz|ms)\b", (v.get("unit") or "").replace("로", " 로") if isinstance(v, dict) else "")
        if m:
            out[k] = m.group(1)
    return out


# The model chooser of the phone remote: list, section of data/flexprime_models.json, block and key whose option list is the
# unit's own (names and order); names the unit was read with in another spelling than the official list
MD_LISTS = (("amp", "HEADRUSH AMP MODELS", "Amp", "Type"), ("ramp", "REVALVER AMP MODELS", "ReValver Amp", "Type"),
            ("cab", "HEADRUSH CAB MODELS", "Cab", "CabType"), ("rcab", "REVALVER CABS", "ReValver Cab", "CabType"),
            ("mic", "HEADRUSH CAB MICS", "Cab", "MicType"), ("rmic", "REVALVER CAB MICS", "ReValver Cab", "MicType"))
MD_ALT = {"05 Tangerine 30 Channel 1": "05 Tangerine 30 Ch1", "05 Tangerine 30 Channel 2": "05 Tangerine 30 Ch2", "4047 SC": "4047 SV", "Rezio": "Rezlo"}
MD_MAKER = {"mesaboogie": "Mesa/Boogie", "engl": "Engl", "revalver": "ReValver"}


def md_key(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def model_lists(D):
    """List -> (rows of its section with an original, the unit's names in the unit's order)."""
    out = {}
    for k, sec, block, key in MD_LISTS:
        opts = [p["options"] for p in D["cat"][norm(block)]["params"] if p["key"] == key][0]
        out[k] = ([m for m in D["models"] if m["section"].startswith(sec) and m.get("inspiredBy")], opts)
    return out


def remote_models(D):
    """List -> rows [name on the unit, maker, original], in the unit's order (var MD of the remote, plan v0.33.0 4.3):
    the original without the marks and line breaks, a maker in one spelling; what the unit's list does not name last."""
    out = {}
    for k, (models, opts) in model_lists(D).items():
        rows = {}
        for m in models:
            text = re.sub(r"\s+", " ", re.sub(r"[®™]", lambda _: " ", m["inspiredBy"])).strip().replace(" )", ")").replace("- M)", "-M)")
            text = re.sub(r"Omnidire\w*\)?$", "Omnidirectional)", re.sub(r"Omnidire\w*,", "Omnidirectional,", text))
            raw = re.sub(r"^\d{4} ", "", re.split(r"[®™]", m["inspiredBy"])[0].strip())
            maker = MD_MAKER.get(md_key(raw), raw)
            for name in (m["name"], MD_ALT.get(m["name"])):
                if name:
                    rows[name] = [name, maker, text.replace(raw, maker, 1)]
        by, keys = {n.lower(): n for n in rows}, [md_key(n) for n in rows]
        loose = {md_key(n): n for n in rows if keys.count(md_key(n)) == 1}  # 93 MS-30 and 93 MS30, never 6505 and 6505+
        done = []
        for o in opts:
            n = by.get(o.lower()) or loose.get(md_key(o))
            if n and n not in done:
                done.append(n)
                rows[n][0] = o
        out[k] = [rows[n] for n in done] + [rows[n] for n in rows if n not in done]
    return out


# blocks the unit names shorter than the official page
BO_ALT = {"D1 Dist": "D1 Distortion", "Acoust Sim": "Acoustic Sim", "Ten Freq EQ": "10 Freq EQ", "Bud Wah": "Budda BudWah"}
# how a player here types what the originals are called (the search of 블록 넣기 and of 모델): a word of an original -> its Korean spellings
BO_KO = [
    ("Marshall", "마샬"), ("Fender", "펜더"), ("Vox", "복스"), ("Boss", "보스"), ("Ibanez", "아이바네즈"), ("Maxon", "맥슨"), ("Boogie", "메사 부기"), ("Orange", "오렌지"), ("Ampeg", "암펙"),
    ("Soldano", "솔다노"), ("Peavey", "피비"), ("Bogner", "보그너"), ("Engl", "엥글"), ("Diezel", "디젤"), ("Matchless", "매치리스"), ("Roland", "롤랜드"), ("Royer", "로이어"), ("Shure", "슈어"),
    ("Sennheiser", "젠하이저"), ("Neumann", "노이만"), ("Randall", "랜달"), ("Hartke", "하케"), ("Dunlop", "던롭"), ("Digitech", "디지텍"), ("Moog", "무그"), ("Fulltone", "풀톤"), ("Xotic", "엑조틱"),
    ("ProCo", "프로코"), ("Darkglass", "다크글래스"), ("Electro-Harmonix", "일렉트로 하모닉스 EHX"), ("EHX", "일렉트로 하모닉스"), ("Ross", "로스"), ("Morley", "몰리"), ("Mu-Tron", "뮤트론"), ("Budda", "부다"),
    ("TS808", "튜브 스크리머 Tube Screamer"), ("Tube Screamer", "튜브 스크리머"), ("Klon", "클론"), ("Clone", "클론"), ("Centaur", "센타우르 켄타우로스"), ("Rat", "랫"), ("Big Muff", "빅 머프"), ("Blues Driver", "블루스 드라이버"),
    ("Super Overdrive", "슈퍼 오버드라이브"), ("Overdrive", "오버드라이브"), ("Distortion", "디스토션"), ("Guv'nor", "가버너"), ("Rangemaster", "레인지마스터"), ("Treble Booster", "트레블 부스터"), ("RC Booster", "알씨 부스터"),
    ("Morning Glory", "모닝 글로리"), ("Timmy", "티미"), ("Duke of Tone", "듀크 오브 톤"), ("OCD", "오씨디"), ("Fuzz Face", "퍼즈 페이스"), ("Octavio", "옥타비오 옥타비아"), ("DS-1", "디에스원 DS1"), ("SD-1", "에스디원 SD1"),
    ("BD-2", "비디투 BD2"), ("Biscuit", "비스킷"), ("Memory Man", "메모리 맨"), ("Echoplex", "에코플렉스"), ("Freeze", "프리즈"), ("Crescendo", "크레센도"), ("Phase 90", "페이즈 90"), ("Small Stone", "스몰 스톤"),
    ("Uni-Vibe", "유니바이브"), ("Dimension-C", "디멘션"), ("Chorus", "코러스"), ("Flanger", "플랜저"), ("Vibrato", "비브라토"), ("Tremolo", "트레몰로"), ("Rotary", "로터리"), ("Cry Baby", "크라이 베이비"), ("Wah", "와우"),
    ("Envelope Filter", "엔벨로프 필터"), ("Whammy", "와미"), ("Octave", "옥타브"), ("Spring Reverb", "스프링 리버브"), ("Reverb", "리버브"), ("Delay", "딜레이"), ("Hush", "허쉬"), ("Compressor", "컴프레서"), ("Auto-Tune", "오토튠"),
    ("Acoustic Simulator", "어쿠스틱 시뮬레이터"), ("Twin Reverb", "트윈 리버브"), ("Deluxe Reverb", "디럭스 리버브"), ("Princeton", "프린스턴"), ("Bassman", "베이스맨"), ("Plexi", "플렉시"), ("Bluesbreaker", "블루스브레이커"),
    ("Rectifier", "렉티파이어 렉티"), ("Jazz Chorus", "재즈 코러스"), ("Top Boost", "탑 부스트"), ("Powerball", "파워볼"),
]


def remote_originals(errors, models=None):
    """var BO of the remote: o block of the catalog -> the pedal or device it was made after, as the official page names it (the blocks
    HeadRush and ReValver made themselves have none), w [a word of an original, its Korean spellings] for the searches."""
    models = jload("data", "flexprime_models.json")["models"] if models is None else models
    mine = [m for m in models if m.get("inspiredBy") and "AMP MODELS" not in m["section"] and "CAB" not in m["section"] and "IMPULSE" not in m["section"]]
    by, out = {md_key(m["name"]): m for m in mine}, {}
    for b in jload("data", "block_params_community.json")["blocks"]:
        m = by.get(md_key(BO_ALT.get(b["block"], b["block"])))
        if not m or re.search(r"\bOriginal\b", m["inspiredBy"], re.I):
            if not m and b["block"] in BO_ALT:
                errors.append("remote originals: %s is not on the official page as %s" % (b["block"], BO_ALT[b["block"]]))
            continue
        x = re.sub(r"\s+", " ", re.sub(r"[®™]", "", m["inspiredBy"])).strip()
        # (the block that has the name of its original says it already)
        if md_key(re.sub(r" ?\(.*", "", x)) != md_key(b["block"]):
            out[b["block"]] = x.replace("Poliphonic", "Polyphonic").replace("Compessor", "Compressor").replace("Headrush", "HeadRush").replace("Revalver", "ReValver")
    every = " | ".join([re.sub(r"[®™]", "", m.get("inspiredBy") or "") for m in models] + [b["block"] for b in jload("data", "block_params_community.json")["blocks"]])
    for w, _ in BO_KO:
        if not re.search(r"(?<![a-z0-9])%s(?![a-z0-9])" % re.escape(w.lower()), every.lower()):
            errors.append("remote originals: no original and no block is called %s" % w)
    return {"o": out, "w": [[w.lower(), k] for w, k in BO_KO]}


def check_models(D, text, errors):
    """The table has a row for every name of the unit's lists, no name twice and none lost; the remote has its line."""
    M = remote_models(D)
    if len(re.findall(r"^  var MD = \{.*\};$", text, re.M)) != 1:
        errors.append("web/flexrig.user.js: one line 'var MD = {…};' required (remote_models)")
    for k, (models, opts) in model_lists(D).items():
        names = [r[0] for r in M[k]]
        for o in opts:
            if names.count(o) != 1:
                errors.append("remote_models %s: %d rows for %r of the unit's list" % (k, names.count(o), o))
        want = len(models) + sum(1 for m in models if m["name"] in MD_ALT)
        if len(names) != want or len(set(names)) != want:
            errors.append("remote_models %s: %d rows, %d expected" % (k, len(names), want))


# the kinds of the remote (plan v0.33.0 part 1, 4.1): id, name, and per part (sub-head) the groups of the community
# catalog it takes; the order is the order shown (signal order)
KINDS = [
    ("wah", "와우·필터", [("", ["Filter"])]),
    ("pitch", "피치", [("", ["Pitch"])]),
    ("comp", "컴프·게이트", [("", ["Compressor", "Utility"])]),
    ("drive", "드라이브", [("오버드라이브", ["Overdrive"]), ("디스토션·퍼즈", ["Distortion"])]),
    ("eq", "EQ", [("", ["Eq"])]),
    ("amp", "앰프", [("", ["Amp", "Clone"])]),
    ("cab", "캐비닛", [("", ["Cab"])]),
    ("mod", "모듈레이션", [("코러스", ["Chorus"]), ("페이저·플랜저", ["Phaser"]), ("트레몰로·로터리", ["Vib"])]),
    ("vol", "볼륨·루프", [("", ["Dynamics", "FX-Loop"])]),
    ("delay", "딜레이", [("", ["Delay"])]),
    ("reverb", "리버브", [("", ["Reverb"])]),
    ("voc", "보컬·신스", [("보컬", ["Vocal"]), ("신스·리듬", ["Synth", "Rhythmic"])]),
]
# the group Other of the catalog, block by block: (kind, part)
KIND_OF = {"Kaften Gate": ("comp", ""), "12 String": ("pitch", ""), "Auto-Tune": ("voc", "보컬"), "DB-33": ("voc", "신스·리듬"),
           "Electric": ("voc", "신스·리듬"), "Hybrid": ("voc", "신스·리듬")}
KIND_ORDER = {"amp": ["Amp", "ReValver Amp", "Amp Clone", "SuperClone", "Pedal Clone"], "cab": ["Cab", "ReValver Cab", "IR", "IR (1024)"]}


def remote_kinds(errors):
    """The one line `var KD` of the remote: k the kinds in the order shown ("id|name"), b the block names of each
    ("name|name", with sub-heads "part:name|name;part:..."). Every block of the catalog stands in it exactly once."""
    blocks = [(b["block"], b["group"]) for b in jload("data", "block_params_community.json")["blocks"]]
    out, seen = {}, []
    for k, _, parts in KINDS:
        txt = []
        for part, groups in parts:
            l = [n for n, g in blocks if (KIND_OF[n] == (k, part) if n in KIND_OF else g in groups)]
            fix = KIND_ORDER.get(k)
            l.sort(key=lambda n: (fix.index(n), "") if fix and n in fix else (99, n.lower()))
            seen += l
            txt.append((part + ":" if part else "") + "|".join(l))
        out[k] = ";".join(txt)
    if sorted(seen) != sorted(n for n, _ in blocks):
        errors.append("remote kinds: %d of %d blocks of the catalog have a kind (%s)" % (len(seen), len(blocks), ", ".join(sorted(set(n for n, _ in blocks) ^ set(seen)))))
    if any(c in n for n in seen for c in "|;:"):
        errors.append("remote kinds: a block name with a separator of var KD")
    return json.dumps({"k": ["%s|%s" % (k, n) for k, n, _ in KINDS], "b": out}, ensure_ascii=False, separators=(",", ":"))


def manual_kinds(errors):
    """FLEX.kinds of the manual: the kinds of blocks as the remote has them, read out of web/flexrig.user.js so both say and
    draw the same: k and b as in var KD, c the colour of each kind (--k-…), s the signs (SG: one path of 24 x 24 each), al and re
    the spellings and words of kindOf (KD_AL, KD_RE as [id, pattern])."""
    t = readf(rel("web", "flexrig.user.js"))
    d = json.loads(remote_kinds(errors))
    d["c"] = dict(re.findall(r"--k-([a-z]+):(#[0-9a-f]{6});", t))
    sg = re.search(r"^  var SG = \{\n(.*?)^  \};$", t, flags=re.M | re.S)
    d["s"] = dict(re.findall(r"^ +([a-z]+): '([^']+)'", sg.group(1), flags=re.M)) if sg else {}
    al = re.search(r"var KD_AL = \{(.*?)\}", t)
    d["al"] = dict(re.findall(r"'?(\w+)'?: '(\w+)'", al.group(1))) if al else {}
    kre = re.search(r"KD_RE = \[(.*?/i\])\]", t, flags=re.S)
    d["re"] = [[k, r] for k, r in re.findall(r"\['([a-z]+)', /(.*?)/i\]", kre.group(1))] if kre else []
    ids = [x.split("|")[0] for x in d["k"]] + ["etc"]
    if sorted(d["c"]) != sorted(ids) or any(i not in d["s"] for i in ids) or not d["al"] or len(d["re"]) != len(ids) - 1:
        errors.append("manual kinds: colours, signs or words of web/flexrig.user.js not read (%d colours, %d signs, %d words)" % (len(d["c"]), len(d["s"]), len(d["re"])))
    return d


def kinds_css(d):
    """The colours of the kinds for web/template.html (/*__KINDS__*/): --k-<id> and .kc-<id>, which sets --k."""
    return ":root{%s}\n%s" % (";".join("--k-%s:%s" % x for x in d["c"].items()), "".join(".kc-%s{--k:var(--k-%s)}" % (k, k) for k in d["c"]))


def remote_word(D, block, key):
    """The Korean word over a knob of a block as the remote finds it (glOf of web/flexrig.user.js), of the table GL alone: ''
    where it has none (then the word of the lessons, then the glossary's 'words')."""
    gl, keys = D["rgl"], {p["key"] for p in block["params"]}
    n = re.sub(r"\d$", "", key)
    return gl.get(key) or (n != key and ((n + "1" in keys and gl.get(n + "#")) or (key[-1] == "2" and n in keys and gl.get(n)))) or gl.get(re.sub(r" [AB]$", "", key)) or ""


def remote_bare(key, words):
    """key -> its entry in 'words': the key, without the 2 of side B, its numbers as '#', without the side of Promise EQ."""
    p = re.sub(r"\d+", "#", key)
    return next((k for k in (key, re.sub(r"2$", "", key), p, re.sub(r" [AB]$", "", key)) if k in words), None)


# what of a line of the lessons says where it comes from: not on the phone ([추론] and [실기확인] stay)
SAY_SRC = re.compile(r" ?\[(?:공식 )?[SHX]\d[^\]]*\]")


# a starting point made for one block stands on another of its kind too where both do the same thing to the sound: not in these
# kinds (a tremolo is no vibrato, an octave down no octave up, an amp no other amp) but for the pairs named, and not on these blocks
START_OWN = ("amp", "trem", "pitch", "wah", "eq", "dyn", "synth")
START_PAIRS = (("Tremolo", "Tube Tremolo"), ("Wham", "Chord Wham"))
START_ALONE = ("Reverse Delay", "Grain Delay", "Time Warp", "Reso Delay", "Pitch Delay", "Stereo Doubler", "Shimmer", "Detune", "Dim Chorus", "B Dist 7000", "8-Bit Crush")


def remote_start(D, errors):
    """(SV, GW) of the remote: the starting points and the one line per knob of the effect lessons (lessons.cats[*].uses and
    .turn, v0.36.0), and a Korean word for every key GL and the lessons have none for (the glossary's 'words').
    SV.b block (kdKey) -> kind of the lessons; SV.u kind -> [[name, 'block or model it is for|other block|...', [[key, value] ...], beats, time key, 1: Hz] ...];
    SV.t kind ('' for all) -> key, 'key#' or 'key@block' -> '=other key' or 'word|up|ok|mind|option=what;...' (the word only
    where GL has none)."""
    les, words = D["gloss"].get("lessons") or {}, D["gloss"].get("words") or {}
    sv, gw, need, blocks = {"b": {}, "u": {}, "t": {}}, {}, set(), list(D["cat"].values())
    D["rgl"] = remote_gloss(D)

    def bkey(n):
        return re.sub(r"[^a-z0-9]", "", n.lower())

    def home(m):
        sp = lesson_spec(D, m)
        return bkey(sp["block"]) if sp else bkey(m)

    def onoff(c, k, o):
        # a key with two named states is on/off for the unit: the second name is on
        for b in blocks:
            for p in b["params"] if not c or sv["b"].get(bkey(b["block"])) == c else []:
                if p["type"] == "boolean" and re.sub(r"\d+", "#", p["key"]) == re.sub(r"\d+", "#", k.split("@")[0]) and o in (p.get("options") or []):
                    return "%s(%s)" % ("켜짐" if p["options"].index(o) else "꺼짐", o)
        return o

    def say(c, k, e):
        if isinstance(e, str):
            return "=" + e
        pick = ["%s=%s" % (onoff(c, k, o), x) for o, x in (e.get("pick") or {}).items()]
        parts = [e.get("w", "") if (c, k) in need else "", e.get("up", ""), "~".join("%g" % x for x in e.get("ok", ())), e.get("mind", ""), ";".join(pick)]
        if any("|" in x for x in parts) or any(";" in x or x.count("=") > 1 for x in pick):
            errors.append("lessons %s turn %s: a separator of the remote's table in it" % (c, k))
        return re.sub(r"\[추론:[^\]]*\]", "[추론]", SAY_SRC.sub("", "|".join(parts))).rstrip("|")

    names = {}
    for c in les.get("order", []):
        for m in les["cats"][c]["models"]:
            if lesson_spec(D, m) and home(m) not in sv["b"]:
                sv["b"][home(m)], names[home(m)] = c, m
    for b in blocks:
        c = sv["b"].get(bkey(b["block"]))
        for k in (p["key"] for p in b["params"]):
            if k in ("On", "PresetName", "PresetName2", "Colour") or remote_word(D, b, k):
                continue
            n, e = lesson_turn(D, c, names[bkey(b["block"])], k) if c else (None, None)
            w = remote_bare(k, words)
            if e and e.get("w"):
                need.add((c if n in (les["cats"][c].get("turn") or {}) else "", n))
            elif w:
                gw[w] = words[w]
            else:
                errors.append("param_glossary.json words: no Korean word for %s of %s" % (k, b["block"]))
    def bare(c, k):
        while isinstance((les["cats"][c].get("turn") or {}).get(k), str):
            k = les["cats"][c]["turn"][k]
        return k

    def others(c, m, s):
        # the blocks of the kind a starting point of m stands on as well: its numbers on a scale of the same size there
        me, out = lesson_spec(D, m), []
        by = {p["key"]: p for p in me["params"]}
        for b in blocks:
            n = b["block"]
            if sv["b"].get(bkey(n)) != c or n == me["block"] and c != "cab" or ({n, me["block"]} & set(START_ALONE)) or (c in START_OWN and not any({n, me["block"]} == set(x) for x in START_PAIRS)):
                continue
            to = {bare(c, p["key"]): p for p in reversed(b["params"])}
            to.update({p["key"]: p for p in b["params"]})
            num = [(by[k], to.get(k) or to.get(bare(c, k))) for k, v in s.items() if by[k]["type"] == "number"]
            if all(q and q["type"] == "number" and 0.2 <= q["max"] / float(p["max"]) <= 5 for p, q in num if q and p["max"] > 0):
                out.append(bkey(n))
        return out

    at = lambda k: k if "@" not in k else "%s@%s" % (k.split("@")[0], home(k.split("@")[1]))
    for c in les.get("order", []):
        L = les["cats"][c]
        for u in L.get("uses") or []:
            # also: [{m, s}] the same starting point on another block of the kind, in that block's own keys
            for m, s in [(u["m"], u["s"])] + [(a.get("m"), a.get("s") or {}) for a in u.get("also") or []]:
                by = {p["key"]: p for p in (lesson_spec(D, m) or {"params": []})["params"]}
                for k, v in s.items():
                    if k not in by or V.check_value(by[k], v):
                        errors.append("lessons.%s: uses %s on %r: %s = %r" % (c, u["n"], m, k, v))
                s = {k: v == by[k]["options"][1] if k in by and by[k]["type"] == "boolean" and v in (by[k].get("options") or []) else v for k, v in s.items()}
                sv["u"].setdefault(c, []).append([u["n"], "|".join([bkey(m) if c in ("amp", "cab") else home(m)] + others(c, m, s)), [[k, v] for k, v in s.items()]] +
                                                 ([u["t"]["b"], u["t"]["k"]] + [1] * (u["t"]["u"] == "Hz") if u.get("t") else []))
        if L.get("turn"):
            sv["t"][c] = {at(k): say(c, k, e) for k, e in L["turn"].items()}
    if les.get("turn"):
        sv["t"][""] = {at(k): say("", k, e) for k, e in les["turn"].items()}
    return sv, gw


def remote_text(D, errors):
    """web/flexrig.user.js (22 doc 3.2) with this build's version in its userscript header and code, the Korean key
    meanings (var GL, var GW), the kinds of the blocks (var KD), the starting points and lines of the effect lessons (var SV) and
    the model table (var MD) with what the other blocks were made after (var BO); Userscripts installs and updates it from GitHub Pages as it is."""
    t = readf(rel("web", "flexrig.user.js"))
    t = re.sub(r"^// @version .*$", "// @version     %s" % VERSION, t, count=1, flags=re.M)
    t = re.sub(r"var RV = '[^']*';", "var RV = '%s';" % VERSION, t, count=1)
    gl = json.dumps(remote_gloss(D), ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    t = re.sub(r"var GL = \{[^\n]*\};", lambda m: "var GL = %s;" % gl, t, count=1)
    gu = json.dumps(remote_units(D), ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    if len(re.findall(r"^  var GU = \{[^\n]*\};$", t, flags=re.M)) != 1:
        errors.append("web/flexrig.user.js: the line `var GU` is not there once")
    t = re.sub(r"^  var GU = \{[^\n]*\};$", lambda m: "  var GU = %s;" % gu, t, count=1, flags=re.M)
    for name, o in zip(("SV", "GW"), remote_start(D, errors)):
        o = json.dumps(o, ensure_ascii=False, separators=(",", ":"))
        if len(re.findall(r"^  var %s = \{[^\n]*\};$" % name, t, flags=re.M)) != 1:
            errors.append("web/flexrig.user.js: the line `var %s` is not there once" % name)
        t = re.sub(r"^  var %s = \{[^\n]*\};$" % name, lambda m: "  var %s = %s;" % (name, o), t, count=1, flags=re.M)
    md = json.dumps(remote_models(D), ensure_ascii=False, separators=(",", ":"))
    t = re.sub(r"var MD = \{[^\n]*\};", lambda m: "var MD = %s;" % md, t, count=1)
    bo = json.dumps(remote_originals(errors), ensure_ascii=False, separators=(",", ":"))
    if len(re.findall(r"^  var BO = \{[^\n]*\};$", t, flags=re.M)) != 1:
        errors.append("web/flexrig.user.js: the line `var BO` is not there once")
    t = re.sub(r"^  var BO = \{[^\n]*\};$", lambda m: "  var BO = %s;" % bo, t, count=1, flags=re.M)
    kd = remote_kinds(errors)
    if len(re.findall(r"^  var KD = \{[^\n]*\};$", t, flags=re.M)) != 1:
        errors.append("web/flexrig.user.js: the line `var KD` is not there once")
    return re.sub(r"^  var KD = \{[^\n]*\};$", lambda m: "  var KD = %s;" % kd, t, count=1, flags=re.M)


def remote_meta(text):
    """web/flexrig.meta.js: the userscript header alone, which Userscripts reads at @updateURL to see a newer
    @version (S169: the update URL ends in .meta.js)."""
    return text.split("// ==/UserScript==")[0] + "// ==/UserScript==\n"


def remote_demo_page(D, errors):
    """web/remote-demo.html (리모컨 미리보기): the phone remote of this version against a pretend unit in the page"""
    d = {"blocks": jload("data", "block_params_community.json")["blocks"], "rigs": D["rigs"]}
    return DEMO.page(readf(rel("tools", "remote_demo.html")), d, VERSION, errors)


def bookmarklet(js):
    """A javascript: URL that survives being pasted into a Safari bookmark: ASCII only (\\uXXXX inside the
    strings), indentation dropped, line breaks kept as %0A so // comments stay safe, % and # escaped."""
    from urllib.parse import quote
    js = re.sub(r"^\s*/\*.*?\*/", "", js, count=1, flags=re.S)  # the file's opening comment
    js = "\n".join(l.strip() for l in js.split("\n") if l.strip() and not l.strip().startswith("//"))
    out = []
    for c in js:
        if ord(c) < 128:
            out.append(c)
        else:
            b = c.encode("utf-16-be")
            out.extend("\\u%02x%02x" % (b[i], b[i + 1]) for i in range(0, len(b), 2))
    return "javascript:" + quote("".join(out), safe="!$&'()*+,;=:@/?~-._[]{}<>|^`\"\\")


def remote_data():
    """The fallback bookmark of the phone remote (22 doc 3.2): it loads web/flexrig.user.js from GitHub Pages on the
    device page and opens the panel at once (data-flexrig-open); Userscripts is the first way."""
    msg = "리모컨 스크립트를 불러오지 못함 (인터넷 연결 확인) · Userscripts 방법을 쓰세요"
    short = ("(function(){if(window.__flexrigRemote){window.__flexrigRemote.show();return}"
             "var s=document.createElement('script');s.charset='utf-8';s.setAttribute('data-flexrig-open','');s.src='%s?v=%s';"
             "s.onerror=function(){alert('%s')};(document.head||document.documentElement).appendChild(s)})()") % (REMOTE_URL, VERSION, msg)
    return {"url": REMOTE_URL, "short": bookmarklet(short)}


def web_data(D, md_texts, errors):
    T = D["tut"]
    data = {
        "meta": {"version": VERSION, "fwBase": "5.2.0", "validator": V.VERSION, "offline": OFFLINE,
                 "counts": {"rigs": len(D["rigs"]), "checks": sum(len(g["items"]) for g in D["checks"]),
                            "troubles": sum(len(g["items"]) for g in D["troubles"]), "tutorials": len(T["tutorials"]),
                            "tones": len(D["tones"]["tones"]),
                            "models": len(D["models"])}},
        "rigs": web_rigs(D),
        "presets": D["presets"],
        "checks": D["checks"],
        "troubles": D["troubles"],
        "tutorials": T,
        "theory": {"lessons": D["theory"]["lessons"], "ten": D["theory"]["ten"], "mode": D["theory"]["mode"], "sec": D["theory"]["sec"], "col": D["theory"]["col"]},
        "rhythm": {k: D["rhythm"][k] for k in ("groups", "patterns", "kits", "steps")},
        "tones": D["tones"],
        "glossary": D["gloss"]["keys"],
        "screenLabels": D["gloss"]["screenLabels"],
        "lessons": D["gloss"].get("lessons", {}),
        "origins": {k: v for k, v in D["gloss"].get("origins", {}).items() if not k.startswith("_")},
        "models": web_models(D),
        "midi": D["midi"],
        "setlist": D["setlist"],
        "rigfile": rigfile_data(D),
        "remote": remote_data(),
        "kinds": manual_kinds(errors),
    }
    files = {}
    data["docs"] = render_docs(D, md_texts, errors, files)
    data["files"] = sorted(files.values(), key=lambda x: x["k"])
    check_routes(data, errors)
    return data


def check_routes(data, errors):
    """Every id that becomes part of a #name route must be plain ASCII letters/digits/hyphens without '--'."""
    parts = [("rig", r["id"]) for r in data["rigs"]] + [("model", m["k"]) for m in data["models"]] + \
        [("doc", d["k"]) for d in data["docs"]] + [("file", x["k"]) for x in data["files"]] + \
        [("check", it["id"]) for g in data["checks"] for it in g["items"]] + \
        [("trouble", it["id"]) for g in data["troubles"] for it in g["items"]] + \
        [("tutorial", t["id"]) for t in data["tutorials"]["tutorials"]] + [("category", c) for c in data["tutorials"]["order"]] + \
        [("tone", t["id"]) for t in data["tones"]["tones"]] + [("lesson", t["id"]) for t in data["theory"]["lessons"]] + \
        [("rhythm", t["id"]) for k in ("patterns", "steps") for t in data.get("rhythm", {}).get(k, [])]
    for kind, v in parts:
        if not ROUTE_RE.match(v):
            errors.append("web route: %s id %r must be ASCII letters/digits/single hyphens" % (kind, v))


def build_web(D, md_texts, errors):
    tpl = readf(rel("web", "template.html"))
    app = readf(rel("web", "app.js"))
    data = web_data(D, md_texts, errors)
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    if "/*__DATA__*/" not in tpl or "/*__APP__*/" not in tpl or "/*__KINDS__*/" not in tpl:
        errors.append("web/template.html: placeholders /*__DATA__*/, /*__APP__*/ and /*__KINDS__*/ required")
        return None
    mo = rel("web", "vendor", "motion", "motion-mini.min.js")
    motion = readf(mo) if os.path.exists(mo) else ""  # Motion (MIT): animations only, the app works without it
    html = tpl.replace("{{VERSION}}", VERSION).replace("/*__KINDS__*/", kinds_css(data["kinds"])).replace("/*__MOTION__*/", motion.replace("</script", "<\\/script")).replace("/*__DATA__*/", "window.FLEX = " + blob + ";").replace("/*__APP__*/", app.replace("</script", "<\\/script"))
    if BUILD_TAG % "{{BUILD}}" not in html:
        errors.append("web/template.html: %s required" % (BUILD_TAG % "{{BUILD}}"))
        return None
    # v0.32.0: the page's stamp, its version and a hash of its own content (taken with the stamp empty): sw.js tells by it
    # whether the page it kept is another one than the page it shows
    bare = html.replace(BUILD_TAG % "{{BUILD}}", BUILD_TAG % "", 1)
    return html.replace(BUILD_TAG % "{{BUILD}}", BUILD_TAG % ("%s+%s" % (VERSION, hashlib.sha256(bare.encode("utf-8")).hexdigest()[:12])), 1)


# ------------------------------------------------- the manual without the network ----

BUILD_TAG = '<meta name="flexrig-build" content="%s">'
KEEP = ("./", "web/index.html", "web/vendor/alphatab/alphaTab.min.js", "web/vendor/alphatab/Bravura.woff2")  # seen from sw.js

SW_ON = r"""/* Flex Rig: the manual opens without the network. Written by tools/build.py, do not edit by hand.
   No page logic and no version in here: this file changes when an alphaTab file does (VENDOR), not with a release of the page. */
var VENDOR = '@VENDOR@', CACHE = 'flexrig-1', LIMIT = 4000, SHORT = 1000, AFTER = 10000;
var KEEP = [@KEEP@];
var BYTES = [@BYTES@]; // how long each of them is, 0: a page (its end tag says it is whole)
var URLS = KEEP.map(function (k) { return new URL(k, self.location.href).href; });
var MARK = new URL('flexrig-vendor', self.location.href).href; // only in the cache: the VENDOR of the two alphaTab files in it
var NEXT = '?next'; // a new copy waits here while it takes the place of the old one
var FROM = {}; // pages shown from the kept copy, by client id: 1, then 2 when a newer copy is kept since
var slow = 0; // when an answer last ran into LIMIT, or a newer page was kept: for AFTER from then the wait is SHORT
var mending = null, line = Promise.resolve();

// one thing at a time with the kept files: Safari loses one that is read or written while it is being written
function turn(f) { var p = line.then(function () { return caches.open(CACHE); }).then(f); line = p.catch(function () {}); return p; }
function kept(u) { return turn(function (c) { return c.match(u).then(function (o) { return o || c.match(u + NEXT); }); }).catch(function () {}); }
// only ours and only whole: a page has our title (not the login page of a Wi-Fi) and its last tag, an alphaTab file its length.
// Safari takes a download that broke off for a finished one, so half a page would take the place of the kept one
function ours(u, r) {
  var n = BYTES[URLS.indexOf(u)];
  if (n === undefined) return Promise.resolve(true);
  return n ? r.clone().blob().then(function (b) { return b.size === n; })
    : r.clone().text().then(function (t) { return /<title>Flex Rig/.test(t) && /<\/html>\s*$/.test(t); });
}
function same(a, b) { return Promise.all([a.text(), b.text()]).then(function (t) { return t[0] === t[1]; }); }
// true once the whole answer is stored and read back; one that breaks on the way, or a refused write, leaves the old copy as it is. A
// worker can be stopped at any moment, with the old copy gone and the new one not yet in: so the new one is stored next to it first,
// and written over it after that. The same file again is not written at all
function keep(u, r) {
  return ours(u, r).then(function (y) {
    return y && turn(function (c) {
      return c.match(u).then(function (o) {
        // Safari says yes to a put over a file it has lost, and stores nothing until that file is deleted
        if (!o) return c.delete(u);
        return same(o, r.clone()).then(function (z) { return z ? 'same' : c.put(u + NEXT, r.clone()); });
      }).then(function (z) {
        return z === 'same' || c.put(u, r).then(function () { return c.match(u); }).then(function (o) {
          return !!o && c.delete(u + NEXT).then(function () { return true; });
        });
      });
    });
  }).catch(function () { return false; });
}
// past the browser's own cache, which may hold an old file for 10 minutes: 'reload' whole, 'no-cache' only when it has changed
function load(u, how) { return fetch(u, { cache: how }).then(function (r) { return r.ok && !r.redirected && keep(u, r); }).catch(function () {}); }
// the page's stamp (<meta name="flexrig-build">), not the ETag: a release that leaves the page as it is says nothing
function build(r) { return r ? r.text().then(function (t) { return (/<meta name="flexrig-build" content="([^"]*)"/.exec(t) || [])[1] || ''; }) : Promise.resolve(''); }
// the install loads all four; later a missing one, and both alphaTab files as long as they are not known to be those of VENDOR
function fill(all) {
  return kept(MARK).then(function (r) { return r && r.text(); }).catch(function () {}).then(function (v) {
    return Promise.all(URLS.map(function (u) {
      return kept(u).then(function (o) { return !all && o && (v === VENDOR || !/\/vendor\//.test(u)) || load(u, all ? 'reload' : 'no-cache'); });
    })).then(function (L) { return v !== VENDOR && L.every(Boolean) && keep(MARK, new Response(VENDOR)); });
  });
}
function mend() {
  if (!mending) mending = fill().then(function () { mending = null; });
  return mending;
}

self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(fill(true)); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (L) {
    return Promise.all(L.filter(function (k) { return /^flexrig-/.test(k) && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).catch(function () {}).then(function () { return self.clients.claim(); }));
});

// The network first, handed over as soon as its headers are in; the kept copy when there is no answer in LIMIT, no network, a
// 5xx or a 429. Any other answer (404: the manual has moved) is the server's own. The download is stored in both cases. On a line
// that was just slow the wait is SHORT: the redirect page and then the manual, or 새로 고침, would each wait LIMIT again.
self.addEventListener('fetch', function (e) {
  var q = e.request, u = q.url.split(/[?#]/)[0], page = q.mode === 'navigate', id = page && e.resultingClientId, given = false, old, was, net, copy, timer,
    wait = Date.now() - slow < AFTER ? SHORT : LIMIT;
  if (q.method !== 'GET' || URLS.indexOf(u) < 0) return;
  old = kept(u);
  // a page is asked for past the browser's own copy too: that one may be 10 minutes old, and opens without the network
  net = page && q.cache === 'default' ? fetch(q.url, { cache: 'no-cache', redirect: 'manual', credentials: 'same-origin' }) : fetch(q);
  e.respondWith(new Promise(function (done, fail) {
    function give(r) { if (!given) { given = true; done(r); } }
    function useKept(none) {
      old.then(function (o) {
        if (given) return;
        if (!o) { if (none) none(); return; }
        if (id) { FROM[id] = 1; was = build(o.clone()); }
        give(o);
      });
    }
    // Safari로 열기 only sends the browser on to the unit: no waiting
    if (/[?&]go=remote(&|$)/.test(q.url)) useKept(); else timer = setTimeout(function () { if (wait === LIMIT) slow = Date.now(); useKept(); }, wait);
    net.then(function (r) {
      clearTimeout(timer);
      if (r.ok) copy = given ? r : r.clone();
      if (r.status === 429 || r.status >= 500) useKept(function () { give(r); }); else give(r);
    }, function (x) { clearTimeout(timer); useKept(function () { fail(x); }); });
  }));
  e.waitUntil(net.then(function () { return copy && keep(u, copy); }).then(function (ok) {
    if (!ok || !page) return;
    return Promise.all([was, was && kept(u).then(build)]).then(function (b) {
      if (b[0] === b[1]) return;
      FROM[id] = 2;
      slow = Date.now();
      return self.clients.get(id).then(function (c) { if (c) c.postMessage({ flexrig: 'new' }); });
    }).then(mend);
  }).catch(function () {}));
});

// a page asks once where it came from
self.addEventListener('message', function (e) {
  if (e.data !== 'flexrig-src' || !e.source) return;
  e.source.postMessage({ flexrig: 'src', cache: !!FROM[e.source.id] });
  if (FROM[e.source.id] === 2) e.source.postMessage({ flexrig: 'new' });
});
"""

SW_OFF = r"""/* Flex Rig: opening without the network is turned off (OFFLINE = False in tools/build.py, which writes this file). It deletes
   the kept copies and the worker on the phones; never delete the file itself, a missing one leaves both there. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (L) {
    return Promise.all(L.filter(function (k) { return /^flexrig-/.test(k); }).map(function (k) { return caches.delete(k); }));
  }).catch(function () {}).then(function () { return self.registration.unregister(); }));
});
"""


def sw_text(errors):
    """v0.32.0: sw.js in the repository root (a worker cannot reach above its own folder), or None when a kept file is missing."""
    if not OFFLINE:
        return SW_OFF
    gone = [k for k in KEEP if not os.path.isfile(rel(*(k + "index.html" if k.endswith("/") else k).split("/")))]
    if gone:
        errors.append("sw.js: kept file not in the tree: %s" % ", ".join(gone))
        return None
    h = hashlib.sha256()
    for k in KEEP:
        if "/vendor/" in k:
            with open(rel(*k.split("/")), "rb") as f:
                h.update(f.read())
    return SW_ON.replace("@VENDOR@", h.hexdigest()[:12]).replace("@KEEP@", ", ".join("'%s'" % k for k in KEEP)).replace(
        "@BYTES@", ", ".join(str(os.path.getsize(rel(*k.split("/")))) if "/vendor/" in k else "0" for k in KEEP))


# ---------------------------------------------------------- cross-checks ----

STEP_RE = re.compile(r"^\S.*? · (?:통과|적을 것): \S.*$")


def step_errors(cid, steps):
    """v0.30.0: the optional steps of a check (data/checks.json): one action a line, then what to see (통과) or what to write
    down (적을 것), short enough to read on the phone. The item page draws them numbered; the docs keep cells."""
    if not isinstance(steps, list) or not steps:
        return ["checks.json %s: steps must be a list of lines" % cid]
    return ["checks.json %s: step %d %r is not '<action> · 통과: <what to see>' (or 적을 것) in 90 characters" % (cid, i, x)
            for i, x in enumerate(steps, 1)
            if not isinstance(x, str) or len(x) > 90 or not STEP_RE.match(x) or len(re.findall(r" · (?:통과|적을 것): ", x)) != 1]


def cross_check(D, errors):
    for x in D["validation"]:
        if x["summary"]["errors"]:
            errors.append("validator: %s has %d ERROR(s)" % (x["rig"], x["summary"]["errors"]))
    files = {os.path.basename(f).replace(".rigdesign.json", ""): f for f in D["rigfiles"]}
    for rig, f in files.items():
        if rig not in D["rigs"]:
            errors.append("rigs/%s.rigdesign.json: rig field does not match the file name" % rig)
    if len(D["rigs"]) != len(D["rigfiles"]):
        errors.append("duplicate rig names in rigs/")
    song_rigs = [s["rig"] for s in D["songs"]]
    if len(set(song_rigs)) != len(song_rigs):
        errors.append("songs.json: duplicate rig entries")
    for rig in D["rigs"]:
        if rig not in song_rigs:
            errors.append("songs.json: rig %s has no entry (add it or remove the rig)" % rig)
    for s in D["songs"]:
        d = D["rigs"].get(s["rig"])
        if d is None:
            errors.append("songs.json: %s has no rig file" % s["rig"])
            continue
        for k in ("levels", "led"):
            for n in (s.get(k) or {}):
                if n not in d["scenes"]:
                    errors.append("songs.json %s.%s: %r is not a scene" % (s["rig"], k, n))
        if s.get("levels") and s.get("levelRef") not in d["scenes"]:
            errors.append("songs.json %s: levelRef %r is not a scene" % (s["rig"], s.get("levelRef")))
        for doc in s.get("docs", []):
            p = rel(doc["file"])
            if not os.path.exists(p):
                errors.append("songs.json %s: doc %s missing" % (s["rig"], doc["file"]))
            elif not re.search(r"^#+ %s" % re.escape(doc["section"]), readf(p), re.M):
                errors.append("songs.json %s: section %s not found in %s" % (s["rig"], doc["section"], doc["file"]))
        if not s.get("cues"):
            errors.append("songs.json %s: no cues" % s["rig"])
        if s.get("kind") == "song" and s["rig"] not in D["perform"]:
            errors.append("songs.json %s: song without perform sections" % s["rig"])
    errors.extend(D["performErrors"])
    seen = set()
    for x in D["setlist"]:
        for k in ("rig", "alt"):
            if x.get(k) and x[k] not in D["rigs"]:
                errors.append("songs.json setlist: %s %r is not a rig" % (k, x[k]))
        if x["rig"] in seen:
            errors.append("songs.json setlist: %s twice" % x["rig"])
        seen.add(x["rig"])
    ids = []
    for g in D["checks"]:
        if not g["items"]:
            errors.append("checks.json: group %s is empty" % g["id"])
        if not os.path.exists(rel(g["doc"])):
            errors.append("checks.json: group %s doc %s missing" % (g["id"], g["doc"]))
        for it in g["items"]:
            ids.append(it["id"])
            if len(it["cells"]) != len(g["columns"]):
                errors.append("checks.json %s: %d cells for %d columns" % (it["id"], len(it["cells"]), len(g["columns"])))
            if "steps" in it:
                errors.extend(step_errors(it["id"], it["steps"]))
                # web/app.js itemView returns at the steps: before the Rig chooser, the 보류 banner and the string 6 meter (group E)
                if g["id"] == "E" or it.get("perRig") or it.get("status") == "BLOCKED":
                    errors.append("checks.json %s: no steps on a check per Rig, BLOCKED or in group E (itemView leaves that part out)" % it["id"])
            pr = it.get("perRig")
            if isinstance(pr, list):
                for r in pr:
                    if r not in D["rigs"]:
                        errors.append("checks.json %s: perRig %s is not a rig" % (it["id"], r))
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        errors.append("checks.json: duplicate IDs %s" % dup)
    tids = [it["id"] for g in D["troubles"] for it in g["items"]]
    if len(set(tids)) != len(tids):
        errors.append("troubles.json: duplicate IDs")
    pn = [p["name"] for p in D["presets"]]
    if len(set(pn)) != len(pn):
        errors.append("presets.json: duplicate names")
    for rig, d in D["rigs"].items():
        if not d["blocks"]:
            errors.append("%s: no blocks" % rig)
        for b in d["blocks"]:
            if b.get("preset") and b["preset"] not in pn:
                errors.append("%s slot %s: preset %s not in presets.json" % (rig, b["slot"], b["preset"]))
    T = D["tut"]
    tt = [t["id"] for t in T["tutorials"]]
    if len(set(tt)) != len(tt):
        errors.append("tutorials.json: duplicate IDs")
    for t in T["tutorials"]:
        if t["cat"] not in T["categories"]:
            errors.append("tutorials.json %s: unknown category" % t["id"])
        for h in t.get("hw", []):
            if h not in ids:
                errors.append("tutorials.json %s: check %s not in checks.json" % (t["id"], h))
        if not t.get("steps"):
            errors.append("tutorials.json %s: no steps" % t["id"])
        for x in [t] + t.get("steps", []) + t.get("values", []):
            if x.get("minFw") is not None and not re.match(r"^\d+\.\d+\.\d+$", str(x["minFw"])):
                errors.append("tutorials.json %s: minFw %r must look like 5.1.0" % (t["id"], x["minFw"]))
    check_variants(D, errors)
    check_features(D, errors)
    # v0.25.0 (GPT review v0.4.0 W38): a test function defined twice runs only as its last definition; v0.25.0 review:
    # any top-level function, a helper too (a second "def go(" changes every test that calls go)
    seen = {}
    for n in D.get("testDefs") or []:
        seen[n] = seen.get(n, 0) + 1
    for n in sorted(k for k, c in seen.items() if c > 1):
        errors.append("tests/test_web.py: %s defined twice (only the last definition is used, the first one is lost)" % n)


FEATURE_SCHEMA = "flexrig-features/1"
FEATURE_KEYS = ("id", "area", "name", "route", "pass", "tests", "status")
FEATURE_STATUS = ("시험 있음", "일부", "없음", "실기 필요")
FEATURE_ID_RE = re.compile(r"^F-[A-Z]\d{2}$")
# v0.24.1 (review 12.3): a test of tests/test_web.py is named w, a digit, then anything (w12, w40_home, w38_gpt);
# the other top-level functions (ok, go, main, synth_wav) are helpers
TEST_NAME_RE = re.compile(r"^w\d\w*$")


def test_names():
    """The top-level test functions of tests/test_web.py ("def w<digit>…(" at the start of a line): the names a
    feature row may cite. A helper nested inside a test (an indented "def pick(") or a top-level helper (ok, go,
    main) is not a test of its own."""
    p = rel("tests", "test_web.py")
    return set(n for n in re.findall(r"^def (\w+)\(", readf(p), re.M) if TEST_NAME_RE.match(n)) if os.path.exists(p) else set()


def test_defs(text=None):
    """Every top-level function definition in tests/test_web.py (or in text), in order, repeats kept (v0.25.0): tests
    and helpers alike (v0.25.0 review), a nested helper (an indented "def pick(") is not top-level."""
    p = rel("tests", "test_web.py")
    if text is None:
        text = readf(p) if os.path.exists(p) else ""
    return re.findall(r"^def (\w+)\(", text, re.M)


def json_kind(v):
    """A JSON value's kind in words, for an error line about a file's shape."""
    if isinstance(v, bool):
        return "true/false"
    return {list: "a list", dict: "an object", str: "a text", type(None): "null"}.get(type(v), "a number" if isinstance(v, (int, float)) else type(v).__name__)


def check_features(D, errors):
    """data/features.json (v0.23.2): every row has the seven fields, an F- ID used once, a known status, and names only
    tests that tests/test_web.py defines; 시험 있음 and 일부 name at least one test, 없음 names none. v0.24.1 (review
    12.3): a test name is a test function (w and a digit), never a helper; a row names a test once; a file whose top
    level is not an object gives one error line, not a traceback."""
    F = D.get("features")
    if not isinstance(F, dict):
        errors.append('features.json: top level is %s, expected an object {"schema": "%s", "features": [rows]}' % (json_kind(F), FEATURE_SCHEMA))
        return
    if F.get("schema") != FEATURE_SCHEMA:
        errors.append("features.json: schema %r, expected %s" % (F.get("schema"), FEATURE_SCHEMA))
    rows = F.get("features")
    if not isinstance(rows, list) or not rows:
        errors.append("features.json: no features")
        return
    names = D.get("testNames") or set()
    seen = set()
    for i, f in enumerate(rows):
        if not isinstance(f, dict):
            errors.append("features.json row %d: not an object" % (i + 1))
            continue
        where = "features.json %s" % (f.get("id") or "row %d" % (i + 1))
        for k in FEATURE_KEYS:
            v = f.get(k)
            if k == "tests":
                if not isinstance(v, list) or not all(isinstance(t, str) and t for t in v):
                    errors.append("%s: field tests missing or not a list of test names" % where)
            elif not isinstance(v, str) or not v.strip():
                errors.append("%s: field %s missing or empty" % (where, k))
        fid = f.get("id")
        if isinstance(fid, str) and fid:
            if not FEATURE_ID_RE.match(fid):
                errors.append("%s: ID must be F-, a capital letter and two digits (F-R08)" % where)
            if fid in seen:
                errors.append("features.json: ID %s twice" % fid)
            seen.add(fid)
        st = f.get("status")
        if isinstance(st, str) and st and st not in FEATURE_STATUS:
            errors.append("%s: status %r is not one of %s" % (where, st, ", ".join(FEATURE_STATUS)))
        tests = f.get("tests") if isinstance(f.get("tests"), list) else []
        for j, t in enumerate(tests):
            if not isinstance(t, str) or not t:
                continue
            if t in tests[:j]:
                if tests[:j].count(t) == 1:
                    errors.append("%s: field tests names %r twice" % (where, t))
            elif not TEST_NAME_RE.match(t):
                errors.append("%s: field tests: %r is not a test (a test function of tests/test_web.py is w and a digit: w12, w40_home)" % (where, t))
            elif t not in names:
                errors.append("%s: test %r is not a test function in tests/test_web.py (no def %s( at the top level)" % (where, t, t))
        if st in ("시험 있음", "일부") and not tests:
            errors.append("%s: status %s names no test" % (where, st))
        if st == "없음" and tests:
            errors.append("%s: status 없음 but tests are listed" % where)


TEXT_KEYS = ("note", "role", "paramNotes")


def check_variants(D, errors):
    """A rig with variant.of must match its base rig except in the declared slots (blocks and scene states)."""
    for rig, d in D["rigs"].items():
        v = d.get("variant")
        if not v:
            continue
        base = D["rigs"].get(v.get("of"))
        if base is None:
            errors.append("%s: variant.of %r is not a rig" % (rig, v.get("of")))
            continue
        allowed = set(v.get("slots", []))
        ba = {b["slot"]: b for b in base["blocks"]}
        bb = {b["slot"]: b for b in d["blocks"]}
        for slot in sorted(set(ba) | set(bb)):
            if slot in allowed:
                continue
            x = {k: w for k, w in (ba.get(slot) or {}).items() if k not in TEXT_KEYS}
            y = {k: w for k, w in (bb.get(slot) or {}).items() if k not in TEXT_KEYS}
            if x != y:
                diff = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k))
                errors.append("%s slot %s differs from %s in %s but variant.slots does not list it" % (rig, slot, v["of"], diff))
        for n, st in d["scenes"].items():
            if n not in base["scenes"]:
                continue
            ch = [k for k in st if k.isdigit() and int(k) not in allowed and base["scenes"][n].get(k) != st.get(k)]
            if ch:
                errors.append("%s scene %s: slot %s state differs from %s (not in variant.slots)" % (rig, n, ", ".join(ch), v["of"]))


# ----------------------------------------------------------------- main ----

DASH_RE = re.compile(r"(?<=[^\s:|=]) \u2014 (?=[^\s|/])")  # a dash between words; ": \u2014" and "| \u2014 |" are empty values
DASH_FILES = ("*.md", "data/*.json", "rigs/*.json", "web/app.js", "web/template.html", "tools/*.py", "tools/*.ipynb", "tests/*.py")


def dash_hits():
    """v0.6.2: sentence dashes in project text (fluent-korean rule: colon or comma instead).
    Code comment lines are skipped; returns ["file:line", ...]."""
    hits = []
    for pat in DASH_FILES:
        for f in sorted(glob.glob(rel(pat))):
            r = os.path.relpath(f, ROOT).replace(os.sep, "/")
            code = r.endswith((".py", ".js", ".html"))
            block = False  # inside /* ... */
            for i, ln in enumerate(readf(f).split("\n"), 1):
                s = ln.lstrip()
                if code and (block or s.startswith(("#", "//", "/*", "*", "<!--"))):
                    if "/*" in s and "*/" not in s.split("/*")[-1]:
                        block = True
                    if "*/" in s:
                        block = False
                    continue
                if DASH_RE.search(ln):
                    hits.append("%s:%d" % (r, i))
    return hits


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="compare instead of writing; exit 1 when out of date")
    a = ap.parse_args()
    errors = []
    D = load_all()
    cross_check(D, errors)
    check_tones(D, errors)
    check_lessons(D, errors)
    outputs = apply_regions(D, errors)
    outputs["11_EFFECTS_ENCYCLOPEDIA.md"] = gen_doc11(D)
    outputs["12_AMP_AND_CAB_DATABASE.md"] = gen_doc12(D)
    md_texts = {}
    for f in sorted(glob.glob(rel("*.md")) + glob.glob(rel("rigs", "*.md"))):
        r = os.path.relpath(f, ROOT).replace(os.sep, "/")
        md_texts[r] = outputs.get(r, readf(f))
    outputs["web/flexrig.user.js"] = remote_text(D, errors)
    check_models(D, outputs["web/flexrig.user.js"], errors)
    outputs["web/flexrig.meta.js"] = remote_meta(outputs["web/flexrig.user.js"])
    outputs["web/remote-demo.html"] = remote_demo_page(D, errors)
    html = build_web(D, md_texts, errors)
    if html is not None:
        outputs["web/index.html"] = html
    sw = sw_text(errors)
    if sw is not None:
        outputs["sw.js"] = sw
    stale = []
    for f, text in outputs.items():
        p = rel(f)
        cur = readf(p) if os.path.exists(p) else None
        if cur != text:
            stale.append(f)
            if not a.check:
                with open(p, "w", encoding="utf-8", newline="\n") as fh:
                    fh.write(text)
    print("# build v%s" % VERSION)
    print("- rigs %d, songs %d, checks %d, troubles %d, tutorials %d, models %d" % (
        len(D["rigs"]), len(D["songs"]), sum(len(g["items"]) for g in D["checks"]),
        sum(len(g["items"]) for g in D["troubles"]), len(D["tut"]["tutorials"]), len(D["models"])))
    print("- generated regions %d, outputs %d, %s %d" % (len(REGIONS), len(outputs), "stale" if a.check else "written", len(stale)))
    if html is not None:
        print("- web/index.html %d bytes" % len(html.encode("utf-8")))
    for f in stale:
        print("  - %s %s" % ("STALE" if a.check else "wrote", f))
    dh = dash_hits()
    if dh:
        print("- WARN sentence dash %d: %s" % (len(dh), ", ".join(dh[:8])))
    for e in errors:
        print("- ERROR: " + e)
    if errors or (a.check and stale):
        sys.exit(1)


if __name__ == "__main__":
    main()
