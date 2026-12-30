/* CrossCheck Puzzles — shared shell behaviour.
   Locked no-scroll shell, measured in JS from visualViewport, the top-bar
   Back button, the account window (visual-only until checkout opens), the
   animation stop control, and forward/back page transitions.
   (No avatar on the website until the real one is finished and approved.) */
(function(){
  "use strict";

  var root = document.documentElement;

  /* ---------- locked shell: width/position measured in JS ----------
     The shell's HEIGHT is pure CSS (100vh fallback, then 100svh —
     Wave 1 Lane 1: content lives in the small-viewport box, door
     colour rides a separate 100lvh layer). JS still measures the
     visual viewport for width/left/top, which in-app frames can
     misreport, and publishes --app-height/--app-width for overlays.
     With interactive-widget=resizes-content, opening the keyboard
     shrinks the layout viewport and this refit recomposes the screen
     above it. */
  var shell = document.querySelector(".shell");
  function fitShell(){
    var vv = window.visualViewport;
    var w = vv ? vv.width : window.innerWidth;
    var h = vv ? vv.height : window.innerHeight;
    var ox = vv ? vv.offsetLeft : 0;
    var oy = vv ? vv.offsetTop : 0;
    if(shell){
      shell.style.width = w + "px";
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

  /* ---------- Daily Three state — the site-side display layer ----------
     Per-door DONE state + per-type streaks, in the exact status format
     on every door (daily screen + front-door tiles): PLAY · FREE /
     FINISH BY MIDNIGHT · streak / ✓ DONE · streak, plus the 3-segment
     "today shape". The TRUTH lives in Pocket, which is a different
     origin — this layer renders from the site's own store
     (localStorage "ccDailyV1"), which a Pocket return link can update
     by landing here with ?done=<type>&streak=<n>. With no return data
     it shows the honest default — PLAY · FREE, no streak invented —
     and re-derives whenever the page regains focus (Wave 11 Lane 2). */
  var CCDaily = (function(){
    var KEY = "ccDailyV1";
    function load(){ try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } }
    function save(s){ try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){} }
    try{
      var q = new URLSearchParams(location.search);
      var doneType = q.get("done");
      if(doneType){
        var st0 = load();
        var streakN = parseInt(q.get("streak") || "", 10);
        st0[doneType] = st0[doneType] || {};
        st0[doneType].doneDate = new Date().toDateString();
        if(!isNaN(streakN)) st0[doneType].streak = streakN;
        save(st0);
        q.delete("done"); q.delete("streak");
        var rest = q.toString();
        history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
      }
    }catch(e){}
    var FLAME = '<svg class="flame" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.7 2.3c.9 3.1-2.1 4.6-2.1 7a2.1 2.1 0 0 0 4.2.4c.6-1.4-.4-2.9-.9-4.3 2.6 1.6 5.1 4.5 5.1 7.6a6.2 6.2 0 0 1-12.4 0c0-4.3 4.3-6.2 6.1-10.7z"/></svg>';
    function render(){
      var st = load();
      var today = new Date().toDateString();
      var doneCount = 0;
      document.querySelectorAll("[data-dstatus]").forEach(function(el){
        var d = st[el.getAttribute("data-dstatus")] || {};
        var done = d.doneDate === today;
        if(done) doneCount++;
        if(done) el.innerHTML = "✓ Done" + (d.streak ? " · " + FLAME + " " + d.streak : "");
        else if(d.streak) el.innerHTML = "Finish by midnight · " + FLAME + " " + d.streak;
        else el.textContent = "Play · Free";
        var door = el.closest ? el.closest("[data-daily-door]") : null;
        if(door) door.classList.toggle("done", done);
      });
      document.querySelectorAll("[data-segs]").forEach(function(wrap){
        var segs = wrap.querySelectorAll(".seg");
        for(var i = 0; i < segs.length; i++) segs[i].classList.toggle("on", i < doneCount);
      });
      document.querySelectorAll("[data-support-line]").forEach(function(el){
        var alt = el.getAttribute("data-alldone");
        if(alt && doneCount === 3) el.textContent = alt;
      });
      return doneCount;
    }
    document.addEventListener("visibilitychange", function(){ if(!document.hidden) render(); });
    window.addEventListener("pageshow", function(){ render(); });
    render();
    return { render: render };
  })();
  window.CCDaily = CCDaily;
})();
