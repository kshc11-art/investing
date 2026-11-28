#!/usr/bin/env python3
"""make_web_manual.py v0.2.0 - builds web/index.html, the phone manual.

The page is one self-contained HTML file. Data comes from the project:
  rigs/*.rigdesign.json                  blocks, scenes, expression, tempo
  04, 16, 18, 19, 20, 25 *.md            checklist rows (E-, X-, N-, S-, M-, H-)
  24_TROUBLESHOOTING.md                  symptom tables
SONGS and QUICK below hold the short Korean notes shown on the page.

Usage: python3 make_web_manual.py [--root PROJECT_ROOT]
"""
import argparse
import glob
import json
import os
import re

VERSION = "0.2.0"

SONGS = {
    "LEMON": {"id": "lemon", "title": "Lemon", "artist": "米津玄師", "tempo": "87 BPM 고정", "tuning": "표준",
              "role": "메인·리드 + 현악 (Bank B)",
              "levels": {"A1 VERSE": 0, "A2 CHORUS": 1, "A3 SOFT": -1, "B1 STR-LINE": 0, "B2 STR-PAD": -1, "B3 GTR-CLEAN": 0},
              "cues": ["곡 시작 전 볼륨 페달을 토 쪽으로 (힐이면 무음)",
                       "Global Settings > Expression Pedal > Engage Tuner when Vol. is at 0% = Off",
                       "B1 바이올린 선율: 넥 싱글, 약한 피킹, 레가토", "B2 현악 패드: 고음 줄 3~4음 짧은 보이싱, 화음 바꿀 때 확실히 끊기",
                       "B3 = A1과 같은 기타 클린 (Bank B에서 바로 복귀)", "CPU가 높으면 (안전 여유 85 %) STR-HALL부터 삭제"],
              "doc": "19 문서 1장"},
    "LEMON-DT": {"id": "lemon-dt", "title": "Lemon (반음 내림)", "artist": "米津玄師", "tempo": "87 BPM 고정",
                 "tuning": "가상 반음 내림 (Drop Tune Down 1)", "role": "메인·리드 + 현악 (Bank B)",
                 "levels": {"A1 VERSE": 0, "A2 CHORUS": 1, "A3 SOFT": -1, "B1 STR-LINE": 0, "B2 STR-PAD": -1, "B3 GTR-CLEAN": 0},
                 "cues": ["C장조 코드 모양으로 연주 → B장조 소리", "곡 시작 전 볼륨 페달을 토 쪽으로 (힐이면 무음)",
                          "Global Settings > Expression Pedal > Engage Tuner when Vol. is at 0% = Off",
                          "현악 Scene은 신스가 변환된 음을 추적 → 현악 맡는 날은 LEMON 권장",
                          "Drop Tune 지연이 거슬리면 표준 LEMON으로", "CPU가 높으면 (안전 여유 85 %) STR-HALL부터 삭제"], "doc": "19 문서 1장"},
    "YOU": {"id": "you", "title": "YOU", "artist": "Lacuna", "tempo": "BPM 확인 필요 (Fixed)", "tuning": "표준 (확인 필요)",
            "role": "메인·리드", "levels": {"A1 CLEAN": 0, "A2 DRIVE": 0, "A3 LEAD": 3, "B1 AMBI": 0},
            "cues": ["A3 LEAD = 솔로 (+3 dB)", "페달: 리버브 15→40 + 딜레이 18→30 (엔딩 공간)", "BPM·키를 확인하면 Rig Tempo에 입력"],
            "doc": "19 문서 2장"},
    "ANNIE": {"id": "annie", "title": "annie.", "artist": "wave to earth", "tempo": "BPM 확인 필요 (Fixed)",
              "tuning": "표준 (확인 필요)", "role": "메인·리드", "levels": {"A1 MAIN": 0, "A2 BIG": 1, "A3 DREAM": 0},
              "cues": ["넥 싱글코일 클린", "페달: 비브라토 깊이 25 → 60 %", "A3 DREAM = 옥타브 겹침"], "doc": "19 문서 3장"},
    "ASSASSIN": {"id": "assassin", "title": "Assassin", "artist": "Muse", "tempo": "125 BPM 고정", "tuning": "Drop D (줄을 실제로 내림)",
                 "role": "메인·리드", "levels": {"A1 RIFF": 0, "A2 CHORUS": 0, "A3 SOLO": 3},
                 "cues": ["페달 A = 와미 +1옥타브 (움직일 때만 켜짐)", "A3 SOLO = 퍼즈 + 딜레이 3/16", "PRE-LOW 68 Hz (Drop D)"],
                 "doc": "19 문서 4장"},
    "HYSTERIA": {"id": "hysteria", "title": "Hysteria", "artist": "Muse", "tempo": "94 BPM (딜레이 638 ms)", "tuning": "표준",
                 "role": "메인·리드", "levels": {},
                 "cues": ["페달 A = Chord Wham (코러스 파워코드 피치 흔들기)", "Bank B는 혼자 연습용 (B1 베이스 리프)",
                          "Bank B 들어가기: FS2 길게"], "doc": "19 문서 5장, rigs/HYSTERIA.md"},
    "MOTP": {"id": "motp", "title": "Map of the Problematique", "artist": "Muse", "tempo": "125 BPM 고정",
             "tuning": "Drop C (탭 기준) — 20 문서 6장에서 선택", "role": "특별 보고서",
             "levels": {"A1 SYNTH-ARP": 0, "A2 OCT-SEQ": 0, "A3 RIFF": 1, "B1 FUZZ-SYNTH": 0},
             "cues": ["A1 신스 아르페지오: 화음을 잡고 유지", "A2 옥타브 토글: 파워코드를 박자에 맞춰", "B1 = 신스 → 퍼즈",
                      "동기·패턴 동작은 실기 확인 (M-02, M-03)"], "doc": "20 문서"},
    "MASTER-D": {"id": "master-d", "title": "Master Rig D", "artist": "범용 합주", "tempo": "탭 템포 (Current)", "tuning": "표준",
                 "role": "처음 맞추는 곡·잼", "levels": {"A1 CLEAN": 0, "A2 CRUNCH": 0, "A3 LEAD": 3, "B1 AMBIENT": 0, "B2 FUZZ": 0, "B3 HIGH GAIN": 0},
                 "cues": ["페달 A 와우 / B 와미 — 토 스위치로 선택", "탭 템포: FS3 길게 → 튜너 화면 FS2 탭 → FS3",
                          "B3 HIGH GAIN = 앰프 B (82 LEAD 800)"], "doc": "14 문서"},
}
ORDER = ["LEMON", "LEMON-DT", "YOU", "ANNIE", "ASSASSIN", "HYSTERIA", "MOTP", "MASTER-D"]

QUICK = [
    {"t": "Global Settings 필수", "s": ["General > Footswitch Function = On Release", "General > Assign Looper Footswitch = Bank A/B (FS2 길게)",
                                       "General > Assign Tuner Footswitch = Tuner (FS3 길게)", "General > Auto Assign Footswitches = Off",
                                       "General > Add Cab with Amp = Off", "Expression Pedal > Engage Tuner when Vol. is at 0% = Off",
                                       "Info 탭에서 펌웨어 버전 확인"]},
    {"t": "THR-II", "s": ["Auto Power Off 해제: USER MEMORY 1·2·4 동시 길게", "Extended Stereo: TAP/TUNER 3초 이상 (헤드폰 꽂으면 꺼짐)",
                          "기타 입력(방식 C)은 Classic 모드 FLAT", "펌웨어 확인·업데이트는 PC용 THR Remote"]},
    {"t": "방식 A 레벨 맞추기", "s": ["THR AUDIO·GUITAR 최소, Flex Main 9시", "연주하며 THR AUDIO를 12시까지", "이후 음량은 Flex Main으로",
                                    "거친 찌그러짐이면 Flex Main ↓, THR AUDIO ↑"]},
    {"t": "풋스위치 바로가기", "s": ["모드 바꾸기: FS1 길게 → FS1 Stomp / FS2 Rig / FS2 길게 Setlist", "드럼머신: FS1 길게 → FS3 → FS2",
                                    "Practice Tool: FS1 길게 → FS3 → FS2 길게", "튜너: FS3 길게, 튜너 화면에서 FS2 = 탭 템포(Current Rig만, 곡별 Rig는 Fixed), FS3 = 나가기",
                                    "곡 넘기기(Setlist·Stomp): FS1+FS2 이전, FS2+FS3 다음"]},
    {"t": "자주 쓰는 MIDI CC", "s": ["CC#21~26 Scene 1~6", "CC#20 Bank A/B", "CC#64 탭 템포", "CC#92 튜너", "CC#91 루퍼"]},
]


def read(root, name):
    return open(os.path.join(root, name), encoding="utf-8").read()


def checklists(root):
    groups = []
    spec = [("04_GUITAR_SETUP_AND_DIAGNOSTICS.md", "6번 줄 진단", r"E\d{2}"),
            ("25_VALIDATION_REPORT.md", "실기 확인", r"H-\d{2}"),
            ("19_SONG_TONE_LIBRARY.md", "곡 Rig 확인", r"S-\d{2}"),
            ("16_EXPRESSION_PEDAL.md", "익스프레션", r"X-\d{2}"),
            ("18_NAM_CLONE_IR.md", "NAM·IR", r"N-\d{2}"),
            ("20_MAP_OF_THE_PROBLEMATIQUE.md", "MotP", r"M-\d{2}")]
    for fn, label, pat in spec:
        items = []
        for line in read(root, fn).splitlines():
            m = re.match(r"^\| (%s) \| ([^|]+) \|(?: ([^|]+) \|)?" % pat, line)
            if m:
                extra = (m.group(3) or "").strip()
                if extra in ("HARDWARE TEST REQUIRED",) or re.fullmatch(r"[\d·\s,~\-]+(문서)?", extra):
                    extra = ""
                items.append({"id": m.group(1), "t": m.group(2).strip(), "x": extra})
        groups.append({"g": label, "doc": fn[:2], "items": items})
    return groups


def troubles(root):
    rows, sec = [], ""
    for line in read(root, "24_TROUBLESHOOTING.md").splitlines():
        if line.startswith("## "):
            sec = re.sub(r"^## \d+\.\s*", "", line).strip()
        m = re.match(r"^\| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$", line)
        if m and m.group(1).strip() not in ("증상",) and not m.group(1).startswith("---"):
            rows.append({"sec": sec, "p": m.group(1).strip(), "c": m.group(2).strip(), "f": m.group(3).strip()})
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    a = ap.parse_args()
    rigs = {}
    for f in glob.glob(os.path.join(a.root, "rigs", "*.rigdesign.json")):
        d = json.load(open(f, encoding="utf-8"))
        rigs[d["rig"]] = {k: d.get(k) for k in ("rig", "tempo", "tuning", "blocks", "scenes", "expression")}
    songs = []
    for key in ORDER:
        if key in rigs:
            s = dict(SONGS[key]); s["rig"] = rigs[key]; songs.append(s)
    data = {"version": VERSION, "songs": songs, "quick": QUICK, "checks": checklists(a.root), "trouble": troubles(a.root)}
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    tpl = read(a.root, os.path.join("web", "template.html"))
    assert "/*DATA*/" in tpl
    out = tpl.replace("/*DATA*/", blob).replace("{{VERSION}}", VERSION)
    with open(os.path.join(a.root, "web", "index.html"), "w", encoding="utf-8") as f:
        f.write(out)
    print("wrote web/index.html", len(out.encode("utf-8")), "bytes,", len(songs), "rigs,",
          sum(len(g["items"]) for g in data["checks"]), "checks,", len(data["trouble"]), "trouble rows")


if __name__ == "__main__":
    main()
