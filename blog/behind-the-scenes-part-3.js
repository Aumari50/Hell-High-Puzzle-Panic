(function () {
"use strict";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function rnd(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const STRIPS = "art/bts-part-3/strips/";

/* ---- seam */
const hero = $("#top"), wip = $("#wipLyr"), edge = $("#edgeLyr"), seam = $("#seam");
const R0 = rnd(61), J = []; for (let y = 0; y <= 100; y += 2.5) J.push([(R0() - .5) * 22 + Math.sin(y / 6) * 5, y]);
function setSeam(p) { hero.style.setProperty("--p", p + "%"); const pts = off => J.map(([j, y]) => "calc(" + p + "% + " + (j + off).toFixed(1) + "px) " + y + "%").join(","); wip.style.clipPath = "polygon(" + pts(0) + ",100% 100%,100% 0%)"; edge.style.clipPath = "polygon(" + pts(-10) + ",100% 100%,100% 0%)"; }
seam.addEventListener("input", () => { hero.classList.add("touched"); setSeam(+seam.value); });
setSeam(50);
if (!calm()) { setSeam(100); const t0 = performance.now() + 500; (function f(now) { const k = Math.max(0, Math.min(1, (now - t0) / 1500)), p = 100 - 50 * (1 - Math.pow(1 - k, 3)); setSeam(p); seam.value = p; if (k < 1) requestAnimationFrame(f); })(performance.now()); }

/* ---- nav, reveals, counters */
const nav = $("#nav"), links = $$(".nav a.lk"), secs = links.map(a => $(a.getAttribute("href")));
function onScroll() { nav.classList.toggle("show", scrollY > hero.offsetHeight - 80); let cur = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .35) cur = i; }); links.forEach((a, i) => a.classList.toggle("on", i === cur)); }
addEventListener("scroll", onScroll, { passive: true }); onScroll();
function countUp(el) { const v = +el.dataset.count; if (calm()) return; const t0 = performance.now(); (function f(now) { const k = Math.min(1, (now - t0) / 1200), n = Math.round(v * (1 - Math.pow(1 - k, 3))); el.textContent = n.toLocaleString("en-US"); if (k < 1) requestAnimationFrame(f); })(t0); }
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add("in"); io.unobserve(e.target); $$("[data-count]", e.target).forEach(countUp); if (e.target.dataset.chart) drawChart(e.target); }), { threshold: .1 });
$$(".rv").forEach(el => io.observe(el));

/* ---- compare sliders */
$$(".cmp").forEach(box => { const r = $("input", box), set = () => box.style.setProperty("--p", r.value + "%"); r.addEventListener("input", set); set(); });

/* ---- the filmstrip players */
const CHAIN_CAP = [
  [0, 1, "t 576", "The planted row matches. Everything that matched this tick is one clear with one slot: S1. It will live 58 + 10 × 3 = 88 ticks."],
  [2, 11, "t 586", "The three bottles flash. They're still in the grid, so nothing above them can move yet."],
  [12, 17, "t 636", "Each object pops in turn: #1/3, #2/3, #3/3. The X-ray counts down CLR to the tick they're removed."],
  [18, 19, "t 666", "Gone. Twelve blocks were stacked above them; every one inherits slot S1 and HANGS for a few ticks."],
  [20, 20, "t 676", "They land in a match. S1's link counter goes up: chain ×2. Plus 50 points."],
  [21, 37, "t 681", "The second clear flashes and pops. S1 still has carriers, so no garbage yet."],
  [38, 39, "t 766", "Gone. Ten blocks hang, still carrying S1."],
  [40, 40, "t 776", "They land and match nothing. Nobody carries S1 any more: the slot ends, and the garbage goes out. One 6-wide slab, one row for one extra link."],
  [41, 59, "t 781", "Esther's side: the slab drops in from above and settles on her stack. The X-ray marks it GARB."]
];
const CHAIN_SEG = [[0, 17, "#ff5a6a"], [18, 19, "#5ef0ff"], [20, 37, "#ffd84a"], [38, 39, "#5ef0ff"], [40, 59, "#b9a6ff"]];
const CPU_CAP = [
  [0, 2, "Esther's CPU (level 30, aiming for ×4) is clearing three blocks from an earlier plan."],
  [3, 5, "Mid-clear, the search finds a new plan two swaps deep. The numbered boxes show it."],
  [6, 14, "The cursor walks toward the swap. Every step costs it actions, set by its level."],
  [15, 24, "A 4-block clear goes off. While it clears, nothing it could do beats waiting."],
  [25, 29, "Nothing beats waiting. It keeps searching, deeper, between frames."],
  [30, 38, "A new two-swap plan; the cursor heads for it."],
  [39, 39, "Another 4-block clear. Score 503."]
];
function player(id, n, t0, dt, caps, segs) {
  const box = $("#" + id), frames = $$(".f", box), range = $("input", box), tc = $(".tc", box), cap = $(".pcap", box);
  let f = 0, timer = 0, slow = false;
  frames.forEach(el => { const u = STRIPS + el.dataset.strip + ".webp"; el.style.backgroundImage = "url(" + u + ")"; });
  if (segs) $("#tlChain").innerHTML = segs.map(s => '<i style="flex:' + (s[1] - s[0] + 1) + ';background:' + s[2] + '"></i>').join("");
  function show(k) {
    f = Math.max(0, Math.min(n - 1, k)); range.value = f;
    frames.forEach(el => { const w = el.clientWidth || 200; el.style.backgroundSize = (w * n) + "px 100%"; el.style.backgroundPosition = (-f * w) + "px 0"; });
    tc.textContent = "t " + (t0 + f * dt) + " · " + (f + 1) + "/" + n;
    const c = caps.find(c => f >= c[0] && f <= c[1]); if (c) cap.innerHTML = (c.length > 3 ? "<b>" + c[2] + "</b>" + c[3] : c[2]);
  }
  const stop = () => { clearInterval(timer); timer = 0; const b = $('[data-a="play"]', box); b.setAttribute("aria-pressed", "false"); b.textContent = "▶ PLAY"; };
  const start = () => { const b = $('[data-a="play"]', box); b.setAttribute("aria-pressed", "true"); b.textContent = "❚❚ PAUSE"; timer = setInterval(() => { if (f >= n - 1) return stop(); show(f + 1); }, slow ? 480 : 120); };
  box.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    if (a === "prev") { stop(); show(f - 1); } else if (a === "next") { stop(); show(f + 1); }
    else if (a === "play") { if (timer) stop(); else { if (f >= n - 1) show(0); start(); } }
    else if (a === "slow") { slow = !slow; b.setAttribute("aria-pressed", slow); if (timer) { clearInterval(timer); start(); } } });
  range.addEventListener("input", () => { stop(); show(+range.value); });
  addEventListener("resize", () => show(f));
  show(0);
}
player("pChain", 60, 576, 5, CHAIN_CAP, CHAIN_SEG);
player("pCpu", 40, 976, 10, CPU_CAP, null);

/* ---- the data: the real tables and curves from tools/showdown/00-head.js */
function curveAt(keys, x) {
  if (x <= keys[0][0]) return keys[0][1];
  const L = keys[keys.length - 1]; if (x >= L[0]) return L[1];
  let i = 0; while (i < keys.length - 2 && x > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], dt = b[0] - a[0];
  if (!isFinite(a[3]) || !isFinite(b[2])) return a[1];
  const s = (x - a[0]) / dt, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * a[1] + (s3 - 2 * s2 + s) * a[3] * dt + (-2 * s3 + 3 * s2) * b[1] + (s3 - s2) * b[2] * dt;
}
const SPEED_CURVE = [[1,16,-.95,-.95],[5,12.2,-.875,-.875],[10,8.2,-.6766667,-.6766667],[15,5.433333,-.4234,-.4234],[20,3.966,-.2491973,-.2491973],[25.09381,2.922135,-.1746599,-.1746599],[30,2.213722,-.1395077,-.1395077],[35,1.540605,-.1168584,-.1168584],[39.96185,1.048918,-.08730714,-.08730714],[45.03815,.6655518,-.06426711,-.06426711],[48.16098,.5,-.04064463,-.04064463],[50,.448,-.02827593,-.02827593]];
const CPU_CURVES = {
  chain: [[1,0,-.0007564457,0],[3,0,0,1],[4,1,1,.3332492],[7,1.999748,.3332492,-.9997476],[8,1,-.9997476,1.307187],[9,2.307187,1.307187,.3464067],[11,3,.3464067,.09090909],[22,4,.09090909,-1],[23,3,-1,.2075763],[24,3.207576,.2075763,1.792424],[25,5,1.792424,-1.388214],[26,3.611786,-1.388214,.1998692],[31,4.611132,.1998692,-2.611132],[32,2,-2.611132,3],[33,5,3,-4],[34,1,-4,3],[35,4,3,.3333333],[44,7,.3333333,0],[45,7,0,1],[47,9,1,-5],[48,4,-5,6],[49,10,6,2],[50,12,2,5],[51,17,5,.9866387]],
  waitMove: [[1,9,0,0],[7,8.614661,-.06422313,-8.614661],[8,0,-8.614661,8.501884],[9,8.501884,8.501884,-.1856539],[15,7.38796,-.1856539,-6.38796],[16,1,-6.38796,6.017692],[17,7.017692,6.017692,-.1947259],[26.0707,5.251392,-.2118863,-.2118863],[31,4.490924,-.1542749,-4.490924],[32,0,-4.490924,4.302149],[33,4.302149,4.302149,-.07659702],[50,3,-.07659702,-2],[51,1,-2,-2]],
  waitSwap: [[1,9,0,0],[7,8.321136,-.1131441,-7.321136],[8,1,-7.321136,6.859298],[9,7.859298,6.859298,-.2805471],[15,6.176015,-.2805471,-5.176015],[16,1,-5.176015,4.561264],[17,5.561264,4.561264,-.2272443],[26.0707,3.5,-.07085421,-.07085421],[31,3.170249,-.06689616,-2.170249],[32,1,-2.170249,2.040182],[33,3.040182,2.040182,-.06118717],[50,2,-.06118717,-1],[51,1,-1,-1]],
  random: [[1,20,0,0],[3,20,0,-.5],[7,18,-.5,42],[8,60,42,-42],[9,18,-42,-.5050178],[10.96918,17.00553,-.5050178,-.3198065],[12.00618,16.67389,-.3198065,-.1674652],[15.00618,16.17149,-.1674652,18.94559],[16,35,18.94559,-22.18899],[17.00618,12.67389,-22.18899,-.5000007],[18.45657,11.94869,-.5000007,-7.266213],[19,8,-7.266213,6.920592],[19.49551,11.42922,6.920592,-.4999997],[23.00618,9.673889,-.4999997,0],[24.00618,9.673889,0,-2],[25.00618,7.673889,-2,2],[26.00618,9.673889,2,-.4209839],[29.96918,8.005528,-.4209839,-.3283463],[30.96918,7.677182,-.3283463,16.80494],[32,25,16.80494,-18.5666],[32.96918,7.005528,-18.5666,7],[33.96918,14.00553,7,-8],[34.96918,6.005528,-8,-.2666667],[49.96918,2.005528,-.2666667,-1.945575],[51,0,-1.945575,-3]]
};
const CHAIN_SCORE = { 2: 50, 3: 80, 4: 150, 5: 300, 6: 400, 7: 500, 8: 700, 9: 900, 10: 1100, 11: 1300, 12: 1500, 13: 1800 };
const COMBO_SCORE = { 4: 30, 5: 50, 6: 150, 7: 190, 8: 230, 9: 270, 10: 310, 11: 400, 12: 450, 13: 500, 14: 550, 15: 700, 16: 760, 17: 850, 18: 970, 19: 1120, 20: 1300 };
const CHAIN_FREEZE = { 2: 1.65, 3: 1.88, 4: 2.12, 5: 2.35, 6: 2.58, 7: 2.81, 8: 3.05, 9: 3.28, 10: 3.51, 11: 3.75, 12: 3.98, 13: 4.21 };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const CHARTS = {
  chRise: { type: "line", color: "var(--s1)", data: range(1, 50).map(x => [x, curveAt(SPEED_CURVE, x)]), xl: "speed level", yl: "s / row", fmt: v => v.toFixed(2) + " s", xt: [1, 10, 20, 30, 40, 50], tipX: x => "speed " + x },
  chChain: { type: "bar", color: "var(--s3)", data: range(2, 13).map(x => [x, CHAIN_SCORE[x]]), xl: "chain", fmt: v => v + " pts", tipX: x => "×" + x, xlab: x => "×" + x },
  chCombo: { type: "bar", color: "var(--s3)", data: range(4, 20).map(x => [x, COMBO_SCORE[x]]), xl: "blocks", fmt: v => v + " pts", tipX: x => x + " blocks", xlab: x => x },
  chFreeze: { type: "line", color: "var(--s4)", data: range(2, 13).map(x => [x, CHAIN_FREEZE[x]]), xl: "chain", yl: "s", fmt: v => v.toFixed(2) + " s", xt: [2, 4, 6, 8, 10, 13], tipX: x => "×" + x, y0: 0 },
  cpChain: { type: "line", color: "var(--s2)", data: range(1, 51).map(x => [x, Math.trunc(curveAt(CPU_CURVES.chain, x))]), fmt: v => "aims ×" + (v + 1), xt: [1, 25, 51], tipX: x => "CPU " + x, step: true, y0: 0 },
  cpMove: { type: "line", color: "var(--s2)", data: range(1, 51).map(x => [x, Math.max(0, Math.trunc(curveAt(CPU_CURVES.waitMove, x)))]), fmt: v => v + " actions", xt: [1, 25, 51], tipX: x => "CPU " + x, step: true, y0: 0 },
  cpSwap: { type: "line", color: "var(--s2)", data: range(1, 51).map(x => [x, Math.max(0, Math.trunc(curveAt(CPU_CURVES.waitSwap, x)))]), fmt: v => v + " actions", xt: [1, 25, 51], tipX: x => "CPU " + x, step: true, y0: 0 },
  cpRand: { type: "line", color: "var(--s2)", data: range(1, 51).map(x => [x, Math.max(0, curveAt(CPU_CURVES.random, x))]), fmt: v => v.toFixed(1) + "%", xt: [1, 25, 51], tipX: x => "CPU " + x, y0: 0 }
};
/* charts: single series each, thin marks, recessive grid, hover tooltip, a table underneath */
function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
function drawChart(box) {
  if (box.dataset.done) return; box.dataset.done = 1;
  const C = CHARTS[box.id], small = box.closest(".mini"), W = small ? 300 : 560, H = small ? 200 : 300, m = { l: small ? 34 : 52, r: 12, t: 12, b: 30 };
  const xs = C.data.map(d => d[0]), ys = C.data.map(d => d[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), ymax = niceMax(Math.max(...ys)), ymin = 0;
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  const bar = C.type === "bar", bw = bar ? pw / C.data.length : 0;
  const X = x => bar ? m.l + (xs.indexOf(x) + .5) * bw : m.l + (x - x0) / (x1 - x0) * pw, Y = y => m.t + ph - (y - ymin) / (ymax - ymin) * ph;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + box.querySelector("h4").textContent + '">';
  for (let k = 0; k <= 4; k++) { const v = ymin + (ymax - ymin) * k / 4, y = Y(v); s += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y + '" y2="' + y + '" stroke="rgba(255,255,255,' + (k ? .07 : .25) + ')"/><text x="' + (m.l - 6) + '" y="' + (y + 5) + '" text-anchor="end">' + (v >= 1000 ? (v / 1000) + "k" : +v.toFixed(2)) + '</text>'; }
  if (bar) {
    C.data.forEach(([x, y]) => { const cx = X(x), w = Math.max(2, bw - 2), top = Y(y), base = Y(0), r = Math.min(4, w / 2, base - top);
      s += '<path d="M' + (cx - w / 2) + ' ' + base + 'V' + (top + r) + 'Q' + (cx - w / 2) + ' ' + top + ' ' + (cx - w / 2 + r) + ' ' + top + 'H' + (cx + w / 2 - r) + 'Q' + (cx + w / 2) + ' ' + top + ' ' + (cx + w / 2) + ' ' + (top + r) + 'V' + base + 'Z" fill="' + C.color + '"/>'; });
    const step = C.data.length > 12 ? 4 : C.data.length > 8 ? 2 : 1;
    C.data.forEach(([x], i) => { if (i % step === 0 || i === C.data.length - 1) s += '<text x="' + X(x) + '" y="' + (H - 8) + '" text-anchor="middle">' + C.xlab(x) + '</text>'; });
    const last = C.data[C.data.length - 1]; s += '<text class="lab" x="' + X(last[0]) + '" y="' + (Y(last[1]) - 6) + '" text-anchor="end">' + C.fmt(last[1]) + '</text>';
  } else {
    let d = ""; C.data.forEach(([x, y], i) => { if (C.step && i) d += "H" + X(x).toFixed(1) + "V" + Y(y).toFixed(1); else d += (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(y).toFixed(1); });
    s += '<path d="' + d + '" fill="none" stroke="' + C.color + '" stroke-width="2" stroke-linejoin="round"/>';
    (C.xt || []).forEach(x => { s += '<text x="' + X(x) + '" y="' + (H - 8) + '" text-anchor="middle">' + x + '</text>'; });
    const a = C.data[0], b = C.data[C.data.length - 1];
    if (!small) { s += '<text class="lab" x="' + (X(a[0]) + 8) + '" y="' + (Y(a[1]) + 4) + '">' + C.fmt(a[1]) + '</text><text class="lab" x="' + (X(b[0]) - 4) + '" y="' + (Y(b[1]) - 10) + '" text-anchor="end">' + C.fmt(b[1]) + '</text>'; }
  }
  s += '<line class="xh" x1="0" x2="0" y1="' + m.t + '" y2="' + (m.t + ph) + '" stroke="rgba(255,255,255,.4)" stroke-dasharray="3 3" opacity="0"/><circle class="dot" r="5" fill="' + C.color + '" stroke="#0d0b16" stroke-width="2" opacity="0"/>';
  s += '<rect class="hit" x="' + m.l + '" y="0" width="' + pw + '" height="' + H + '" fill="transparent"/></svg><div class="tip"></div>';
  s += '<details class="tbl"><summary>SHOW THE TABLE</summary><table><tr><th>' + (C.xl || "level") + '</th><th>value</th></tr>' + C.data.map(([x, y]) => '<tr><td>' + x + '</td><td>' + C.fmt(y) + '</td></tr>').join("") + '</table></details>';
  box.insertAdjacentHTML("beforeend", s);
  const svg = $("svg", box), tip = $(".tip", box), xh = $(".xh", svg), dot = $(".dot", svg);
  $(".hit", svg).addEventListener("pointermove", e => {
    const r = svg.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * W;
    let best = C.data[0], bd = 1e9; C.data.forEach(d => { const dd = Math.abs(X(d[0]) - vx); if (dd < bd) { bd = dd; best = d; } });
    const px = X(best[0]), py = Y(best[1]);
    xh.setAttribute("x1", px); xh.setAttribute("x2", px); xh.setAttribute("opacity", 1);
    dot.setAttribute("cx", px); dot.setAttribute("cy", py); dot.setAttribute("opacity", 1);
    tip.innerHTML = "<b>" + C.tipX(best[0]) + "</b> · " + C.fmt(best[1]); tip.classList.add("on");
    const br = box.getBoundingClientRect(), tx = r.left - br.left + px / W * r.width, ty = r.top - br.top + py / H * r.height;
    tip.style.left = Math.min(br.width - tip.offsetWidth - 6, Math.max(6, tx - tip.offsetWidth / 2)) + "px"; tip.style.top = Math.max(0, ty - 44) + "px";
  });
  $(".hit", svg).addEventListener("pointerleave", () => { tip.classList.remove("on"); xh.setAttribute("opacity", 0); dot.setAttribute("opacity", 0); });
}
Object.keys(CHARTS).forEach(id => { const el = $("#" + id); el.dataset.chart = 1; io.observe(el); });

/* ---- the test, typed out */
(function () {
  const OUT = [["h", "SHOWDOWN — headless"], ["", ""], ["h", "1. random play"], ["ok", "  ok    56279 ticks, invariants held every tick"], ["ok", "  ok    15 chains (best ×4)"], ["ok", "  ok    284 garbage rows received, 103 garbage blocks broken"], ["", ""],
    ["h", "2. the CPU ladder"], ["ok", "  ok    L20 vs L4: 3-1 (draws 0), avg 38s, best chains 4/4"], ["ok", "  ok    L40 vs L12: 4-0 (draws 0), avg 35s, best chains 4/3"], ["", ""],
    ["h", "3. the tables"], ["ok", "  ok    speed 1: 16.000 s a row"], ["ok", "  ok    speed 10: 8.205 s a row"], ["ok", "  ok    speed 20: 3.970 s a row"], ["ok", "  ok    speed 30: 2.213 s a row"], ["ok", "  ok    speed 50: 0.448 s a row"], ["ok", "  ok    score tables"], ["", ""], ["ok", "all checks passed"]];
  const term = $("#term"), esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const html = n => '<span class="p">$ npm run sdtest</span>\n' + OUT.slice(0, n).map(([c, t]) => c ? '<span class="' + c + '">' + esc(t) + "</span>" : esc(t)).join("\n") + (n < OUT.length ? '\n<span class="cur"></span>' : "");
  if (calm()) { term.innerHTML = html(OUT.length); return; }
  term.innerHTML = html(0) + '<span class="cur"></span>';
  const tio = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; tio.disconnect(); let n = 0; const iv = setInterval(() => { n++; term.innerHTML = html(n); if (n >= OUT.length) clearInterval(iv); }, 260); }, { threshold: .4 });
  tio.observe(term);
})();

/* ---- lightbox */
(function () {
  const lb = $("#lb"), img = $("#lbImg"), cap = $("#lbCap"); let list = [], i = 0, back = null;
  const capOf = el => { const f = el.closest("figure"); const c = f && f.querySelector("figcaption"); return (c ? c.textContent : "") || el.alt; };
  const show = () => { const el = list[i]; img.src = el.src; img.alt = el.alt; cap.textContent = capOf(el) + "  ·  " + (i + 1) + " / " + list.length; };
  const open = el => { list = $$("img.z"); i = list.indexOf(el); back = document.activeElement; show(); lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbX").focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ""; if (back) back.focus(); };
  const go = d => { i = (i + d + list.length) % list.length; show(); };
  document.addEventListener("click", e => { const el = e.target.closest("img.z"); if (el) open(el); });
  $$("img.z").forEach(el => { el.tabIndex = 0; el.setAttribute("role", "button"); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(el); } }); });
  $("#lbX").onclick = close; $("#lbP").onclick = () => go(-1); $("#lbN").onclick = () => go(1);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => { if (lb.hidden) return; if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); });
})();
})();
