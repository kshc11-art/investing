#!/usr/bin/env python3
"""attach_params.py v0.1.0 - Attach parameter specs parsed from headrush-core-toolkit block-catalog.md (MIT)
to data/flexprime_models.json, and also write data/block_params_community.json.

Usage: python3 -I attach_params.py <block-catalog.md> <models_json_inout> <out_params_json>
"""
import json
import re
import sys

cat_path, models_path, out_params = sys.argv[1], sys.argv[2], sys.argv[3]
text = open(cat_path, encoding="utf-8").read()

blocks = {}
cur = None
group = None
for line in text.splitlines():
    if line.startswith("## "):
        group = line[3:].strip()
        continue
    if line.startswith("### "):
        cur = {"block": line[4:].strip(), "group": group, "params": []}
        blocks[cur["block"]] = cur
        continue
    if cur is None:
        continue
    m = re.match(r"- objectPath: `([^`]+)`", line)
    if m:
        cur["objectPath"] = m.group(1)
        continue
    m = re.match(r"- `([^`]+)`: (\w+)(?: ([-\d.]+)\.\.([-\d.]+))?(?: step ([\d.]+))?(?: options: (.*))?$", line)
    if m:
        p = {"key": m.group(1), "type": m.group(2)}
        if m.group(3) is not None:
            p["min"] = float(m.group(3)) if "." in m.group(3) else int(m.group(3))
            p["max"] = float(m.group(4)) if "." in m.group(4) else int(m.group(4))
        if m.group(5):
            p["step"] = float(m.group(5))
        if m.group(6):
            p["options"] = [o.strip() for o in m.group(6).split(",")]
        cur["params"].append(p)


def norm(s):
    return re.sub(r"[^a-z0-9]+", "", s.lower())


bnorm = {norm(k): v for k, v in blocks.items()}
data = json.load(open(models_path, encoding="utf-8"))
hit = 0
for item in data["models"]:
    b = bnorm.get(norm(item["name"]))
    if b and b["params"]:
        hit += 1
        spec = item.setdefault("paramSpec", {"source": "community-device-dump", "verifiedOnFlexPrime": False})
        spec["params"] = b["params"]
        spec["objectPath"] = b.get("objectPath")
data["paramSpecWithRanges"] = hit
json.dump(data, open(models_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

out = {
    "schema": "flexprime-block-params/0.1.0",
    "source": "https://github.com/venyavekk-dev/headrush-core-toolkit (MIT License, Copyright (c) 2026 venyavekk) skill/headrush-core/references/block-catalog.md",
    "status": "HARDWARE TEST REQUIRED - dumped from HeadRush Core local API; keys are internal names, on-screen labels may differ",
    "blockCount": len(blocks),
    "blocks": list(blocks.values()),
}
json.dump(out, open(out_params, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("catalog blocks:", len(blocks), "models with ranged params:", hit)
