(function () {
"use strict";
const A = "art/bts-part-1/";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function rnd(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------------------------------------------------------- the seam */
const hero = $("#top"), wip = $("#wipLyr"), edge = $("#edgeLyr"), seam = $("#seam");
const R = rnd(31), J = []; for (let y = 0; y <= 100; y += 2.5) J.push([(R() - .5) * 22 + Math.sin(y / 6) * 5, y]);
function setSeam(p) {
  hero.style.setProperty("--p", p + "%");
  const pts = off => J.map(([j, y]) => "calc(" + p + "% + " + (j + off).toFixed(1) + "px) " + y + "%").join(",");
  wip.style.clipPath = "polygon(" + pts(0) + ",100% 100%,100% 0%)";
  edge.style.clipPath = "polygon(" + pts(-10) + ",100% 100%,100% 0%)";
}
seam.addEventListener("input", () => { hero.classList.add("touched"); setSeam(+seam.value); });
setSeam(50);
if (!calm()) {
  /* the reveal: all final, then the studio tears in */
  setSeam(100); const t0 = performance.now() + 500;
  (function f(now) { const k = Math.max(0, Math.min(1, (now - t0) / 1500)), e = 1 - Math.pow(1 - k, 3), p = 100 - 50 * e; setSeam(p); seam.value = p; if (k < 1) requestAnimationFrame(f); })(performance.now());
}

/* ---------------------------------------------------------- nav + reveals */
const nav = $("#nav"), links = $$(".nav a.lk"), secs = links.map(a => $(a.getAttribute("href")));
function onScroll() {
  nav.classList.toggle("show", scrollY > hero.offsetHeight - 80);
  let cur = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .35) cur = i; });
  links.forEach((a, i) => a.classList.toggle("on", i === cur));
}
addEventListener("scroll", onScroll, { passive: true }); onScroll();
function countUp(el) {
  const v = +el.dataset.count; if (calm()) return; const t0 = performance.now();
  (function f(now) { const k = Math.min(1, (now - t0) / 1300), n = Math.round(v * (1 - Math.pow(1 - k, 3))); el.textContent = n.toLocaleString("en-US"); if (k < 1) requestAnimationFrame(f); })(t0);
}
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add("in"); io.unobserve(e.target); $$("[data-count]", e.target).forEach(countUp); if (e.target.matches("[data-count]")) countUp(e.target); }), { threshold: .1 });
$$(".rv, #scount, #loc").forEach(el => io.observe(el));
$$(".stat").forEach(el => io.observe(el));

/* ---------------------------------------------------------- the cast */
const CAST = {
  kendra: { full: "KENDRA LANE", tag: "The one who shows up", col: "#d8202f", pal: { skin: "#c98d63", hair: "#241813", top: "#b32b3a", top2: "#f0e6d2", legs: "#2b3a4a", shoe: "#17181c" } },
  esther: { full: "ESTHER GRACE", tag: "Pastor's daughter, allegedly", col: "#ff7ac0", pal: { skin: "#e8c39c", hair: "#d9bd6e", top: "#efb3cc", top2: "#ffffff", legs: "#e3d6c0", shoe: "#f4f0e6" } },
  madison: { full: "MADISON DEWITT", tag: "The house, the party, the problem", col: "#3fbf5a", pal: { skin: "#e6bc96", hair: "#2e1c14", top: "#d2a53f", top2: "#241c14", legs: "#15161c", shoe: "#c79a35" } },
  owen: { full: "OWEN", tag: "Campaign 04 · OFFLINE", col: "#ffb023", pal: { skin: "#d9a271", hair: "#7a5628", top: "#3566c4", top2: "#e8eef6", legs: "#2a2f38", shoe: "#e8e4da" } },
  felix: { full: "FELIX", tag: "Campaign 05 · EVIDENCE", col: "#5aa8ff", pal: { skin: "#7d5537", hair: "#1a120d", top: "#2b3a46", top2: "#9fb2be", legs: "#22262c", shoe: "#3a4048" } }
};
const sheetOf = id => A + "src/sheet_" + id + ".webp";
/* walkers: the front-facing walk is row 0, frames 0–5 */
(function () {
  const crew = $("#crew"), ids = Object.keys(CAST);
  ids.forEach((id, i) => {
    const w = document.createElement("div"); w.className = "walker";
    w.style.backgroundImage = "url('" + sheetOf(id) + "')";
    w.style.backgroundPosition = "0 -360px"; /* row 2 is the right-facing walk; 180px a row at 3x */
    w.style.animationDuration = (16 + i * 1.7) + "s"; w.style.animationDelay = (-i * 3.4) + "s";
    w.innerHTML = "<span>" + id.toUpperCase() + "</span>"; crew.appendChild(w);
    if (calm()) return;
    let f = 0; setInterval(() => { f = (f + 1) % 6; w.style.backgroundPosition = (-f * 96) + "px -360px"; }, 120);
  });
})();
/* the turntable */
(function () {
  const spr = $("#ttSpr"), dirEl = $("#ttDir"), picks = $("#ttPicks"), chips = $("#ttChips");
  const ORDER = [[0, "FRONT"], [2, "RIGHT"], [3, "BACK"], [1, "LEFT"]];
  let who = "kendra", d = 0, f = 0, spin = !calm(), walk = !calm(), tick = 0;
  picks.innerHTML = Object.keys(CAST).map(id => '<button class="btn sm" data-id="' + id + '" aria-pressed="' + (id === who) + '">' + id.toUpperCase() + "</button>").join("");
  function draw() {
    const [row, name] = ORDER[d];
    spr.style.backgroundImage = "url('" + sheetOf(who) + "')";
    spr.style.backgroundPosition = (-(walk ? f : 0) * 192) + "px " + (-row * 360) + "px";
    dirEl.textContent = name;
    spr.setAttribute("aria-label", CAST[who].full + ", facing " + name.toLowerCase());
  }
  function pick(id) {
    who = id; const C = CAST[id];
    $("#ttName").textContent = C.full; $("#ttTag").textContent = C.tag; $("#ttTag").style.color = C.col;
    chips.innerHTML = Object.entries(C.pal).map(([k, v]) => '<div><i style="background:' + v + '"></i>' + k + "<br>" + v + "</div>").join("");
    $$("button", picks).forEach(b => b.setAttribute("aria-pressed", b.dataset.id === id));
    draw();
  }
  picks.addEventListener("click", e => { const b = e.target.closest("button"); if (b) pick(b.dataset.id); });
  $("#ttL").addEventListener("click", () => { d = (d + 3) % 4; draw(); });
  $("#ttR").addEventListener("click", () => { d = (d + 1) % 4; draw(); });
  const sb = $("#ttSpin"), wb = $("#ttWalk");
  sb.setAttribute("aria-pressed", spin); wb.setAttribute("aria-pressed", walk);
  sb.addEventListener("click", () => { spin = !spin; sb.setAttribute("aria-pressed", spin); });
  wb.addEventListener("click", () => { walk = !walk; wb.setAttribute("aria-pressed", walk); draw(); });
  setInterval(() => { tick++; if (walk) f = (f + 1) % 6; if (spin && tick % 6 === 0) d = (d + 1) % 4; draw(); }, 130);
  pick("kendra");
})();

/* ---------------------------------------------------------- script counts */
(function () {
  const L = [["DUO", 234, "#ff9ad0"], ["SQUAD", 184, "#ffd84a"], ["FELIX", 167, "#5aa8ff"], ["OWEN", 139, "#ffb023"], ["MADISON", 130, "#3fbf5a"], ["ESTHER", 98, "#ff7ac0"], ["KENDRA", 74, "#d8202f"]];
  $("#sbars").innerHTML = L.map((r, i) => '<div class="sbar" style="--v:' + r[1] + ";--c:" + r[2] + '"><span>' + r[0] + '</span><i style="transition-delay:' + (i * .08) + 's"></i><span>' + r[1] + "</span></div>").join("") +
    '<div class="sbar" style="margin-top:14px;border-top:1px solid rgba(255,255,255,.15);padding-top:10px"><span>TOTAL</span><span></span><span>1,026</span></div>';
})();

/* ---------------------------------------------------------- wireframe vs final */
(function () {
  const D = [
    [A+"src/title_wire.webp", A+"hero-final.webp", "The title: the logo is a box of boxes. Everything else (the Earth, the girls) is paint behind it."],
    [A+"src/ui_hub_wire.webp", A+"ui-hub-final.webp", "The main menu: eight labels, two ellipses, one map. The map does the rest."],
    [A+"src/ui_campaign_wire.webp", A+"ui-campaign-final.webp", "Story select: five cards, two wide cards, a bar, two buttons. The light rays are painted."],
    [A+"src/ui_p1_wire.webp", A+"ui-p1-final.webp", "1P setup: the portrait grid, the GAME LV. bubbles, the stage strip, the nameplates."]
  ];
  const box = $("#dcmp"), r = $("#dRange"), cap = $("#dCap");
  const set = () => box.style.setProperty("--p", r.value + "%");
  r.addEventListener("input", set); set();
  function show(i) { $("#dWire").src = D[i][0]; $("#dFin").src = D[i][1]; cap.textContent = D[i][2]; $$(".dtabs [data-d]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.d === i)); }
  $$(".dtabs [data-d]").forEach(b => b.addEventListener("click", () => show(+b.dataset.d)));
  show(0);
})();

/* ---------------------------------------------------------- the Earth, annotated */
(function () {
  const W = 1920, H = 1080, cx = W * .5, Rr = 2600, H0 = H * .43, hz = x => H0 + (x - cx) * (x - cx) / (2 * Rr);
  const path = f => { let d = ""; for (let x = 0; x <= W; x += 12) d += (d ? "L" : "M") + x + " " + f(x).toFixed(1); return d; };
  let s = '<path d="' + path(hz) + '" fill="none" stroke="#8fe3ff" stroke-width="4"/>';
  [30, 15, 8, 5, 3.4, 2.4, 1.7, 1.2, .85, .6, .42].forEach(z => { const dy = 230 / z - 3; s += '<path d="' + path(x => hz(x) + dy) + '" fill="none" stroke="rgba(143,227,255,.5)" stroke-width="2" stroke-dasharray="14 10"/>'; });
  for (let k = -9; k <= 9; k++) { if (!k) continue; const X = k * .08; let d = ""; for (let dy = 0; dy <= 640; dy += 16) { const x = cx + X * 520 * (dy + 3) / 230; d += (d ? "L" : "M") + x.toFixed(1) + " " + (hz(x) + dy).toFixed(1); } s += '<path d="' + d + '" fill="none" stroke="rgba(143,227,255,.35)" stroke-width="2" stroke-dasharray="5 9"/>'; }
  const sx = W * .82, sy = hz(sx) + 4;
  s += '<circle cx="' + sx + '" cy="' + sy + '" r="260" fill="none" stroke="#ffd84a" stroke-width="3" stroke-dasharray="16 12"/><path d="M' + (sx - 30) + " " + sy + "H" + (sx + 30) + "M" + sx + " " + (sy - 30) + "V" + (sy + 30) + '" stroke="#ffd84a" stroke-width="3"/>';
  s += '<path d="M' + (cx - 520) + " " + hz(cx - 520).toFixed(1) + "V" + H + '" stroke="#ff8a96" stroke-width="4" stroke-dasharray="18 12"/><path d="M' + (cx - 534) + " " + (H - 34) + "L" + (cx - 520) + " " + (H - 6) + "L" + (cx - 506) + " " + (H - 34) + '" fill="none" stroke="#ff8a96" stroke-width="4"/>';
  $("#earthSvg").innerHTML = s;
  const lbl = (x, y, c, t) => '<div class="lbl ' + c + '" style="left:' + (x / W * 100) + "%;top:" + (y / H * 100) + '%">' + t + "</div>";
  $("#earthLbl").innerHTML =
    lbl(700, 380, "c", "the limb: y = H₀ + (x − cx)² / 2R") +
    lbl(1280, 360, "y", "sun · 82% across · glare r 260") +
    lbl(470, 760, "r", "R = 2600 ↓<br>the centre is 2.6k px below the screen") +
    lbl(1080, 870, "", "cloud rows: z = 230 / (dy + 3)<br>they squash toward the horizon") +
    lbl(120, 120, "", "★ 260 stars, above the limb only") +
    lbl(60, 520, "c", "H₀ = 43% of the screen");
  const box = $("#earthBox"), t = $("#earthT");
  t.addEventListener("click", () => { const on = box.classList.toggle("plain"); t.setAttribute("aria-pressed", !on); t.textContent = on ? "NOTES OFF" : "NOTES ON"; });
  const st = $("#stack"); st.addEventListener("click", () => st.classList.toggle("open"));
})();

/* ---------------------------------------------------------- bloopers */
(function () {
  const B = [
    ["Three combos, one answer", "<code>garbageFor</code> gave combo 6, combo 7 and combo 8 the identical attack. Nobody noticed, because they all looked big.", "COMBO VOICE · v1.8"],
    ["The disappearing dollars", "<code>String.replace()</code> treats <code>$$</code> as an escape. Appending a module with <code>replace()</code> silently ate characters out of the code.", "SHOWDOWN · v2.3"],
    ["The ghost build", "The dev server cached the page. Re-navigating the same URL after a fix kept testing the old build, which kept being broken.", "SHOWDOWN · v2.3"],
    ["The invisible letters", "A leftover <code>.sd-doors i</code> rule from the old doors was hiding the fill of the new WIN! letters.", "THE FINALE · v2.4"],
    ["The checkpoint nobody called", "<code>checkpoint()</code> was defined, documented and never called. Every death sent you back to the start.", "DESCENT · Ch. 1"],
    ["The impossible wall-jump", "One wall-jump in Descent was physically impossible to make. The level looked fine. It just couldn't be finished.", "DESCENT · Ch. 1"],
    ["Always false", "<code>hhHas(\"$\")</code> is always false, and two benchmarks reported their results confidently anyway.", "THE HELL AI · v1.9"],
    ["Zero bytes free", "Capturing screenshots for the SHOWDOWN blog filled the C: drive to exactly 0 bytes. The capture tool now cleans up after itself.", "THIS VERY WEBSITE"],
    ["Every shot is the banner", "Smooth scrolling made every section screenshot catch the hero instead. Eleven pictures of the same banner.", "THIS VERY WEBSITE"],
    ["Continuity error", "In Full House, pixel Esther's hair is <code>#d9bd6e</code>: gold. HD Esther is pink. Somebody tell her.", "SPOTTED MAKING THIS PAGE"]
  ];
  $("#reel").innerHTML = B.map((b, i) => '<article class="take rv' + (i % 3 ? " d" + (i % 3) : "") + '"><span class="no">TAKE ' + (i + 1) + '</span><h3>' + b[0] + "</h3><p>" + b[1] + '</p><span class="src">' + b[2] + '</span><span class="cut">CUT!</span></article>').join("");
  $$("#reel .rv").forEach(el => io.observe(el));
})();

/* ---------------------------------------------------------- the wall: pins and string */
(function () {
  const cork = $("#cork"), svg = $("#string");
  function lay() {
    $$(".pin", cork).forEach(p => p.remove());
    if (innerWidth <= 800) return;
    const cb = cork.getBoundingClientRect(), pts = [];
    $$("[data-pin]", cork).forEach(el => {
      const b = el.getBoundingClientRect(), x = b.left - cb.left + b.width / 2, y = b.top - cb.top + 8;
      const p = document.createElement("span"); p.className = "pin"; p.style.left = (x - 9) + "px"; p.style.top = (y - 9) + "px"; cork.appendChild(p); pts.push([x, y]);
    });
    const order = [0, 1, 2, 5, 4, 3, 6];
    svg.setAttribute("viewBox", "0 0 " + cb.width + " " + cb.height);
    svg.innerHTML = '<path d="' + order.filter(i => pts[i]).map((i, k) => (k ? "L" : "M") + pts[i][0].toFixed(0) + " " + pts[i][1].toFixed(0)).join("") + '" fill="none" stroke="#c4001a" stroke-width="3" stroke-linejoin="round" opacity=".85"/>';
  }
  addEventListener("resize", () => { clearTimeout(lay.t); lay.t = setTimeout(lay, 150); });
  addEventListener("load", lay); setTimeout(lay, 600);
})();

/* ---------------------------------------------------------- lightbox */
(function () {
  const lb = $("#lb"), img = $("#lbImg"), cap = $("#lbCap"); let list = [], i = 0, back = null;
  const capOf = el => { const f = el.closest("figure"); const c = f && f.querySelector("figcaption, span"); return (c ? c.textContent : "") || el.alt; };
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
