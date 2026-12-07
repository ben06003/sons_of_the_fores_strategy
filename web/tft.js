(function () {
  "use strict";

  const G = window.TFT_GUIDE;
  const D = window.TFT_DATA;
  const root = document.getElementById("guide");
  const toc = document.getElementById("toc");

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const champ = (n) => D.champions[n] || { cost: 0, traits: [], unlock: "" };
  const zh = (n) => G.zh[n] || n;
  const tz = (t) => G.traitZh[t] || t;
  const iz = (i) => G.itemZh[i] || i;
  // 依字典把英文詞換成中文：長的先換，換過的不再處理
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const compile = (pairs) => pairs.filter(([k, v]) => k !== v).sort((a, b) => b[0].length - a[0].length)
    .map(([k, v]) => [new RegExp(`(?<![A-Za-z])${reEsc(k)}(?![A-Za-z])`, "g"), v]);
  const swapWords = (dict, s) => {
    const keep = [];
    let out = String(s ?? "");
    for (const [re, v] of dict) out = out.replace(re, () => { keep.push(v); return `\u0002${keep.length - 1}\u0002`; });
    return out.replace(/\u0002(\d+)\u0002/g, (_, i) => keep[i]);
  };

  // 陣容中文名：強化符文陣容用意譯，其餘換成羈絆譯名
  const CZ = compile([...Object.entries(G.compWord), ...Object.entries(G.traitZh)]);
  const cz = (name) => G.compZh[name] ||
    swapWords(CZ, name).replace(/([一-鿿]) (?=[一-鿿])/g, "$1");

  // 內文英文術語 → 中文（陣容名、裝備、羈絆、簡寫）
  const DICT = compile([
    ...D.comps.map((c) => [c.name, cz(c.name)]),
    ...Object.entries(G.itemZh), ...Object.entries(G.traitZh), ...Object.entries(G.terms),
    ...Object.entries(G.compWord),
  ]);
  // 換完後去掉中文詞之間多餘的空白
  const tr = (s) => swapWords(DICT, s).replace(/([一-鿿]) (?=[一-鿿])/g, "$1");
  // 給 title 屬性用的純文字
  const plain = (s) => tr(String(s ?? "").replace(/\{\{([^}]+)\}\}/g, (_, n) => zh(n))).replace(/<\/?b>/g, "");

  // 英雄名片：費用顏色＋中文名（滑鼠移上可看英文名與羈絆）
  const chip = (n, opt = {}) => {
    const c = champ(n);
    const star = opt.level === 3 ? `<i class="star">★★★</i>` : "";
    const lock = c.unlock ? `<i class="lock" title="解鎖英雄：${esc(plain(G.unlock[n] || c.unlock))}">解鎖</i>` : "";
    return `<span class="ch cost-${c.cost}" title="${esc(n)}｜${c.cost} 費｜${esc(c.traits.map(tz).join("・"))}">${esc(zh(n))}${star}${lock}</span>`;
  };
  // 文字：<b> 可用、{{English}} 轉英雄名片、英文術語轉中文
  const rich = (s) => {
    const chips = [];
    const t = tr(String(s ?? "").replace(/\{\{([^}]+)\}\}/g, (_, n) => { chips.push(chip(n)); return `\u0001${chips.length - 1}\u0001`; }));
    return esc(t)
      .replace(/&lt;(\/?)(b|code)&gt;/g, "<$1$2>")
      .replace(/\u0001(\d+)\u0001/g, (_, i) => chips[i]);
  };
  const list = (arr) => `<ul>${(arr || []).map((x) => `<li>${rich(x)}</li>`).join("")}</ul>`;

  const TANK = new Set(["Gargoyle Stoneplate", "Warmog's Armor", "Sunfire Cape", "Spirit Visage"]);
  const isTank = (u) => (u.items || []).some((i) => TANK.has(i));
  const carries = (c) => c.board.filter((u) => u.items && u.items.length && !isTank(u));
  const tanks = (c) => c.board.filter(isTank);
  const items = (arr) => (arr || []).map((i) => `<span class="it" title="${esc(i)}">${esc(iz(i))}</span>`).join("");
  const PLAY = (p) => {
    const m = /Slow Roll \((\d+)\)/.exec(p);
    if (m) return `${m[1]} 級慢 D`;
    return { "Fast 8": "速 8", Standard: "標準營運" }[p] || p;
  };

  const meta = (c) => G.comps[c.name] || { zh: "", tips: [] };
  const routeOf = (name) => G.routes.filter((r) => r.comps.includes(name));
  const compLink = (name) => {
    const c = D.comps.find((x) => x.name === name);
    return c ? `<a class="clink" href="#c-${slug(name)}"><b class="tier t-${c.tier}">${c.tier}</b>${esc(cz(name))}</a>` : esc(cz(name));
  };

  // 六角棋盤：p1～p7 前排，p22～p28 後排；units 為 [{name, pos, items(中文), role, level}]
  const hexBoard = (units) => {
    const at = {};
    units.forEach((u) => { at[u.pos] = u; });
    let rows = "";
    for (let r = 0; r < 4; r++) {
      let cells = "";
      for (let k = 1; k <= 7; k++) {
        const u = at[r * 7 + k];
        if (!u) { cells += `<div class="hex"></div>`; continue; }
        const cc = champ(u.name);
        cells += `<div class="hex on cost-${cc.cost}" title="${esc(zh(u.name))}${u.items.length ? "｜" + esc(u.items.join("、")) : ""}">
          <span>${esc(zh(u.name)).slice(0, 4)}</span>${u.level === 3 ? `<i>★3</i>` : ""}${u.role ? `<em>${u.role}</em>` : ""}</div>`;
      }
      rows += `<div class="hrow${r % 2 ? " odd" : ""}">${cells}</div>`;
    }
    return `<div class="hboard"><div class="hlab">▲ 前排（靠敵方）</div>${rows}<div class="hlab">▼ 後排</div></div>`;
  };
  const board = (c) => hexBoard(c.board.map((u) => ({
    name: u.name, pos: Number(String(u.position).replace(/\D/g, "")), items: (u.items || []).map(iz),
    role: isTank(u) ? "坦" : (u.items && u.items.length ? "C" : ""), level: u.level,
  })));

  // OP.GG 數據：英雄 id／裝備 id 對照與推薦裝備
  const O = window.TFT_OPGG;
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
  const CKEY = Object.fromEntries(Object.keys(D.champions).map((k) => [norm(k), k]));
  const ck = (id) => CKEY[norm(id)] || id;
  const IKEY = Object.fromEntries(Object.keys(G.itemZh).map((k) => [norm(k), k]));
  // 裝備名：本站對照表有的用本站譯名，其餘用 OP.GG 的繁中名
  const oiName = (id) => {
    const en = IKEY[norm(String(id).replace(/^Component_/, ""))];
    return en ? G.itemZh[en] : ((O && O.itemNames[id]) || id);
  };
  const TANK_IDS = new Set(["GargoyleStoneplate", "WarmogsArmor", "SunfireCape", "SpiritVisage", "Crownguard", "BrambleVest", "DragonsClaw", "ProtectorsVow", "Evenshroud", "Redemption"]);
  const oit = ([id, , d], cls = "") => `<span class="it${cls}" title="${esc(oiName(id))}${d !== undefined ? `｜名次差 ${d > 0 ? "+" : ""}${d}` : ""}">${esc(oiName(id))}${d !== undefined ? `<small class="${d > 0 ? "up" : d < 0 ? "down" : ""}">${d > 0 ? "+" : ""}${d}</small>` : ""}</span>`;
  const isEmblem = (id) => /_Emblem$/.test(id);
  const isArtifact = (id) => /^Artifact_/.test(id);

  // 每隻英雄的推薦裝備：彙整所有 OP.GG 陣容（依場數加權；核心 1、重要 0.6、可選 0.3、陣容標配 1）
  const champItems = {};
  if (O) {
    O.comps.forEach((c) => {
      const w = Math.sqrt(c.games || 1);
      const bump = (key, kind, id, v) => {
        const e = champItems[key] = champItems[key] || { items: {}, emblem: {}, artifact: {}, comps: [] };
        const bag = isArtifact(id) ? e.artifact : isEmblem(id) ? e.emblem : e.items;
        bag[id] = (bag[id] || 0) + v;
      };
      c.units.forEach((u) => u.items.forEach((id) => bump(ck(u.id), "unit", id, w)));
      c.priority.forEach((p) => {
        const key = ck(p.id);
        [["core", 1], ["important", 0.6], ["optional", 0.3], ["artifact", 0.5]].forEach(([k, f]) => p[k].forEach(([id, , d]) => bump(key, k, id, w * f * (1 + Math.max(-0.5, Math.min(0.5, d || 0))))));
        if (p.score >= 30) champItems[key].comps.push(c);
      });
    });
  }
  const top = (bag, n) => Object.entries(bag || {}).sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => id);
  const itemsOf = (ids) => ids.map((id) => `<span class="it" title="${esc(oiName(id))}">${esc(oiName(id))}</span>`).join("");
  // 某隊伍中某英雄的推薦裝：找成員重疊最多、且該英雄有裝備優先度的 OP.GG 陣容
  const recFor = (name, team) => {
    if (!O) return null;
    const set = new Set(team);
    let best = null;
    O.comps.forEach((c) => {
      const p = c.priority.find((x) => ck(x.id) === name);
      if (!p) return;
      const overlap = c.units.filter((u) => set.has(ck(u.id))).length;
      const s = overlap * 1e6 + (c.games || 0);
      if (!best || s > best.s) best = { s, c, p };
    });
    if (best) {
      const ids = [...best.p.core, ...best.p.important, ...best.p.optional].map((x) => x[0]).filter((id) => !isEmblem(id) && !isArtifact(id));
      if (ids.length) return { ids: ids.slice(0, 3), alt: ids.slice(3, 5), comp: best.c, score: best.p.score };
    }
    const e = champItems[name];
    return e ? { ids: top(e.items, 3), alt: [], comp: null, score: 0 } : null;
  };
  const recRows = (team, must) => {
    const rows = team.map((n) => [n, recFor(n, team)]).filter(([n, r]) => r && r.ids.length && (must.includes(n) || r.score >= 30));
    return rows.length ? `<table class="items-tbl strat-tbl rec-tbl"><tbody>${rows.map(([n, r]) => `<tr><td>${chip(n)}</td><td>${itemsOf(r.ids)}${r.alt.length ? `<small class="lead">　也可：${r.alt.map(oiName).map(esc).join("、")}</small>` : ""}${r.comp ? `<small class="lead src">（OP.GG「${esc(r.comp.name)}」）</small>` : ""}</td></tr>`).join("")}</tbody></table>` : "";
  };

  const swapText = (s) => {
    const ins = s.in.map((n) => chip(n)).join("");
    if (!s.out.length) return `<span class="lead">升級／有空位加入：</span>${ins}`;
    const outs = s.out.map((n) => (D.champions[n] ? chip(n) : `<span class="ch">${esc(n.replace(/^lvl (\d+)$/, "$1 級時"))}</span>`)).join("");
    return `${outs}<span class="arrow">→</span>${ins}`;
  };

  const compCard = (c) => {
    const m = meta(c);
    const tags = [`<span class="tag">${esc(PLAY(c.playstyle))}</span>`];
    if (c.augment) tags.push(`<span class="tag aug">需強化符文</span>`);
    const routes = routeOf(c.name);
    return `
    <section class="phase comp" id="c-${slug(c.name)}">
      <header><b><span class="tier t-${c.tier}">${c.tier}</span>${esc(cz(c.name))}</b><span>${esc(tr(m.zh.split("・")[0]))}　${tags.join("")}<small class="en" title="TFTactics 原名">${esc(c.name)}</small></span></header>
      <div class="pbody comp-body">
        ${board(c)}
        <div class="comp-info">
          <table class="items-tbl strat-tbl"><tbody>
            <tr><td>主 C</td><td>${carries(c).map((u) => `<div class="carry">${chip(u.name, u)}${items(u.items)}</div>`).join("") || "—"}</td></tr>
            <tr><td>主坦</td><td>${tanks(c).map((u) => `<div class="carry">${chip(u.name, u)}${items(u.items)}</div>`).join("") || "—"}</td></tr>
            <tr><td>全隊</td><td class="chips">${c.board.map((u) => chip(u.name, u)).join("")}</td></tr>
            <tr><td>羈絆</td><td class="chips">${c.traits.map((t) => `<span class="tr r-${esc(t.rank)}" title="${esc(t.name)}">${t.count} ${esc(tz(t.name))}</span>`).join("")}</td></tr>
            <tr><td>碎片優先</td><td>${c.carousel.map((x) => `<span class="it">${esc(iz(x.component))}</span><small class="lead">（合${esc(iz(x.item))}）</small>`).join("　")}</td></tr>
            <tr><td>開局英雄</td><td class="chips">${c.early.map((n) => chip(n)).join("")}</td></tr>
            ${c.swaps.length ? `<tr><td>替換選項</td><td>${c.swaps.map((s) => `<div class="swap">${swapText(s)}</div>`).join("")}</td></tr>` : ""}
            ${routes.length ? `<tr><td>互轉路線</td><td>${routes.map((r) => `<a href="#r-${r.id}">${esc(tr(r.name))}</a>`).join("、")}</td></tr>` : ""}
          </tbody></table>
          ${m.tips && m.tips.length ? `<div class="panel tip">${list(m.tips)}</div>` : ""}
        </div>
      </div>
    </section>`;
  };

  document.title = G.title;
  const sections = [];
  const add = (key, title, html) => sections.push({ key, title, html });
  const S = D.comps.filter((c) => c.tier === "S");
  const A = D.comps.filter((c) => c.tier === "A");

  root.innerHTML = `
    <div class="hero noicon"><div><h1>${esc(G.title)}<small>${esc(G.subtitle)}</small></h1>
      <div class="ratings"><span class="rating">資料同步<b>${esc(D.synced)}</b></span><span class="rating">S 級<b>${S.length}</b></span><span class="rating">A 級<b>${A.length}</b></span></div></div></div>`;

  add("overview", "概要", `${G.intro.map((p) => `<p>${rich(p)}</p>`).join("")}
    <div class="panel warn"><b>注意：</b>${rich(G.warning)}</div>
    <h3>玩法標籤</h3>
    <table class="items-tbl strat-tbl"><tbody>${G.playstyles.map((p) => `<tr><td>${esc(p.zh)}</td><td>${rich(p.v)}</td></tr>`).join("")}</tbody></table>
    <p class="lead">英雄名片顏色代表費用（灰 1、綠 2、藍 3、紫 4、金 5、彩 7），滑鼠移上去可看英文原名與羈絆；標「解鎖」的英雄要先達成條件才會出現在商店。</p>`);

  add("tiers", "S／A 陣容總覽", `<div class="tbl-scroll"><table class="items-tbl strat-tbl tier-tbl"><thead><tr><th>級</th><th>陣容</th><th>玩法</th><th>主 C</th><th>主坦</th><th>路線</th></tr></thead><tbody>
    ${D.comps.map((c) => `<tr>
      <td><span class="tier t-${c.tier}">${c.tier}</span></td>
      <td><a href="#c-${slug(c.name)}">${esc(cz(c.name))}</a><br><small class="lead">${esc(tr(meta(c).zh.split("・")[0]))}</small></td>
      <td style="white-space:nowrap">${esc(PLAY(c.playstyle))}${c.augment ? `<br><span class="tag aug">需強化符文</span>` : ""}</td>
      <td class="chips">${carries(c).map((u) => chip(u.name, u)).join("")}</td>
      <td class="chips">${tanks(c).map((u) => chip(u.name, u)).join("")}</td>
      <td>${routeOf(c.name).map((r) => `<a href="#r-${r.id}">${esc(tr(r.name.replace(/（.*）/, "")))}</a>`).join("<br>")}</td>
    </tr>`).join("")}
  </tbody></table></div>`);

  add("routes", "互轉路線", `<p>同一條路線的陣容共用開局英雄、前排或裝備，<b>前期照路線拿牌，到 3-2～4-1 再依手上的 3 星進度、裝備與強化符文決定終點</b>。</p>
    <div class="phases">${G.routes.map((r) => `
      <section class="phase" id="r-${r.id}">
        <header><b>${esc(tr(r.name))}</b><span>${r.comps.length} 套陣容</span></header>
        <div class="pbody">
          <p class="chips"><span class="lead">開局常見：</span>${r.early.map((n) => chip(n)).join("")}</p>
          <p class="chips route-comps">${r.comps.map(compLink).join("")}</p>
          <div class="panel">${rich(r.core)}</div>
          <h4>怎麼轉</h4>${list(r.steps)}
        </div>
      </section>`).join("")}</div>`);

  // 實況主影片整理
  const V = window.TFT_VIDEOS;
  if (V) {
    const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
    const src = (arr) => `<span class="vsrc">${(arr || []).map(([id, t]) => {
      const v = V.sources[id] || { ch: id, title: "" };
      return `<a href="https://www.youtube.com/watch?v=${esc(id)}&t=${t}s" target="_blank" rel="noopener noreferrer" title="${esc(v.title)}">▶ ${esc(v.ch)} ${mmss(t)}</a>`;
    }).join("")}</span>`;
    const chips = (arr) => (arr || []).map((n) => chip(n)).join("");

    add("v-rules", "影片整理：版本大原則", `<div class="panel">${rich(V.note)}</div>
      <table class="items-tbl strat-tbl"><tbody>${V.rules.map((r) => `<tr><td>${esc(r.t)}</td><td>${rich(r.v)}${src(r.src)}</td></tr>`).join("")}</tbody></table>
      <h3>過渡 → 終局對照</h3>
      <div class="tbl-scroll"><table class="items-tbl strat-tbl"><thead><tr><th>前期過渡</th><th>可以轉往</th></tr></thead><tbody>
      ${V.map.map((m) => `<tr><td>${rich(m.from)}</td><td>${rich(m.to)}${src(m.src)}</td></tr>`).join("")}
      </tbody></table></div>`);

    add("v-openers", "影片整理：前期過渡", `<div class="phases">${V.openers.map((o) => `
      <section class="phase">
        <header><b>${esc(o.name)}</b><span>${esc(o.by)}</span></header>
        <div class="pbody">
          <p class="chips"><span class="lead">核心：</span>${chips(o.core)}</p>
          <table class="items-tbl strat-tbl"><tbody>
            <tr><td>怎麼組</td><td>${rich(o.how)}</td></tr>
            <tr><td>往哪轉</td><td>${rich(o.to)}</td></tr>
            ${o.warn ? `<tr><td>注意</td><td>${rich(o.warn)}</td></tr>` : ""}
          </tbody></table>
          ${src(o.src)}
        </div>
      </section>`).join("")}</div>`);

    add("v-comps", "影片整理：實況主陣容", `<p>評級以絕世拿鐵的版本攻略為主（S／A／B／C，為正式上線前一天依測試服心得錄製），再補上其他實況主上線後的實戰細節；「17」代表 10 級 7 費陣容。</p>
      <div class="phases">${V.comps.map((c) => `
      <section class="phase comp">
        <header><b><span class="tier t-${esc(c.tier)}">${esc(c.tier)}</span>${esc(c.name)}</b>${src(c.src)}</header>
        <div class="pbody">
          <table class="items-tbl strat-tbl"><tbody>
            <tr><td>主 C</td><td class="chips">${chips(c.carry)}</td></tr>
            ${c.tank.length ? `<tr><td>主坦</td><td class="chips">${chips(c.tank)}</td></tr>` : ""}
            <tr><td>常見成員</td><td class="chips">${chips(c.team)}</td></tr>
          </tbody></table>
          ${O ? `<h4>推薦裝備</h4>${recRows(c.team, [...c.carry, ...c.tank])}` : ""}
          <div class="panel tip">${list(c.points)}</div>
        </div>
      </section>`).join("")}</div>
      <h3>實況主提醒</h3>
      <table class="items-tbl strat-tbl"><tbody>${V.tips.map((t) => `<tr><td>${esc(t.t)}</td><td>${rich(t.v)}${src(t.src)}</td></tr>`).join("")}</tbody></table>`);
  }

  // OP.GG 陣容統計
  if (O) {
    const STRAT = (s) => s.replace("快速升等", "速").replace("重抽", "慢 D ");
    const oTank = (u) => u.items.some((id) => TANK_IDS.has(id));
    const oCard = (c) => {
      const team = c.units.map((u) => ck(u.id));
      const pos = Object.fromEntries(Object.entries(c.board).map(([id, p]) => [ck(id), Number(p.slice(1))]));
      const hasBoard = Object.keys(pos).length >= c.units.length - 1;
      const bd = hasBoard ? hexBoard(c.units.filter((u) => pos[ck(u.id)]).map((u) => ({
        name: ck(u.id), pos: pos[ck(u.id)], items: u.items.map(oiName), role: oTank(u) ? "坦" : (u.items.filter((i) => !isEmblem(i)).length ? "C" : ""),
      }))) : "";
      const prio = c.priority.filter((p) => p.core.length || p.important.length);
      return `
      <section class="phase comp" id="o-${esc(c.id)}">
        <header><b><span class="tier t-${esc(c.tier)}">${esc(c.tier)}</span>${esc(c.name)}</b><span><span class="tag">${esc(STRAT(c.strategy))}</span><span class="tag">難度 ${esc(c.difficulty)}</span>
          <small class="en">平均 ${c.avg}・前四 ${esc(c.top4)}・吃雞 ${esc(c.win)}・${c.games.toLocaleString()} 場</small></span></header>
        <div class="pbody${hasBoard ? " comp-body" : ""}">
          ${bd}
          <div class="comp-info">
            <table class="items-tbl strat-tbl"><tbody>
              <tr><td>標配裝備</td><td>${c.units.filter((u) => u.items.length).map((u) => `<div class="carry">${chip(ck(u.id))}${itemsOf(u.items)}</div>`).join("") || "—"}</td></tr>
              <tr><td>全隊</td><td class="chips">${team.map((n) => chip(n)).join("")}</td></tr>
              <tr><td>羈絆</td><td class="chips">${c.traits.map(([n, t]) => `<span class="tr">${n} ${esc(t)}</span>`).join("")}</td></tr>
              ${c.flex.length ? `<tr><td>視情況加入</td><td class="chips">${c.flex.slice(0, 6).map(([id, p]) => `${chip(ck(id))}<small class="lead">${p}%</small>`).join("")}</td></tr>` : ""}
              ${c.components.length ? `<tr><td>碎片需求</td><td>${c.components.map(([id, , n]) => `<span class="it">${esc(oiName(id))}</span><small class="lead">×${esc(n)}</small>`).join("　")}</td></tr>` : ""}
              ${c.emblems.length ? `<tr><td>常用紋章</td><td>${c.emblems.map(([id, , p]) => `<span class="it">${esc(oiName(id))}</span><small class="lead">${esc(p)}</small>`).join("　")}</td></tr>` : ""}
            </tbody></table>
            ${prio.length ? `<details class="prio"><summary>裝備優先度（給裝順序與替代裝）</summary>
              <div class="tbl-scroll"><table class="items-tbl strat-tbl"><thead><tr><th>英雄</th><th>優先</th><th>核心</th><th>重要</th><th>可選</th><th>神器</th></tr></thead><tbody>
              ${prio.map((p) => `<tr><td>${chip(ck(p.id))}</td><td>${p.score}</td><td>${p.core.map((x) => oit(x)).join("") || "—"}</td><td>${p.important.map((x) => oit(x)).join("") || "—"}</td><td>${p.optional.map((x) => oit(x)).join("") || "—"}</td><td>${p.artifact.map((x) => oit(x, " art")).join("") || "—"}</td></tr>`).join("")}
              </tbody></table></div></details>` : ""}
          </div>
        </div>
      </section>`;
    };
    const byTier = (t) => O.comps.filter((c) => c.tier === t);
    const TZH = (t) => t.replace(/^(\w+)/, (m) => ({ GOLD: "黃金", PLATINUM: "白金", EMERALD: "翡翠", DIAMOND: "鑽石", MASTER: "大師" }[m] || m)).replace("+", " 以上");
    add("opgg", `OP.GG 陣容數據（${TZH(O.tier)}）`, `<p>整理自 <a href="${esc(O.source)}" target="_blank" rel="noopener noreferrer">OP.GG 陣容趨勢</a>（${esc(O.patch)} 版本、牌位 ${esc(TZH(O.tier))}、近 72 小時），共 ${O.comps.length} 套，依平均名次排序；同步於 ${esc(O.synced)}。這是實際對局統計，評級跟上方 TFTactics 的編輯排行不同。</p>
      <p class="lead">「名次差」是 OP.GG 在裝備優先度表標的數值，依欄位推斷是帶這件裝備時平均名次的變化，正值（綠）較好、負值（紅）較差。「優先」分數越高越該先給裝。</p>
      <div class="tbl-scroll"><table class="items-tbl strat-tbl tier-tbl"><thead><tr><th>級</th><th>陣容</th><th>玩法</th><th>平均名次</th><th>前四率</th><th>場數</th><th>主力</th></tr></thead><tbody>
      ${O.comps.map((c) => `<tr><td><span class="tier t-${esc(c.tier)}">${esc(c.tier)}</span></td><td><a href="#o-${esc(c.id)}">${esc(c.name)}</a></td>
        <td style="white-space:nowrap">${esc(STRAT(c.strategy))}</td><td>${c.avg}</td><td>${esc(c.top4)}</td><td>${c.games.toLocaleString()}</td>
        <td class="chips">${c.units.filter((u) => u.items.filter((i) => !isEmblem(i)).length).map((u) => chip(ck(u.id))).join("")}</td></tr>`).join("")}
      </tbody></table></div>
      ${["A", "B"].map((t) => `<h3>${t} 級（${byTier(t).length}）</h3><div class="phases">${byTier(t).map(oCard).join("")}</div>`).join("")}
      <details class="more"><summary>C／D 級陣容（${byTier("C").length + byTier("D").length} 套，點開查看）</summary><div class="phases">${[...byTier("C"), ...byTier("D")].map(oCard).join("")}</div></details>`);

    // 英雄推薦裝備（依費用）
    const champs = Object.keys(champItems).filter((n) => D.champions[n] && top(champItems[n].items, 1).length)
      .sort((a, b) => champ(a).cost - champ(b).cost || zh(a).localeCompare(zh(b), "zh-Hant"));
    add("items", "英雄推薦裝備", `<p>彙整 OP.GG ${O.comps.length} 套陣容的標配裝備與裝備優先度（依場數加權），列出每隻英雄最常見、效果最好的裝備；實際仍以所玩陣容卡片上的裝備為準。</p>
      <div class="tbl-scroll"><table class="items-tbl strat-tbl rec-tbl"><thead><tr><th>英雄</th><th>推薦三件</th><th>替代</th><th>紋章／神器</th><th>主力陣容</th></tr></thead><tbody>
      ${champs.map((n) => {
        const e = champItems[n];
        const ids = top(e.items, 5);
        const comps = [...new Set(e.comps)].sort((a, b) => b.games - a.games).slice(0, 2);
        return `<tr><td>${chip(n)}</td><td>${itemsOf(ids.slice(0, 3))}</td><td>${ids.slice(3).map(oiName).map(esc).join("、") || "—"}</td>
          <td>${[...top(e.emblem, 1), ...top(e.artifact, 2)].map(oiName).map(esc).join("、") || "—"}</td>
          <td>${comps.map((c) => `<a href="#o-${esc(c.id)}">${esc(c.name)}</a>`).join("<br>") || "—"}</td></tr>`;
      }).join("")}
      </tbody></table></div>`);
  }

  add("tier-s", `S 級陣容（${S.length}）`, `<div class="phases">${S.map(compCard).join("")}</div>`);
  add("tier-a", `A 級陣容（${A.length}）`, `<div class="phases">${A.map(compCard).join("")}</div>`);

  // 解鎖英雄：只列 S／A 陣容用到的
  const used = new Set(D.comps.flatMap((c) => [...c.board.map((u) => u.name), ...c.early, ...c.swaps.flatMap((s) => s.in)]));
  const locked = Object.keys(D.champions).filter((n) => D.champions[n].unlock && used.has(n))
    .sort((a, b) => champ(a).cost - champ(b).cost || zh(a).localeCompare(zh(b), "zh-Hant"));
  add("unlock", "解鎖英雄條件", `<p>以下是 S／A 陣容會用到、需要先解鎖的英雄。條件達成後才會出現在商店。</p>
    <div class="tbl-scroll"><table class="items-tbl strat-tbl"><thead><tr><th>英雄</th><th>解鎖條件</th><th>用到的陣容</th></tr></thead><tbody>
    ${locked.map((n) => `<tr><td>${chip(n)}</td><td>${rich(G.unlock[n] || champ(n).unlock)}</td>
      <td>${D.comps.filter((c) => c.board.some((u) => u.name === n)).map((c) => `<a href="#c-${slug(c.name)}">${esc(cz(c.name))}</a>`).join("、") || "<span class='lead'>替換／開局用</span>"}</td></tr>`).join("")}
  </tbody></table></div>`);

  add("traits", "羈絆速查", `<div class="tbl-scroll"><table class="items-tbl strat-tbl"><thead><tr><th>羈絆</th><th>門檻</th><th>效果</th><th>英雄</th></tr></thead><tbody>
    ${G.traits.map((t) => {
      const who = Object.keys(D.champions).filter((n) => champ(n).traits.includes(t.n)).sort((a, b) => champ(a).cost - champ(b).cost);
      return `<tr><td>${esc(tz(t.n))}<br><small class="lead">${esc(t.t)}${tz(t.n) !== t.n ? `・${esc(t.n)}` : ""}</small></td><td>${esc(t.bp)}</td><td>${rich(t.v)}</td><td class="chips">${who.map((n) => chip(n)).join("")}</td></tr>`;
    }).join("")}
  </tbody></table></div>`);

  add("tips", "注意要點", `<table class="items-tbl strat-tbl"><tbody>${G.tips.map((t) => `<tr><td>${esc(t.t)}</td><td>${rich(t.v)}</td></tr>`).join("")}</tbody></table>`);

  add("sources", "來源", `<ul class="src-list"><li><a href="${esc(G.source.url)}" target="_blank" rel="noopener noreferrer">${esc(G.source.label)}</a>　<span class="lead">第 ${esc(D.set)} 季・同步於 ${esc(D.synced)}</span></li>
    ${O ? `<li><a href="${esc(O.source)}" target="_blank" rel="noopener noreferrer">OP.GG 陣容趨勢（${esc(O.tier)}）</a>　<span class="lead">${esc(O.patch)}・同步於 ${esc(O.synced)}</span><span class="url">${esc(O.source)}</span></li>` : ""}
    ${V ? Object.entries(V.sources).map(([id, v]) => `<li><a href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener noreferrer">${esc(v.ch)}｜${esc(v.title)}</a>　<span class="lead">YouTube・${esc(v.date)}</span><span class="url">https://www.youtube.com/watch?v=${esc(id)}</span></li>`).join("") : ""}
    <li><a href="https://tactics.tools/tc/traits" target="_blank" rel="noopener noreferrer">tactics.tools 繁體中文版</a>　<span class="lead">羈絆、英雄、裝備的台服譯名</span><span class="url">https://tactics.tools/tc/traits</span><span class="url">${esc(G.source.url)}</span></li></ul>`);

  root.insertAdjacentHTML("beforeend", sections.map((s) => `<section id="${s.key}"><h2>${esc(s.title)}</h2>${s.html}</section>`).join(""));
  toc.innerHTML = sections.map((s) => `<a href="#${s.key}">${esc(s.title)}</a>`).join("");

  const links = [...toc.querySelectorAll("a")];
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((s) => obs.observe(document.getElementById(s.key)));

  document.getElementById("footer").innerHTML = `
    <p>陣容排行、站位、裝備與英雄資料取自 TFTactics；互轉路線與注意要點為依其資料整理。英雄、羈絆、裝備為台服譯名（取自 tactics.tools 繁中版），以強化符文命名的陣容名為意譯。Teamfight Tactics 為 Riot Games 商標。</p>
    <p><a href="index.html">← 回到首頁</a></p>`;
})();
