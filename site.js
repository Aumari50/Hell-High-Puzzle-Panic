/* The website's behaviour. Everything on the page can be read and every download works without it. */
"use strict";
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, rest = $$("header,main,footer,.skip");

  /* 18 or older */
  const gate = $("#gate"), q = $(".gate-q"), bye = $(".gate-bye");
  if (root.classList.contains("ask")) { rest.forEach(e => e.inert = true); $(".gate-in").focus({ preventScroll: true }); }
  $("#gate-yes").onclick = () => { try { localStorage.setItem("hh_adult", "1"); } catch (e) { } root.classList.remove("ask"); rest.forEach(e => e.inert = false); };
  $("#gate-no").onclick = () => { q.hidden = true; bye.hidden = false; $("#gate-back").focus(); };
  $("#gate-back").onclick = () => { bye.hidden = true; q.hidden = false; $("#gate-yes").focus(); };

  /* the bar gets a background once the picture is gone */
  const bar = $("#bar"), top = () => bar.classList.toggle("solid", scrollY > 60); addEventListener("scroll", top, { passive: true }); top();

  /* the cast: one of them always has the floor */
  const who = $$(".who"), pick = w => who.forEach(x => { x.classList.toggle("on", x === w); x.setAttribute("aria-expanded", x === w); });
  who.forEach(w => { w.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") pick(w); }); w.addEventListener("focus", () => pick(w)); w.addEventListener("click", () => pick(w)); });

  /* pictures, large */
  const big = $("#big"), tiles = $$(".tile"); let at = 0;
  const show = i => { at = (i + tiles.length) % tiles.length; const t = tiles[at], im = $("img", big); im.src = t.href; im.alt = $("img", t).alt; $("p", big).textContent = t.dataset.say; };
  tiles.forEach((t, i) => t.addEventListener("click", e => { if (e.ctrlKey || e.metaKey || e.shiftKey || !big.showModal) return; e.preventDefault(); show(i); big.showModal(); }));
  $(".big-x").onclick = () => big.close(); $(".big-a").onclick = () => show(at - 1); $(".big-b").onclick = () => show(at + 1);
  big.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); }); big.addEventListener("click", e => { if (e.target === big || e.target.tagName === "IMG") big.close(); });

  /* a download was started: say what comes next */
  const next = $("#next"), again = $(".again a");
  $$("[data-next]").forEach(a => a.addEventListener("click", () => { if (!next.showModal) return; $$("[data-for]", next).forEach(d => d.hidden = d.dataset.for !== a.dataset.next); again.href = a.href; setTimeout(() => next.showModal(), 350); }));
  $(".btn", next).onclick = () => next.close(); next.addEventListener("click", e => { if (e.target === next) next.close(); });

  /* on a phone: pass it on */
  const share = $("#share"); if (share) share.onclick = async () => { const url = location.href.split("#")[0]; try { if (navigator.share) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); share.textContent = "Link copied"; } } catch (e) { } };
})();
