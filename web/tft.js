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

  // 六角棋盤：p1～p7 前排，p22～p28 後排
  const board = (c) => {
    const at = {};
    c.board.forEach((u) => { at[Number(String(u.position).replace(/\D/g, ""))] = u; });
    let rows = "";
    for (let r = 0; r < 4; r++) {
      let cells = "";
      for (let k = 1; k <= 7; k++) {
        const u = at[r * 7 + k];
        if (!u) { cells += `<div class="hex"></div>`; continue; }
        const cc = champ(u.name);
        const role = isTank(u) ? "坦" : (u.items && u.items.length ? "C" : "");
        cells += `<div class="hex on cost-${cc.cost}" title="${esc(zh(u.name))}${u.items ? "｜" + esc(u.items.map(iz).join("、")) : ""}">
          <span>${esc(zh(u.name)).slice(0, 4)}</span>${u.level === 3 ? `<i>★3</i>` : ""}${role ? `<em>${role}</em>` : ""}</div>`;
      }
      rows += `<div class="hrow${r % 2 ? " odd" : ""}">${cells}</div>`;
    }
    return `<div class="hboard"><div class="hlab">▲ 前排（靠敵方）</div>${rows}<div class="hlab">▼ 後排</div></div>`;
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
