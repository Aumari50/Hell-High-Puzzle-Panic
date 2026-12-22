/* runs before anything is drawn: has this visitor said they're an adult? */
(function () { var ok = false; try { ok = localStorage.getItem("hh_adult") === "1"; } catch (e) { } document.documentElement.className = "js" + (ok ? "" : " ask") + (/Android|iPhone|iPad|Mobile/.test(navigator.userAgent) ? " on-phone" : ""); })();
