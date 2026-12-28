(function () {
"use strict";
const N = "art/showdown-2-0-0/";
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const STILL = location.hash === "#still";
const calm = () => RM.matches || STILL;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

/* ---------- the panel atlas: 12 frames across, 5 colours + the notes down ---------- */
const FR = ["norm", "lift", "lift2", "squash", "white", "pale", "icon0", "icon1", "icon2", "icon3", "dead", "dim"];
const FRAME_NAME = ["REST", "LIFT", "LIFT²", "SQUASH", "FLASH", "LIT", "POP 1", "POP 2", "POP 3", "POP 4", "FROZEN", "DIM"];
const OBJ = ["BOTTLE", "HANDHELD", "BURGER", "SKATEBOARD", "TAPE MEASURE", "NOTES"];
const fx = f => Math.max(0, FR.indexOf(f));
const bgPos = (c, f) => (typeof f === "number" ? f : fx(f)) * 100 / 11 + "% " + c * 20 + "%";
function P(c, f, style, cls) {
  return '<i class="pn' + (cls ? " " + cls : "") + '" data-c="' + c + '" style="background-position:' + bgPos(c, f) + ";" + (style || "") + '" aria-hidden="true"></i>';
}
function rnd(seed) { let a = seed | 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* static sprites written into the markup as data-c / data-f */
$$(".pn[data-f]").forEach(el => { el.style.backgroundPosition = bgPos(+el.dataset.c, el.dataset.f); el.setAttribute("aria-hidden", "true"); });

/* ---------- bubble letters: an outline layer and a gradient layer, word-wrapped ---------- */
function bubbleHTML(t) {
  let i = 0;
  return t.split(" ").map(w => '<span class="w">' + Array.from(w).map(ch => {
    const e = ch.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return '<span class="lt" style="--i:' + (i++) + '">' + e + "<i>" + e + "</i></span>";
  }).join("") + "</span>").join('<span class="gap"></span>');
}
$$(".bub").forEach(el => { const t = el.textContent.trim(); el.innerHTML = '<span class="sr">' + t + '</span><span aria-hidden="true">' + bubbleHTML(t) + "</span>"; });
$$(".bub-raw").forEach(el => { const t = el.dataset.text || el.textContent.trim(); el.innerHTML = '<span class="sr">' + t + '</span><span aria-hidden="true">' + bubbleHTML(t) + "</span>"; });
$$(".stat .num").forEach(el => { el.dataset.v = el.dataset.count; });
const burstNum = $("#burstNum"); burstNum.innerHTML = bubbleHTML(burstNum.textContent);

/* ---------- the starfield behind the page ---------- */
const stars = $("#stars");
function paintStars() {
  const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  stars.width = w * d; stars.height = h * d;
  const g = stars.getContext("2d"); g.scale(d, d); const R = rnd(9);
  for (let i = 0; i < (w * h) / 5200; i++) {
    const s = R() < .08 ? 1.6 : R() < .3 ? 1.1 : .7;
    g.globalAlpha = .25 + R() * .6; g.fillStyle = R() < .1 ? "#bcd6ff" : "#fff";
    g.beginPath(); g.arc(R() * w, R() * h, s, 0, 6.3); g.fill();
  }
}
paintStars(); addEventListener("resize", () => { clearTimeout(paintStars.t); paintStars.t = setTimeout(paintStars, 200); });

/* =====================================================================
   HERO
   ===================================================================== */
function shards(col, cx, cy) {
  const n = parseInt(col.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
  const mix = k => "rgb(" + [r, g, b].map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join(",") + ")";
  const tone = [mix(.55), mix(.3), mix(.06), mix(-.3), mix(-.6)];
  const w = [13, 27, 9, 21, 15, 31, 11, 24, 17, 9, 28, 13, 19, 26, 10, 22, 14, 30, 12, 19];
  let a = 0; const st = [];
  w.forEach((d, i) => { st.push(tone[i % 5] + " " + a + "deg " + (a + d) + "deg"); a += d; });
  if (a < 360) st.push(tone[0] + " " + a + "deg 360deg");
  return "conic-gradient(from -18deg at " + cx + " " + cy + "," + st.join(",") + ")";
}
$("#bgL").style.background = shards("#d8202f", "18%", "40%");
$("#bgR").style.background = shards("#ff6fb5", "82%", "40%");
/* the starburst polygon */
(function () {
  const pts = []; const n = 18;
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 76 : 98; pts.push((Math.cos(a) * r).toFixed(1) + "," + (Math.sin(a) * r).toFixed(1)); }
  $("#burstPoly").setAttribute("points", pts.join(" "));
})();
/* floating panels: a blurred layer behind the girls, a sharp one in front */
(function () {
  const R = rnd(2007);
  const inBox = (x, y, s, b) => x + s * .1 > b[0] && x < b[2] && y + s * .1 > b[1] && y < b[3];
  const frames = ["norm", "norm", "norm", "lift2", "white", "pale", "squash", "norm", "dead", "lift"];
  let back = "";
  for (let i = 0; i < 30; i++) {
    const s = 2.4 + R() * 3.2, x = R() * 98, y = R() * 86, c = R() * 5 | 0;
    if (inBox(x, y, s, [38, 0, 62, 92])) continue;
    back += P(c, frames[R() * frames.length | 0], "left:" + x.toFixed(1) + "%;top:" + y.toFixed(1) + "%;--s:" + s.toFixed(2) + ";--r:" + ((R() - .5) * 70).toFixed(0) + "deg;--d:" + (4 + R() * 5).toFixed(1) + "s;--dl:" + (-R() * 8).toFixed(1) + "s", "fl blur");
  }
  /* front: avoid the centre column and both faces */
  const avoid = [[29, 0, 71, 100], [9, 2, 26, 30], [74, 2, 91, 30]];
  let front = "", placed = 0;
  for (let t = 0; t < 400 && placed < 15; t++) {
    const s = 5.5 + R() * 4.5, x = R() * 95, y = 4 + R() * 78;
    if (avoid.some(b => inBox(x, y, s, b))) continue;
    placed++;
    front += P(R() * 5 | 0, frames[R() * frames.length | 0], "left:" + x.toFixed(1) + "%;top:" + y.toFixed(1) + "%;--s:" + s.toFixed(2) + ";--r:" + ((R() - .5) * 50).toFixed(0) + "deg;--d:" + (4.5 + R() * 4).toFixed(1) + "s;--dl:" + (-R() * 8).toFixed(1) + "s", "fl big");
  }
  front += '<b class="tile chain" style="left:23.5%;top:56%;--ts:9;--r:-10deg">2</b>';
  front += '<b class="tile combo" style="right:26.5%;top:22%;--ts:8;--r:12deg;animation-delay:-2s">4</b>';
  front += '<b class="tile chain gold" style="left:4%;top:44%;--ts:7;--r:8deg;animation-delay:-1s">5</b>';
  front += '<b class="tile combo" style="right:5%;top:66%;--ts:7.5;--r:-9deg;animation-delay:-3s">7</b>';
  $("#hpBack").innerHTML = back; $("#hpFront").innerHTML = front;
})();
/* the ticker */
(function () {
  const items = ["THE SHOWDOWN UPDATE", "VERSION <em>2.0.0</em>", "NOW <em>2.7.0</em>", "<em>5</em> CAMPAIGNS ON A NEW ENGINE", "<em>35</em> STORY FIGHTS", "CPU LEVEL <em>51</em>", "WEEKEND AT MADISON'S, REBORN", "<em>11</em> MENUS REBUILT", "THE TIME ZONE IS CURSED", "KENDRA WAS NOT CONSULTED"];
  let one = ""; items.forEach((t, i) => { one += "<span>" + t + P(i % 5, i % 3 ? "norm" : "lift2", "", "") + "</span>"; });
  $("#ticker").innerHTML = one + one;
  $$("#ticker .pn").forEach(p => p.style.position = "relative");
})();
/* parallax: the pointer and the scroll move the two panel layers at different depths */
const hero = $(".hero"); let heroOn = true;
new IntersectionObserver(e => { heroOn = e[0].isIntersecting; }).observe(hero);
if (!calm()) {
  let mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
  const layers = $$(".hero .layer");
  const step = () => {
    tx += (mx - tx) * .08; ty += (my - ty) * .08;
    const sy = Math.min(scrollY, innerHeight);
    layers.forEach(l => { const d = +l.dataset.depth; l.style.transform = "translate(" + (tx * 26 * d).toFixed(1) + "px," + (ty * 18 * d - sy * .25 * d).toFixed(1) + "px)"; });
    raf = (Math.abs(mx - tx) > .001 || Math.abs(my - ty) > .001) ? requestAnimationFrame(step) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; kick(); });
  addEventListener("scroll", () => { if (heroOn) kick(); }, { passive: true });
  /* now and then a hero panel clears itself: strobe, pop, gone, then lands somewhere new */
  const pool = $$("#hpFront .pn, #hpBack .pn");
  setInterval(() => {
    if (document.hidden || !heroOn) return;
    const el = pool[Math.random() * pool.length | 0]; if (el.dataset.busy) return;
    el.dataset.busy = "1";
    const seq = [];
    for (let i = 0; i < 8; i++) seq.push([i % 2 ? "pale" : "white", 66]);
    seq.push(["icon0", 50], ["icon1", 50], ["icon2", 50], ["icon3", 50], [null, 700]);
    const nc = Math.random() * 5 | 0;
    seq.push(["squash", 66, nc], ["lift", 33], ["lift2", 33], ["norm", 0]);
    let k = 0;
    (function go() {
      if (k >= seq.length) { delete el.dataset.busy; return; }
      const s = seq[k++];
      if (s[2] != null) el.dataset.c = s[2];
      if (s[0] === null) el.style.opacity = "0";
      else { el.style.opacity = ""; el.style.backgroundPosition = bgPos(+el.dataset.c, s[0]); }
      setTimeout(go, s[1]);
    })();
  }, 650);
}

/* =====================================================================
   NAV, BACK TO TOP, REVEALS, COUNTERS
   ===================================================================== */
const nav = $("#nav"), toTop = $("#toTop");
const links = $$(".nav a.lk"), secs = links.map(a => $(a.getAttribute("href")));
function onScroll() {
  const past = scrollY > hero.offsetHeight - 80;
  nav.classList.toggle("show", past); toTop.classList.toggle("show", past);
  let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .35) cur = i; });
  links.forEach((a, i) => a.classList.toggle("on", i === cur));
  if (cur >= 0 && links[cur].classList.contains("on")) { const ul = nav.querySelector("ul"), a = links[cur]; if (a.offsetLeft < ul.scrollLeft || a.offsetLeft + a.offsetWidth > ul.scrollLeft + ul.clientWidth) ul.scrollLeft = a.offsetLeft - 20; }
}
addEventListener("scroll", onScroll, { passive: true }); onScroll();
toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" }));

function countUp(el) {
  const v = +el.dataset.v; if (calm()) return;
  const t0 = performance.now(), dur = 1200;
  (function f(now) {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), n = Math.round(v * e);
    el.innerHTML = n + "<i>" + n + "</i>";
    if (k < 1) requestAnimationFrame(f);
  })(t0);
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in"); io.unobserve(e.target);
  $$(".num[data-v]", e.target).forEach(countUp);
}), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
$$(".rv, #boards, #ladder").forEach(el => io.observe(el));

/* =====================================================================
   THE TICK LOOP — one rAF for every live canvas, 60 ticks a second
   ===================================================================== */
const atlas = new Image(); atlas.src = N+"sprites/panels-atlas.webp";
const live = new Set(); let last = 0, acc = 0;
function loop(now) {
  if (!last) last = now;
  acc += Math.min(100, now - last); last = now;
  let n = 0;
  while (acc >= 1000 / 60 && n < 4) { live.forEach(x => x.tick()); acc -= 1000 / 60; n++; }
  if (n === 4) acc = 0;
  live.forEach(x => x.draw());
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
function watch(el, obj) {
  new IntersectionObserver(es => { es[0].isIntersecting && !document.hidden ? live.add(obj) : live.delete(obj); }).observe(el);
}
function sprite(g, c, f, x, y, s) {
  if (!atlas.complete || !atlas.naturalWidth) return;
  const i = typeof f === "number" ? f : fx(f);
  g.drawImage(atlas, i * 84, c * 84, 84, 84, x, y, s, s);
}
function fitCanvas(cv, w, h) {
  const d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px";
  const g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingQuality = "high"; return g;
}
function brackets(g, x, y, w, h, out, s) {
  const o = out ? s * .09 : 0, L = s * .26, lw = Math.max(3, s * .085);
  g.lineCap = "square";
  const corners = [[x - o, y - o, 1, 1], [x + w + o, y - o, -1, 1], [x - o, y + h + o, 1, -1], [x + w + o, y + h + o, -1, -1]];
  [["rgba(0,0,0,.65)", lw + 3], ["#fff", lw]].forEach(([col, wd]) => {
    g.strokeStyle = col; g.lineWidth = wd;
    corners.forEach(([cx, cy, dx, dy]) => { g.beginPath(); g.moveTo(cx, cy + dy * L); g.lineTo(cx, cy); g.lineTo(cx + dx * L, cy); g.stroke(); });
  });
}
const DANCE = [].concat(Array(3).fill("norm"), Array(3).fill("lift"), Array(6).fill("lift2"), Array(3).fill("lift"), Array(6).fill("squash"));
const LAND = { 8: "squash", 7: "squash", 6: "squash", 5: "squash", 4: "lift", 3: "lift", 2: "lift2", 1: "lift2" };

/* =====================================================================
   THE ATTRACT BOARD — a small SHOWDOWN-style board, CPU or you
   ===================================================================== */
(function () {
  const root = $("#attract"), cv = $("canvas", root), pops = $(".pops", root), over = $(".over", root);
  const COLS = 6, ROWS = 11, FLASH = 40, POPGAP = 12, HANG = 8;
  let CELL = 50, g;
  const S = { b: [], nxt: [], rise: 0, t: 0, chain: 1, best: 1, clr: 0, score: 0, cur: { r: 7, c: 2 }, sw: null, groups: [], dimT: 0, dead: 0, plan: null, nextAct: 60, user: 0, force: false, paused: false };
  const R = Math.random;
  function pick(avoid) { let k; do { k = R() * 5 | 0; } while (avoid.indexOf(k) >= 0); return k; }
  const cell = k => ({ k: k, s: "n", t: 0, land: 0, ch: false, hang: 0, fell: false });
  function newRow(above1, above2) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      const av = [];
      if (c >= 2 && row[c - 1].k === row[c - 2].k) av.push(row[c - 1].k);
      if (above1 && above1[c] && above2 && above2[c] && above1[c].k === above2[c].k) av.push(above1[c].k);
      row.push(cell(pick(av)));
    }
    return row;
  }
  function newBoard() {
    S.b = []; for (let r = 0; r < ROWS; r++) S.b.push(Array(COLS).fill(null));
    const h = []; for (let c = 0; c < COLS; c++) h.push(4 + (R() * 4 | 0));
    for (let r = ROWS - 1; r >= 0; r--) for (let c = 0; c < COLS; c++) {
      if (ROWS - r > h[c]) continue;
      const av = [], b = S.b;
      if (c >= 2 && b[r][c - 1] && b[r][c - 2] && b[r][c - 1].k === b[r][c - 2].k) av.push(b[r][c - 1].k);
      if (r <= ROWS - 3 && b[r + 1][c] && b[r + 2][c] && b[r + 1][c].k === b[r + 2][c].k) av.push(b[r + 1][c].k);
      b[r][c] = cell(pick(av));
    }
    S.nxt = newRow(null, null); S.rise = 0; S.dead = 0; S.groups = []; S.sw = null; S.plan = null; S.chain = 1; S.dimT = 0;
    S.cur = { r: 7, c: 2 }; over.classList.remove("on"); pops.innerHTML = "";
  }
  function size() {
    const avail = Math.min(root.parentElement.clientWidth - 28, 6 * 54);
    CELL = Math.max(36, Math.floor(avail / 6));
    g = fitCanvas(cv, COLS * CELL, ROWS * CELL);
    $(".well", root).style.width = COLS * CELL + "px"; $(".well", root).style.height = ROWS * CELL + "px";
  }
  const busy = () => S.groups.length > 0 || S.sw || S.b.some(row => row.some(x => x && (x.hang > 0 || x.fell)));
  /* --- one tick --- */
  function tick() {
    if (S.paused) return;
    S.t++;
    if (S.dead) { S.dead++; if (S.dead > 150) newBoard(); return; }
    const b = S.b;
    /* swap */
    if (S.sw) {
      S.sw.t++;
      if (S.sw.t >= 4) { const { r, c } = S.sw; const a = b[r][c]; b[r][c] = b[r][c + 1]; b[r][c + 1] = a; S.sw = null; }
    }
    /* groups: flash, pop, vanish; panels above become chain-eligible */
    for (let i = S.groups.length - 1; i >= 0; i--) {
      const G = S.groups[i]; G.t++;
      G.cells.forEach(o => { o.x.t = G.t; });
      if (G.t >= FLASH + G.cells.length * POPGAP + 4) {
        G.cells.forEach(o => {
          b[o.r][o.c] = null;
          for (let rr = o.r - 1; rr >= 0; rr--) { const u = b[rr][o.c]; if (!u) break; if (u.s === "n") u.ch = true; }
        });
        S.groups.splice(i, 1);
      }
    }
    /* gravity: a column over a gap hangs as one piece, then falls a cell a tick */
    const swapping = (r, c) => S.sw && S.sw.r === r && (S.sw.c === c || S.sw.c + 1 === c);
    for (let r = ROWS - 2; r >= 0; r--) for (let c = 0; c < COLS; c++) {
      const x = b[r][c];
      if (!x || x.s !== "n" || x.fell || x.hang || b[r + 1][c] || swapping(r, c)) continue;
      for (let rr = r; rr >= 0; rr--) { const u = b[rr][c]; if (!u || u.s !== "n" || u.fell || u.hang) break; u.hang = HANG; }
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = b[r][c]; if (x && x.hang && --x.hang === 0) x.fell = true; }
    for (let r = ROWS - 2; r >= 0; r--) for (let c = 0; c < COLS; c++) {
      const x = b[r][c]; if (x && x.fell && !b[r + 1][c] && !swapping(r, c)) { b[r + 1][c] = x; b[r][c] = null; }
    }
    for (let r = ROWS - 1; r >= 0; r--) for (let c = 0; c < COLS; c++) {
      const x = b[r][c]; if (!x) continue;
      if (x.land > 0) x.land--;
      if (x.fell && (r === ROWS - 1 || (b[r + 1][c] && !b[r + 1][c].fell && !b[r + 1][c].hang))) { x.fell = false; x.land = 8; }
    }
    /* matches among settled panels */
    const ok = (r, c) => { const x = b[r][c]; return x && x.s === "n" && !x.fell && x.hang === 0 && !(S.sw && S.sw.r === r && (S.sw.c === c || S.sw.c + 1 === c)) && (r === ROWS - 1 || (b[r + 1][c] && !b[r + 1][c].fell && b[r + 1][c].hang === 0)); };
    const hit = new Set();
    for (let r = 0; r < ROWS; r++) { let run = 1; for (let c = 1; c <= COLS; c++) { if (c < COLS && ok(r, c) && ok(r, c - 1) && b[r][c].k === b[r][c - 1].k) run++; else { if (run >= 3) for (let k = c - run; k < c; k++) hit.add(r * COLS + k); run = 1; } } }
    for (let c = 0; c < COLS; c++) { let run = 1; for (let r = 1; r <= ROWS; r++) { if (r < ROWS && ok(r, c) && ok(r - 1, c) && b[r][c].k === b[r - 1][c].k) run++; else { if (run >= 3) for (let k = r - run; k < r; k++) hit.add(k * COLS + c); run = 1; } } }
    if (hit.size) {
      const cells = [...hit].sort((p, q) => p - q).map(i => ({ r: i / COLS | 0, c: i % COLS })).map(o => Object.assign(o, { x: b[o.r][o.c] }));
      const isChain = cells.some(o => o.x.ch);
      if (isChain) S.chain++; else if (!S.groups.length) S.chain = 1;
      cells.forEach((o, i) => { o.x.s = "m"; o.x.t = 0; o.x.ord = i; o.x.ch = false; });
      S.groups.push({ cells: cells, t: 0 });
      S.clr += cells.length; S.score += cells.length * 10 + (S.chain > 1 ? 50 * (S.chain - 1) * S.chain : 0) + (cells.length > 3 ? 30 * (cells.length - 3) : 0);
      S.best = Math.max(S.best, S.chain);
      const top = cells[0];
      if (S.chain > 1 || cells.length > 3) S.dimT = S.t + FLASH + cells.length * POPGAP;
      let dx = 0;
      if (S.chain > 1) { popTile(S.chain, "chain", top.r, top.c); dx = 1; }
      if (cells.length > 3) popTile(cells.length, "combo", top.r, top.c + dx);
    }
    /* settled panels that did not match lose their chain mark */
    if (!S.groups.length) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = b[r][c]; if (x && x.ch && ok(r, c) && !hit.has(r * COLS + c)) x.ch = false; }
    if (!busy() && !S.groups.length) { if (!b.some(row => row.some(x => x && x.ch))) S.chain = 1; }
    /* the rise: stops while anything clears */
    if (!S.groups.length) {
      S.rise += S.force ? 1 / 18 : 1 / 260;
      if (S.rise >= 1) {
        if (b[0].some(x => x)) { S.dead = 1; S.force = false; over.classList.add("on"); return; }
        b.shift(); b.push(S.nxt); S.nxt = newRow(b[ROWS - 1], b[ROWS - 2]); S.rise -= 1; S.force = false;
        if (S.cur.r > 0) S.cur.r--;
        if (S.sw) S.sw.r--;
        if (S.plan) S.plan.r--;
      }
    }
    /* the CPU */
    if (S.t > S.user && S.t >= S.nextAct && !busy()) cpu();
    hud();
  }
  function popTile(n, kind, r, c) {
    const t = document.createElement("b"); t.className = "tile " + kind + (kind === "chain" && n >= 5 ? " gold" : ""); t.textContent = n;
    const s = CELL * 1.0; t.style.cssText = "--s:" + s + "px;left:" + Math.min(c * CELL, (COLS - 1) * CELL) + "px;top:" + Math.max(0, (r - S.rise) * CELL - CELL * .2) + "px";
    pops.appendChild(t); setTimeout(() => t.remove(), 1200);
  }
  /* search every swap for the longest chain it sets off */
  function simulate(grid) {
    let chain = 0, removed = 0;
    for (; ;) {
      for (let c = 0; c < COLS; c++) { let w = ROWS - 1; for (let r = ROWS - 1; r >= 0; r--) if (grid[r][c] >= 0) { const v = grid[r][c]; grid[r][c] = -1; grid[w--][c] = v; } }
      const kill = new Set();
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 2; c++) { const v = grid[r][c]; if (v >= 0 && v === grid[r][c + 1] && v === grid[r][c + 2]) { kill.add(r * COLS + c); kill.add(r * COLS + c + 1); kill.add(r * COLS + c + 2); } }
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS - 2; r++) { const v = grid[r][c]; if (v >= 0 && v === grid[r + 1][c] && v === grid[r + 2][c]) { kill.add(r * COLS + c); kill.add((r + 1) * COLS + c); kill.add((r + 2) * COLS + c); } }
      if (!kill.size) break;
      chain++; removed += kill.size; kill.forEach(i => { grid[i / COLS | 0][i % COLS] = -1; });
    }
    return { chain, removed };
  }
  function bestSwap() {
    const base = S.b.map(row => row.map(x => x ? x.k : -1));
    let best = null, bs = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) {
      const a = base[r][c], z = base[r][c + 1]; if (a === z) continue;
      const gr = base.map(row => row.slice()); gr[r][c] = z; gr[r][c + 1] = a;
      const res = simulate(gr); if (!res.chain) continue;
      const sc = res.chain * 100 + res.removed * 6 - (Math.abs(r - S.cur.r) + Math.abs(c - S.cur.c)) + R() * 20 + (ROWS - r) * 1.5;
      if (sc > bs) { bs = sc; best = { r, c }; }
    }
    return best;
  }
  function cpu() {
    if (!S.plan) {
      S.plan = bestSwap();
      if (!S.plan) { S.force = true; S.nextAct = S.t + 40; return; }
    }
    const p = S.plan, cu = S.cur;
    if (cu.r !== p.r) cu.r += Math.sign(p.r - cu.r);
    else if (cu.c !== p.c) cu.c += Math.sign(p.c - cu.c);
    else { doSwap(); S.plan = null; S.nextAct = S.t + 26; return; }
    S.nextAct = S.t + 5;
  }
  function doSwap() {
    const { r, c } = S.cur, b = S.b, a = b[r][c], z = b[r][c + 1];
    if (S.sw || (!a && !z)) return;
    if ((a && a.s !== "n") || (z && z.s !== "n") || (a && (a.fell || a.hang)) || (z && (z.fell || z.hang))) return;
    if (r > 0 && ((!a && b[r - 1][c] && b[r - 1][c].hang) || (!z && b[r - 1][c + 1] && b[r - 1][c + 1].hang))) return;
    S.sw = { r, c, t: 0 };
  }
  /* --- draw --- */
  function draw() {
    if (!g) return;
    const b = S.b, off = S.rise * CELL, dim = S.t < S.dimT;
    g.clearRect(0, 0, COLS * CELL, ROWS * CELL);
    const danger = []; for (let c = 0; c < COLS; c++) danger.push(b[0][c] || b[1][c] || b[2][c]);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = b[r][c]; if (!x) continue;
      let f, px = c * CELL, py = r * CELL - off;
      if (S.dead) f = (ROWS - 1 - r) * 3 < S.dead ? "dead" : "squash";
      else if (x.s === "m") {
        if (x.t < FLASH) f = (x.t >> 2) & 1 ? "white" : "pale";
        else { const l = x.t - FLASH - x.ord * POPGAP; if (l < 0) f = "pale"; else if (l < 12) f = 6 + (l / 3 | 0); else continue; }
      } else if (x.land > 0) f = LAND[x.land];
      else if (danger[c]) f = DANCE[(S.t + c * 3) % 21];
      else f = dim ? "dim" : "norm";
      if (S.sw && S.sw.r === r && (S.sw.c === c || S.sw.c + 1 === c)) px += (S.sw.c === c ? 1 : -1) * S.sw.t / 4 * CELL;
      sprite(g, x.k, f, px, py, CELL);
    }
    for (let c = 0; c < COLS; c++) sprite(g, S.nxt[c].k, "dim", c * CELL, ROWS * CELL - off, CELL);
    if (!S.dead) {
      const ph = S.t % 180;
      brackets(g, S.cur.c * CELL, S.cur.r * CELL - off, CELL * 2, CELL, ph >= 26 && ph < 54, CELL);
    }
  }
  const el = { chain: $("#atChain"), best: $("#atBest"), clr: $("#atClr"), score: $("#atScore"), status: $("#atStatus"), name: $("#atName") };
  let lastHud = "";
  function hud() {
    const you = S.t <= S.user;
    const k = S.chain + "|" + S.best + "|" + S.clr + "|" + S.score + "|" + you + "|" + S.dead;
    if (k === lastHud) return; lastHud = k;
    el.chain.textContent = "×" + S.chain; el.best.textContent = "×" + S.best; el.clr.textContent = S.clr; el.score.textContent = S.score;
    el.name.textContent = you ? "YOU" : "CPU";
    el.status.textContent = S.dead ? "TOPPED OUT · FREEZING FROM THE FLOOR UP" : you ? "YOU'RE PLAYING · THE CPU TAKES OVER IF YOU STOP" : "CPU IS PLAYING · CLICK THE BOARD TO TAKE OVER";
  }
  /* --- you --- */
  const takeOver = () => { S.user = S.t + 360; S.plan = null; };
  cv.addEventListener("pointerdown", e => {
    if (S.dead) return;
    const r0 = cv.getBoundingClientRect(), x = e.clientX - r0.left, y = e.clientY - r0.top + S.rise * CELL;
    const r = Math.max(0, Math.min(ROWS - 1, y / CELL | 0)), c = Math.max(0, Math.min(COLS - 2, (x / CELL - .5) | 0));
    takeOver(); S.cur = { r, c }; doSwap(); cv.focus({ preventScroll: true });
  });
  cv.addEventListener("keydown", e => {
    const k = e.key.toLowerCase(); let used = true;
    if (k === "arrowleft" || k === "a") S.cur.c = Math.max(0, S.cur.c - 1);
    else if (k === "arrowright" || k === "d") S.cur.c = Math.min(COLS - 2, S.cur.c + 1);
    else if (k === "arrowup" || k === "w") S.cur.r = Math.max(0, S.cur.r - 1);
    else if (k === "arrowdown" || k === "s") S.cur.r = Math.min(ROWS - 1, S.cur.r + 1);
    else if (k === " " || k === "x" || k === "k") doSwap();
    else if (k === "shift" || k === "r" || k === "f") S.force = true;
    else used = false;
    if (used) { e.preventDefault(); takeOver(); }
  });
  const pb = $("#atPause");
  pb.addEventListener("click", () => { S.paused = !S.paused; pb.setAttribute("aria-pressed", S.paused); pb.textContent = S.paused ? "▶ PLAY" : "❚❚ PAUSE"; });
  $("#atRaise").addEventListener("click", () => { S.force = true; });
  $("#atNew").addEventListener("click", () => { newBoard(); });
  newBoard(); size();
  addEventListener("resize", () => { clearTimeout(size.t); size.t = setTimeout(() => { size(); draw(); }, 150); });
  const obj = { tick, draw };
  if (calm()) { S.paused = true; pb.setAttribute("aria-pressed", "true"); pb.textContent = "▶ PLAY"; atlas.addEventListener("load", draw); setTimeout(draw, 300); }
  watch(root, obj);
})();

/* =====================================================================
   SPRITE DEMOS
   ===================================================================== */
(function () {
  let C = 46;
  const D = {
    land: { w: 3, h: 3, draw(g, t) {
      for (let i = 0; i < 3; i++) {
        const tt = (t + i * 22) % 90, k = [1, 2, 4][i];
        let y = C, f = "norm";
        if (tt < 16) y = -C + tt / 16 * 2 * C;
        else { const l = tt - 16; f = l < 4 ? "squash" : l < 6 ? "lift" : l < 8 ? "lift2" : "norm"; }
        sprite(g, k, f, i * C, y, C);
        sprite(g, (k + 2) % 5, "norm", i * C, 2 * C, C);
      }
    } },
    dance: { w: 5, h: 2, draw(g, t) { for (let c = 0; c < 5; c++) for (let r = 0; r < 2; r++) sprite(g, (c + r * 2) % 5, DANCE[(t + c * 3) % 21], c * C, r * C, C); } },
    clear: { w: 3, h: 2, draw(g, t) {
      const tt = t % 150, top = [3, 0, 4];
      for (let c = 0; c < 3; c++) {
        let f;
        if (tt < 40) f = (tt >> 2) & 1 ? "white" : "pale";
        else { const l = tt - 40 - c * 12; f = l < 0 ? "pale" : l < 12 ? 6 + (l / 3 | 0) : null; }
        const gone = tt >= 76;
        if (!gone && f !== null) sprite(g, 2, f, c * C, C, C);
        let y = 0, ft = "norm";
        if (gone) { const l = tt - 76; if (l < 8) y = 0; else if (l < 18) y = (l - 8) / 10 * C; else { y = C; const q = l - 18; ft = q < 4 ? "squash" : q < 6 ? "lift" : q < 8 ? "lift2" : "norm"; } }
        sprite(g, top[c], ft, c * C, y, C);
      }
    } },
    dim: { w: 4, h: 3, draw(g, t) {
      const tt = t % 160, on = tt >= 40 && tt < 130;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        const isLit = r === 1, k = isLit ? 0 : 1 + (r * 4 + c * 3) % 4;
        const f = on ? (isLit ? ((tt >> 2) & 1 ? "white" : "pale") : "dim") : "norm";
        sprite(g, k, f, c * C, r * C, C);
      }
      if (on) { g.save(); const s = 1 + Math.max(0, .25 - (tt - 40) / 40); g.translate(3.5 * C, .5 * C); g.scale(s, s); tileDraw(g, "×2", -C * .42, -C * .42, C * .84, "#3fa2e8", "#1b62c3"); g.restore(); }
    } },
    freeze: { w: 4, h: 3, draw(g, t) {
      const tt = t % 170, map = [[2, 0, 3, 1], [4, 2, 0, 3], [1, 3, 2, 4]];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        const rowFromFloor = 2 - r; const frozen = tt > 30 + rowFromFloor * 14 && tt < 150;
        sprite(g, map[r][c], frozen ? "dead" : (tt > 20 && tt < 150 ? "squash" : "norm"), c * C, r * C, C);
      }
    } },
    cursor: { w: 3, h: 2, draw(g, t) {
      sprite(g, 0, "norm", 0, 0, C); sprite(g, 3, "norm", C, 0, C); sprite(g, 2, "norm", 2 * C, 0, C);
      sprite(g, 4, "norm", 0, C, C); sprite(g, 1, "norm", C, C, C); sprite(g, 0, "norm", 2 * C, C, C);
      const ph = t % 180; brackets(g, C * .5, C * .5, C * 2, C, ph >= 26 && ph < 54, C);
    } },
    garbage: { w: 4, h: 2, draw(g, t) {
      const tt = t % 200, row = [0, 1, 2, 0], turn = [3, 1, 4, 2];
      for (let c = 0; c < 4; c++) {
        const y = tt < 24 ? -C + tt / 24 * C : 0;
        const st = tt - 70 - c * 10;
        if (tt < 70 || st < 0) sprite(g, 5, row[c], c * C, y + 0, C);
        else if (st < 18) sprite(g, 5, (st >> 2) & 1 ? 3 : row[c], c * C, 0, C);
        else if (tt < 185) sprite(g, turn[c], st < 22 ? "squash" : st < 24 ? "lift" : st < 26 ? "lift2" : "norm", c * C, 0, C);
        sprite(g, (c + 3) % 5, "norm", c * C, C, C);
      }
    } }
  };
  function tileDraw(g, txt, x, y, s, a, b) {
    const gr = g.createLinearGradient(0, y, 0, y + s); gr.addColorStop(0, "#86def9"); gr.addColorStop(.5, a); gr.addColorStop(1, b);
    g.fillStyle = gr; g.strokeStyle = "#eef2f7"; g.lineWidth = 3;
    const rr = s * .18; g.beginPath(); g.moveTo(x + rr, y); g.arcTo(x + s, y, x + s, y + s, rr); g.arcTo(x + s, y + s, x, y + s, rr); g.arcTo(x, y + s, x, y, rr); g.arcTo(x, y, x + s, y, rr); g.closePath(); g.fill(); g.stroke();
    g.font = "700 " + (s * .58) + "px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = s * .12; g.strokeStyle = "#0d0b14"; g.strokeText(txt, x + s / 2, y + s * .54); g.fillStyle = "#ffd84a"; g.fillText(txt, x + s / 2, y + s * .54);
  }
  $$("#demos canvas").forEach(cv => {
    const d = D[cv.dataset.demo]; if (!d) return;
    /* every demo draws in units of C; shrink C so the widest one still fits its card */
    const room = cv.closest(".demo").clientWidth - 28;
    C = Math.max(24, Math.min(46, Math.floor(room / d.w)));
    const cs = C, g = fitCanvas(cv, d.w * cs, d.h * cs);
    let t = 0;
    const obj = { tick() { t++; }, draw() { C = cs; g.clearRect(0, 0, d.w * cs, d.h * cs); d.draw(g, t); } };
    if (calm()) { t = 45; const once = () => obj.draw(); atlas.complete ? once() : atlas.addEventListener("load", once); return; }
    watch(cv, obj);
  });
})();

/* =====================================================================
   OLD VS NEW
   ===================================================================== */
(function () {
  const PAIRS = [
    ["menu", "TITLE SCREEN", "hub_old_title", "hub_new_title", "A red pixel logo over a cartoon globe became Earth from orbit, Kendra and Esther enormous at the sides, and the new Puzzle Panic logo."],
    ["menu", "MAIN MENU", "hub_old_hub", "hub_new_hub", "Salvation District's street is now Meridian Valley as an illustrated overmap, with every mode standing on a landmark."],
    ["menu", "STORY SELECT", "hub_old_campaign", "hub_new_campaign", "Story moved into the blue shell: light-ray cards cut out of the portraits, coloured name tags and a Cutscene Theater bar."],
    ["menu", "VERSUS", "hub_old_stadium", "hub_new_stadium", "The Twin Stadiums became a metal plate and three tiles (1P VS CPU, 2P LOCAL, ONLINE) over Earth from orbit."],
    ["menu", "1P SETUP", "hub_old_p1", "hub_new_p1", "Cut-out splashes, a mini-portrait grid with corner-bracket cursors, a GAME LV. panel of difficulty bubbles and a stage strip."],
    ["menu", "2P SETUP", "hub_old_p2", "hub_new_p2", "The same VS select for two players: cyan and red cursors, white nameplates, START in the corner."],
    ["menu", "THE ARCADE", "hub_old_arcade", "hub_new_arcade", "Save slots in the blue shell, with tile tabs and indigo save bars."],
    ["menu", "THE TIME ZONE", "hub_old_time", "hub_new_time", "It used to be a purple room with an eyeball on a phone. Now the clock runs backwards. Scroll down. Or don't."],
    ["menu", "P.E.", "hub_old_pe", "hub_new_pe", "The runners on light-ray cards, a record strip, the circuit, and ON YOUR MARKS! as the big ellipse."],
    ["menu", "OPTIONS", "hub_old_spa", "hub_new_spa", "The Spa for Basic Bitches is now OPTIONS: four big tiles opening sliders and pill toggles, on the same save."],
    ["menu", "WEEKEND SELECT", "hub_old_madison", "hub_new_madison", "Madison cut out over a painted sunset room, the eight endings, and PLAY ENDING as the big ellipse."],
    ["match", "KENDRA'S CAMPAIGN", "camp_old_vs", "camp_new_vs", "The classic engine against SHOWDOWN: flat painted panels, pods in the fighters' colours, side pipes, the fighter as the playfield."],
    ["match", "ESTHER'S CAMPAIGN", "camp_old_esther", "camp_new_esthers", "Esther's first fight, then and now."],
    ["match", "HUB 1P MATCH", "hubplay_old_1p", "hubplay_new_1p", "Hub matches got the new painted panels too, and now end with pod shells and WIN! / LOSE."],
    ["match", "P.E. RUN", "hubplay_old_pe", "hubplay_new_pe", "P.E. plays in the marathon pod: crown, bevel, dark cards with cyan pills."],
    ["wam", "WEEKEND · BOARD", "wam_old_board", "wam_new_notes", "A different game in the right clothes, then the real line game: the picture full-screen, the well a 22% veil over it."],
    ["wam", "WEEKEND · DIALOGUE", "wam_old_vn", "wam_new_vn", "The same words with a new writer: whole lines laid out up front, the name in yellow marker, a skip arrow."],
    ["wam", "WEEKEND · PHONE", "wam_old_phone", "wam_new_phone", "The phone's pale-cyan LCD with black texting type and outlined rows."]
  ];
  const cmp = $("#cmp"), inp = $("#cmpRange"), oI = $("#cmpOld"), nI = $("#cmpNew"), title = $("#cmpTitle"), text = $("#cmpText"), th = $("#thumbs");
  const src = n => N + "shots/" + n + ".webp";
  th.innerHTML = PAIRS.map((p, i) => '<button class="thumb" data-i="' + i + '" data-g="' + p[0] + '" aria-pressed="' + (i === 0) + '"><img alt="" loading="lazy"><span>' + p[1] + "</span></button>").join("");
  $$(".thumb img", th).forEach((im, i) => { im.src = src(PAIRS[i][3]); });
  const set = v => { cmp.style.setProperty("--p", v + "%"); };
  inp.addEventListener("input", () => set(inp.value));
  function show(i) {
    const p = PAIRS[i]; let n = 0; cmp.classList.add("loading");
    const a = new Image(), b = new Image();
    const done = () => { if (++n < 2) return; oI.src = a.src; nI.src = b.src; oI.alt = "Before the update: " + p[1]; nI.alt = "2.7.0: " + p[1]; cmp.classList.remove("loading"); };
    a.onload = b.onload = a.onerror = b.onerror = done; a.src = src(p[2]); b.src = src(p[3]);
    title.textContent = p[1]; text.textContent = p[4];
    $$(".thumb", th).forEach(t => t.setAttribute("aria-pressed", t.dataset.i == i));
  }
  th.addEventListener("click", e => { const t = e.target.closest(".thumb"); if (t) show(+t.dataset.i); });
  $$(".chips .btn").forEach(btn => btn.addEventListener("click", () => {
    const f = btn.dataset.filter;
    $$(".chips .btn").forEach(x => x.setAttribute("aria-pressed", x === btn));
    let first = -1;
    $$(".thumb", th).forEach(t => { const on = f === "all" || t.dataset.g === f; t.hidden = !on; if (on && first < 0) first = +t.dataset.i; });
    if (first >= 0) show(first); th.scrollLeft = 0;
  }));
  $$("[data-jump]").forEach(a => a.addEventListener("click", () => { const b = $('.chips .btn[data-filter="' + a.dataset.jump + '"]'); if (b) b.click(); }));
  text.textContent = PAIRS[0][4];
  /* a little wiggle the first time it scrolls into view, so it reads as draggable */
  if (!calm()) {
    const wio = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; wio.disconnect();
      const t0 = performance.now();
      (function f(now) { const k = (now - t0) / 1400; if (k >= 1) { set(50); inp.value = 50; return; } const v = 50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k); set(v); requestAnimationFrame(f); })(t0);
    }, { threshold: .6 });
    wio.observe(cmp);
  }
})();

/* =====================================================================
   WEEKEND: the 17 boards
   ===================================================================== */
(function () {
  const B = [["1-0", 2, 1, "MARATHON"], ["1-0", 1, 3, "FIRST IMP."], ["1-1", 0, 5], ["1-2", -1, 6], ["1-3", -2, 7], ["1-4", -3, 15], ["1-5", -4, 16],
    ["2-1", 1, 3], ["2-2", 0, 5], ["2-3", -1, 6], ["2-4", -2, 7], ["2-5", -3, 15], ["2-6", -4, 16], ["2-7", -5, 17], ["2-8", -6, 18], ["2-9", -7, 22], ["2-10", -8, 25]];
  $("#bars").innerHTML = B.map((b, i) => '<div class="b' + (b[0][0] === "2" ? " e2" : "") + '" style="--v:' + b[2] + ';transition-delay:' + (i * .04) + 's" title="Stage ' + b[0] + (b[3] ? " · " + b[3] : "") + ": speed " + b[2] + ", depth " + b[1] + '"><span>' + b[2] + "</span></div>").join("");
  $("#ticksRow").innerHTML = B.map(b => "<div>" + b[0] + "<em>" + (b[1] > 0 ? "+" : "") + b[1] + "</em></div>").join("");
})();

/* =====================================================================
   THE TIME ZONE
   ===================================================================== */
(function () {
  const tz = $("#timezone"), clock = $("#clock");
  let h = "";
  for (let n = 1; n <= 12; n++) { const a = n / 12 * Math.PI * 2; h += '<span class="num' + (n === 12 ? " t" : "") + '" style="left:' + (50 + Math.sin(a) * 39).toFixed(2) + "%;top:" + (50 - Math.cos(a) * 39).toFixed(2) + '%">' + (n === 12 ? "13" : n) + "</span>"; }
  clock.insertAdjacentHTML("afterbegin", h);
  const R = rnd(13); let d = "";
  for (let i = 0; i < 24; i++) d += '<i style="left:' + (R() * 99).toFixed(1) + "%;width:" + (6 + R() * 16).toFixed(0) + "px;height:" + (40 + R() * 220).toFixed(0) + "px;opacity:" + (.45 + R() * .5).toFixed(2) + ";--d:" + (6 + R() * 8).toFixed(1) + "s;--dl:" + (-R() * 10).toFixed(1) + 's"></i>';
  $("#drips").innerHTML = d;
  let e = "";
  /* in the margins and above the text, never over it */
  [[2, 5, 1], [88, 7, 1.2], [1, 34, .8], [93, 30, .8], [1.5, 93, 1], [90, 94, 1.1]].forEach(([x, y, s], i) => {
    const cls = "eye" + (i > 1 && i < 4 ? " side" : "");
    e += '<span class="' + cls + '" style="left:' + x + "%;top:" + y + "%;transform:scale(" + s + ");animation-delay:" + (-i * 1.3) + 's"></span><span class="' + cls + '" style="left:calc(' + x + "% + " + Math.round(58 * s) + "px);top:" + y + "%;transform:scale(" + s + ");animation-delay:" + (-i * 1.3) + 's"></span>';
  });
  $("#eyes").innerHTML = e;
  const hr = $("#hHr"), mn = $("#hMn"), sc = $("#hSc");
  const start = Date.now();
  function hands() {
    /* it runs backwards from 3:14 */
    const s = 3 * 3600 + 14 * 60 - (Date.now() - start) / 1000;
    hr.style.transform = "rotate(" + (s / 43200 * 360) + "deg)"; mn.style.transform = "rotate(" + (s / 3600 * 360) + "deg)"; sc.style.transform = "rotate(" + (Math.floor(s) * 6) + "deg)";
  }
  hands();
  const lines = ["it is 3:14 again.", "you were here yesterday.", "the bell doesn't ring in here.", "don't count to thirteen.", "she's still in the stack."];
  const wh = $("#whisper");
  if (calm()) { wh.textContent = lines[0]; return; }
  let on = false;
  new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(tz);
  setInterval(() => { if (on) hands(); }, 1000);
  let li = 0, ci = 0, dir = 1, hold = 0;
  setInterval(() => {
    if (!on) return;
    if (hold > 0) { hold--; return; }
    const L = lines[li];
    if (dir > 0) { ci++; if (ci >= L.length) { dir = -1; hold = 24; } }
    else { ci -= 2; if (ci <= 0) { ci = 0; dir = 1; li = (li + 1) % lines.length; hold = 8; } }
    wh.textContent = L.slice(0, ci);
  }, 70);
  setInterval(() => { if (!on || Math.random() > .35) return; clock.classList.add("inv"); setTimeout(() => clock.classList.remove("inv"), 70); }, 3000);
})();

/* =====================================================================
   THE LADDER
   ===================================================================== */
(function () {
  const L = [["KENDRA", "#d8202f", 5, 1, 6, 2, 11], ["ESTHER", "#ff7ac0", 5, 5, 10, 12, 22], ["MADISON", "#3fbf5a", 7, 9, 18, 23, 41], ["OWEN", "#ffb023", 9, 12, 26, 30, 50], ["FELIX", "#5aa8ff", 9, 16, 30, 36, 51]];
  $("#ladRows").innerHTML = L.map((r, i) => {
    const sp = '<div class="track" data-l="SPEED" style="--m:30;--g:29;--a:' + r[3] + ";--b:" + r[4] + '"><span class="bar" style="transition-delay:' + (i * .12) + 's"></span><span class="v' + (r[4] > 22 ? " in" : "") + '">' + r[3] + " → " + r[4] + "</span></div>";
    const cp = '<div class="track" data-l="CPU" style="--m:51;--g:50;--a:' + r[5] + ";--b:" + r[6] + '"><span class="bar" style="transition-delay:' + (i * .12 + .2) + 's"></span><span class="v' + (r[6] > 40 ? " in" : "") + '">' + r[5] + " → " + r[6] + "</span></div>";
    return '<div class="lrow" style="--c:' + r[1] + '"><div class="lname"><i></i><span>' + r[0] + "<small>" + r[2] + " FIGHTS</small></span></div>" + sp + cp + "</div>";
  }).join("");
})();

/* =====================================================================
   THE ATLAS INSPECTOR
   ===================================================================== */
(function () {
  const cells = $("#atlasCells"), pn = $("#inspPn"), nm = $("#inspName"), fr = $("#inspFrame"), tx = $("#inspText");
  const TEXT = { norm: "The resting frame.", lift: "The object hops 3px inside the tile: landing and the danger dance.", lift2: "The top of the hop, 6px up. The tile itself never moves.", squash: "Squashed on landing, and while the stack is topped out.", white: "The clear strobe: white…", pale: "…and lit. They alternate five times.", icon0: "The pop, biggest first: the object leaves its tile.", icon1: "Pop, second size.", icon2: "Pop, third size.", icon3: "The last, smallest pop before it's gone.", dead: "Frozen: bright and saturated, never grey.", dim: "Lights down: every panel not in the chain." };
  const GTEXT = ["A note (garbage), first variant.", "A note, second variant.", "A note, third variant.", "A note breaking into a panel."];
  let h = "";
  for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) {
    const empty = r === 5 && c > 3;
    h += '<button type="button" data-r="' + r + '" data-c="' + c + '"' + (empty ? ' tabindex="-1" disabled' : "") + ' aria-label="' + OBJ[r] + ", " + (r === 5 ? "variant " + (c + 1) : FRAME_NAME[c]) + '"></button>';
  }
  cells.innerHTML = h;
  $("#atlasCols").innerHTML = FRAME_NAME.map(n => "<span>" + n + "</span>").join("");
  const pick = b => {
    const r = +b.dataset.r, c = +b.dataset.c;
    pn.style.backgroundPosition = c * 100 / 11 + "% " + r * 20 + "%";
    nm.textContent = OBJ[r]; fr.textContent = r === 5 ? (c === 3 ? "BREAK" : "VARIANT " + (c + 1)) : FRAME_NAME[c];
    tx.textContent = r === 5 ? GTEXT[c] : TEXT[FR[c]];
  };
  cells.addEventListener("pointerover", e => { const b = e.target.closest("button"); if (b && !b.disabled) pick(b); });
  cells.addEventListener("focusin", e => { const b = e.target.closest("button"); if (b) pick(b); });
  cells.addEventListener("click", e => { const b = e.target.closest("button"); if (b) pick(b); });
})();

/* =====================================================================
   LIGHTBOX
   ===================================================================== */
(function () {
  const lb = $("#lb"), img = $("#lbImg"), cap = $("#lbCap");
  let list = [], i = 0, back = null;
  function capOf(el) {
    const fig = el.closest("figure, .frame");
    const fc = fig && fig.querySelector("figcaption, p");
    return (fc ? fc.innerHTML : "") || el.alt;
  }
  function open(el) {
    list = $$("img.z").filter(x => x.offsetParent !== null); i = list.indexOf(el); back = document.activeElement;
    show(); lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbX").focus();
  }
  function show() {
    const el = list[i]; img.src = el.currentSrc || el.src; img.alt = el.alt;
    cap.innerHTML = capOf(el) + "<small>" + (i + 1) + " / " + list.length + " · ← → TO BROWSE · ESC TO CLOSE</small>";
  }
  function close() { lb.hidden = true; document.body.style.overflow = ""; img.removeAttribute("src"); if (back) back.focus(); }
  const go = d => { i = (i + d + list.length) % list.length; show(); };
  document.addEventListener("click", e => { const el = e.target.closest("img.z"); if (el) { e.preventDefault(); open(el); } });
  $$("img.z").forEach(el => { el.tabIndex = 0; el.setAttribute("role", "button"); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(el); } }); });
  $("#lbX").addEventListener("click", close); $("#lbP").addEventListener("click", () => go(-1)); $("#lbN").addEventListener("click", () => go(1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1);
    else if (e.key === "Tab") { const f = [$("#lbX"), $("#lbP"), $("#lbN")]; const k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + 3) % 3].focus(); }
  });
})();

/* hidden banner art until it exists on disk: fall back to the VS art */
const bi = $("#bannerImg"); if (bi) bi.addEventListener("error", () => { bi.src = N+"art/vs.webp"; }, { once: true });
})();
