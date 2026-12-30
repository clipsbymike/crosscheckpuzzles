/* CrossCheck Puzzles — shared shell behaviour.
   Locked no-scroll shell, measured in JS from visualViewport, the top-bar
   Back button, the account window (visual-only until checkout opens), the
   animation stop control, and forward/back page transitions.
   (No avatar on the website until the real one is finished and approved.) */
(function(){
  "use strict";

  var root = document.documentElement;

  /* ---------- locked shell: measured in JS from visualViewport ----------
     CSS viewport units (svh/cqh/dvh) misreport inside in-app WKWebViews,
     so site.js gives the shell explicit pixel width/height/left/top from
     the visual viewport — all four values, at any scale. Inner layout is
     %/flex/container units of that measured shell. With
     interactive-widget=resizes-content, opening the keyboard shrinks the
     layout viewport and this refit recomposes the screen above it. */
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

  /* non-passive touchmove guard (fallback for engine bounce bugs).
     Pinch zoom stays ENABLED: a two-finger gesture is never blocked. */
  document.addEventListener("touchmove", function(e){
    if(e.touches && e.touches.length > 1) return;
    if(e.target.closest && e.target.closest("[data-freescroll]")) return;
    if(e.cancelable) e.preventDefault();
  }, {passive:false});

  /* ---------- page transitions: forward slides in from the right,
     back slides in from the left (direction remembered across pages) --- */
  var navDir = "fwd";
  try{ navDir = sessionStorage.getItem("cc-nav") || "fwd"; }catch(e){}
  document.body.classList.add(navDir === "back" ? "nav-back" : "nav-fwd");
  document.addEventListener("click", function(e){
    var back = e.target.closest ? e.target.closest(".btn-back") : null;
    var link = e.target.closest ? e.target.closest("a[href]") : null;
    try{
      if(back) sessionStorage.setItem("cc-nav", "back");
      else if(link) sessionStorage.setItem("cc-nav", "fwd");
    }catch(err){}
  }, true);

  /* ---------- top-bar Back button (button-style pages) ---------- */
  var backBtn = document.getElementById("btnBack");
  if(backBtn){
    backBtn.addEventListener("click", function(){
      location.href = "index.html";
    });
  }

  /* ---------- account window (visual-only until checkout opens) ----------
     One account button in the top-right cluster of every page. The window
     carries the sign-in form, clearly labelled as opening with checkout:
     submitting never attempts a login and never takes a payment — it shows
     the label again. The window also holds the animation stop control. */
  var cluster = document.querySelector(".top-cluster");
  if(cluster && !document.getElementById("btnAccount")){
    cluster.removeAttribute("aria-hidden");
    var acctBtn = document.createElement("button");
    acctBtn.type = "button";
    acctBtn.id = "btnAccount";
    acctBtn.className = "btn-account";
    acctBtn.textContent = "Account";
    acctBtn.setAttribute("aria-haspopup", "dialog");
    cluster.appendChild(acctBtn);

    var overlay = document.createElement("div");
    overlay.className = "acct-overlay";
    overlay.id = "acctOverlay";
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="acct-card" role="dialog" aria-modal="true" aria-labelledby="acctTitle">' +
        '<div class="acct-head"><span id="acctTitle">Your account</span>' +
        '<button type="button" class="acct-close" id="acctClose" aria-label="Close account window">×</button></div>' +
        '<p class="acct-note">One account, both doors — play and make.</p>' +
        '<form class="acct-form" id="acctForm" novalidate>' +
          '<label>Email<input type="email" id="acctEmail" autocomplete="email" placeholder="you@example.com"></label>' +
          '<label>Password<input type="password" id="acctPass" autocomplete="current-password" placeholder="Your password"></label>' +
          '<button type="submit" class="acct-submit">Sign in</button>' +
        '</form>' +
        '<p class="acct-soon" id="acctSoon">Accounts open with checkout — sign-in starts then. No payment is taken today.</p>' +
        '<div class="acct-motion"><span>Animations</span>' +
        '<button type="button" class="acct-motion-btn" id="motionBtn" aria-pressed="false">On</button></div>' +
      '</div>';
    document.body.appendChild(overlay);

    var motionBtn = overlay.querySelector("#motionBtn");
    function paintMotion(){
      var off = document.body.classList.contains("no-motion");
      motionBtn.textContent = off ? "Off" : "On";
      motionBtn.setAttribute("aria-pressed", off ? "true" : "false");
    }
    try{ if(sessionStorage.getItem("cc-motion") === "off") document.body.classList.add("no-motion"); }catch(e){}
    paintMotion();
    motionBtn.addEventListener("click", function(){
      document.body.classList.toggle("no-motion");
      try{ sessionStorage.setItem("cc-motion", document.body.classList.contains("no-motion") ? "off" : "on"); }catch(e){}
      paintMotion();
    });

    function openAcct(){
      overlay.hidden = false;
      var em = overlay.querySelector("#acctEmail");
      if(em) em.focus({preventScroll:true});
    }
    function closeAcct(){ overlay.hidden = true; acctBtn.focus({preventScroll:true}); }
    acctBtn.addEventListener("click", openAcct);
    overlay.querySelector("#acctClose").addEventListener("click", closeAcct);
    overlay.addEventListener("click", function(e){ if(e.target === overlay) closeAcct(); });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape" && !overlay.hidden) closeAcct(); });
    overlay.querySelector("#acctForm").addEventListener("submit", function(e){
      e.preventDefault();
      var soon = overlay.querySelector("#acctSoon");
      soon.textContent = "Accounts open with checkout — sign-in starts then. No payment is taken today.";
      soon.classList.remove("pulse"); void soon.offsetWidth; soon.classList.add("pulse");
    });
  }

  /* ---------- buy buttons: checkout is not wired yet, so a tap answers
     with the launch note beside the button — never a dead button, never
     a fake checkout, never a payment --------------------------------- */
  document.addEventListener("click", function(e){
    var buy = e.target.closest ? e.target.closest("[data-buy]") : null;
    if(!buy) return;
    var card = buy.closest(".plan");
    var soon = card ? card.querySelector(".soon") : null;
    if(soon){
      soon.classList.remove("pulse"); void soon.offsetWidth; soon.classList.add("pulse");
      try{ soon.scrollIntoView({block:"nearest"}); }catch(err){}
    }
  });

  /* ---------- keyboard: keep the field being filled visible ---------- */
  document.addEventListener("focusin", function(e){
    var el = e.target;
    if(!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
    setTimeout(function(){
      fitShell();
      try{ el.scrollIntoView({block:"center", behavior:"smooth"}); }catch(err){}
    }, 120);
  });
})();
