"""從 OP.GG（繁中）同步 TFT 陣容統計與每隻英雄的推薦裝備到 web/data/tft_opgg.js。

用法：
  python scripts/sync_opgg.py            # 預設白金以上（PLATINUM+）
  python scripts/sync_opgg.py DIAMOND+   # 指定牌位
  python scripts/sync_opgg.py PLATINUM+ page.html   # 改用已下載的頁面
"""
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
OUT = Path(__file__).resolve().parent.parent / "web" / "data" / "tft_opgg.js"
BASE = "https://op.gg/zh-tw/tft/meta-trends/comps"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

CHAMP = re.compile(r'/champion/DA_(\w+?)19\?')
ITEM = re.compile(r'/item/DA_([\w-]+?)\?[^"]*"[^>]*>(?:(?!</a>).)*?alt="([^"]+)"', re.S)


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "zh-TW"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8")


def text(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()


INAMES = {}


def items(s):
    """回傳 [(id, 中文名)]，順便記下裝備中文名"""
    out = [(i, html.unescape(n)) for i, n in ITEM.findall(s)]
    for i, n in out:
        INAMES.setdefault(i, n)
    return out


def section(t, title, ends):
    i = t.find(f">{title}<")
    if i < 0:
        return ""
    j = min([k for k in (t.find(f">{e}<", i + 1) for e in ends) if k > 0] or [len(t)])
    return t[i:j]


def parse_board(t):
    """站位：4 列 × 7 格，第一列是最前排。回傳 {英雄: 位置 p1～p28}"""
    sec = re.sub(r"<svg.*?</svg>", "", section(t, "站位", ["陣容徽章", "核心基礎裝備", "陣容神器"]), flags=re.S)
    pos, n = {}, 0
    # 空格是 <span class="shrink-0"></span>（六角形 svg 已先移除），英雄格是 tft-avatar
    for m in re.finditer(r'<span class="shrink-0"></span>|data-slot="tft-avatar".*?/champion/DA_(\w+?)19\?', sec, re.S):
        n += 1
        if m.group(1):
            pos[m.group(1)] = f"p{n}"
        if n >= 28:
            break
    return pos


def parse(article):
    t = article
    head = t[: t.find("<dl")]
    tier = re.search(r'role="img" aria-label="([^"]+)"', head)
    name = re.search(r"<h2[^>]*>.*?<a[^>]*>(.*?)</a>", head, re.S)
    strat = re.search(r'data-tft-comp-strategy="true"[^>]*>(.*?)</span>\s*<span[^>]*>(.*?)</span>', head, re.S)
    traits = [(int(c), html.unescape(n)) for c, n in re.findall(r'<span tabindex="0" aria-label="(\d+) ([^"]+)"', head)]
    units = []
    for blk in re.split(r'data-tft-frame="avatar"', head)[1:]:
        cm = CHAMP.search(blk)
        if not cm:
            continue
        units.append({"id": cm.group(1), "items": [i for i, _ in items(blk)], "lock": "unlock-icon" in blk})
    dl = t[t.find("<dl"): t.find("</dl>")]
    stats = dict((text(k), text(v)) for k, v in re.findall(r"<dt[^>]*>(.*?)</dt>\s*<dd[^>]*>(.*?)</dd>", dl, re.S))

    flex = []
    fsec = section(t, "視情況", ["站位"])
    for cid, pct in re.findall(r'/champion/DA_(\w+?)19\?.*?>([\d.]+)%<', fsec, re.S):
        if cid not in [f[0] for f in flex]:
            flex.append([cid, float(pct)])

    def pct_items(title):
        sec = section(t, title, ["核心基礎裝備", "陣容神器", "裝備優先度", "陣容徽章"])
        return [[i, n, v] for (i, n), v in zip(items(sec), re.findall(r"<span[^>]*>(?:×<!-- -->)?([\d.]+%?)</span>", sec))]

    emblems = pct_items("陣容徽章")
    comps = pct_items("核心基礎裝備")

    # 裝備優先度表：英雄｜分數｜核心｜重要｜可選｜神器｜聖光
    prio = []
    psec = t[t.find("<table", t.find("裝備優先度</h")) if "裝備優先度</h" in t else len(t):]
    psec = psec[: psec.find("</table>")]
    for row in re.findall(r'<tr data-slot="table-row"[^>]*>(.*?)</tr>', psec, re.S):
        cells = re.findall(r'<td data-slot="table-cell"[^>]*>(.*?)</td>', row, re.S)
        if len(cells) < 6:
            continue
        cm = CHAMP.search(cells[0])
        if not cm:
            continue
        col = lambda c: [[i, n, float(d)] for (i, n), d in zip(items(c), re.findall(r"<span[^>]*>([+-][\d.]+)</span>", c))]
        prio.append({"id": cm.group(1), "score": int(text(cells[1]) or 0),
                     "core": col(cells[2]), "important": col(cells[3]), "optional": col(cells[4]), "artifact": col(cells[5])})

    return {
        "id": re.search(r'data-comp-id="(\w+)"', t).group(1),
        "name": text(name.group(1)) if name else "",
        "tier": tier.group(1) if tier else "",
        "strategy": text(strat.group(1)) if strat else "",
        "difficulty": text(strat.group(2)) if strat else "",
        "traits": traits, "units": units, "board": parse_board(t),
        "avg": float(stats.get("平均排名", "0") or 0), "pick": stats.get("選擇率", ""),
        "win": stats.get("勝率", ""), "top4": stats.get("前四率", ""),
        "games": int(stats.get("場", "0").replace(",", "") or 0),
        "flex": flex, "emblems": emblems, "components": comps, "priority": prio,
    }


def main():
    args = sys.argv[1:]
    tier = args[0] if args else "PLATINUM+"
    url = f"{BASE}?tier={urllib.parse.quote(tier)}"
    page = Path(args[1]).read_text(encoding="utf-8") if len(args) > 1 else fetch(url)
    arts = re.findall(r'(<article id="tft-comp-\w+".*?</article>)', page, re.S)
    data = [parse(a) for a in arts]
    # 列表頁只展開一套的詳細資料（站位、裝備優先度、彈性英雄），其餘逐一以 deckId 抓
    if len(args) <= 1:
        for k, c in enumerate(data):
            if c["priority"] and c["board"]:
                continue
            time.sleep(1.5)
            sub = fetch(f"{url}&deckId={c['id']}")
            m = re.search(rf'(<article id="tft-comp-{c["id"]}".*?</article>)', sub, re.S)
            if m:
                data[k] = parse(m.group(1))
            print(f"  {k + 1}/{len(data)} {c['name']}：站位 {len(data[k]['board'])}、優先度 {len(data[k]['priority'])}", flush=True)
    # 名稱對照（英雄 id → OP.GG 中文名、裝備 id → 中文名）
    names = {}
    for cid, n in re.findall(r'/champion/DA_(\w+?)19\?[^"]*"[^>]*>\s*<span[^>]*aria-label="([^"]+)"', page):
        names.setdefault(cid, html.unescape(n))
    items(page)
    inames = dict(sorted(INAMES.items()))
    ver = re.search(r'version=(set\d+-v\d+)', page)
    patch = re.search(r'version=(\d+\.\d+\w?)&', page)
    out = {"source": url, "tier": tier, "synced": date.today().strftime("%Y/%m/%d"),
           "version": ver.group(1) if ver else "", "patch": patch.group(1) if patch else "",
           "comps": data, "champNames": names, "itemNames": inames}
    OUT.write_text("// 由 scripts/sync_opgg.py 自動產生，請勿手動修改\nwindow.TFT_OPGG = "
                   + json.dumps(out, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    tiers = {}
    for c in data:
        tiers[c["tier"]] = tiers.get(c["tier"], 0) + 1
    print(f"{len(data)} 套陣容 {tiers}，版本 {out['patch']}（{out['version']}）")


if __name__ == "__main__":
    main()
