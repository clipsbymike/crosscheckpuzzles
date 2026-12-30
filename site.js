/* CrossCheck Puzzles — shared shell behaviour.
   Locked no-scroll shell, measured in JS from visualViewport, plus the
   top-bar Back button. (The host float layer, caption plate, toggle pill
   and site mute were removed 2026-12-29 on the owner's order — no avatar on
   the website until the real one is finished and approved.) */
(function(){
  "use strict";

  var root = document.documentElement;

  /* ---------- locked shell: measured in JS from visualViewport ----------
     CSS viewport units (svh/cqh/dvh) misreport inside in-app WKWebViews
     (wave1c), so site.js gives the shell explicit pixel width/height/left/top
     from the visual viewport — all four values, at any scale. Inner layout is
     %/flex/container units of that measured shell. */
  var shell = document.querySelector(".shell");
  function fitShell(){
    var vv = window.visualViewport;
    var w = vv ? vv.width : window.innerWidth;
    var h = vv ? vv.height : window.innerHeight;
    var ox = vv ? vv.offsetLeft : 0;
    var oy = vv ? vv.offsetTop : 0;
    if(shell){
      shell.style.width = w + "px";
      shell.style.height = h + "px";
      shell.style.left = ox + "px";
      shell.style.top = oy + "px";
    }
    root.style.setProperty("--app-height", h + "px");
    root.style.setProperty("--app-width", w + "px");
    updateDebug();
  }
  if(window.visualViewport){
    window.visualViewport.addEventListener("resize", fitShell);
    window.visualViewport.addEventListener("scroll", fitShell);
  }
  window.addEventListener("orientationchange", fitShell);
  window.addEventListener("resize", fitShell);
  window.addEventListener("load", fitShell);

  /* ---------- ?debug=1 readout: learn the real frame on the actual phone.
     Open any page with ?debug=1 once; the readout then follows the session
     across pages. ?debug=0 turns it off. Invisible without the param. */
  var debugOn = false;
  try{
    var qs = new URLSearchParams(location.search);
    if(qs.get("debug") === "1") sessionStorage.setItem("cc-debug", "1");
    if(qs.get("debug") === "0") sessionStorage.removeItem("cc-debug");
    debugOn = sessionStorage.getItem("cc-debug") === "1";
  }catch(e){
    debugOn = /[?&]debug=1(&|$)/.test(location.search);
  }
  var dbgEl = null;
  function updateDebug(){
    if(!debugOn || !document.body) return;
    if(!dbgEl){
      dbgEl = document.createElement("div");
      dbgEl.id = "ccDebug";
      dbgEl.setAttribute("aria-hidden", "true");
      dbgEl.style.cssText = "position:fixed;left:4px;bottom:4px;z-index:9999;pointer-events:none;background:rgba(0,0,0,.85);color:#7dff8a;font:11px/1.5 ui-monospace,Menlo,monospace;padding:6px 8px;border-radius:6px;white-space:pre;";
      document.body.appendChild(dbgEl);
      setInterval(updateDebug, 600);
    }
    var vv = window.visualViewport;
    var sr = shell ? shell.getBoundingClientRect() : null;
    dbgEl.textContent =
      "inner " + window.innerWidth + "x" + window.innerHeight + "\n" +
      (vv ? "vv " + vv.width.toFixed(0) + "x" + vv.height.toFixed(0) + " scale " + vv.scale + " off " + vv.offsetLeft.toFixed(0) + "," + vv.offsetTop.toFixed(0) : "vv n/a") + "\n" +
      "dpr " + window.devicePixelRatio + (sr ? "\nshell " + sr.width.toFixed(0) + "x" + sr.height.toFixed(0) + " @" + sr.left.toFixed(0) + "," + sr.top.toFixed(0) : "");
  }
  fitShell();

  /* non-passive touchmove guard (fallback for engine bounce bugs) */
  document.addEventListener("touchmove", function(e){
    if(e.target.closest && e.target.closest("[data-freescroll]")) return;
    if(e.cancelable) e.preventDefault();
  }, {passive:false});

  /* ---------- top-bar Back button (button-style pages) ---------- */
  var backBtn = document.getElementById("btnBack");
  if(backBtn){
    backBtn.addEventListener("click", function(){
      location.href = "index.html";
    });
  }
})();
