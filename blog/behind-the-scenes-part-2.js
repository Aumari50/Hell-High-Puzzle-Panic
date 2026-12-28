(function () {
"use strict";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function rnd(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---- stars */
(function () {
  const cv = $("#stars");
  function paint() { const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; cv.width = w * d; cv.height = h * d; const g = cv.getContext("2d"); g.scale(d, d); const R = rnd(5);
    for (let i = 0; i < w * h / 6000; i++) { g.globalAlpha = .2 + R() * .6; g.fillStyle = "#fff"; g.beginPath(); g.arc(R() * w, R() * h, R() < .1 ? 1.4 : .7, 0, 6.3); g.fill(); } }
  paint(); addEventListener("resize", () => { clearTimeout(paint.t); paint.t = setTimeout(paint, 200); });
})();

/* ---- the seam */
const hero = $("#top"), wip = $("#wipLyr"), edge = $("#edgeLyr"), seam = $("#seam");
const R0 = rnd(47), J = []; for (let y = 0; y <= 100; y += 2.5) J.push([(R0() - .5) * 22 + Math.sin(y / 6) * 5, y]);
function setSeam(p) {
  hero.style.setProperty("--p", p + "%");
  const pts = off => J.map(([j, y]) => "calc(" + p + "% + " + (j + off).toFixed(1) + "px) " + y + "%").join(",");
  wip.style.clipPath = "polygon(" + pts(0) + ",100% 100%,100% 0%)";
  edge.style.clipPath = "polygon(" + pts(-10) + ",100% 100%,100% 0%)";
}
seam.addEventListener("input", () => { hero.classList.add("touched"); setSeam(+seam.value); });
setSeam(50);
if (!calm()) { setSeam(100); const t0 = performance.now() + 500; (function f(now) { const k = Math.max(0, Math.min(1, (now - t0) / 1500)), p = 100 - 50 * (1 - Math.pow(1 - k, 3)); setSeam(p); seam.value = p; if (k < 1) requestAnimationFrame(f); })(performance.now()); }

/* ---- nav, reveals, counters */
const nav = $("#nav"), links = $$(".nav a.lk"), secs = links.map(a => $(a.getAttribute("href")));
function onScroll() { nav.classList.toggle("show", scrollY > hero.offsetHeight - 80); let cur = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .35) cur = i; }); links.forEach((a, i) => a.classList.toggle("on", i === cur)); }
addEventListener("scroll", onScroll, { passive: true }); onScroll();
function countUp(el) { const v = +el.dataset.count; if (calm() || !v) return; const t0 = performance.now(); (function f(now) { const k = Math.min(1, (now - t0) / 1100), n = Math.round(v * (1 - Math.pow(1 - k, 3))); el.textContent = n; if (k < 1) requestAnimationFrame(f); })(t0); }
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add("in"); io.unobserve(e.target); $$("[data-count]", e.target).forEach(countUp); }), { threshold: .1 });
$$(".rv").forEach(el => io.observe(el));

/* ---- the steppers */
const STEPS = {
  stOrbit: [
    ["THE SKY", "Above a curved line, black space warming to navy toward the horizon. The curve is a circle 2,600 pixels in radius whose top sits 43% of the way down the screen.", 'const cx=w*.5, R=2600, H0=h*.43;\nconst hz=x=>H0+(x-cx)*(x-cx)/(2*R);'],
    ["THE GLOW", "The atmosphere: two glows that fade upward from the horizon, a tight one and a wide one, added in blue-white.", 'const glow=Math.exp(dy/9)*.95+Math.exp(dy/42)*.45;\nr+=glow*120; g+=glow*190; b+=glow*255;'],
    ["THE CLOUD FLOOR", "Below the horizon, each row of pixels is treated as further away the closer it is to the horizon: distance = 230 / (dy + 3). The noise is read at that distance, so the clouds squash into the horizon like a photo out of a window. Shown here as the cloud mask.", 'const z=230/(dy+3), X=(x-cx)*z/520, Z=z;\nconst cl=N.fbm(X*.9+40,Z*.42+12,6);'],
    ["SEA & CLOUDS", "The sea gets deeper blue toward the bottom. The clouds are lit by comparing the noise with a copy nudged slightly, which gives each cloud a bright side and a shaded side.", 'const sh=…N.fbm(X*.9+40.3,Z*.42+12.4,6)…;\nconst lit=.82+.18*(k-sh);'],
    ["THE HAZE", "Close to the horizon everything fades into pale blue air, which is what sells the distance.", 'const haze=Math.exp(-dy/38);\nr+=(170-r)*haze*.85;'],
    ["THE STARS", "260 of them, and only above the horizon line, never over the planet.", 'for(let i=0;i<260;i++){ const x=N.rnd()*w,\n  y=N.rnd()*hz(x)*.92; … }'],
    ["THE SUN", "The sun sits just under the horizon at 82% across, with a 260-pixel glare and a thin flare line, added with 'lighter' blending. This is the title screen's sky, exactly.", 'const sx=w*.82, sy=hz(w*.82)+4;\ngg=c.createRadialGradient(sx,sy,0,sx,sy,260);']
  ],
  stPlanet: [
    ["THE SPHERE", "Every pixel inside the circle gets a 3D direction (its normal) as if it sat on a ball. nx and ny come from where the pixel is; nz is whatever makes the length 1. Shown as colour: x → red, y → green, z → blue.", 'const nx=(x+.5-cx)/r, ny=(y+.5-cy)/r, rr=nx*nx+ny*ny;\nconst nz=Math.sqrt(1-rr);'],
    ["THE HEIGHT", "Longitude and latitude go into a six-octave noise field. The number that comes out is the height of the ground at that spot.", 'const lon=Math.atan2(nx,nz)+spin, lat=Math.asin(ny);\nconst h=N.fbm(u+10,v+10,6);'],
    ["LAND & SEA", "Above 0.53 it's land: ice past 1.25 radians of latitude, sand along the coast, green and brown inland. Below it's sea, darker blue the deeper it goes.", 'if(h>.53){ /* ice, sand, or land */ }\nelse{ const k=h/.53; R=10+k*26; G=52+k*70; B=128+k*90; }'],
    ["CLOUDS", "A second noise field with its own seed (seed + 101), stretched wider, washes white over everything above a threshold.", 'const cl=N2.fbm(u*1.7+3,v*2.6+3,5);\nconst cc=Math.max(0,Math.min(1,(cl-.52)*3.4));'],
    ["LIGHT", "The sun is up and to the left: L = (−.55, −.45, .70). Each pixel is lit by how much its normal faces the light, and never goes darker than 7%.", 'let lam=nx*L[0]+ny*L[1]+nz*L[2];\nconst lit=Math.max(.07,Math.min(1,lam*1.15+.18));'],
    ["THE RIM", "Where the sphere curves away from you (nz near zero), a blue glow creeps in: (1 − nz)³. That's what makes it read as round.", 'const rim=Math.pow(1-nz,3)*.55;\nR=R*lit+90*rim; G=G*lit+160*rim; B=B*lit+255*rim;'],
    ["THE ATMOSPHERE", "Last, a soft radial glow from 96% to 114% of the radius, added with 'lighter' blending so it brightens what's under it. That's the planet the game draws.", 'g=c.createRadialGradient(cx,cy,r*.96,cx,cy,r*1.14);\nc.globalCompositeOperation="lighter";']
  ],
  stSpace: [
    ["A GRADIENT", "Two dark colours, corner to corner. Navy to violet for blue; plum to purple for purple.", 'g=c.createLinearGradient(0,0,w,h);\ng.addColorStop(0,purple?"#12052a":"#040a26");'],
    ["THE NEBULA'S SHAPE", "A six-octave noise field, cut off below 0.42 and boosted, decides where there's nebula at all. Shown here in white.", 'const n=N.fbm(u,v,6);\nconst k=Math.max(0,Math.min(1,(n-.42)*2.6));'],
    ["ITS COLOUR", "A second, coarser field blends each wisp between two hues: blue and violet, or purple and pink.", 'const m=N.fbm(u*1.8+9,v*1.8+4,4);\nconst j=Math.max(0,Math.min(1,(m-.5)*3));'],
    ["THE VEINS", "A third, finer field adds teal (or blue) veins through the brightest parts.", 'const t=Math.max(0,Math.min(1,(N.fbm(u*2.4+20,v*2.4,3)-.55)*4))*.6;'],
    ["STARS", "One star per 900 pixels, most of them 1 pixel, the brightest 2. Then nine sparkles with soft glows and crosses.", 'for(let i=0;i<Math.round(w*h/900);i++){ … }\nfor(let i=0;i<9;i++){ /* sparkle + cross */ }'],
    ["THE PLANET", "Drop the planet in: seed 7, low on the right for blue. Seed 44, low on the left and spun 2.4 radians for purple, so the two shells never show the same face.", 'paintPlanet(c, purple?w*.24:w*.72, purple?h*.74:h*.7,\n  h*(purple?.3:.36), purple?44:7, {spin:purple?2.4:0});']
  ],
  stShell: [
    ["THE FIELD", "One gradient across the whole panel: deep blue at the left edge, brightening toward the window, turning violet at the right.", 'g=c.createLinearGradient(0,0,SW,0);\ng.addColorStop(0,P.l); … g.addColorStop(1,P.r);'],
    ["THE GLOW", "A radial glow behind where the window will be, squashed to 56% height so it's wide and flat.", 'c.translate(SW/2,WIN.y+WIN.h/2); c.scale(1,.56);\ng=c.createRadialGradient(0,0,WIN.h*.4,0,0,SW*.62);'],
    ["THE FLOOR", "Light pooling along the bottom edge, under the window.", 'g=c.createLinearGradient(0,WIN.y+WIN.h,0,SH);'],
    ["THE SHEEN", "A faint white wash from the top left, so it reads as plastic.", 'g.addColorStop(0,"rgba(255,255,255,.10)");'],
    ["THE RIM", "A conic gradient round the window: dark on the top and left, bright on the right and bottom. That lighting is what makes it a window cut INTO the panel, not a frame stuck on it.", 'g=c.createConicGradient(-Math.PI/2,cx,cy);\ng.addColorStop(0,P.rimT); … g.addColorStop(.5,P.rimB);'],
    ["THE LIP", "A thin 2.5-pixel highlight on the rim's outer edge.", 'c.lineWidth=2.5; c.strokeStyle="rgba(255,255,255,.28)"; c.stroke();'],
    ["THE CUT", "destination-out: the window is erased from the canvas, so whatever is behind the shell (the space) shows through. Then a dark line round the hole.", 'c.globalCompositeOperation="destination-out";\nrrect(c,WIN.x,WIN.y,WIN.w,WIN.h,WIN.r); c.fill();'],
    ["THE TITLE", "The mode name, embossed into the top: a drop shadow, a dark stroke, the pale fill, then light along the top edge of every letter.", 'c.fillStyle=P.drop; c.fillText(title,tx+2,ty+3);\nc.strokeText(title,tx,ty); c.fillText(title,tx,ty);']
  ]
};
function stepper(id) {
  const box = $("#" + id), n = +box.dataset.n, steps = STEPS[id], imgs = $$(".view img", box), badge = $(".badge", box), dots = $(".dots", box);
  let i = 0, alt = false, timer = 0;
  const LAB = "art/bts-part-2/lab/";
  const srcOf = (k, which) => LAB + (which === 1 ? box.dataset.set2 : (alt && box.dataset.alt ? box.dataset.alt : box.dataset.set)) + "-" + k + ".webp";
  dots.innerHTML = steps.map((_, k) => '<button aria-label="Step ' + (k + 1) + '">' + (k + 1) + '</button>').join("");
  for (let k = 1; k <= n; k++) { const im = new Image(); im.src = srcOf(k); if (box.dataset.set2) { const j = new Image(); j.src = srcOf(k, 1); } }
  function show(k) {
    i = (k + n) % n;
    imgs[0].src = srcOf(i + 1); if (imgs[1]) imgs[1].src = srcOf(i + 1, 1);
    badge.textContent = "STEP " + (i + 1) + " / " + n;
    $("h4", box).textContent = (i + 1) + " · " + steps[i][0]; $("p", box).textContent = steps[i][1]; $("pre", box).textContent = steps[i][2];
    $$("button", dots).forEach((b, k2) => b.setAttribute("aria-current", k2 === i));
  }
  dots.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { stop(); show($$("button", dots).indexOf(b)); } });
  const stop = () => { clearInterval(timer); timer = 0; const p = $('[data-act="play"]', box); p.setAttribute("aria-pressed", "false"); p.textContent = "▶ PLAY ALL"; };
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act;
    if (a === "prev") { stop(); show(i - 1); } else if (a === "next") { stop(); show(i + 1); }
    else if (a === "play") { if (timer) return stop(); b.setAttribute("aria-pressed", "true"); b.textContent = "❚❚ PAUSE"; show(0); timer = setInterval(() => { if (i === n - 1) return stop(); show(i + 1); }, 1500); }
    else if (a === "swap") { alt = !alt; b.setAttribute("aria-pressed", alt); b.textContent = alt ? "BLUE" : "PURPLE"; show(i); pal(); }
  });
  show(n - 1);
  return { pal: () => 0 };
}
["stOrbit", "stPlanet", "stSpace", "stShell"].forEach(stepper);
/* the shell palette chips, from SHELL_PAL */
const PALS = {
  blue: { l: "#182dd8", ln: "#1754ec", m: "#2a5ee8", rn: "#2248f2", r: "#3527e9", rimT: "#2861af", rimR: "#2769f6", rimB: "#4890f0", rimL: "#113eae", txt: "#a8c6f8", drop: "#1652c6", line: "#0d2a86" },
  purple: { l: "#3a17c9", ln: "#5a2ee6", m: "#6a3fe6", rn: "#7a3aee", r: "#9a2fe0", rimT: "#4c2c9e", rimR: "#7e54f4", rimB: "#a07cf4", rimL: "#2c1394", txt: "#d6c2fa", drop: "#4a22b4", line: "#1f0e6a" }
};
function pal() { const purple = $('#stShell [data-act="swap"]').getAttribute("aria-pressed") === "true"; $("#shellPal").innerHTML = Object.entries(PALS[purple ? "purple" : "blue"]).map(([k, v]) => '<div><i style="background:' + v + '"></i>' + k + "<br>" + v + "</div>").join(""); }
pal();

/* ---- the planet painter: tools/frontend/10-kit.js mkNoise + paintPlanet, with its constants on sliders */
(function () {
  function mkNoise(seed){
    const P=new Uint8Array(512); let s=seed>>>0||1;
    const rnd=()=>{ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296; };
    const p=Array.from({length:256},(_,i)=>i);
    for(let i=255;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [p[i],p[j]]=[p[j],p[i]]; }
    for(let i=0;i<512;i++) P[i]=p[i&255];
    const V=new Float32Array(256); for(let i=0;i<256;i++) V[i]=rnd();
    const sm=t=>t*t*(3-2*t);
    function n2(x,y){ const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;
      const a=V[P[(xi&255)+P[yi&255]]], b=V[P[((xi+1)&255)+P[yi&255]]], c=V[P[(xi&255)+P[(yi+1)&255]]], d=V[P[((xi+1)&255)+P[(yi+1)&255]]];
      const u=sm(xf), v=sm(yf); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; }
    function fbm(x,y,o){ let t=0,a=.5,f=1,n=0; for(let i=0;i<(o||5);i++){ t+=a*n2(x*f,y*f); n+=a; a*=.5; f*=2.03; } return t/n; }
    return {n2,fbm,rnd};
  }
  const cv = $("#pc"), c = cv.getContext("2d"), W = cv.width, cx = W / 2, cy = W / 2, r = W * .4;
  const st = { seed: 7, spin: 0, sea: .53, cl: .52, lt: 219 };
  const NC = {}; const noise = s => NC[s] || (NC[s] = mkNoise(s));
  function paint() {
    const N = noise(st.seed), N2 = noise(st.seed + 101);
    c.fillStyle = "#05071a"; c.fillRect(0, 0, W, W);
    const img = c.getImageData(0, 0, W, W), d = img.data;
    /* the game's light is (-.55,-.45,.70); LIGHT turns it round the view axis, keeping its height */
    const a = st.lt * Math.PI / 180, xy = Math.hypot(.55, .45), L = [Math.cos(a) * xy, Math.sin(a) * xy, .70], ll = Math.hypot(L[0], L[1], L[2]); L[0] /= ll; L[1] /= ll; L[2] /= ll;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const nx = (x + .5 - cx) / r, ny = (y + .5 - cy) / r, rr = nx * nx + ny * ny; if (rr > 1) continue;
      const nz = Math.sqrt(1 - rr), lon = Math.atan2(nx, nz) + st.spin, lat = Math.asin(ny), u = lon * 1.6, v = lat * 2.2;
      const h = N.fbm(u + 10, v + 10, 6), cl = N2.fbm(u * 1.7 + 3, v * 2.6 + 3, 5);
      let R, G, B;
      if (h > st.sea) { const k = (h - st.sea) / (1 - st.sea);
        if (Math.abs(lat) > 1.25) { R = 232; G = 240; B = 246; } else if (k < .08) { R = 214; G = 196; B = 140; }
        else { const dry = N.n2(u * 3, v * 3); R = 70 + dry * 90 + k * 30; G = 128 + dry * 40 - k * 20; B = 52 + dry * 20; } }
      else { const k = h / st.sea; R = 10 + k * 26; G = 52 + k * 70; B = 128 + k * 90; }
      const cc = Math.max(0, Math.min(1, (cl - st.cl) * 3.4)); R += (246 - R) * cc; G += (250 - G) * cc; B += (255 - B) * cc;
      const lam = nx * L[0] + ny * L[1] + nz * L[2], lit = Math.max(.07, Math.min(1, lam * 1.15 + .18)), rim = Math.pow(1 - nz, 3) * .55;
      R = R * lit + 90 * rim; G = G * lit + 160 * rim; B = B * lit + 255 * rim;
      const i = (y * W + x) * 4, e = Math.min(1, (1 - Math.sqrt(rr)) * r / 1.2);
      d[i] = d[i] * (1 - e) + Math.min(255, R) * e; d[i + 1] = d[i + 1] * (1 - e) + Math.min(255, G) * e; d[i + 2] = d[i + 2] * (1 - e) + Math.min(255, B) * e;
    }
    c.putImageData(img, 0, 0);
    const g = c.createRadialGradient(cx, cy, r * .96, cx, cy, r * 1.14);
    g.addColorStop(0, "rgba(120,190,255,.55)"); g.addColorStop(.35, "rgba(90,160,255,.22)"); g.addColorStop(1, "rgba(60,120,255,0)");
    c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * 1.14, 0, Math.PI * 2); c.fill(); c.restore();
    const def = st.seed === 7 && st.spin === 0 && st.sea === .53 && st.cl === .52 && st.lt === 219, pur = st.seed === 44 && Math.abs(st.spin - 2.4) < .01 && st.sea === .53 && st.cl === .52 && st.lt === 219;
    $("#pbadge").textContent = def ? "GAME DEFAULTS · BLUE SHELL" : pur ? "GAME DEFAULTS · PURPLE SHELL" : "YOUR PLANET · SEED " + st.seed;
  }
  let queued = false; const req = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; paint(); }); };
  const S = { sSeed: ["seed", v => +v, v => v], sSpin: ["spin", v => v / 100, v => v.toFixed(2)], sSea: ["sea", v => v / 100, v => v.toFixed(2)], sCl: ["cl", v => v / 100, v => v.toFixed(2)], sLt: ["lt", v => +v, v => ((v + 1) % 360) + "°"] };
  const out = { sSeed: "vSeed", sSpin: "vSpin", sSea: "vSea", sCl: "vCl", sLt: "vLt" };
  function sync() { Object.keys(S).forEach(id => { const [k, , fmt] = S[id], el = $("#" + id); el.value = k === "spin" ? Math.round(st.spin * 100) : k === "sea" || k === "cl" ? Math.round(st[k] * 100) : st[k]; $("#" + out[id]).textContent = fmt(st[k]); }); req(); }
  Object.keys(S).forEach(id => $("#" + id).addEventListener("input", e => { const [k, parse, fmt] = S[id]; st[k] = parse(e.target.value); $("#" + out[id]).textContent = fmt(st[k]); req(); }));
  $$("[data-pre]").forEach(b => b.addEventListener("click", () => {
    const p = b.dataset.pre;
    if (p === "blue") Object.assign(st, { seed: 7, spin: 0, sea: .53, cl: .52, lt: 219 });
    else if (p === "purple") Object.assign(st, { seed: 44, spin: 2.4, sea: .53, cl: .52, lt: 219 });
    else Object.assign(st, { seed: 1 + (Math.random() * 99 | 0), spin: Math.round(Math.random() * 628) / 100, sea: (44 + (Math.random() * 18 | 0)) / 100, cl: (44 + (Math.random() * 22 | 0)) / 100, lt: Math.random() * 360 | 0 });
    sync();
  }));
  let spinning = 0, onScreen = false; const sb = $("#pSpin");
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe($("#play"));
  sb.addEventListener("click", () => { if (spinning) { clearInterval(spinning); spinning = 0; sb.setAttribute("aria-pressed", "false"); return; }
    sb.setAttribute("aria-pressed", "true"); spinning = setInterval(() => { if (!onScreen) return; st.spin = (st.spin + .08) % 6.28; $("#vSpin").textContent = st.spin.toFixed(2); $("#sSpin").value = Math.round(st.spin * 100); req(); }, 90); });
  /* paint once it scrolls near */
  const pio = new IntersectionObserver(es => { if (es[0].isIntersecting) { pio.disconnect(); paint(); } }, { rootMargin: "400px" }); pio.observe($("#play"));
})();

/* ---- compare sliders */
$$(".cmp").forEach(box => { const r = $("input", box), set = () => box.style.setProperty("--p", r.value + "%"); r.addEventListener("input", set); set(); });
(function () {
  const S = [["art/bts-part-1/src/ui_campaign_wire.webp", "art/bts-part-1/ui-campaign-final.webp"], ["art/bts-part-2/src/story_pick_wire.webp", "art/bts-part-2/src/story_pick.webp"]];
  const box = $("#cStory"); $$("[data-sw]").forEach(b => b.addEventListener("click", () => { const k = +b.dataset.sw; $(".wire", box).src = S[k][0]; $(".fin", box).src = S[k][1]; $$("[data-sw]").forEach(x => x.setAttribute("aria-pressed", x === b)); }));
})();

/* ---- the options replica */
(function () {
  const vol = $("#rVol"), bar = vol.parentElement, num = $("#rNum");
  vol.addEventListener("input", () => { bar.style.setProperty("--v", vol.value); num.textContent = vol.value; });
  $$("#replica .tog").forEach(t => t.addEventListener("click", () => t.setAttribute("aria-checked", t.getAttribute("aria-checked") !== "true")));
  const SP = ["GENTLE", "NORMAL", "BRISK", "AGGRESSIVE", "MEDICALLY UNWISE"]; let s = 2;
  const set = () => { $("#spT").textContent = SP[s]; $("#spT").style.color = s === 4 ? "#ffd84a" : "#fff"; };
  $("#spD").addEventListener("click", () => { s = Math.max(0, s - 1); set(); }); $("#spU").addEventListener("click", () => { s = Math.min(4, s + 1); set(); });
  $$("#replica .orow").forEach(r => r.addEventListener("pointerenter", () => { $$("#replica .orow").forEach(x => x.classList.toggle("sel", x === r)); }));
})();

/* ---- bubble letter layers */
$$("[data-ly]").forEach(b => b.addEventListener("click", () => { const on = $("#bigword").classList.toggle(b.dataset.ly); b.setAttribute("aria-pressed", on); }));

/* ---- the embossed title, pass by pass (the shell's title code, purple palette) */
(function () {
  const cv = $("#embCv"), c = cv.getContext("2d"), P = PALS.purple; P.t = "#6c45e4"; P.tn = "#8a68f0";
  const CAP = ["1 · the drop: the title in the darkest violet, nudged 2 right and 3 down.", "2 · the stroke: a 4-pixel outline at 55% of the line colour.", "3 · the fill: the pale violet letters on top.", "4 · the light: a white gradient clipped to the letters' top edges. Done."];
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; };
  function draw(stage) {
    const W = cv.width, H = cv.height;
    let g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "#3a17c9"); g.addColorStop(.5, "#6a3fe6"); g.addColorStop(1, "#9a2fe0"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createLinearGradient(0, 0, W * .6, H * .5); g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const tx = W / 2, ty = H / 2, t = "OPTIONS";
    c.font = "130px 'Short Stack','Comic Sans MS',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    try { c.letterSpacing = "12px"; } catch (e) {}
    const k = 130 / 46;
    c.fillStyle = P.drop; c.fillText(t, tx + 2 * k, ty + 3 * k);
    if (stage >= 2) { c.lineWidth = 4 * k; c.strokeStyle = hexA(P.line, .55); c.strokeText(t, tx, ty); }
    if (stage >= 3) { c.fillStyle = P.txt; c.fillText(t, tx, ty); }
    if (stage >= 4) { c.save(); c.globalCompositeOperation = "source-atop"; g = c.createLinearGradient(0, ty - 22 * k, 0, ty + 6 * k); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillText(t, tx - k, ty - k); c.restore(); }
    $("#embCap").textContent = CAP[stage - 1];
    $$("[data-em]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.em === stage));
  }
  $$("[data-em]").forEach(b => b.addEventListener("click", () => draw(+b.dataset.em)));
  (document.fonts && document.fonts.load ? document.fonts.load("130px 'Short Stack'") : Promise.resolve()).then(() => draw(4), () => draw(4));
})();

/* ---- the two writers */
(function () {
  const LINE = "Oh. It's you. Huh. Cute. I was starting to think the help around here only knew how to fetch shit and stay quiet.";
  const bad = $("#twBad"), good = $("#twGood");
  good.innerHTML = Array.from(LINE).map(ch => '<span class="h">' + (ch === "<" ? "&lt;" : ch) + "</span>").join("");
  const spans = $$("span", good);
  if (calm()) { bad.textContent = LINE; spans.forEach(s => s.classList.remove("h")); return; }
  let i = 0, on = false;
  new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe($(".writer"));
  setInterval(() => {
    if (!on) return;
    if (i <= LINE.length) { bad.textContent = LINE.slice(0, i); if (spans[i - 1]) spans[i - 1].classList.remove("h"); i++; }
    else if (i > LINE.length + 40) { i = 0; bad.textContent = ""; spans.forEach(s => s.classList.add("h")); }
    else i++;
  }, 55);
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
