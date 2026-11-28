#!/usr/bin/env python3
"""make_effects_doc.py v0.2.0 - writes 11_EFFECTS_ENCYCLOPEDIA.md from the project data.

Inputs (project root):
  data/flexprime_models.json        official model names + "Inspired by" (DOCUMENT VERIFIED)
  data/block_params_community.json  community parameter keys/ranges (HARDWARE TEST REQUIRED)
  rigs/*.rigdesign.json             which rigs use which block
Notes in USE_NOTES are the project's own usage advice ([추론]).

Usage: python3 make_effects_doc.py [--root PROJECT_ROOT]
"""
import argparse
import glob
import json
import os
import re

VERSION = "0.2.0"

SKIP_SECTIONS = ("AMP MODELS", "CAB MODELS", "CAB MICS", "REVALVER CABS", "IMPULSE RESPONSE", "VOCAL FX")
SKIP_KEYS = {"In-Bus", "Out-Bus"}
CATALOG_ALIAS = {
    "hybridsynth": "hybrid", "db-33organ": "db-33", "electricpiano": "electric",
    "buddabudwah": "budwah", "cverb": "c-verb", "d1distortion": "d1dist",
    "acousticsim": "acoustsim", "10freqeq": "tenfreqeq",
}

# Project usage notes ([추론]); keys are normalised model names.
USE_NOTES = {
    "graycomp": "상시 컴프의 기본값, 클린 아르페지오 균일화 (공통 프리셋 COMP-ROSS)",
    "dyniiicomp": "수치형 컴프 (Threshold·Ratio·Attack) — 6번 줄 피크 다듬기 실험(10 문서 3.3)",
    "paraeq": "PRE-LOW·ROOM-THR·ROOM-FLAT 공통 프리셋, Band1·Band4만 형식 선택, Band2·3은 Peak 고정",
    "graphiceq": "LEAD+3 (솔로 음량 +3 dB) 공통 프리셋",
    "palaceod": "부스트·OD 겸용, 리듬 드라이브 (5.0.0~)",
    "jimmyod": "투명한 OD, 리드 추가 게인 (5.0.0~)",
    "kdrive": "가벼운 크런치·부스트",
    "trifuzz": "두꺼운 퍼즈 — Muse 계열 퍼즈 근사(Fuzz Factory 모델 없음)",
    "roundfuzz": "빈티지 퍼즈, 솔로용",
    "octfuzz": "옥타브 업 퍼즈 — 옥타브 느낌이 필요한 리프",
    "tapeecho": "기본 딜레이, Sync 시 점8분음표는 3/16 표기",
    "bbddelay": "모듈레이션 딜레이, Mode는 5.1.0 추가(카탈로그에 없음)",
    "stereodoubler": "좌우 더블링 — 원곡 L/R 두 기타 대체, 모노 출력에서는 위상 주의",
    "airreverb": "기본 리버브 (Room·Hall 등 8모드)",
    "elevenreverb": "모드가 많은 리버브 (Concert Hall 등) — LEMON 현악 홀",
    "shimmer": "옥타브 잔향 패드, CPU 확인",
    "cverb": "컨볼루션 리버브 — Rig당 1개만",
    "c2chorus": "얕은 클린 코러스",
    "detune": "듀얼 디튠 — 현악 합주 같은 두께",
    "vibrato": "피치 비브라토 — annie. 로파이 흔들림",
    "airvibrato": "모양(Shape)·오프셋까지 조절되는 비브라토",
    "flanger": "Map of the Problematique 플랜징",
    "blackwah": "와우 — 위치 파라미터 이름은 덤프에 없음(16 문서 X-04)",
    "wham": "와미 (+1 Oct·Dive 등) — Auto-Engage로 페달 움직일 때만",
    "chordwham": "폴리포닉 와미 — Hysteria 코러스 피치 흔들기",
    "octaves": "옥타브 아래 (OC-2) — 베이스 리프·저음 보강",
    "octavesup": "옥타브 위 겹침",
    "droptune": "가상 다운 튜닝 (모든 줄 함께), Refined/Legacy는 5.0.1~",
    "smartharm": "키·스케일 기반 화음 — 2성부 선율",
    "hybridsynth": "기타 → 신스, 아르페지에이터(4.0.0~) — LEMON 현악 패드, MOTP 아르페지오",
    "killseq": "리듬 게이트 + 피치 모듈레이션(Toggle +12 등) — MOTP 옥타브 토글",
    "splicer": "리듬 슬라이스 효과",
    "autoswell": "자동 볼륨 스웰 — 바이올린처럼 어택 제거 (LEMON B1)",
    "hold": "프리즈 — 화음을 붙잡아 패드처럼",
    "volume": "볼륨 페달 블록 — Engage Tuner when Vol. is at 0% 설정 주의",
    "feedback": "앰프 피드백 흉내 (Unity·4th·5th·Octave)",
    "gate": "노이즈 게이트",
}


def norm(s):
    return re.sub(r"[^a-z0-9+\-]+", "", str(s).lower())


def short_params(block):
    out = []
    for p in block.get("params", []):
        k = p["key"]
        if k in SKIP_KEYS or k.endswith("_Synced"):
            continue
        if "options" in p:
            opts = p["options"]
            out.append("%s(%s)" % (k, "·".join(opts[:4]) + ("·…" if len(opts) > 4 else "")))
        elif "min" in p:
            out.append("%s %g~%g" % (k, p["min"], p["max"]))
        else:
            out.append(k)
        if len(out) >= 6:
            out.append("…")
            break
    return ", ".join(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    a = ap.parse_args()
    models = json.load(open(os.path.join(a.root, "data", "flexprime_models.json"), encoding="utf-8"))
    params = json.load(open(os.path.join(a.root, "data", "block_params_community.json"), encoding="utf-8"))
    catalog = {norm(b["block"]): b for b in params["blocks"]}
    for off, cat in CATALOG_ALIAS.items():
        if cat in catalog:
            catalog.setdefault(off, catalog[cat])
    used = {}
    for f in sorted(glob.glob(os.path.join(a.root, "rigs", "*.rigdesign.json"))):
        d = json.load(open(f, encoding="utf-8"))
        for b in d.get("blocks", []):
            used.setdefault(norm(b["block"]), set()).add(d.get("rig"))

    sections = {}
    for m in models["models"]:
        sec = m["section"]
        if any(s in sec for s in SKIP_SECTIONS):
            continue
        sections.setdefault(sec, []).append(m)

    lines = [
        "# 11_EFFECTS_ENCYCLOPEDIA — 이펙트 사전 (v%s)" % VERSION,
        "",
        "- 문서 버전: v%s (2026-11-28), `tools/make_effects_doc.py`로 생성 — 손으로 고치지 말고 스크립트를 고친 뒤 다시 생성" % VERSION,
        "- 모델 이름·Inspired by: 공식 모델 페이지 [공식 S07] — Flex Prime에 모두 있는지는 [실기확인]",
        "- 주요 파라미터: 커뮤니티 덤프(Core 기준) 내부 키 [커뮤니티 S12] — 화면 라벨과 다를 수 있음 [실기확인]",
        "- 쓰는 곳: rigs/*.rigdesign.json에서 자동 집계, 메모: 프로젝트 사용 조언 [추론]",
        "- 앰프·캐비닛·마이크·IR 목록은 data/flexprime_models.json 참조 (12 문서 예정)",
        "",
    ]
    total = 0
    for sec, items in sections.items():
        lines += ["## %s" % sec.strip(), "", "| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |", "|---|---|---|---|---|"]
        for m in items:
            total += 1
            k = norm(m["name"])
            spec = catalog.get(k)
            insp = (m.get("inspiredBy") or "—").replace("|", "/")
            insp = re.sub(r"\s+", " ", insp)
            ps = short_params(spec) if spec else "카탈로그 없음"
            use = ", ".join(sorted(used.get(k, []))) or ""
            note = USE_NOTES.get(k, "")
            fw = " (fw %s)" % m["addedInFirmware"] if m.get("addedInFirmware") else ""
            lines.append("| %s%s | %s | %s | %s | %s |" % (m["name"], fw, insp, ps.replace("|", "/"), use, note))
        lines.append("")
    lines.insert(7, "- 수록 모델: %d개 (이펙트 분류만)" % total)
    out = os.path.join(a.root, "11_EFFECTS_ENCYCLOPEDIA.md")
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines).rstrip() + "\n")
    print("wrote", out, total, "models")


if __name__ == "__main__":
    main()
