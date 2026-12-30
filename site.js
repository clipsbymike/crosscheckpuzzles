/* CrossCheck Puzzles v2 — shared shell behaviour.
   Top bar (Crystal pill + site mute), no-scroll guards, deck navigation,
   Crystal's door routine, and her caption strip (text of the line she is
   "saying" — ready to sync to the real audio clock when recordings land). */
(function(){
  "use strict";

  /* ---------- preferences (cc-prefs, read pre-paint in <head> too) ---------- */
  var KEY = "cc-prefs";
  function readPrefs(){
    try{
      var p = JSON.parse(localStorage.getItem(KEY) || "null");
      if(p && p.v === 1) return p;
    }catch(e){}
    return {v:1, crystal:true, siteMuted:false, visits:0};
  }
  function savePrefs(){
    try{ localStorage.setItem(KEY, JSON.stringify(prefs)); }catch(e){}
  }
  var prefs = readPrefs();
  prefs.visits = (prefs.visits || 0) + 1;
  savePrefs();
  var returning = prefs.visits > 1;
  window.CCPrefs = prefs;

  var root = document.documentElement;
  function crystalOn(){ return prefs.crystal !== false; }
  if(!crystalOn()) root.setAttribute("data-crystal","off");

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

  /* ---------- site audio bus (stub — Crystal's recordings plug in later) ---------- */
  var AC = window.AudioContext || window.webkitAudioContext;
  var bus = null;
  function ensureBus(){
    if(bus || !AC) return bus;
    try{
      var ctx = new AC();
      var gain = ctx.createGain();
      gain.gain.value = prefs.siteMuted ? 0 : 1;
      gain.connect(ctx.destination);
      bus = {ctx:ctx, gain:gain};
    }catch(e){}
    return bus;
  }
  window.CCSound = {
    bus: function(){ return ensureBus(); },
    isMuted: function(){ return !!prefs.siteMuted; },
    setMuted: function(m){
      prefs.siteMuted = !!m; savePrefs();
      if(bus) bus.gain.gain.value = m ? 0 : 1;
    }
  };

  /* ---------- caption strip (inside Crystal's stage; never a bubble) ---------- */
  var capEl = document.getElementById("crystalCaption");
  var capCtx = [], capIdx = 0, capFlashText = null, capFlashTimer = 0, capRotateTimer = 0;
  function renderCaption(){
    if(!capEl) return;
    if(!crystalOn()){ capEl.textContent = ""; capEl.style.visibility = "hidden"; return; }
    var t = capFlashText || capCtx[capIdx] || "";
    capEl.textContent = t;
    capEl.style.visibility = t ? "visible" : "hidden";
  }
  function rotateCaption(){
    if(capCtx.length > 1 && !capFlashText){ capIdx = (capIdx + 1) % capCtx.length; renderCaption(); }
  }
  window.CCCaption = {
    /* lines: string or array of strings; arrays rotate (her idle patter) */
    setContext: function(lines){
      capCtx = Array.isArray(lines) ? lines.slice() : (lines ? [lines] : []);
      capIdx = 0;
      if(capRotateTimer) clearInterval(capRotateTimer);
      capRotateTimer = 0;
      if(capCtx.length > 1) capRotateTimer = setInterval(rotateCaption, 14000);
      renderCaption();
    },
    flash: function(text, ms){
      if(!text) return;
      capFlashText = text;
      if(capFlashTimer) clearTimeout(capFlashTimer);
      renderCaption();
      capFlashTimer = setTimeout(function(){ capFlashText = null; renderCaption(); }, ms || 7000);
    },
    clear: function(){ capCtx = []; capFlashText = null; renderCaption(); },
    returning: returning
  };

  /* ---------- top bar: Crystal pill + site mute ---------- */
  var pill = document.getElementById("crystalToggle");
  var LINES = window.CCLines || {};
  function paintPill(){
    if(!pill) return;
    var on = crystalOn();
    pill.setAttribute("aria-pressed", on ? "true" : "false");
    pill.setAttribute("aria-label", "Crystal host, " + (on ? "on" : "off"));
    var w = pill.querySelector(".state-word");
    if(w) w.textContent = on ? "ON" : "OFF";
  }
  if(pill){
    paintPill();
    pill.addEventListener("click", function(){
      prefs.crystal = !crystalOn();
      savePrefs();
      if(crystalOn()) root.removeAttribute("data-crystal");
      else root.setAttribute("data-crystal","off");
      paintPill();
      renderCaption();
      if(crystalOn() && LINES.backOn) CCCaption.flash(LINES.backOn, 6000);
      document.dispatchEvent(new CustomEvent("cc:crystal", {detail:{on:crystalOn()}}));
    });
  }
  var muteBtn = document.getElementById("muteToggle");
  function paintMute(){
    if(!muteBtn) return;
    var m = !!prefs.siteMuted;
    muteBtn.setAttribute("aria-pressed", m ? "true" : "false");
    muteBtn.setAttribute("aria-label", m ? "Site sound, muted" : "Site sound");
    var on = muteBtn.querySelector(".ic-on"), off = muteBtn.querySelector(".ic-off");
    if(on) on.style.display = m ? "none" : "";
    if(off) off.style.display = m ? "" : "none";
  }
  if(muteBtn){
    paintMute();
    muteBtn.addEventListener("click", function(){
      CCSound.setMuted(!prefs.siteMuted);
      paintMute();
    });
  }
  window.addEventListener("storage", function(e){
    if(e.key !== KEY) return;
    prefs = readPrefs();
    window.CCPrefs = prefs;
    if(crystalOn()) root.removeAttribute("data-crystal");
    else root.setAttribute("data-crystal","off");
    paintPill(); paintMute(); renderCaption();
  });

  /* ---------- decks: screens, dots, back ---------- */
  var screens = Array.prototype.slice.call(document.querySelectorAll(".screen[data-name]"));
  if(screens.length){
    var label = document.getElementById("deckLabel");
    var dotsWrap = document.getElementById("deckDots");
    var prevBtn = document.querySelector('[data-nav="prev"]');
    var nextBtn = document.querySelector('[data-nav="next"]');
    var cur = 0;
    var dots = screens.map(function(s, i){
      var d = document.createElement("button");
      d.type = "button";
      d.className = "dot";
      d.setAttribute("aria-label", "Go to screen " + (i + 1) + ": " + s.getAttribute("data-name"));
      d.addEventListener("click", function(){ go(i); });
      if(dotsWrap) dotsWrap.appendChild(d);
      return d;
    });
    function captionFor(i){
      var s = screens[i];
      var c = s.getAttribute("data-caption");
      if(!c) return;
      if(i === 0 && returning && LINES.returning){
        CCCaption.setContext([LINES.returning, c]);
      } else {
        CCCaption.setContext(c);
      }
    }
    function go(i, silent){
      cur = Math.max(0, Math.min(screens.length - 1, i));
      screens.forEach(function(s, j){ s.classList.toggle("active", j === cur); });
      dots.forEach(function(d, j){ d.classList.toggle("on", j === cur); });
      if(label) label.textContent = "Screen " + (cur + 1) + " of " + screens.length;
      if(prevBtn) prevBtn.style.visibility = cur === 0 ? "hidden" : "visible";
      if(nextBtn) nextBtn.style.visibility = cur === screens.length - 1 ? "hidden" : "visible";
      try{ history.replaceState(null, "", "#" + screens[cur].id); }catch(e){}
      captionFor(cur);
      if(!silent) document.dispatchEvent(new CustomEvent("cc:screen", {detail:{index:cur, id:screens[cur].id}}));
    }
    if(prevBtn) prevBtn.addEventListener("click", function(){ go(cur - 1); });
    if(nextBtn) nextBtn.addEventListener("click", function(){ go(cur + 1); });
    document.querySelectorAll("[data-goto]").forEach(function(b){
      b.addEventListener("click", function(){ go(parseInt(b.getAttribute("data-goto"), 10) || 0); });
    });
    var start = 0;
    if(location.hash){
      var hi = screens.findIndex(function(s){ return "#" + s.id === location.hash; });
      if(hi >= 0) start = hi;
    }
    go(start, true);
    document.dispatchEvent(new CustomEvent("cc:screen", {detail:{index:start, id:screens[start].id}}));
    window.CCDeck = { go: go, index: function(){ return cur; } };
  }
  var backBtn = document.getElementById("btnBack");
  if(backBtn){
    backBtn.addEventListener("click", function(){
      if(window.CCDeck && CCDeck.index() > 0) CCDeck.go(CCDeck.index() - 1);
      else location.href = "index.html";
    });
  }

  /* ---------- Crystal bits: 5-tap spin + the crooked-letter gag ---------- */
  var tapCount = 0, tapTimer = 0;
  function fixCrooked(){
    var c = document.querySelector(".crooked");
    if(c) c.classList.add("fixed");
  }
  function countTap(actor){
    tapCount++;
    if(tapTimer) clearTimeout(tapTimer);
    tapTimer = setTimeout(function(){ tapCount = 0; }, 2600);
    if(tapCount >= 5){
      tapCount = 0;
      if(actor && !actor.classList.contains("spin")){
        actor.classList.add("spin");
        setTimeout(function(){ actor.classList.remove("spin"); }, 920);
      }
      CCCaption.flash("Okay, that's my whole act.", 5000);
      return true;
    }
    return false;
  }

  /* ---------- Crystal's door routine (index only; visual-only build) ---------- */
  var actor = document.getElementById("crystalActor");
  var tapBtn = document.getElementById("crystalTap");
  if(actor && actor.getAttribute("data-mode") === "walk"){
    var strip = actor.parentElement;
    var shadow = strip.querySelector(".floor-shadow");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var WALK = 3400, POINT = 3000, REST = 1600;
    var timers = [], paused = false, destroyed = false;
    var lateNight = (new Date().getHours() >= 22 || new Date().getHours() < 5);

    var restLines = [LINES.stillDeciding, LINES.checkAnyBook, LINES.rainyDay, LINES.winter, LINES.brainWarmth, LINES.lastWord, LINES.goodbye].filter(Boolean);
    if(lateNight && LINES.lateNight) restLines.unshift(LINES.lateNight);
    var restIdx = 0;

    function place(pct){
      actor.style.left = pct + "%";
      if(shadow) shadow.style.left = pct + "%";
      if(tapBtn) tapBtn.style.left = pct + "%";
    }
    function pose(mode, flip){
      actor.classList.toggle("pointing", mode === "point");
      actor.classList.toggle("flip", !!flip);
    }
    function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
    function clearTimers(){ timers.forEach(clearTimeout); timers = []; }
    /* caption follows the routine: the pitch for the side she is pointing at */
    function cycle(){
      if(destroyed || paused) return;
      pose("walk", false); place(50);
      if(returning && LINES.returning && !cycle._greeted){
        cycle._greeted = true;
        CCCaption.setContext([LINES.returning]);
      } else if(LINES.playPitch){
        CCCaption.setContext([LINES.playPitch]);
      }
      actor.style.transition = "left " + WALK + "ms linear";
      requestAnimationFrame(function(){ place(24); });
      later(function(){
        pose("point", false);
        fixCrooked();
        later(function(){
          pose("walk", false);
          if(LINES.booksPitch) CCCaption.setContext([LINES.booksPitch]);
          place(76);
          later(function(){
            pose("point", true);
            later(function(){
              pose("walk", true);
              if(restLines.length) CCCaption.setContext([restLines[restIdx++ % restLines.length]]);
              place(50);
              later(function(){ pose("point", false); later(cycle, REST); }, WALK);
            }, POINT);
          }, WALK);
        }, POINT);
      }, WALK);
    }
    function start(){
      clearTimers();
      if(reduced){
        place(50); pose("point", false);
        var doorLines = [LINES.playPitch, LINES.booksPitch].filter(Boolean);
        if(returning && LINES.returning) doorLines.unshift(LINES.returning);
        if(doorLines.length) CCCaption.setContext(doorLines);
        return;
      }
      cycle();
    }
    if(tapBtn){
      tapBtn.addEventListener("click", function(){
        if(!crystalOn()) return;
        if(countTap(actor)) return;
        if(paused){
          paused = false;
          tapBtn.setAttribute("aria-label", "Crystal — tap to pause her routine");
          cycle();
        } else {
          paused = true;
          clearTimers();
          var rect = actor.getBoundingClientRect();
          var srect = strip.getBoundingClientRect();
          var pct = ((rect.left + rect.width / 2 - srect.left) / srect.width) * 100;
          actor.style.transition = "none";
          place(Math.max(6, Math.min(94, pct)));
          pose("point", pct > 55);
          tapBtn.setAttribute("aria-label", "Crystal — tap to restart her routine");
        }
      });
    }
    document.addEventListener("cc:crystal", function(e){
      if(!e.detail.on){ destroyed = true; clearTimers(); }
      else if(destroyed){ destroyed = false; paused = false; start(); }
    });
    if(crystalOn()) start();
  }

  /* ---------- static Crystal (inner pages): tap her for an extra line ---------- */
  var staticActor = document.getElementById("crystalActor");
  if(staticActor && staticActor.getAttribute("data-mode") === "static"){
    var staticTap = document.getElementById("crystalTap");
    var extras = (window.CCLines && window.CCLines.extras) || [];
    var exIdx = 0;
    if(staticTap && extras.length){
      staticTap.addEventListener("click", function(){
        if(!crystalOn()) return;
        fixCrooked();
        if(countTap(staticActor)) return;
        CCCaption.flash(extras[exIdx++ % extras.length], 7000);
      });
    }
  }
})();
