/* The blog's pages ask the same question as the front page, and remember the same answer. Everything can be read without this file. */
"use strict";
(() => {
  const $ = s => document.querySelector(s), root = document.documentElement, gate = $("#gate"), rest = [...document.body.children].filter(e => e !== gate && e.tagName !== "SCRIPT");
  if (root.classList.contains("ask")) { rest.forEach(e => { e.inert = true; }); $(".gate-in").focus({ preventScroll: true }); }
  $("#gate-yes").onclick = () => { try { localStorage.setItem("hh_adult", "1"); } catch (e) { } root.classList.remove("ask"); rest.forEach(e => { e.inert = false; }); };
  $("#gate-no").onclick = () => { $(".gate-q").hidden = true; $(".gate-bye").hidden = false; $("#gate-back").focus(); };
  $("#gate-back").onclick = () => { $(".gate-bye").hidden = true; $(".gate-q").hidden = false; $("#gate-yes").focus(); };
})();
