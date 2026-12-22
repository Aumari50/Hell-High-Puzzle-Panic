/* The little board on the page: the game's rules, cut down to one player and no trash. The big one is in the game. */
"use strict";
const W = 6, H = 8, FLASH = 40, EACH = 7, TAIL = 14, SWAP = 5, FALL = 3, RISE = 22;
class Board {
  constructor(rows, seed) { this.g = Array.from({ length: H }, () => Array(W).fill(null)); this.seed = seed || 1; this.chain = 0; this.best = 0; this.cleared = 0; this.up = 0; this.next = this.row(); this.said = []; rows.forEach((r, i) => [...r].forEach((c, x) => { if (c !== ".") this.g[H - rows.length + i][x] = { c: +c, fall: 0, pop: 0, swap: 0, link: false, land: 0 }; })); }
  rnd() { this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff; return this.seed / 0x7fffffff; }
  row() { const r = []; for (let x = 0; x < W; x++) { let c; do c = this.rnd() * 5 | 0; while (x > 1 && r[x - 1] === c && r[x - 2] === c || this.g && this.g[H - 1][x] && this.g[H - 1][x].c === c && this.g[H - 2][x] && this.g[H - 2][x].c === c); r.push(c); } return r; }
  still(o) { return o && !o.fall && !o.pop && !o.swap; }
  held(x, y) { return y === H - 1 || this.g[y + 1][x] !== null; }
  swap(x, y) {
    const a = this.g[y][x], b = this.g[y][x + 1], ok = o => o === null || this.still(o); if (!ok(a) || !ok(b) || !a && !b || this.up) return false;
    if (y && (this.g[y - 1][x] && this.g[y - 1][x].fall || this.g[y - 1][x + 1] && this.g[y - 1][x + 1].fall)) return false;
    this.g[y][x] = b; this.g[y][x + 1] = a; if (a) { a.swap = SWAP; a.dir = -1; } if (b) { b.swap = SWAP; b.dir = 1; } return true;
  }
  raise() { if (this.up || this.busy() || this.g[0].some(Boolean) || this.g[1].some(Boolean)) return false; this.up = RISE; return true; }
  busy() { return this.g.some(r => r.some(o => o && !this.still(o))) || this.g.some((r, y) => r.some((o, x) => o && !this.held(x, y))); }
  tick() {
    const g = this.g; let popping = false, moving = false;
    if (this.up && --this.up === 0) { g.shift(); g.push(this.next.map(c => ({ c, fall: 0, pop: 0, swap: 0, link: false, land: 0 }))); this.next = this.row(); }
    for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) {
      const o = g[y][x]; if (!o) continue; if (o.land) o.land--; if (o.swap) { o.swap--; moving = true; continue; }
      if (o.pop) { popping = true; if (++o.pop > o.until) { g[y][x] = null; for (let k = y - 1; k >= 0 && g[k][x] && !g[k][x].pop; k--) g[k][x].link = true; } continue; }
      const free = y < H - 1 && g[y + 1][x] === null; if (o.fall) { moving = true; if (++o.fall > FALL) { if (free) { g[y][x] = null; g[y + 1][x] = o; o.fall = y + 1 < H - 1 && g[y + 2][x] === null ? 1 : 0; if (!o.fall) { o.land = 9; o.fresh = true; } } else { o.fall = 0; o.land = 9; o.fresh = true; } } } else if (free) { o.fall = 1; moving = true; }
    }
    if (this.up) return;
    /* three or more, standing still, in a row or a column */
    const hit = new Set(), at = (x, y) => x < W && y < H && this.still(g[y][x]) && this.held(x, y) ? g[y][x].c : -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = at(x, y); if (c < 0) continue; for (const [dx, dy] of [[1, 0], [0, 1]]) { let n = 1; while (at(x + dx * n, y + dy * n) === c) n++; if (n > 2) for (let i = 0; i < n; i++) hit.add((y + dy * i) * W + x + dx * i); } }
    if (hit.size) {
      const l = [...hit].sort((a, b) => a - b), linked = l.some(i => g[i / W | 0][i % W].link); this.chain = linked ? this.chain + 1 : Math.max(1, popping ? this.chain : 1); this.best = Math.max(this.best, this.chain); this.cleared += l.length;
      l.forEach((i, k) => { const o = g[i / W | 0][i % W]; o.pop = 1; o.gone = FLASH + (k + 1) * EACH; o.until = FLASH + l.length * EACH + TAIL; }); this.said.push({ x: l[0] % W, y: l[0] / W | 0, n: l.length, chain: this.chain, t: 0 }); popping = true;
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = g[y][x]; if (o && o.link && this.still(o) && this.held(x, y) && !this.under(x, y)) o.link = false; }
    if (!popping && !moving && !this.busy()) this.chain = 0;
  }
  under(x, y) { for (let k = y + 1; k < H; k++) { const o = this.g[k][x]; if (o && (o.pop || o.fall)) return true; if (!o) return true; } return false; }
}
/* found by trying 23,000 boards: the swap under the cursor is a chain of five */
const START = ["..44.0", "4313.1", "213041", "334304", "143031"], FIRST = [3, 6];
if (typeof module !== "undefined") module.exports = { Board, W, H, START, FIRST };
if (typeof document !== "undefined") (() => {
  const S = 84, sheet = new Image(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches; sheet.src = "art/panels.webp"; const tile = (c, k, f, x, y) => c.drawImage(sheet, f * S, k * S, S, S, x, y, S, S);

  /* the top of a stack along the bottom of the big picture */
  const st = document.getElementById("stack"), HEI = [2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 1, 3, 2, 1, 2, 1, 1, 2, 3, 2, 1, 2]; let rise = calm ? 1 : 0;
  function stack() { if (!st) return; const d = Math.min(2, devicePixelRatio || 1), w = st.clientWidth, h = st.clientHeight, n = Math.ceil(w / 60), z = w / n; st.width = w * d; st.height = h * d; const c = st.getContext("2d"); c.imageSmoothingQuality = "high"; c.scale(d * z / S, d * z / S); const e = 1 - Math.pow(1 - rise, 3), H2 = h * S / z; for (let x = 0; x < n; x++) for (let y = 0; y < Math.min(HEI[x % HEI.length], x < n * .36 ? 2 : 3); y++) tile(c, (x * 7 + y * 3 + (x * y) % 4) % 5, 0, x * S, H2 - (y + 1) * S + (1 - e) * (H2 + x % 5 * 40)); }
  sheet.addEventListener("load", () => { const t0 = performance.now(), go = () => { rise = calm ? 1 : Math.min(1, (performance.now() - t0) / 1100); stack(); if (rise < 1) requestAnimationFrame(go); }; go(); addEventListener("resize", stack); });

  const cv = document.getElementById("board"); if (!cv) return; const c = cv.getContext("2d"), say = document.getElementById("board-say"); let b, cur = FIRST.slice(), used = false, seen = false, last = 0, bank = 0, told = ""; cv.width = W * S; cv.height = H * S;
  const fresh = () => { b = new Board(START, 7); cur = FIRST.slice(); used = false; }; fresh();
  const point = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; return [Math.max(0, Math.min(W - 2, Math.round(x) - 1)), Math.max(0, Math.min(H - 1, Math.floor(y)))]; };
  const swap = () => { if (b.swap(cur[0], cur[1])) used = true; };
  cv.addEventListener("pointermove", e => { if (e.pointerType !== "touch") cur = point(e); }); let mouse = false; cv.addEventListener("pointerdown", e => { mouse = e.pointerType !== "touch"; if (mouse && !e.button) { cur = point(e); swap(); } }); cv.addEventListener("click", e => { if (mouse) { mouse = false; return; } cur = point(e); swap(); }); cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("keydown", e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { cur = [Math.max(0, Math.min(W - 2, cur[0] + k[0])), Math.max(0, Math.min(H - 1, cur[1] + k[1]))]; e.preventDefault(); } else if (e.key === " " || e.key === "Enter" || e.key === "z") { swap(); e.preventDefault(); } else if (e.key === "x") b.raise(); });
  document.getElementById("board-more").addEventListener("click", () => b.raise()); document.getElementById("board-again").addEventListener("click", () => { fresh(); cv.focus({ preventScroll: true }); });
  new IntersectionObserver(l => { seen = l[0].isIntersecting; if (seen) { last = performance.now(); requestAnimationFrame(frame); } }).observe(cv);
  function frame(t) {
    if (!seen) return; bank += Math.min(80, t - last); last = t; while (bank > 16.7) { bank -= 16.7; b.tick(); for (const p of b.said) p.t++; b.said = b.said.filter(p => p.t < 70); if (used && !b.busy() && !b.up && b.g.flat().filter(Boolean).length < 15) b.raise(); }
    c.clearRect(0, 0, cv.width, cv.height); if (!sheet.naturalWidth) return requestAnimationFrame(frame); const up = b.up ? (1 - b.up / RISE) * S : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = b.g[y][x]; if (!o) continue; let f = 0, X = x * S, Y = y * S - up; if (o.swap) X += o.dir * (o.swap / SWAP) * S; if (o.fall) Y += Math.min(1, (o.fall - 1) / FALL) * S; if (o.land > 5) f = 3; else if (o.land) f = 1; if (o.pop) { if (o.pop < FLASH) f = calm ? 5 : (o.pop >> 2) % 2 ? 4 : 5; else { const k = o.pop - o.gone; if (k < 0) f = 5; else if (k > 11) continue; else f = 6 + (k / 3 | 0); } } tile(c, o.c, f, X, Y); }
    if (up) b.next.forEach((k, x) => tile(c, k, 11, x * S, H * S - up));
    if (!used && b.g[FIRST[1]][FIRST[0]]) { const k = calm ? .8 : .55 + .45 * Math.sin(t / 260); c.save(); c.globalAlpha = k; c.shadowColor = "#f5c45e"; c.shadowBlur = 34; c.strokeStyle = "#ffe6a8"; c.lineWidth = 7; c.beginPath(); c.roundRect(FIRST[0] * S + 4, FIRST[1] * S + 4, 2 * S - 8, S - 8, 12); c.stroke(); c.restore(); }
    /* the cursor: two panels wide, breathing */
    const z = calm ? 0 : Math.sin(t / 170) * 3, x0 = cur[0] * S - 3 - z, y0 = cur[1] * S - 3 - z - up, w = 2 * S + 6 + 2 * z, h = S + 6 + 2 * z, q = 22; c.lineWidth = 11; c.lineCap = c.lineJoin = "round"; for (const [col, lw] of [["#12090f", 13], ["#fff", 6]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (const [X, Y, sx, sy] of [[x0, y0, 1, 1], [x0 + w, y0, -1, 1], [x0, y0 + h, 1, -1], [x0 + w, y0 + h, -1, -1]]) { c.moveTo(X + sx * q, Y); c.lineTo(X, Y); c.lineTo(X, Y + sy * q); } c.moveTo(x0 + w / 2, y0 + 1); c.lineTo(x0 + w / 2, y0 + 13); c.moveTo(x0 + w / 2, y0 + h - 1); c.lineTo(x0 + w / 2, y0 + h - 13); c.stroke(); }
    for (const p of b.said) if (p.chain > 1 || p.n > 3) { const T = p.chain > 1 ? "x" + p.chain : String(p.n), X = Math.min(W - 1.2, Math.max(.7, p.x + .5)) * S, Y = p.y * S - 12 - p.t * .5; c.globalAlpha = p.t > 50 ? (70 - p.t) / 20 : 1; c.font = "italic 900 62px 'Exo 2', sans-serif"; c.textAlign = "center"; c.lineWidth = 13; c.strokeStyle = "#12090f"; c.strokeText(T, X, Math.max(52, Y)); c.fillStyle = p.chain > 1 ? "#ff2e4d" : "#f5c45e"; c.fillText(T, X, Math.max(52, Y)); c.globalAlpha = 1; }
    const msg = !used ? "Go on. Press it." : b.chain > 1 ? "Chain of " + b.chain + "!" : b.best > 1 ? "Best chain: " + b.best + ". Panels gone: " + b.cleared + "." : "Panels gone: " + b.cleared + "."; if (msg !== told) say.textContent = told = msg; requestAnimationFrame(frame);
  }
})();
