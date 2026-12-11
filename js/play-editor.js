/* =========================================================
   Playground editor (play-editor.html)

   A small CMS for play/content.js that runs in your own browser:
   - Choose the play folder once (Chrome / Edge / Arc can edit a folder
     you pick; the browser remembers it for next time).
   - Add pictures, videos and PDFs (or drop a whole folder): they're
     copied into the play folder when you press Save, with tidy names.
     A PDF gets a picture of one of its pages for the gallery tile
     (made here with pdf.js, js/vendor/pdfjs); clicking the tile on the
     playground opens the whole PDF.
   - Crop: drag the box over the picture. Only the crop numbers are
     saved; the file is never changed, so visitors can click a piece
     on the playground to see the whole thing.
   - Alt text, caption, link, hide, remove, and drag to reorder.
   - Save writes play/content.js (the previous version is kept as
     play/content.backup.js).
   ========================================================= */
(function () {
  "use strict";

  var VIDEO = /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i;
  var PDF = /\.pdf$/i;
  var IMAGE = /\.(jpe?g|png|gif|webp|avif|svg|bmp|ico)$/i;
  var PDF_SIZE = 2400;   // longest side, in px, of the picture made from a PDF page
  var MIN = 0.04;   // smallest crop, as a fraction of the picture

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    start: $("start"), open: $("open"), reopen: $("reopen"), unsupported: $("unsupported"),
    editor: $("editor"), items: $("items"), count: $("count"), fileInput: $("file-input"),
    empty: $("empty"), piece: $("piece"), name: $("piece-name"), up: $("up"), down: $("down"),
    cropSection: $("crop-section"), ratios: $("ratios"), stage: $("stage"), frame: $("frame"), box: $("box"),
    alt: $("f-alt"), altNeed: $("alt-need"), caption: $("f-caption"), link: $("f-link"),
    ratioField: $("ratio-field"), ratio: $("f-ratio"), hidden: $("f-hidden"), remove: $("remove"),
    pageField: $("page-field"), page: $("f-page"), pageOf: $("page-of"), openPdf: $("open-pdf"),
    stageNote: $("stage-note"),
    fillSection: $("fill-section"), fill: $("fill"), addEnd: $("add-end"), addPh: $("add-placeholder"),
    save: $("save"), status: $("status"), dropzone: $("dropzone")
  };

  var dir = null;          // the play folder
  var items = [];          // the list, in gallery order
  var selected = null;     // the item being edited
  var dirty = false;
  var originalText = "";
  var nextId = 1;
  var media = null;        // the <img>/<video> in the crop stage
  var view = { w: 0, h: 0 };   // crop stage size in px

  // ---------- start ----------
  if (!window.showDirectoryPicker) {
    el.open.disabled = true;
    el.unsupported.hidden = false;
  }
  el.open.addEventListener("click", function () {
    window.showDirectoryPicker({ id: "playground", mode: "readwrite" })
      .then(useFolder)
      .catch(function (e) { if (e && e.name !== "AbortError") fail(e); });
  });

  // remember the folder between visits
  var DB = "play-editor", STORE = "handles";
  function idb(mode, fn) {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error("no indexedDB"));
      var req = indexedDB.open(DB, 1);
      req.onupgradeneeded = function () { req.result.createObjectStore(STORE); };
      req.onerror = function () { reject(req.error); };
      req.onsuccess = function () {
        var tx = req.result.transaction(STORE, mode);
        var r = fn(tx.objectStore(STORE));
        tx.oncomplete = function () { resolve(r && r.result); };
        tx.onerror = function () { reject(tx.error); };
      };
    });
  }
  try {
    idb("readonly", function (s) { return s.get("dir"); }).then(function (h) {
      if (!h || !window.showDirectoryPicker) return;
      el.reopen.hidden = false;
      el.reopen.textContent = "Reopen “" + h.name + "”";
      el.reopen.addEventListener("click", function () {
        h.requestPermission({ mode: "readwrite" }).then(function (p) {
          if (p === "granted") useFolder(h);
        }).catch(fail);
      });
    }).catch(function () {});
  } catch (e) { /* private mode etc. */ }

  function useFolder(handle) {
    // accept the play folder itself, or the Portfolio folder around it
    return fileIn(handle, "content.js").then(function (fh) {
      if (fh) return { dir: handle, fh: fh };
      return handle.getDirectoryHandle("play").then(function (play) {
        return fileIn(play, "content.js").then(function (fh2) {
          if (fh2) return { dir: play, fh: fh2 };
          throw new Error("no content.js");
        });
      }).catch(function () {
        throw new Error("That folder doesn't have the playground list (content.js). Choose Portfolio/play.");
      });
    }).then(function (found) {
      dir = found.dir;
      try { idb("readwrite", function (s) { return s.put(dir, "dir"); }).catch(function () {}); } catch (e) {}
      return found.fh.getFile().then(function (f) { return f.text(); });
    }).then(function (text) {
      originalText = text;
      items = parse(text);
      el.start.hidden = true;
      el.editor.hidden = false;
      el.save.disabled = false;
      setDirty(false, "Opened " + dir.name + "/content.js");
      renderList();
      select(items.find(function (it) { return it.src; }) || items[0] || null);
    }).catch(fail);
  }

  function fileIn(d, name) {
    return d.getFileHandle(name).catch(function () { return null; });
  }

  // ---------- read content.js ----------
  function parse(text) {
    var list = null;
    try {
      // content.js is a script that calls playground([...]); run it to read the list
      new Function("playground", text)(function (arr) { list = arr; });
    } catch (e) {
      throw new Error("content.js has a mistake in it, so it can't be read: " + e.message);
    }
    if (!Array.isArray(list)) throw new Error("content.js doesn't call playground([...]).");
    return list.filter(Boolean).map(function (it) {
      var o = typeof it === "string" ? { src: it } : Object.assign({}, it);
      o._id = nextId++;
      o._mode = modeFor(o);
      return o;
    });
  }

  // ---------- media for an item ----------
  var urlCache = {};
  function urlFor(it) {
    if (it._url) return Promise.resolve(it._url);
    var src = it.src;
    if (/^(https?:|data:|blob:)/.test(src)) return Promise.resolve(src);
    if (urlCache[src]) return Promise.resolve(urlCache[src]);
    var parts = src.split("/").filter(Boolean);
    var fallback = "play/" + src;   // this page sits next to the play folder
    if (parts.indexOf("..") >= 0 || parts.indexOf(".") >= 0) return Promise.resolve(fallback);
    var walk = Promise.resolve(dir);
    parts.slice(0, -1).forEach(function (p) { walk = walk.then(function (d) { return d.getDirectoryHandle(p); }); });
    return walk.then(function (d) { return d.getFileHandle(parts[parts.length - 1]); })
      .then(function (fh) { return fh.getFile(); })
      .then(function (f) { return (urlCache[src] = URL.createObjectURL(f)); })
      .catch(function () { return fallback; });
  }
  function isVideo(it) { return VIDEO.test(it.src || "") || it.type === "video"; }
  function isPdf(it) { return !!it.pdf; }
  function isMedia(it) { return !!it.src && !it.embed; }

  // width ÷ height of the whole file
  function naturalRatio(it) {
    if (it._nat) return Promise.resolve(it._nat);
    return urlFor(it).then(function (url) {
      return new Promise(function (resolve) {
        var m;
        var done = false;
        function finish(r) { if (!done) { done = true; resolve(r); } }
        if (isVideo(it)) {
          m = document.createElement("video");
          m.preload = "metadata"; m.muted = true;
          m.onloadedmetadata = function () {
            if (!m.videoWidth) { it._badVideo = true; return finish(16 / 9); }
            finish(m.videoWidth / m.videoHeight);
          };
          // the browser can't read it (e.g. an iPhone HEVC .mov in Chrome)
          setTimeout(function () { if (!done) { it._badVideo = true; finish(16 / 9); } }, 10000);
        } else {
          m = new Image();
          m.onload = function () { finish(m.naturalWidth / m.naturalHeight || 1); };
        }
        m.onerror = function () {
          if (isVideo(it) && it._url) it._badVideo = true;   // a new file: it exists, so it's the format
          else it._missing = true;
          finish(isVideo(it) ? 16 / 9 : 1);
        };
        m.src = url;
      });
    }).then(function (r) { it._nat = r; return r; });
  }

  function makeMedia(it, url, still) {
    var m;
    if (isVideo(it)) {
      m = document.createElement("video");
      m.muted = true; m.loop = true; m.playsInline = true;
      m.setAttribute("muted", ""); m.setAttribute("playsinline", "");
      if (!still) m.autoplay = true; else m.preload = "metadata";
      m.src = url + (still && url.indexOf("#") < 0 ? "#t=0.1" : "");
    } else {
      m = new Image();
      m.alt = "";
      m.src = url;
    }
    m.draggable = false;
    return m;
  }

  // ---------- crop helpers ----------
  var WHOLE = { x: 0, y: 0, w: 1, h: 1 };
  function cropOf(it) { return it.crop || WHOLE; }
  function ratioNum(r) { var p = String(r).split("/"); return parseFloat(p[0]) / parseFloat(p[1]); }
  function modeFor(it) {
    if (!it.crop) return "none";
    var k = it._nat;
    if (!k) return it._mode || "free";
    var shape = k * it.crop.w / it.crop.h;
    var match = null;
    Array.prototype.forEach.call(el.ratios.querySelectorAll("[data-ratio*='/']"), function (b) {
      if (Math.abs(ratioNum(b.dataset.ratio) / shape - 1) < 0.01) match = b.dataset.ratio;
    });
    return match || "free";
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  // largest crop of shape R centred on (cx, cy), inside the picture
  function fitShape(R, k, cx, cy) {
    var w = 1, h = k / R;
    if (h > 1) { h = 1; w = R / k; }
    return {
      x: clamp(cx - w / 2, 0, 1 - w),
      y: clamp(cy - h / 2, 0, 1 - h),
      w: w, h: h
    };
  }

  // ---------- list ----------
  function renderList() {
    el.items.innerHTML = "";
    items.forEach(function (it, i) {
      var li = document.createElement("li");
      li.className = "ed-item";
      li.tabIndex = 0;
      li.draggable = true;
      li.dataset.id = it._id;
      li.setAttribute("role", "button");
      li.setAttribute("aria-label", (i + 1) + ". " + label(it));
      if (it === selected) li.classList.add("is-selected");
      if (it.hidden) li.classList.add("is-hidden");

      var thumb = document.createElement("div");
      thumb.className = "ed-item__thumb";
      li.appendChild(thumb);
      fillThumb(it, thumb);

      var num = document.createElement("span");
      num.className = "ed-item__num";
      num.textContent = i + 1;
      li.appendChild(num);

      var flags = document.createElement("span");
      flags.className = "ed-item__flags";
      li.appendChild(flags);
      fillFlags(it, li, i);

      li.addEventListener("click", function () { select(it); });
      li.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(it); }
      });
      dragHandlers(li, it);
      el.items.appendChild(li);
    });
    updateCount();
  }
  function updateCount() {
    var shown = items.filter(function (it) { return !it.hidden; }).length;
    el.count.textContent = items.length + (items.length === 1 ? " piece" : " pieces") +
      (shown !== items.length ? " · " + (items.length - shown) + " hidden" : "") +
      " · drag to reorder";
  }

  // update one tile's labels without rebuilding the list
  function fillFlags(it, li, i) {
    li = li || el.items.querySelector('[data-id="' + it._id + '"]');
    if (!li) return;
    if (i === undefined) i = items.indexOf(it);
    li.setAttribute("aria-label", (i + 1) + ". " + label(it));
    li.classList.toggle("is-hidden", !!it.hidden);
    var flags = li.querySelector(".ed-item__flags");
    flags.innerHTML = "";
    flagsFor(it).forEach(function (f) {
      var s = document.createElement("span");
      s.className = "ed-flag" + (f[1] ? " ed-flag--" + f[1] : "");
      s.textContent = f[0];
      flags.appendChild(s);
    });
  }

  function label(it) {
    if (it.embed) return "Embed: " + it.embed;
    if (!it.src) return "Placeholder";
    return it.src + (it.alt ? " — " + it.alt : "");
  }
  function flagsFor(it) {
    var f = [];
    if (it._new) f.push(["New", "new"]);
    if (isMedia(it) && !String(it.alt || "").trim()) f.push(["No alt", "warn"]);
    if (it._missing) f.push(["Missing file", "warn"]);
    if (it._badVideo) f.push(["Can't play", "warn"]);
    if (isVideo(it)) f.push(["Video"]);
    if (isPdf(it)) f.push([it._pages > 1 ? "PDF · " + it._pages + " pages" : "PDF"]);
    if (it.crop) f.push(["Cropped"]);
    if (it.hidden) f.push(["Hidden"]);
    return f;
  }

  function fillThumb(it, thumb) {
    if (!isMedia(it)) {
      var ph = document.createElement("div");
      ph.className = "ed-item__ph";
      ph.textContent = it.embed ? "Embed" : "Placeholder";
      thumb.appendChild(ph);
      return;
    }
    Promise.all([urlFor(it), naturalRatio(it)]).then(function (r) {
      fillFlags(it);   // "Can't play" / "Missing file" are only known now
      if (it._missing || it._badVideo) {
        var ph2 = document.createElement("div");
        ph2.className = "ed-item__ph";
        ph2.textContent = it._missing ? "Missing: " + it.src : "Can't play this video";
        thumb.appendChild(ph2);
        return;
      }
      if (it._mode === "free" && it.crop) it._mode = modeFor(it);
      // the crop, fitted inside the square
      var c = cropOf(it), shape = r[1] * c.w / c.h;
      var box = document.createElement("div");
      box.style.position = "absolute";
      box.style.overflow = "hidden";
      var bw = shape >= 1 ? 100 : 100 * shape, bh = shape >= 1 ? 100 / shape : 100;
      box.style.width = bw + "%"; box.style.height = bh + "%";
      box.style.left = (100 - bw) / 2 + "%"; box.style.top = (100 - bh) / 2 + "%";
      var m = makeMedia(it, r[0], true);
      placeCropped(m, c);
      box.appendChild(m);
      thumb.appendChild(box);
    });
  }

  function placeCropped(m, c) {
    m.style.position = "absolute";
    m.style.width = (100 / c.w) + "%";
    m.style.height = (100 / c.h) + "%";
    m.style.left = (-100 * c.x / c.w) + "%";
    m.style.top = (-100 * c.y / c.h) + "%";
    m.style.maxWidth = "none";
  }

  // drag to reorder
  var dragging = null;
  function dragHandlers(li, it) {
    li.addEventListener("dragstart", function (e) {
      dragging = it;
      li.classList.add("is-dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "piece");
    });
    li.addEventListener("dragend", function () {
      dragging = null;
      li.classList.remove("is-dragging");
      clearDropMarks();
    });
    li.addEventListener("dragover", function (e) {
      if (!dragging) return;
      e.preventDefault();
      clearDropMarks();
      if (dragging !== it) li.classList.add("is-drop-before");
    });
    li.addEventListener("drop", function (e) {
      if (!dragging) return;
      e.preventDefault();
      e.stopPropagation();
      moveBefore(dragging, it);
    });
  }
  el.items.addEventListener("dragover", function (e) { if (dragging) e.preventDefault(); });
  el.items.addEventListener("drop", function (e) {
    if (!dragging) return;
    e.preventDefault();
    moveBefore(dragging, null);   // dropped past the last piece
  });
  function clearDropMarks() {
    Array.prototype.forEach.call(el.items.querySelectorAll(".is-drop-before, .is-drop-fill"), function (n) {
      n.classList.remove("is-drop-before", "is-drop-fill");
    });
  }
  function moveBefore(it, target) {
    if (it === target) return;
    items.splice(items.indexOf(it), 1);
    var at = target ? items.indexOf(target) : items.length;
    items.splice(at, 0, it);
    setDirty(true);
    renderList();
    updateMoveButtons();
  }

  // ---------- the selected piece ----------
  function select(it) {
    selected = it;
    Array.prototype.forEach.call(el.items.children, function (li) {
      li.classList.toggle("is-selected", it && li.dataset.id === String(it._id));
    });
    el.empty.hidden = !!it;
    el.piece.hidden = !it;
    if (!it) return;

    el.name.textContent = it.embed ? it.embed : isPdf(it) ? it.pdf : it.src || "Placeholder (a dark box)";
    el.alt.value = it.alt || "";
    el.caption.value = it.caption || "";
    el.link.value = it.link || "";
    el.hidden.checked = !!it.hidden;
    el.ratio.value = it.ratio || "";
    el.ratioField.hidden = isMedia(it);
    el.pageField.hidden = !isPdf(it);
    if (isPdf(it)) showPdfPages(it);
    el.alt.placeholder = isVideo(it)
      ? "What happens in it? e.g. Screen recording of scrolling through the Dive fish tank"
      : "What does it show? e.g. Pencil sketch of a red panda napping on a branch";
    updateAltNeed();
    updateMoveButtons();

    el.cropSection.hidden = !isMedia(it);
    el.fillSection.hidden = !!(it.src || it.embed);
    if (isMedia(it)) loadStage(it);
  }

  function updateMoveButtons() {
    var i = items.indexOf(selected);
    el.up.disabled = i <= 0;
    el.down.disabled = i < 0 || i >= items.length - 1;
  }
  function updateAltNeed() {
    el.altNeed.hidden = !(selected && isMedia(selected) && !el.alt.value.trim());
  }

  function loadStage(it) {
    if (media) { media.remove(); media = null; }
    el.box.hidden = true;
    el.stageNote.hidden = true;
    Promise.all([urlFor(it), naturalRatio(it)]).then(function (r) {
      if (selected !== it) return;
      el.stageNote.hidden = true;
      if (it._badVideo || it._missing) {
        el.stageNote.hidden = false;
        el.stageNote.textContent = it._missing
          ? "Can't find " + it.src + " in the play folder."
          : "This browser can't play this video, so it won't play on the playground either. " +
            "This usually happens with iPhone videos (HEVC). Export it as an .mp4 (H.264), e.g. in QuickTime: File › Export As › 1080p, and add that instead.";
        el.frame.style.width = el.frame.style.height = "0px";
        return;
      }
      it._mode = it.crop ? (it._mode === "none" ? modeFor(it) : it._mode) : "none";
      if (it.crop && it._mode === "free") it._mode = modeFor(it);
      media = makeMedia(it, r[0], false);
      el.frame.insertBefore(media, el.box);
      sizeStage();
      el.box.hidden = false;
      drawBox();
      drawRatios();
    });
  }

  function sizeStage() {
    if (!selected || !selected._nat) return;
    var k = selected._nat;
    var availW = Math.max(120, el.stage.clientWidth - 48);
    var availH = Math.max(160, Math.min(620, window.innerHeight * 0.62));
    var w = Math.min(availW, availH * k);
    view.w = w; view.h = w / k;
    el.frame.style.width = view.w + "px";
    el.frame.style.height = view.h + "px";
  }
  window.addEventListener("resize", function () { sizeStage(); });

  function drawBox() {
    var it = selected, c = cropOf(it);
    el.box.style.left = c.x * 100 + "%";
    el.box.style.top = c.y * 100 + "%";
    el.box.style.width = c.w * 100 + "%";
    el.box.style.height = c.h * 100 + "%";
    el.box.classList.toggle("is-whole", it._mode === "none");
    el.box.classList.toggle("is-locked", it._mode !== "none" && it._mode !== "free");
  }
  function drawRatios() {
    Array.prototype.forEach.call(el.ratios.children, function (b) {
      b.setAttribute("aria-checked", String(b.dataset.ratio === selected._mode));
    });
  }

  el.ratios.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || !selected || !selected._nat) return;
    var mode = b.dataset.ratio, it = selected, k = it._nat;
    var c = cropOf(it), cx = c.x + c.w / 2, cy = c.y + c.h / 2;
    if (mode === "none") it.crop = null;
    else if (mode === "free") { if (!it.crop) it.crop = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }; }
    else it.crop = fitShape(ratioNum(mode), k, cx, cy);
    it._mode = mode;
    drawBox(); drawRatios(); cropChanged();
  });

  // dragging the crop box and its handles
  var drag = null;
  el.box.addEventListener("pointerdown", function (e) {
    if (!selected || selected._mode === "none" || e.button > 0) return;
    e.preventDefault();
    el.box.setPointerCapture(e.pointerId);
    drag = { h: e.target.dataset.h || "move", x: e.clientX, y: e.clientY, c: Object.assign({}, cropOf(selected)) };
  });
  el.box.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = (e.clientX - drag.x) / view.w, dy = (e.clientY - drag.y) / view.h;
    selected.crop = drag.h === "move" ? moved(drag.c, dx, dy) : resized(drag.c, drag.h, dx, dy);
    drawBox();
  });
  function endDrag() { if (drag) { drag = null; cropChanged(); } }
  el.box.addEventListener("pointerup", endDrag);
  el.box.addEventListener("pointercancel", endDrag);

  el.box.addEventListener("keydown", function (e) {
    if (!selected || selected._mode === "none") return;
    var step = e.shiftKey ? 0.05 : 0.01;
    var d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    selected.crop = moved(cropOf(selected), d[0], d[1]);
    drawBox(); cropChanged();
  });

  function moved(c, dx, dy) {
    return { x: clamp(c.x + dx, 0, 1 - c.w), y: clamp(c.y + dy, 0, 1 - c.h), w: c.w, h: c.h };
  }

  function resized(c, h, dx, dy) {
    var mode = selected._mode, k = selected._nat;
    var right = c.x + c.w, bottom = c.y + c.h;
    var x = c.x, y = c.y, w = c.w, hh = c.h;

    if (mode === "free") {
      if (h.indexOf("w") >= 0) { x = clamp(c.x + dx, 0, right - MIN); w = right - x; }
      if (h.indexOf("e") >= 0) { w = clamp(c.w + dx, MIN, 1 - c.x); }
      if (h.indexOf("n") >= 0) { y = clamp(c.y + dy, 0, bottom - MIN); hh = bottom - y; }
      if (h.indexOf("s") >= 0) { hh = clamp(c.h + dy, MIN, 1 - c.y); }
      return { x: x, y: y, w: w, h: hh };
    }

    // fixed shape: corners only, the opposite corner stays put
    var R = ratioNum(mode), f = k / R;          // h = w * f
    var west = h.indexOf("w") >= 0, north = h.indexOf("n") >= 0;
    var nw = west ? c.w - dx : c.w + dx;
    var nwFromY = (north ? c.h - dy : c.h + dy) / f;
    // follow whichever way the pointer moved further (grow or shrink)
    if (Math.abs(nwFromY - c.w) > Math.abs(nw - c.w)) nw = nwFromY;
    var maxW = Math.min(west ? right : 1 - c.x, (north ? bottom : 1 - c.y) / f);
    var minW = Math.max(MIN, MIN / f);
    nw = clamp(nw, Math.min(minW, maxW), maxW);
    var nh = nw * f;
    return {
      x: west ? right - nw : c.x,
      y: north ? bottom - nh : c.y,
      w: nw, h: nh
    };
  }

  function cropChanged() {
    var it = selected;
    if (it.crop && it.crop.w > 0.999 && it.crop.h > 0.999 && it._mode === "free") {
      it.crop = null; it._mode = "none"; drawBox(); drawRatios();
    }
    setDirty(true);
    renderList();
  }

  // fields
  function field(input, key, after) {
    input.addEventListener("input", function () {
      if (!selected) return;
      var v = input.value;
      if (v.trim()) selected[key] = v; else delete selected[key];
      setDirty(true);
      fillFlags(selected);
      if (after) after();
    });
  }
  field(el.alt, "alt", updateAltNeed);
  field(el.caption, "caption");
  field(el.link, "link");
  field(el.ratio, "ratio");
  el.hidden.addEventListener("change", function () {
    if (!selected) return;
    if (el.hidden.checked) selected.hidden = true; else delete selected.hidden;
    setDirty(true); fillFlags(selected); updateCount();
  });
  el.up.addEventListener("click", function () { shift(-1); });
  el.down.addEventListener("click", function () { shift(1); });
  function shift(d) {
    var i = items.indexOf(selected), j = i + d;
    if (i < 0 || j < 0 || j >= items.length) return;
    items.splice(i, 1); items.splice(j, 0, selected);
    setDirty(true); renderList(); updateMoveButtons();
  }
  el.remove.addEventListener("click", function () {
    if (!selected) return;
    var i = items.indexOf(selected);
    items.splice(i, 1);
    setDirty(true, "Removed — press Save to keep this change");
    renderList();
    select(items[Math.min(i, items.length - 1)] || null);
  });

  // ---------- adding files ----------
  var pickFor = null;   // where files from the picker go
  el.fileInput.addEventListener("click", function () { if (!pickFor) pickFor = { at: 0 }; });
  el.fileInput.addEventListener("change", function () {
    addFiles(el.fileInput.files, pickFor);
    pickFor = null;
    el.fileInput.value = "";
  });
  function pick(where) { pickFor = where; el.fileInput.click(); }
  el.fill.addEventListener("click", function () { if (selected) pick({ replace: selected }); });
  el.addEnd.addEventListener("click", function () { pick({ at: items.length }); });
  el.addPh.addEventListener("click", function () {
    var at = selected ? items.indexOf(selected) + 1 : items.length;
    var ph = { src: "", ratio: "4/5", _id: nextId++, _mode: "none" };
    items.splice(at, 0, ph);
    setDirty(true, "Placeholder added — fill it with a file, or press Save to keep it empty");
    renderList();
    select(ph);
  });
  var dragDepth = 0;
  function hasFiles(e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, "Files") >= 0; }
  window.addEventListener("dragenter", function (e) {
    if (!dir || !hasFiles(e)) return;
    dragDepth++; el.dropzone.classList.add("is-on");
  });
  window.addEventListener("dragleave", function (e) {
    if (!hasFiles(e)) return;
      if (--dragDepth <= 0) {
        dragDepth = 0;
        el.dropzone.classList.remove("is-on", "is-quiet");
        el.fillSection.classList.remove("is-over");
        clearDropMarks();
      }
  });
  window.addEventListener("dragover", function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    var w = dropPlace(e.target);
    clearDropMarks();
    if (w.li) w.li.classList.add(w.replace ? "is-drop-fill" : "is-drop-before");
    el.fillSection.classList.toggle("is-over", !!(w.replace && !w.li));
    el.dropzone.classList.toggle("is-quiet", !!(w.li || w.replace));
  });
  window.addEventListener("drop", function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepth = 0; el.dropzone.classList.remove("is-on", "is-quiet");
    el.fillSection.classList.remove("is-over");
    var w = dropPlace(e.target);
    clearDropMarks();
    if (dir) filesFromDrop(e.dataTransfer).then(function (files) {
      addFiles(files, w.replace ? { replace: w.replace } : { at: w.at });
    }).catch(fail);
  });
  // where files dropped on this element should go
  function dropPlace(target) {
    var li = target && target.closest && target.closest(".ed-item");
    if (li) {
      var it = items.find(function (x) { return String(x._id) === li.dataset.id; });
      if (it && !it.src && !it.embed) return { li: li, replace: it };     // fill a placeholder
      return { li: li, at: items.indexOf(it) };                            // go before this piece
    }
    if (target && target.closest && target.closest("#panel") && selected && !selected.src && !selected.embed) {
      return { replace: selected };
    }
    if (target && target.closest && target.closest(".ed-items-add")) return { at: items.length };
    return { at: 0 };
  }

  // dropped folders: take every file inside them (and their folders)
  function filesFromDrop(dt) {
    var entries = Array.prototype.map.call(dt.items || [], function (i) {
      return i.webkitGetAsEntry && i.webkitGetAsEntry();
    }).filter(Boolean);
    if (!entries.length) return Promise.resolve(Array.prototype.slice.call(dt.files));
    var out = [];
    function walk(entry) {
      if (entry.isFile) {
        if (/^\./.test(entry.name)) return Promise.resolve();   // .DS_Store etc.
        return new Promise(function (res) { entry.file(function (f) { out.push(f); res(); }, function () { res(); }); });
      }
      return new Promise(function (res) {
        var reader = entry.createReader(), all = [];
        (function more() {
          reader.readEntries(function (batch) {
            if (!batch.length) return Promise.all(all.map(walk)).then(res);
            all = all.concat(Array.prototype.slice.call(batch));
            more();
          }, function () { res(); });
        })();
      });
    }
    return Promise.all(entries.map(walk)).then(function () { return out; });
  }

  function kindOf(f) {
    if (f.type === "application/pdf" || PDF.test(f.name)) return "pdf";
    if (/^video\//.test(f.type) || VIDEO.test(f.name)) return "video";
    if (/^image\//.test(f.type) || IMAGE.test(f.name)) return "image";
    return null;
  }

  // where: { at: index } to insert there, { replace: item } to fill a
  // placeholder's spot, or nothing for the top of the list
  function addFiles(fileList, where) {
    where = where || { at: 0 };
    var all = Array.prototype.slice.call(fileList || []);
    var files = all.filter(kindOf).sort(function (a, b) {
      return a.name.localeCompare(b.name, undefined, { numeric: true });
    });
    var skipped = all.length - files.length;
    if (!files.length) return setDirty(dirty, "Only pictures, videos and PDFs can be added", "error");
    var added = [];
    var chain = Promise.resolve();
    files.forEach(function (f) {
      chain = chain.then(function () {
        if (kindOf(f) !== "pdf") {
          return freeName(f.name).then(function (name) {
            added.push({ src: name, alt: "", _id: nextId++, _new: true, _file: f, _url: URL.createObjectURL(f), _mode: "none" });
          });
        }
        // PDF: keep the file, and make a picture of page 1 for the tile
        setStatus("Reading " + f.name + "…");
        return freeBase(f.name, [".webp", ".pdf"]).then(function (base) {
          return renderPdf(f, 1).then(function (r) {
            added.push({
              src: base + ".webp", pdf: base + ".pdf", alt: "",
              _id: nextId++, _new: true, _file: r.blob, _pdfFile: f, _pages: r.pages,
              _url: URL.createObjectURL(r.blob), _mode: "none"
            });
          });
        }).catch(function (e) {
          console.error(e);
          skipped++;
        });
      });
    });
    chain.then(function () {
      if (!added.length) return setDirty(dirty, "Couldn't read " + (files.length === 1 ? files[0].name : "those files"), "error");
      var target = where.replace && items.indexOf(where.replace) >= 0 ? where.replace : null;
      if (target) {
        // keep anything already written for the placeholder
        ["alt", "caption", "link", "hidden"].forEach(function (k) { if (target[k]) added[0][k] = target[k]; });
        items.splice.apply(items, [items.indexOf(target), 1].concat(added));
      } else {
        var at = Math.max(0, Math.min(where.at === undefined ? 0 : where.at, items.length));
        items.splice.apply(items, [at, 0].concat(added));
      }
      setDirty(true, added.length + (added.length === 1 ? " piece" : " pieces") + " added" +
        (skipped ? " (" + skipped + " skipped)" : "") +
        " — press Save to copy " + (added.length === 1 ? "it" : "them") + " into the play folder");
      renderList();
      select(added[0]);
      el.alt.focus();
    }).catch(fail);
  }

  // a tidy, unused file name: "My Sketch (1).PNG" → "my-sketch-1.png"
  function freeName(original) {
    var ext = (/(\.[^.]+)$/.exec(original) || ["", ""])[1].toLowerCase().replace(/[^.a-z0-9]/g, "");
    return freeBase(original, [ext]).then(function (base) { return base + ext; });
  }
  // a tidy name that's free with every one of the given endings
  function freeBase(original, exts) {
    var m = /^(.*?)(\.[^.]+)?$/.exec(original);
    var base = (m[1] || "piece").normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "piece";
    var n = 1;
    function used(name) {
      return name === "content.js" || name === "content.backup.js" ||
        items.some(function (it) { return it.src === name || it.pdf === name; });
    }
    function attempt() {
      var b = base + (n > 1 ? "-" + n : "");
      var names = exts.map(function (x) { return b + x; });
      if (names.some(used)) { n++; return attempt(); }
      return Promise.all(names.map(function (nm) { return fileIn(dir, nm); })).then(function (found) {
        if (found.some(Boolean)) { n++; return attempt(); }
        return b;
      });
    }
    return attempt();
  }

  // ---------- PDFs ----------
  var pdfjsReady = null;
  function loadPdfjs() {
    if (pdfjsReady) return pdfjsReady;
    function script(src) {
      return new Promise(function (res, rej) {
        var s = document.createElement("script");
        s.src = src; s.onload = res;
        s.onerror = function () { rej(new Error("Couldn't load " + src)); };
        document.head.appendChild(s);
      });
    }
    // the worker script first: pdf.js then runs it on this page, which also
    // works when the editor is opened straight from disk
    pdfjsReady = script("js/vendor/pdfjs/pdf.worker.min.js")
      .then(function () { return script("js/vendor/pdfjs/pdf.min.js"); })
      .then(function () {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = "js/vendor/pdfjs/pdf.worker.min.js";
        return window.pdfjsLib;
      });
    pdfjsReady.catch(function () { pdfjsReady = null; });
    return pdfjsReady;
  }
  function openPdfDoc(file) {
    return Promise.all([loadPdfjs(), file.arrayBuffer()]).then(function (r) {
      return r[0].getDocument({ data: new Uint8Array(r[1]) }).promise;
    });
  }
  // picture of one page, as { blob (webp), pages }
  function renderPdf(file, pageNum) {
    return openPdfDoc(file).then(function (doc) {
      var n = Math.min(Math.max(1, pageNum || 1), doc.numPages);
      return doc.getPage(n).then(function (page) {
        var v1 = page.getViewport({ scale: 1 });
        var scale = Math.min(4, PDF_SIZE / Math.max(v1.width, v1.height));
        var vp = page.getViewport({ scale: scale });
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(vp.width);
        canvas.height = Math.round(vp.height);
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";                    // PDFs are see-through where nothing's drawn
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return page.render({ canvasContext: ctx, viewport: vp }).promise.then(function () {
          return new Promise(function (res) { canvas.toBlob(res, "image/webp", 0.9); });
        });
      }).then(function (blob) {
        var pages = doc.numPages;
        doc.destroy();
        return { blob: blob, pages: pages };
      });
    });
  }
  function pdfFileOf(it) {
    if (it._pdfFile) return Promise.resolve(it._pdfFile);
    return fileIn(dir, it.pdf).then(function (fh) {
      if (!fh) throw new Error("Can't find " + it.pdf + " in the play folder.");
      return fh.getFile();
    });
  }
  function showPdfPages(it) {
    el.page.value = it.page || 1;
    el.pageOf.textContent = it._pages ? "of " + it._pages : "";
    el.page.max = it._pages || 999;
    el.openPdf.onclick = function () {
      pdfFileOf(it).then(function (f) { window.open(URL.createObjectURL(f), "_blank"); }).catch(fail);
    };
    if (!it._pages) {
      pdfFileOf(it).then(openPdfDoc).then(function (doc) {
        it._pages = doc.numPages; doc.destroy();
        if (selected === it) showPdfPages(it);
        fillFlags(it);
      }).catch(function () {});
    }
  }
  el.page.addEventListener("change", function () {
    var it = selected;
    if (!it || !isPdf(it)) return;
    var n = Math.max(1, Math.min(parseInt(el.page.value, 10) || 1, it._pages || 999));
    el.page.value = n;
    if (n === (it.page || 1)) return;
    setStatus("Drawing page " + n + "…");
    pdfFileOf(it).then(function (f) { return renderPdf(f, n); }).then(function (r) {
      if (n > 1) it.page = n; else delete it.page;
      it._pages = r.pages;
      it._file = r.blob;
      it._preview = true;                       // write the new picture on Save
      it._url = URL.createObjectURL(r.blob);
      delete it._nat;
      setDirty(true);
      renderList();
      if (selected === it) loadStage(it);
    }).catch(fail);
  });

  // ---------- save ----------
  var KEYS = ["src", "pdf", "page", "embed", "type", "alt", "title", "caption", "link", "crop", "ratio", "width", "height", "poster", "controls", "loop", "label", "hidden"];
  function serialize(list) {
    var lines = list.map(function (it) {
      var keys = KEYS.filter(function (k) { return k in it; })
        .concat(Object.keys(it).filter(function (k) { return k.charAt(0) !== "_" && KEYS.indexOf(k) < 0; }));
      var parts = keys.map(function (k) {
        var v = it[k];
        if (v === undefined || v === null) return null;
        if (k === "crop" && v) {
          var r = function (n) { return Math.round(n * 10000) / 10000; };
          return "crop: { x: " + r(v.x) + ", y: " + r(v.y) + ", w: " + r(v.w) + ", h: " + r(v.h) + " }";
        }
        return (/^[a-z_$][\w$]*$/i.test(k) ? k : JSON.stringify(k)) + ": " + JSON.stringify(v);
      }).filter(Boolean);
      return "  { " + parts.join(", ") + " },";
    });
    return HEADER + "playground([\n\n" + lines.join("\n") + "\n\n]);\n";
  }

  var HEADER =
    "/* =========================================================\n" +
    "   PLAYGROUND CONTENT\n" +
    "   Easiest: open play-editor.html (in the Portfolio folder) in Chrome to\n" +
    "   add, crop, describe and reorder pieces. It rewrites this file when\n" +
    "   you press Save, so comments added below this box aren't kept.\n" +
    "\n" +
    "   By hand: put files in this \"play\" folder and add one line each.\n" +
    "   They appear in this order, each in the shortest of three columns.\n" +
    "     { src: \"sketch.png\", alt: \"What it shows\", caption: \"Optional caption\" },\n" +
    "     { src: \"loop.mp4\", alt: \"What happens\" },          ← videos loop, muted\n" +
    "     { src: \"photo.jpg\", crop: { x: 0, y: 0.2, w: 1, h: 0.5 } }  ← part of it shows\n" +
    "     { src: \"poster.jpg\", link: \"https://…\" }        ← opens a link\n" +
    "     { src: \"menu.webp\", pdf: \"menu.pdf\" }              ← tile shows the picture, click opens the PDF\n" +
    "     { embed: \"https://…\", ratio: \"16/9\", title: \"…\" } ← live page, YouTube…\n" +
    "     { src: \"\", ratio: \"4/5\" }                         ← dark placeholder\n" +
    "   crop numbers are fractions of the whole picture (0–1): left, top,\n" +
    "   width, height. Visitors can click a piece to see all of it.\n" +
    "   hidden: true keeps a piece here but off the page.\n" +
    "   ========================================================= */\n\n";

  el.save.addEventListener("click", save);
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (dir) save();
    }
  });

  var saving = false;
  function save() {
    if (!dir || saving) return;
    saving = true;
    el.save.disabled = true;
    setStatus("Saving…");
    var newOnes = items.filter(function (it) { return it._new || it._preview; });
    var chain = Promise.resolve();
    newOnes.forEach(function (it, i) {
      chain = chain.then(function () {
        setStatus("Copying " + (it.pdf || it.src) + (newOnes.length > 1 ? " (" + (i + 1) + " of " + newOnes.length + ")" : "") + "…");
        return (it._new && it._pdfFile ? writeFile(it.pdf, it._pdfFile) : Promise.resolve())
          .then(function () { return writeFile(it.src, it._file); });
      }).then(function () {
        delete it._new; delete it._preview; delete it._file;
      });
    });
    chain.then(function () {
      return writeFile("content.backup.js", originalText);
    }).then(function () {
      var text = serialize(items);
      return writeFile("content.js", text).then(function () { originalText = text; });
    }).then(function () {
      setDirty(false, "Saved " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " — refresh the playground to see it");
      renderList();
    }).catch(fail).then(function () {
      saving = false;
      el.save.disabled = false;
    });
  }

  function writeFile(name, data) {
    return dir.getFileHandle(name, { create: true }).then(function (fh) {
      return fh.createWritable();
    }).then(function (w) {
      return w.write(data).then(function () { return w.close(); });
    });
  }

  // ---------- status ----------
  function setStatus(text, kind) {
    el.status.textContent = text || "";
    el.status.classList.toggle("is-dirty", kind === "dirty");
    el.status.classList.toggle("is-error", kind === "error");
  }
  function setDirty(on, text, kind) {
    dirty = on;
    setStatus(text || (on ? "Unsaved changes" : ""), kind || (on ? "dirty" : ""));
  }
  function fail(e) {
    console.error(e);
    var msg = (e && e.message) || String(e);
    if (e && e.name === "NotAllowedError") msg = "The browser didn't allow editing that folder. Try again and choose “Edit files”.";
    setStatus(msg, "error");
    if (el.editor.hidden) {
      el.unsupported.hidden = false;
      el.unsupported.textContent = msg;
    }
  }
  window.addEventListener("beforeunload", function (e) {
    if (dirty) { e.preventDefault(); e.returnValue = ""; }
  });
})();
