"""從 tftactics.gg 同步 TFT 陣容排行與英雄資料到 web/data/tft_comps.js。

tftactics 的陣容／英雄資料直接打包在前端 main.*.chunk.js 裡，本腳本找出該檔、
擷取指定賽季的陣容（含站位、碎片、開局、替換）與英雄（費用、羈絆、解鎖條件）。

用法：
    python scripts/sync_tft.py              # 自動抓目前最新賽季
    python scripts/sync_tft.py 19           # 指定賽季
    python scripts/sync_tft.py 19 main.js   # 使用本機已下載的 main chunk
"""
import json
import re
import sys
import urllib.request
from datetime import date
from pathlib import Path

BASE = "https://tftactics.gg"
LIST_URL = f"{BASE}/tierlist/team-comps/"
OUT = Path(__file__).resolve().parent.parent / "web" / "data" / "tft_comps.js"
TIERS = {1: "S", 2: "A", 3: "B", 4: "C"}
LANG_SUFFIX = re.compile(r"_(es|pt|de|ru|fr|it|pl|cn|kr|jp|tw|vn|vi|tr|th|ch)$")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8")


def iter_objects(src):
    """逐一取出以 {"name": 開頭、可被 JSON 解析的物件。"""
    start = re.compile(r'\{"name":"')
    pos = 0
    while True:
        m = start.search(src, pos)
        if not m:
            return
        i, depth, in_str, esc, end = m.start(), 0, False, False, -1
        for j in range(i, min(len(src), i + 200000)):
            c = src[j]
            if in_str:
                if esc:
                    esc = False
                elif c == "\\":
                    esc = True
                elif c == '"':
                    in_str = False
                continue
            if c == '"':
                in_str = True
            elif c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    end = j
                    break
        if end < 0:
            pos = m.end()
            continue
        try:
            obj = json.loads(src[i:end + 1].replace("\\'", "'"))
        except ValueError:
            pos = m.end()
            continue
        yield obj
        pos = end + 1


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    want = int(args[0]) if args and args[0].isdigit() else None
    if len(args) > 1:
        src = Path(args[1]).read_text(encoding="utf-8")
    else:
        page = fetch(LIST_URL)
        chunk = re.search(r'src="(/static/js/main\.[0-9a-f]+\.chunk\.js)"', page)
        if not chunk:
            sys.exit("找不到 tftactics 的 main chunk，網站結構可能已改變")
        src = fetch(BASE + chunk.group(1))

    objs = [o for o in iter_objects(src) if isinstance(o.get("set"), list)]
    comps_all = [o for o in objs if "characters" in o and "playstyle" in o]
    if want is None:
        want = max(s for o in comps_all for s in o["set"])

    comps = []
    for o in comps_all:
        if want not in o["set"]:
            continue
        comps.append({
            "name": o["name"],
            "tier": TIERS.get(o.get("tier"), str(o.get("tier"))),
            "augment": bool(o.get("augment")),
            "emblem": bool(o.get("emblem")),
            "playstyle": o.get("playstyle", ""),
            "traits": [{"name": s["name"], "count": s["count"], "rank": s.get("rank", "")} for s in o.get("synergy", [])],
            "board": [{k: c[k] for k in ("name", "position", "items", "level") if k in c} for c in o["characters"]],
            "carousel": [{"component": x["component"], "item": x["item"]} for x in o.get("carrousel", [])],
            "early": o.get("mid", []),
            "swaps": [{"out": r["out"], "in": r["in"]} for r in o.get("replacements", [])],
        })
    order = {"S": 0, "A": 1, "B": 2, "C": 3}
    comps.sort(key=lambda c: order.get(c["tier"], 9))

    champs = {}
    for o in objs:
        if "origin" in o and "cost" in o and want in o["set"] and o["name"] not in champs:
            champs[o["name"]] = {
                "cost": o["cost"],
                "traits": (o.get("origin") or []) + [t for t in (o.get("type") or []) if t and t != "-"],
                "unlock": o.get("unlock", ""),
                "items": o.get("items", []),
            }

    # 修正來源資料的羈絆名稱誤植：場上沒有任何英雄具備該羈絆、且恰好有一個
    # 未列出的羈絆人數相同時，改成那個羈絆（例：Heartsteel 陣容被標成 7 Gu Feng）
    for c in comps:
        held = {}
        for u in c["board"]:
            for t in champs.get(u["name"], {}).get("traits", []):
                held[t] = held.get(t, 0) + 1
        listed = {t["name"] for t in c["traits"]}
        for t in c["traits"]:
            if t["name"] not in held:
                cand = [k for k, n in held.items() if k not in listed and n == t["count"]]
                if len(cand) == 1:
                    print(f"  修正 {c['name']}：{t['name']} → {cand[0]}")
                    t["name"] = cand[0]
                    listed.add(cand[0])

    data = {"set": want, "synced": date.today().strftime("%Y/%m/%d"), "source": LIST_URL,
            "comps": comps, "champions": dict(sorted(champs.items()))}
    OUT.write_text(
        "// 由 scripts/sync_tft.py 自動產生，請勿手動修改\n"
        "window.TFT_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    tiers = {}
    for c in comps:
        tiers[c["tier"]] = tiers.get(c["tier"], 0) + 1
    print(f"Set {want}：{len(comps)} 套陣容 {tiers}、{len(champs)} 位英雄 → {OUT}")


if __name__ == "__main__":
    main()
