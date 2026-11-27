/* =========================================================
   Stamp & draw playground on the About page (about.html)
   1. Pick a postage stamp → it's stuck in the paper's corner.
   2. Pick up a wooden block, dab it on the ink pad, then click the
      paper to stamp. Ink runs out after a few prints.
   3. Or pick a paint (dark / light green) and drag on the paper to
      draw; the eraser rubs out drawing and stamps alike.
   4. Undo / Wash Off / New Sheet. New Sheet pulls the front page out
      of the pile and tucks it under the back, revealing a fresh one.
   Write a message underneath. The sheet is remembered in this browser
   (localStorage) only — messages aren't sent anywhere.
   ========================================================= */
(function () {
  "use strict";

  var INK_PER_DIP = 5;
  var STORE_KEY = "folio-about-sheet";
  var DRAW_ROT = -1 * Math.PI / 180;       // the drawing area sits at -1° on screen
  var PAINT = { "paint-dark": "#222c1d", "paint-green": "#acd160" };
  var PAINT_WIDTH = 4.5;
  var ERASE_WIDTH = 24;
  var STAMP_INK = "#3e7d1e";
  var POSTAGE = {
    dandelion: { src: "assets/about/stamp-dandelion.png", label: "Dandelion postage stamp" },
    mai:       { src: "assets/about/stamp-mai.png",       label: "Mai shrub postage stamp" },
    sunflower: { src: "assets/about/stamp-sunflower.png", label: "Sunflower postage stamp" },
    tulip:     { src: "assets/about/stamp-tulip.png",     label: "Tulips postage stamp" }
  };
  // ink impression size for each block's character, sized to the paper
  var MARKS = { 1: [87.8, 88.7], 2: [58.2, 85.9], 3: [91.5, 85.9], 4: [90.6, 86.9] };
  // impression shapes (also saved as assets/about/mark-N.png)
  var MARK_SRC = {
    1: "data:image/png;base64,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",
    2: "data:image/png;base64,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",
    3: "data:image/png;base64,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",
    4: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGIAAABeCAYAAADYHcHYAAAFG0lEQVR4Xu2dZ6oWMRSG3yuCugXrD8sKxAaK7sCOqLgEe9mCYEHFHYiCyLVsQGxY0A3YfqiLsPzwyqsTCWFKMslMzsl8D9x/38ydyXtaTvLlm1tYWMCM/CzK/wgzyBSEuKRB6tKF2AxglQYhFmt4yAheA9gacf1olOwRt6pRpBjiKVUIhqSjAD6LV6BirtDy1dTkDEsqPKJEIb4DWGoMTYtHlBaajlsi3NUiAinJI1YD+GINvhpvKG1CZ4ugyhtK8gi3YabKG0rxCLeFoc4bSvAIJufrTlJW5w3ahXCTM/kBYJmmasmguXy1k7PhmEYRNHtE02qWyrCkNVk3iaAabaGJ7Ysi0STEY6t90cQBrSppaXFwbYFt7S7Y9l7X9SGJaBDCVwSDyoQtPTRxwubjCTYqk7lkIegJ7qzZl2e+H5SCVCFCw5HLdgBXpAyyDxKFiBXBcBrASZ9BkIC0ZG0vc6biCYBdqW42FJKEGDrJiq6mpISmoUUg/B8rh7LoWHILsaUaoLH4JjVv5AxNXFk7O5YCNYgKVbk8gkk5pwgmVImpqsb2CIaiVxm9oInsOwLHFILdU8ll5EcAG3IZyRihaXeVkCWLQNZXz/khR3VlewTLu5QJjPd6X72gVkYLWbZHsJdPMWIXVygAreq3chEI8xnHhO9Dzx4MN0eYiVWftgBb1he1bmcJhOPzAMCNwOsaqUvW9iyXCew8gIc1d9gIYC+A/QVYfgooDtv2dWPVSVPVdBvA4c6rZ7RBI75fCdP5ZZkmIQgt/d5srJPCnYhss7wB8BbAy+ru79qEMIzRkJsqdyqvmfeZR7AKOjHVkUoIq9LL1fe+Oab8OwJgnv/DxyMMbCHTrWb48d/afT4eIoThE4C1PjefELT2m1XV1CuU+4QmF27gmnqoorWzmDEhhmNyLWZtpY9H2PRSXyG0+Asmng9B7FkctIhSxWBi5WR2lPfrE5pcSgpTHHyOCQ3s3FgihFZNbYxiNQPBsGNa4NmIDU2aESGAIUVo0sjBavu+GE+eokekXPxKxtQ8QqQIJIUQy5OZxbCIFSGVEJxhSkf8uX4pPGKPcBV4NkfnwkxuYlscREzl0YDokDSV8vVqbkv3JTY08TTJFLC1wO2Yp1LczOJM4vsNRmxoil2bYKKvWzipO/4nlOcAdoRelItYIfrkh5DWQp/7G0bbpZeCmNDUJyytCWwtMNH+7Pmi4islmxghuPfJF8Z+DupX3wsseIYrV8RC4LYVVcT0mnzWrVOdjcHdDsR309sjVSpEtDjMAehtmA5nKijGU8+bee2ckETfZN2WRH8BWDLgS/okcBWTuNgc0ZakGcuHFIGoG2Qf+iTrpmqECdnE8qEpaZ38n3UF/mwBvaFOCIrAfT1j0hai1HlNqEfUlaw5RCDSu75BhHqEa4W5RDAUc+xoiEe4JWtuEQibhUUQ4hG29b0A/h5OJYE6ryg2R7jeIEWEYvD1CNvqpFlbXSte2jN24pMj7N9nkLgIX3e4CheZVOHjEcYbuAh/SOjbuXmCfS5VX8Ts8gi7nSFVhDr2CTWYRrqE4EkCRGJIsnF/gZFfxldFlxA7ARX7gtyjGHzWSkTRlSNSn1gzJG6eUFU5tXkEd1Kk3t4yo4E2IfiD3GN3VGNQ3RrvCk3akDzxbKUrWWvDrp5WaHr40oSwf01l20yIvJidHpvyPkYYpXkE4dyH9NmJmI0ShSA8IFJVq760qsmGZ+wZ7xBPyUKootTQpI4/s/wo8j6uhJ4AAAAASUVORK5CYII="
  };
  var HINTS = {
    idle: "Pick up a block",
    holding: "Now dab it on the ink",
    inked: "Stamp it on the paper!",
    dry: "Out of ink! Dab again",
    noInk: "Ink it up first!",
    paint: "Draw on the paper",
    erase: "Rub out anything"
  };

  var $ = function (s) { return document.querySelector(s); };
  var area = $("#playground"), paper = $("#paper"), wrap = $(".paper-wrap");
  var content = $("#sheet-content"), draw = $("#paper-draw"), postageImg = $("#paper-postage");
  var canvas = $("#ink-canvas"), ctx = canvas.getContext("2d");
  var hint = $("#stamp-hint"), ink = $("#ink"), ghost = $("#ghost"), ghostImg = ghost.querySelector("img");
  var message = $("#message");
  var undoBtn = $("#undo"), washBtn = $("#wash"), newBtn = $("#new-sheet");
  var paintBtns = Array.prototype.slice.call(document.querySelectorAll(".paint"));

  // ops: what's on the sheet, in order.
  //   { t: "s", n, x, y, r, o }          a stamp
  //   { t: "p", c, w, pts: [x,y,…] }      a paint stroke
  //   { t: "e", w, pts: [x,y,…] }         an eraser stroke
  var state = { v: 2, postage: "dandelion", ops: [], message: "" };
  var held = null;     // block number being held
  var tool = null;     // "paint-dark" | "paint-green" | "erase" | null
  var inkLeft = 0;
  var scale = 1;
  var busy = false;    // a sheet is being swapped

  // ---------- persistence (this browser only) ----------
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* full or unavailable */ }
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (!s || !POSTAGE[s.postage]) return;
      if (Array.isArray(s.ops)) { state = s; return; }
      if (Array.isArray(s.marks)) {   // older version: stamps only, on a larger paper
        state.postage = s.postage;
        state.message = s.message || "";
        state.ops = s.marks.map(function (m) {
          return { t: "s", n: m.n, x: m.x * 0.924, y: m.y * 0.924, r: m.r, o: m.o };
        });
      }
    } catch (e) { /* ignore */ }
  }

  // ---------- ink canvas ----------
  var W = 427.87, H = 413.35, dpr = 1;
  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2) * Math.max(scale, 0.5) * (draw.currentCSSZoom || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    render();
  }

  // stamp shapes, tinted green once each
  var tinted = {};
  Object.keys(MARK_SRC).forEach(function (n) {
    var im = new Image();
    im.onload = function () {
      var c = document.createElement("canvas");
      c.width = im.naturalWidth; c.height = im.naturalHeight;
      var x = c.getContext("2d");
      x.drawImage(im, 0, 0);
      x.globalCompositeOperation = "source-in";
      x.fillStyle = STAMP_INK;
      x.fillRect(0, 0, c.width, c.height);
      tinted[n] = c;
      render();
    };
    im.src = MARK_SRC[n];
  });

  function drawStamp(m) {
    var img = tinted[m.n]; if (!img) return;
    var size = MARKS[m.n];
    ctx.save();
    ctx.globalAlpha = m.o;
    ctx.translate(m.x, m.y);
    ctx.rotate(m.r * Math.PI / 180);
    ctx.drawImage(img, -size[0] / 2, -size[1] / 2, size[0], size[1]);
    ctx.restore();
  }
  function strokeStyle(op) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = op.w;
    if (op.t === "e") { ctx.globalCompositeOperation = "destination-out"; ctx.strokeStyle = "#000"; }
    else { ctx.globalCompositeOperation = "source-over"; ctx.strokeStyle = op.c; ctx.fillStyle = op.c; }
  }
  // draw part of a stroke, from point index `from` to the end
  function drawStroke(op, from) {
    var p = op.pts;
    ctx.save();
    strokeStyle(op);
    if (p.length === 2) {           // a single dot
      ctx.beginPath();
      ctx.arc(p[0], p[1], op.w / 2, 0, Math.PI * 2);
      if (op.t === "e") ctx.fillStyle = "#000";
      ctx.fill();
    } else {
      ctx.beginPath();
      var i = Math.max(2, from || 2);
      ctx.moveTo(p[i - 2], p[i - 1]);
      for (; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
      ctx.stroke();
    }
    ctx.restore();
  }
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.ops.forEach(function (op) {
      if (op.t === "s") drawStamp(op); else drawStroke(op, 0);
    });
  }

  // ---------- postage stamps ----------
  function setPostage(name, animate) {
    state.postage = name;
    document.querySelectorAll(".postage__btn").forEach(function (b) {
      var on = b.dataset.stamp === name;
      b.classList.toggle("is-selected", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
    postageImg.src = POSTAGE[name].src;
    postageImg.alt = POSTAGE[name].label;
    if (animate) popPostage();
  }
  function popPostage() {
    postageImg.classList.remove("is-new"); void postageImg.offsetWidth; postageImg.classList.add("is-new");
  }
  document.querySelectorAll(".postage__btn").forEach(function (b) {
    b.addEventListener("click", function () { setPostage(b.dataset.stamp, true); save(); });
  });
  document.querySelector(".postage").addEventListener("keydown", function (e) {
    var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!keys[e.key]) return;
    e.preventDefault();
    var btns = Array.prototype.slice.call(document.querySelectorAll(".postage__btn"));
    var i = btns.findIndex(function (b) { return b.dataset.stamp === state.postage; });
    var next = btns[(i + keys[e.key] + btns.length) % btns.length];
    setPostage(next.dataset.stamp, true); next.focus(); save();
  });

  // ---------- tools: blocks, paints, eraser ----------
  function setHint(key) { hint.textContent = HINTS[key]; }

  function setTool(t) {
    tool = t;
    paintBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.tool === t ? "true" : "false"); });
    draw.classList.toggle("is-paint-dark", t === "paint-dark");
    draw.classList.toggle("is-paint-green", t === "paint-green");
    draw.classList.toggle("is-erase", t === "erase");
    if (t) { if (held) putDown(true); setHint(t === "erase" ? "erase" : "paint"); }
    else if (!held) setHint("idle");
  }
  paintBtns.forEach(function (b) {
    b.addEventListener("click", function () { setTool(tool === b.dataset.tool ? null : b.dataset.tool); });
  });

  function pickUp(n) {
    if (tool) setTool(null);
    held = n; inkLeft = 0;
    document.querySelectorAll(".block").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.block === String(n) ? "true" : "false");
    });
    ghostImg.src = "assets/about/block-" + n + ".png";
    ghost.classList.add("is-visible");
    ghost.classList.remove("is-inked");
    area.classList.add("is-holding");
    setHint("holding");
  }
  function putDown(quiet) {
    held = null; inkLeft = 0;
    document.querySelectorAll(".block").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    ghost.classList.remove("is-visible", "is-inked");
    area.classList.remove("is-holding");
    if (!quiet) setHint("idle");
  }
  document.querySelectorAll(".block").forEach(function (b) {
    b.addEventListener("click", function (e) {
      var n = Number(b.dataset.block);
      if (held === n) putDown(); else { pickUp(n); moveGhost(e.clientX, e.clientY, e.detail === 0); }
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (held) putDown(); else if (tool) setTool(null);
  });

  // the page content is drawn at --site-zoom (0.8 on larger screens, see base.css);
  // pointer positions arrive in screen pixels, so divide them back out
  function siteZoom() { return draw.currentCSSZoom || 1; }

  function moveGhost(x, y, fromKeyboard) {
    if (fromKeyboard || (!x && !y)) {
      var r = draw.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2;
    }
    var z = siteZoom();
    ghost.style.zoom = z;   // same size as the blocks on the page
    ghost.style.transform = "translate(" + (x / z - 43) + "px," + (y / z - 67) + "px)";
  }
  // The floating block is for mouse/pen. On touch the picked block just stays highlighted.
  function setPointer(e) { ghost.style.display = e.pointerType === "touch" ? "none" : ""; }
  document.addEventListener("pointerdown", setPointer, true);
  document.addEventListener("pointermove", function (e) {
    setPointer(e);
    if (held) moveGhost(e.clientX, e.clientY);
  });

  ink.addEventListener("click", function () {
    if (!held) { if (tool) setTool(null); setHint("idle"); flash(hint); return; }
    inkLeft = INK_PER_DIP;
    ghost.classList.add("is-inked");
    ink.classList.remove("is-dabbing"); void ink.offsetWidth; ink.classList.add("is-dabbing");
    setHint("inked");
  });

  function flash(el) { el.animate && el.animate([{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 400 }); }
  function shake() { ghost.classList.remove("is-shaking"); void ghost.offsetWidth; ghost.classList.add("is-shaking"); }
  function press() {
    ghost.classList.add("is-pressing");
    setTimeout(function () { ghost.classList.remove("is-pressing"); }, 120);
  }

  // screen point → coordinates inside the turned (and maybe scaled) drawing area
  function toLocal(cx, cy) {
    var r = draw.getBoundingClientRect();
    var mx = r.left + r.width / 2, my = r.top + r.height / 2;
    var k = scale * siteZoom();
    var dx = (cx - mx) / k, dy = (cy - my) / k;
    var c = Math.cos(-DRAW_ROT), s = Math.sin(-DRAW_ROT);
    return { x: dx * c - dy * s + W / 2, y: dx * s + dy * c + H / 2 };
  }
  function r1(v) { return Math.round(v * 10) / 10; }

  function stampAt(x, y) {
    if (inkLeft <= 0) { shake(); setHint("noInk"); return; }
    var m = {
      t: "s", n: held, x: r1(x), y: r1(y),
      r: r1(Math.random() * 16 - 8),
      o: Math.round((0.5 + 0.45 * (inkLeft / INK_PER_DIP)) * 100) / 100
    };
    state.ops.push(m);
    drawStamp(m);
    press();
    inkLeft -= 1;
    if (inkLeft <= 0) { ghost.classList.remove("is-inked"); setHint("dry"); }
    updateTools(); save();
  }

  // drawing / erasing with the pointer
  var stroke = null, strokeId = null;
  draw.addEventListener("pointerdown", function (e) {
    if (busy || e.button > 0) return;
    if (held) {
      e.preventDefault();
      var p = toLocal(e.clientX, e.clientY);
      stampAt(p.x, p.y);
      return;
    }
    if (!tool) return;
    e.preventDefault();
    draw.setPointerCapture(e.pointerId);
    strokeId = e.pointerId;
    var q = toLocal(e.clientX, e.clientY);
    stroke = tool === "erase"
      ? { t: "e", w: ERASE_WIDTH, pts: [r1(q.x), r1(q.y)] }
      : { t: "p", c: PAINT[tool], w: PAINT_WIDTH, pts: [r1(q.x), r1(q.y)] };
    state.ops.push(stroke);
    drawStroke(stroke, 0);
  });
  draw.addEventListener("pointermove", function (e) {
    if (!stroke || e.pointerId !== strokeId) return;
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    if (!evs.length) evs = [e];
    var from = stroke.pts.length;
    evs.forEach(function (ev) {
      var q = toLocal(ev.clientX, ev.clientY);
      var lx = stroke.pts[stroke.pts.length - 2], ly = stroke.pts[stroke.pts.length - 1];
      if (Math.abs(q.x - lx) + Math.abs(q.y - ly) < 1) return;   // skip tiny jitters
      stroke.pts.push(r1(q.x), r1(q.y));
    });
    if (stroke.pts.length > from) drawStroke(stroke, from);
  });
  function endStroke(e) {
    if (!stroke || e.pointerId !== strokeId) return;
    stroke = null; strokeId = null;
    updateTools(); save();
  }
  draw.addEventListener("pointerup", endStroke);
  draw.addEventListener("pointercancel", endStroke);

  draw.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && held && !busy) {
      e.preventDefault();
      stampAt(60 + Math.random() * 260, 60 + Math.random() * 290);
    }
  });

  // ---------- toolbar ----------
  function updateTools() {
    var none = state.ops.length === 0;
    undoBtn.disabled = none;
    washBtn.disabled = none;
  }
  undoBtn.addEventListener("click", function () {
    if (!state.ops.length || busy) return;
    state.ops.pop();
    render(); updateTools(); save();
  });
  washBtn.addEventListener("click", function () {
    if (!state.ops.length || busy) return;
    canvas.classList.add("is-washing");
    state.ops = [];
    updateTools(); save();
    setTimeout(function () { render(); canvas.classList.remove("is-washing"); }, 460);
  });

  // ---------- New Sheet: shuffle the front page to the back ----------
  // Slots match css/about.css ([data-slot] rules).
  var SLOT = [
    "translate(-12.9px, -1.7px) rotate(-1.34deg)",
    "translate(0px, 0px) rotate(-1.25deg)",
    "translate(0px, 0px) rotate(-0.1deg)"
  ];
  var SHADOW = "4.62px 3.7px 12.29px 2.77px rgba(0,0,0,0.25)";
  var LIFTED = "10px 14px 26px 4px rgba(0,0,0,0.22)";
  var DUR = 1150;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function sheetIn(slot) { return paper.querySelector('.sheet[data-slot="' + slot + '"]'); }

  function clearSheet() {
    state.ops = []; state.message = ""; message.value = "";
    render(); updateTools(); save();
  }

  function newSheet() {
    if (busy) return;
    var front = sheetIn(0), mid = sheetIn(1), back = sheetIn(2);
    if (reduced || !front.animate) {
      front.dataset.slot = "2"; mid.dataset.slot = "0"; back.dataset.slot = "1";
      mid.appendChild(content); clearSheet(); popPostage();
      return;
    }
    busy = true;
    if (held) putDown();
    wrap.classList.add("is-shuffling");

    // a still copy of the old page rides along with the sheet that leaves
    var copy = content.cloneNode(true);
    copy.removeAttribute("id");
    copy.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });
    copy.querySelectorAll("[tabindex]").forEach(function (el) { el.removeAttribute("tabindex"); });
    var copyCanvas = copy.querySelector("canvas");
    copyCanvas.width = canvas.width; copyCanvas.height = canvas.height;
    copyCanvas.getContext("2d").drawImage(canvas, 0, 0);
    var ta = copy.querySelector("textarea");
    ta.value = message.value; ta.disabled = true; ta.tabIndex = -1;
    front.appendChild(copy);

    // the real page waits, blank, on the sheet underneath
    content.classList.add("is-hidden");
    mid.appendChild(content);
    clearSheet();

    var ease = "cubic-bezier(.45,.05,.25,1)";
    // 1) the front page is picked up, pulled out to the right, then slid under the pile
    var a1 = front.animate([
      { offset: 0,    transform: SLOT[0], zIndex: 3, boxShadow: SHADOW, easing: "cubic-bezier(.3,0,.3,1)" },
      { offset: 0.1,  transform: "translate(-16px, -9px) rotate(-1.9deg) scale(1.012)", zIndex: 3, boxShadow: LIFTED, easing: ease },
      { offset: 0.47, transform: "translate(536px, 26px) rotate(4.6deg) scale(1.018)", zIndex: 3, boxShadow: LIFTED, easing: "linear" },
      { offset: 0.5,  transform: "translate(544px, 30px) rotate(4.9deg) scale(1)", zIndex: 0, boxShadow: SHADOW, easing: "cubic-bezier(.35,0,.15,1)" },
      { offset: 1,    transform: SLOT[2], zIndex: 0, boxShadow: SHADOW }
    ], { duration: DUR });
    // 2) the middle page settles forward into the front spot
    var a2 = mid.animate([
      { offset: 0,    transform: SLOT[1], easing: "linear" },
      { offset: 0.3,  transform: SLOT[1], easing: "cubic-bezier(.3,.1,.2,1)" },
      { offset: 0.7,  transform: "translate(-14.2px, -2.6px) rotate(-1.42deg)", easing: "cubic-bezier(.4,0,.4,1)" },
      { offset: 0.8,  transform: SLOT[0] },
      { offset: 1,    transform: SLOT[0] }
    ], { duration: DUR });
    // 3) the back page shuffles up to the middle
    var a3 = back.animate([
      { offset: 0,    transform: SLOT[2], easing: "linear" },
      { offset: 0.36, transform: SLOT[2], easing: "cubic-bezier(.3,.1,.2,1)" },
      { offset: 0.82, transform: SLOT[1] },
      { offset: 1,    transform: SLOT[1] }
    ], { duration: DUR });

    // the fresh page gets its postage stamp once it's on top
    setTimeout(function () { content.classList.remove("is-hidden"); popPostage(); }, DUR * 0.62);

    a1.onfinish = function () {
      front.dataset.slot = "2"; mid.dataset.slot = "0"; back.dataset.slot = "1";
      [a1, a2, a3].forEach(function (a) { a.cancel(); });
      if (copy.parentNode) copy.parentNode.removeChild(copy);
      wrap.classList.remove("is-shuffling");
      busy = false;
    };
  }
  newBtn.addEventListener("click", newSheet);

  // ---------- message ----------
  message.addEventListener("input", function () { state.message = message.value; save(); });

  // ---------- fit the paper on small screens ----------
  function fit() {
    var avail = wrap.parentElement.clientWidth;
    var s = Math.min(1, avail / 483.12);
    if (s !== scale) { scale = s; sizeCanvas(); }
    paper.style.transform = scale < 1 ? "scale(" + scale + ")" : "";
    wrap.style.width = 483.12 * scale + "px";
    wrap.style.height = 660 * scale + "px";
  }
  window.addEventListener("resize", fit);

  // ---------- start ----------
  load();
  setPostage(state.postage, false);
  message.value = state.message || "";
  sizeCanvas();
  fit();
  updateTools();
})();
