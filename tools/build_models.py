#!/usr/bin/env python3
"""build_models.py v0.1.1 - Build data/flexprime_models.json from the official HeadRush model page (HTML)
and, where a name matches, attach parameter specs from the MIT-licensed
headrush-core-toolkit device dump (Core firmware; not verified on Flex Prime).

Usage: python3 -I build_models.py <official_html> <toolkit_models_json> <out_json>
"""
import html
import json
import re
import sys

# Models added by firmware, from the official release notes (08 문서, S03 = 5.1.0 notes incl. 5.0.x,
# S04 = 4.1.0 notes, S05 = 4.0.0 notes). Applied to every matching model so a rig can report the
# minimum firmware it needs. C-Verb (4.1.0) is not on the Prime model page, so it is not listed here.
FW_ADDED = {
    "90 ACM 900": ("5.1.0", "S03 5.1.0"), "Graphic Bass EQ": ("5.1.0", "S03 5.1.0"),
    "25 ON-1 Clean": ("5.0.0", "S03 5.0.0"), "25 ON-1 Crunch": ("5.0.0", "S03 5.0.0"), "25 ON-1 Lead": ("5.0.0", "S03 5.0.0"),
    "Jimmy OD": ("5.0.0", "S03 5.0.0"), "Palace OD": ("5.0.0", "S03 5.0.0"), "Up Tune": ("5.0.0", "S03 5.0.0"),
    "Multi Delay": ("4.1.0", "S04 4.1.0"), "Grain Delay": ("4.1.0", "S04 4.1.0"),
    "Kill Seq": ("4.0.0", "S05 4.0.0"), "Splicer": ("4.0.0", "S05 4.0.0"), "Spring Guru": ("4.0.0", "S05 4.0.0"),
}


def annotate_fw(models):
    """Set addedInFirmware/firmwareSource from FW_ADDED; returns the names that were not found."""
    seen = set()
    for m in models:
        if m["name"] in FW_ADDED:
            m["addedInFirmware"], m["firmwareSource"] = FW_ADDED[m["name"]]
            seen.add(m["name"])
    return sorted(set(FW_ADDED) - seen)


src_html, toolkit_json, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
page = open(src_html, encoding="utf-8", errors="replace").read()

# Section titles and items appear in document order inside the models grid.
token_re = re.compile(
    r'<h3 class="model-title">(?P<title>[^<]+)</h3>'
    r'|<div\s+class="model-item grid-item (?P<cls>[a-z0-9\- ]+?) col-12[^"]*">\s*'
    r'(?:<img[^>]*>\s*)?<h6>(?P<name>[^<]+)</h6>\s*<h7>(?P<insp>.*?)</h7>',
    re.S,
)

models = []
section = None
for m in token_re.finditer(page):
    if m.group("title"):
        section = html.unescape(m.group("title")).strip()
        continue
    name = html.unescape(m.group("name")).strip()
    insp = html.unescape(re.sub(r"<br\s*/?>", " ", m.group("insp"))).strip()
    insp = re.sub(r"^Inspired by\s*", "", insp).strip()
    models.append({
        "section": section,
        "categoryClass": m.group("cls").strip(),
        "name": name,
        "inspiredBy": insp or None,
    })

# Section header counts, e.g. "HEADRUSH AMP MODELS (53)"
section_counts = {}
for t in re.findall(r'<h3 class="model-title">([^<]+)</h3>', page):
    t = html.unescape(t).strip()
    mm = re.search(r"\((\d+)\)\s*$", t)
    section_counts[t] = int(mm.group(1)) if mm else None

tk = json.load(open(toolkit_json, encoding="utf-8"))
blocks = {}
for b in tk.get("deviceBlocks", []):
    blocks[b["deviceName"].strip().lower()] = b


def norm(s):
    return re.sub(r"[^a-z0-9]+", "", s.lower())


blocks_norm = {norm(k): v for k, v in blocks.items()}

matched = 0
for item in models:
    b = blocks.get(item["name"].lower()) or blocks_norm.get(norm(item["name"]))
    if b:
        matched += 1
        item["paramSpec"] = {
            "source": "community-device-dump",
            "deviceName": b.get("deviceName"),
            "objectPath": b.get("objectPath"),
            "options": b.get("options"),
            "params": b.get("params") or b.get("parameters"),
            "verifiedOnFlexPrime": False,
        }

# Official additions announced in firmware 5.1.0 release notes (not on the page snapshot).
fw_additions = [
    {"section": "REVALVER AMP MODELS (fw 5.1.0 addition)", "categoryClass": "revalver-amp-models",
     "name": "90 ACM 900", "inspiredBy": None, "addedInFirmware": "5.1.0",
     "note": "Official 5.1.0 release notes; inspired-by not stated in notes"},
    {"section": "EQ (fw 5.1.0 addition)", "categoryClass": "eq",
     "name": "Graphic Bass EQ", "inspiredBy": None, "addedInFirmware": "5.1.0",
     "note": "Official 5.1.0 release notes"},
]
existing = {norm(m["name"]) for m in models}
for a in fw_additions:
    if norm(a["name"]) not in existing:
        models.append(a)
missing_fw = annotate_fw(models)
if missing_fw:
    print("WARNING: FW_ADDED names not on the page:", missing_fw)

out = {
    "schema": "flexprime-models/0.1.0",
    "generated": "2026-11-28",
    "sources": {
        "officialModelList": "https://imb-web-headrush.s3.amazonaws.com/products/prime/index.html (HeadRush Prime model page; Flex Prime FAQ states the same DSP power as Prime/Core and no vocal FX, model-by-model availability on Flex Prime is not stated)",
        "paramSpec": "https://github.com/venyavekk-dev/headrush-core-toolkit (MIT) references/models.json deviceBlocks, dumped from a HeadRush Core; not verified on Flex Prime",
        "firmwareAdditions": "HeadRush Flex Prime firmware 5.1.0 release notes",
    },
    "status": {
        "names_and_inspiredBy": "DOCUMENT VERIFIED (official page snapshot 2026-11-28)",
        "flexPrimeAvailability": "HARDWARE TEST REQUIRED (vocal FX excluded on Flex Prime per FAQ)",
        "paramSpec": "HARDWARE TEST REQUIRED (community dump from Core)",
    },
    "sectionCounts": section_counts,
    "modelCount": len(models),
    "paramSpecMatched": matched,
    "models": models,
}
json.dump(out, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("sections:", len(section_counts), "models:", len(models), "matched:", matched)
for k, v in section_counts.items():
    got = sum(1 for m in models if m["section"] == k)
    print(f"  {k}: header={v} parsed={got}")
