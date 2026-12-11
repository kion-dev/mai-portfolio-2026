/* =========================================================
   Case study editor (case-study-editor.html)

   A small CMS for case-studies/<name>/content.js that runs in your own
   browser (Chrome / Edge / Arc can edit a folder you pick):
   - Choose the Portfolio folder once; the browser remembers it.
   - Pick a case study at the top (or start a new one from _template).
   - Edit the page: title, description, details, banner and intro
     pictures, and sections with their text, pictures, side-by-side
     pictures and live embeds. Add, reorder, hide and remove them.
   - A live preview (the real case-study.html) updates as you type.
   - Save rewrites content.js (the previous one is kept as
     content.backup.js) and copies new pictures into that case study's
     folder with tidy names.

   - The home page card: its title, short description, screens (1–3),
     tags and the rubber stamp (logo, words, ink, rotation), with a live
     preview of the card.

   Anything this editor doesn't show (like image decorations) is kept
   exactly as it is when saving.
   ========================================================= */
(function () {
  "use strict";

  var MEDIA = /\.(jpe?g|png|gif|webp|avif|svg|mp4|webm|mov|m4v)$/i;
  var VIDEO = /\.(mp4|webm|mov|m4v)$/i;
  var PREVIEW_DATA_LIMIT = 60 * 1024 * 1024;   // bigger new files show in the preview after saving

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    start: $("start"), open: $("open"), reopen: $("reopen"), unsupported: $("unsupported"),
    editor: $("editor"), form: $("form"), pick: $("pick"), study: $("study"), newStudy: $("new-study"),
    view: $("view"), save: $("save"), status: $("status"), fileInput: $("file-input"),
    stage: $("stage"), scale: $("scale"), preview: $("preview"), dropzone: $("dropzone")
  };

  var csDir = null;        // Portfolio/case-studies
  var studyDir = null;     // Portfolio/case-studies/<slug>
  var slug = "";
  var doc = null;          // the case study being edited (what content.js passes to caseStudy)
  var originalText = "";
  var header = "";
  var pending = {};        // new files, by the name they'll get: { file, url }
  var folderFiles = [];    // pictures/videos already in the case study's folder
  var dirty = false;
  var open = new Set(["overview"]);   // which cards are expanded
  var focusKey = null;

  /* ================= small helpers ================= */

  function h(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else if (k in n && k !== "list") n[k] = v;
      else n.setAttribute(k, v === true ? "" : v);
    });
    [].concat(kids || []).flat(Infinity).forEach(function (c) {
      if (c == null || c === false) return;
      n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return n;
  }
  function icon(label, glyph, fn, disabled) {
    return h("button", { class: "ed-icon", type: "button", "aria-label": label, title: label, disabled: disabled,
      onclick: function (e) { e.preventDefault(); e.stopPropagation(); fn(); } }, glyph);
  }
  function move(arr, i, d) {
    var j = i + d;
    if (j < 0 || j >= arr.length) return;
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
  function fileIn(d, name) { return d.getFileHandle(name).catch(function () { return null; }); }
  function dirIn(d, name) { return d.getDirectoryHandle(name).catch(function () { return null; }); }
  function tidy(name) {
    return String(name).normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  /* ================= start: choose the folder ================= */

  if (!window.showDirectoryPicker) {
    el.open.disabled = true;
    el.unsupported.hidden = false;
  }
  el.open.addEventListener("click", function () {
    window.showDirectoryPicker({ id: "portfolio", mode: "readwrite" })
      .then(useFolder)
      .catch(function (e) { if (e && e.name !== "AbortError") fail(e); });
  });

  // remember the folder between visits
  var DB = "case-study-editor", STORE = "handles";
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
    idb("readonly", function (s) { return s.get("dir"); }).then(function (hd) {
      if (!hd || !window.showDirectoryPicker) return;
      el.reopen.hidden = false;
      el.reopen.textContent = "Reopen " + hd.name;
      el.reopen.addEventListener("click", function () {
        hd.requestPermission({ mode: "readwrite" }).then(function (p) {
          if (p === "granted") useFolder(hd);
        }).catch(fail);
      });
    }).catch(function () {});
  } catch (e) { /* private mode etc. */ }

  function useFolder(handle) {
    // accept the Portfolio folder, or case-studies itself
    return dirIn(handle, "case-studies").then(function (cs) {
      if (cs) return cs;
      return fileIn(handle, "index.js").then(function (ix) {
        if (ix && handle.name === "case-studies") return handle;
        throw new Error("That folder doesn't have the case studies in it. Choose the Portfolio folder.");
      });
    }).then(function (cs) {
      csDir = cs;
      try { idb("readwrite", function (s) { return s.put(handle, "dir"); }).catch(function () {}); } catch (e) {}
      return listStudies();
    }).then(function (list) {
      el.start.hidden = true;
      el.editor.hidden = false;
      el.pick.hidden = false;
      var last = null;
      try { last = localStorage.getItem("cse-last"); } catch (e) {}
      var first = list.some(function (s) { return s.slug === last; }) ? last : (list[0] && list[0].slug);
      if (first) return openStudy(first);
      setStatus("No case studies yet. Start one with “New case study”.");
    }).catch(fail);
  }

  /* ================= the list of case studies ================= */

  function listStudies() {
    var found = [];
    var it = csDir.values();
    function next() {
      return it.next().then(function (r) {
        if (r.done) return;
        var e = r.value;
        if (e.kind !== "directory" || e.name.charAt(0) === "_" || e.name.charAt(0) === ".") return next();
        return fileIn(e, "content.js").then(function (fh) {
          if (!fh) return;
          return fh.getFile().then(function (f) { return f.text(); }).then(function (t) {
            var title = e.name;
            try { var d = parse(t); if (d.title) title = d.title; } catch (err) { title = e.name + " (can't be read)"; }
            found.push({ slug: e.name, title: title });
          });
        }).then(next);
      });
    }
    return next().then(function () {
      found.sort(function (a, b) { return a.title.localeCompare(b.title); });
      el.study.innerHTML = "";
      found.forEach(function (s) {
        el.study.appendChild(h("option", { value: s.slug, text: s.title + "  (" + s.slug + ")" }));
      });
      if (slug) el.study.value = slug;
      return found;
    });
  }

  el.study.addEventListener("change", function () {
    var to = el.study.value;
    if (to === slug) return;
    if (dirty && !confirm("You have unsaved changes to this case study. Leave them?")) {
      el.study.value = slug;
      return;
    }
    openStudy(to).catch(fail);
  });

  el.newStudy.addEventListener("click", function () {
    if (!csDir) return;
    if (dirty && !confirm("You have unsaved changes to this case study. Leave them?")) return;
    var name = prompt("Folder name for the new case study (e.g. plant-app):", "");
    if (name == null) return;
    var s = tidy(name);
    if (!s) return;
    dirIn(csDir, s).then(function (exists) {
      if (exists) throw new Error("There's already a case study folder called “" + s + "”.");
      return dirIn(csDir, "_template");
    }).then(function (tpl) {
      return (tpl ? fileIn(tpl, "content.js") : Promise.resolve(null)).then(function (fh) {
        return fh ? fh.getFile().then(function (f) { return f.text(); }) : null;
      });
    }).then(function (text) {
      var d = text ? parse(text) : { title: "", description: "", sections: [] };
      d.title = name.trim();
      var out = (text ? leadingComment(text) : "") + "caseStudy(" + ser(d, 0) + ");\n";
      return csDir.getDirectoryHandle(s, { create: true }).then(function (nd) {
        return writeIn(nd, "content.js", out);
      });
    }).then(function () {
      return listStudies();
    }).then(function () {
      return openStudy(s);
    }).then(function () {
      setStatus("Created case-studies/" + s + ". To give it a home page card, add “" + s + "” to case-studies/index.js.");
    }).catch(fail);
  });

  /* ================= open one ================= */

  function parse(text) {
    var d = null;
    try {
      new Function("caseStudy", text)(function (x) { d = x; });
    } catch (e) {
      throw new Error("content.js has a mistake in it, so it can't be read: " + e.message);
    }
    if (!d || typeof d !== "object") throw new Error("content.js doesn't call caseStudy({...}).");
    return d;
  }

  // the comment box at the top of content.js is kept when saving
  function leadingComment(text) {
    var m = /^\s*(\/\*[\s\S]*?\*\/[ \t]*\n)/.exec(text);
    return m ? m[1] + "\n" : "";
  }
  var EDITOR_NOTE = "// Edited with case-study-editor.html: saving there rewrites this file, so comments below this line aren't kept.\n";

  function openStudy(s) {
    return csDir.getDirectoryHandle(s).then(function (d) {
      studyDir = d;
      return d.getFileHandle("content.js");
    }).then(function (fh) {
      return fh.getFile();
    }).then(function (f) {
      return f.text();
    }).then(function (text) {
      var d = parse(text);
      slug = s;
      doc = d;
      originalText = text;
      header = leadingComment(text);
      pending = {};
      Object.keys(urlCache).forEach(function (k) { URL.revokeObjectURL(urlCache[k]); });
      urlCache = {};
      open = new Set(["overview"]);
      normalize(doc);
      try { localStorage.setItem("cse-last", s); } catch (e) {}
      el.study.value = s;
      el.view.href = "case-study.html?p=" + encodeURIComponent(s);
      el.save.disabled = false;
      setDirty(false, "Opened " + s + "/content.js");
      return scanFolder();
    }).then(function () {
      renderForm();
      loadPreview();
    });
  }

  // Text or pictures written straight on a section show as its first block;
  // the editor moves them into blocks so everything can be edited the same way.
  var BLOCK_KEYS = ["title", "text", "image", "images", "alt", "caption", "height", "decor", "imageWidth", "embed", "width"];
  function normalize(d) {
    if (!Array.isArray(d.sections)) d.sections = [];
    d.sections = d.sections.filter(Boolean);
    d.sections.forEach(function (sec) {
      var list = sec.blocks || sec.block || [];
      if (!Array.isArray(list)) list = [list];
      delete sec.block;
      var direct = {}, has = false;
      BLOCK_KEYS.forEach(function (k) {
        if (k in sec) {
          if (sec[k] != null && sec[k] !== "") { direct[k] = sec[k]; has = true; }
          delete sec[k];
        }
      });
      sec.blocks = (has ? [direct] : []).concat(list.filter(Boolean));
    });
  }

  // every picture and video already in this case study's folder (and its subfolders)
  function scanFolder() {
    var out = [];
    function walk(d, prefix, depth) {
      var it = d.values();
      function next() {
        return it.next().then(function (r) {
          if (r.done) return;
          var e = r.value;
          if (e.name.charAt(0) === ".") return next();
          if (e.kind === "directory") return (depth < 3 ? walk(e, prefix + e.name + "/", depth + 1) : Promise.resolve()).then(next);
          if (MEDIA.test(e.name)) out.push(prefix + e.name);
          return next();
        });
      }
      return next();
    }
    return walk(studyDir, "", 0).then(function () {
      out.sort();
      folderFiles = out;
    });
  }

  /* ================= the form ================= */

  function renderForm() {
    var top = el.form.scrollTop;
    el.form.innerHTML = "";
    el.form.appendChild(overviewCard());
    el.form.appendChild(cardCard());
    doc.sections.forEach(function (sec, i) { el.form.appendChild(sectionCard(sec, i)); });
    el.form.appendChild(h("button", { class: "ce-add-section", type: "button", onclick: addSection }, "+ Add a section"));
    el.form.appendChild(h("p", { class: "ce-help-box" }, [
      "Text tips: a blank line starts a new paragraph. Lines starting with ", h("code", {}, "- "),
      " become bullets (", h("code", {}, "1. "), " for numbers). ", h("code", {}, "**bold**"), ", ",
      h("code", {}, "*italic*"), ", ", h("code", {}, "[link text](https://…)"), "."
    ]));
    el.form.scrollTop = top;
    drawCard();
  }

  function changed(rerender) {
    setDirty(true);
    if (rerender) renderForm();
    schedulePreview();
    scheduleCard();
  }

  function card(key, titleKids, bodyKids, opts) {
    opts = opts || {};
    var d = h("details", { class: "ce-card" + (opts.hidden ? " is-hidden" : "") + (focusKey === key ? " is-focus" : "") });
    d.open = open.has(key);
    d.addEventListener("toggle", function () {
      if (d.open) { open.add(key); sendFocus(key); if (key === "card") fitCard(); } else open.delete(key);
    });
    d.addEventListener("focusin", function () {
      if (focusKey === key) return;
      focusKey = key;
      el.form.querySelectorAll(".ce-card.is-focus").forEach(function (c) { c.classList.remove("is-focus"); });
      d.classList.add("is-focus");
      sendFocus(key);
    });
    d.appendChild(h("summary", {}, titleKids));
    d.appendChild(h("div", { class: "ce-card__body" }, bodyKids));
    return d;
  }

  // ----- inputs bound to the content -----
  // optional: an empty box removes the setting instead of saving ""
  function input(obj, key, opts) {
    opts = opts || {};
    var v = obj()[key];
    var n = h(opts.multiline ? "textarea" : "input", {
      type: opts.multiline ? null : (opts.type || "text"),
      placeholder: opts.placeholder || "",
      rows: opts.multiline ? (opts.rows || 3) : null,
      class: opts.long ? "is-long" : null,
      min: opts.min
    });
    n.value = v == null || v === false ? "" : String(v);
    n.addEventListener("input", function () {
      var o = obj(true);
      var val = n.value;
      if (opts.type === "number") {
        if (val === "") delete o[key]; else o[key] = Number(val);
      } else if (val === "" && opts.optional) {
        delete o[key];
      } else {
        o[key] = val;
      }
      if (opts.after) opts.after(val);
      changed(false);
    });
    return n;
  }
  function field(label, control, opts) {
    opts = opts || {};
    return h("label", { class: "ed-field ce-field" }, [
      h("span", { class: "ed-label" }, [label, opts.optional ? h("span", { class: "ed-opt" }, "optional") : null]),
      opts.fmt ? fmtBar(control) : null,
      control,
      opts.help ? h("span", { class: "ed-help" }, opts.help) : null
    ]);
  }
  function check(label, on, set) {
    var box = h("input", { type: "checkbox" });
    box.checked = !!on;
    box.addEventListener("change", function () { set(box.checked); });
    return h("label", { class: "ed-check" }, [box, h("span", {}, label)]);
  }
  // simple object getter: ok(true) creates it if needed
  function at(parent, key) {
    return function (create) {
      if (!parent[key] || typeof parent[key] !== "object") {
        if (!create) return {};
        parent[key] = {};
      }
      return parent[key];
    };
  }
  function self(o) { return function () { return o; }; }

  // ----- bold / italic / link / lists buttons for a text box -----
  function fmtBar(ta) {
    function wrap(before, after, fallback) {
      var s = ta.selectionStart, e = ta.selectionEnd, v = ta.value;
      var sel = v.slice(s, e) || fallback;
      ta.value = v.slice(0, s) + before + sel + after + v.slice(e);
      ta.focus();
      ta.setSelectionRange(s + before.length, s + before.length + sel.length);
      ta.dispatchEvent(new Event("input"));
    }
    function lines(prefix) {
      var v = ta.value, s = ta.selectionStart, e = ta.selectionEnd;
      var a = v.lastIndexOf("\n", s - 1) + 1;
      var b = v.indexOf("\n", e); if (b < 0) b = v.length;
      var n = 0;
      var out = v.slice(a, b).split("\n").map(function (l) {
        var clean = l.replace(/^(\s*)([-•]|\d+[.)])\s+/, "$1");
        n++;
        return prefix === "1." ? n + ". " + clean : prefix + clean;
      }).join("\n");
      ta.value = v.slice(0, a) + out + v.slice(b);
      ta.focus();
      ta.setSelectionRange(a, a + out.length);
      ta.dispatchEvent(new Event("input"));
    }
    function btn(label, cls, title, fn) {
      return h("button", { type: "button", class: cls, title: title, "aria-label": title,
        onmousedown: function (e) { e.preventDefault(); },
        onclick: function (e) { e.preventDefault(); fn(); } }, label);
    }
    return h("div", { class: "ce-fmt" }, [
      btn("B", "ce-fmt__b", "Bold", function () { wrap("**", "**", "bold text"); }),
      btn("I", "ce-fmt__i", "Italic", function () { wrap("*", "*", "italic text"); }),
      btn("Link", "", "Link", function () {
        var url = prompt("Link address:", "https://");
        if (url) wrap("[", "](" + url + ")", "link text");
      }),
      btn("• List", "", "Bulleted list", function () { lines("- "); }),
      btn("1. List", "", "Numbered list", function () { lines("1."); })
    ]);
  }

  /* ----- Overview card ----- */
  function overviewCard() {
    var d = doc;
    var metaBox = h("div", { class: "ce-meta" });
    function drawMeta() {
      metaBox.innerHTML = "";
      (d.meta || []).forEach(function (m, i) {
        metaBox.appendChild(h("div", { class: "ce-meta__row" }, [
          input(self(m), "label", { placeholder: "e.g. Timeline" }),
          input(self(m), "value", { multiline: true, rows: 1, placeholder: "e.g. 3 weeks (one line per name for a list)" }),
          h("div", { class: "ce-mini" }, [
            icon("Move up", "↑", function () { move(d.meta, i, -1); drawMeta(); changed(false); }, i === 0),
            icon("Move down", "↓", function () { move(d.meta, i, 1); drawMeta(); changed(false); }, i === d.meta.length - 1),
            icon("Remove this detail", "✕", function () { d.meta.splice(i, 1); drawMeta(); changed(false); })
          ])
        ]));
      });
      metaBox.appendChild(h("button", { class: "ed-btn ed-btn--ghost ed-btn--small ce-add", type: "button", onclick: function () {
        if (!Array.isArray(d.meta)) d.meta = [];
        d.meta.push({ label: "", value: "" });
        drawMeta(); changed(false);
        var ins = metaBox.querySelectorAll(".ce-meta__row input");
        if (ins.length) ins[ins.length - 1].focus();
      } }, "+ Add a detail"));
    }
    drawMeta();

    var navOn = d.overviewNav !== false;
    var navLabel = input(self(d), "overviewNav", { optional: true, placeholder: "Overview" });
    navLabel.disabled = !navOn;

    var intro = d.intro
      ? [
          mediaBox(at(d, "intro"), "image", { placeholder: "Grey box until you add a picture" }),
          field("Alt text", input(at(d, "intro"), "alt", { placeholder: "What the picture shows" })),
          field("Caption", input(at(d, "intro"), "caption", { optional: true, placeholder: "Shows under the picture" }), { optional: true }),
          h("button", { class: "ed-btn ed-btn--danger ed-btn--small", type: "button", onclick: function () {
            delete d.intro; changed(true);
          } }, "Remove the picture under the overview")
        ]
      : [h("button", { class: "ed-btn ed-btn--ghost ed-btn--small ce-add", type: "button", onclick: function () {
          d.intro = { image: "", alt: "" }; changed(true);
        } }, "+ Add a picture under the overview")];

    return card("overview",
      [h("span", { class: "ce-card__title" }, "Overview"), h("span", { class: "ce-card__num" }, "title, details, banner")],
      [
        field("Title", input(self(d), "title", { placeholder: "e.g. Nourish" })),
        field("Description", input(self(d), "description", { multiline: true, placeholder: "Shown under the title on the page. The home card has its own short one." }), { fmt: true }),
        h("p", { class: "ce-sub" }, "Details row"),
        metaBox,
        h("p", { class: "ce-sub" }, "Banner picture"),
        mediaBox(at(d, "hero"), "image", { placeholder: "Green banner until you add a picture" }),
        field("Alt text", input(at(d, "hero"), "alt", { placeholder: "What the banner shows" })),
        h("p", { class: "ce-sub" }, "Picture under the overview"),
        h("div", { class: "ed-fields" }, intro),
        h("p", { class: "ce-sub" }, "Side list"),
        h("div", { class: "ce-row" }, [
          field("First link's label", navLabel, { optional: true }),
          h("div", { class: "ce-checks", style: "align-self:end;padding-bottom:10px" }, [
            check("Show it in the side list", navOn, function (on) {
              if (on) delete d.overviewNav; else d.overviewNav = false;
              navLabel.disabled = !on;
              navLabel.value = on ? "" : "";
              changed(false);
            })
          ])
        ])
      ]);
  }

  /* ----- the home page card ----- */
  var cardPrev = null, cardTimer = null, cardLarge = false;

  function cardCard() {
    var c = at(doc, "card");

    // screens on the card: card.images (1–3), or card.image for one;
    // neither = the banner picture; image: "" = dots only
    function shots(create) {
      var cc = c();
      if (Array.isArray(cc.images) && cc.images.length) return cc.images;
      if (create) {
        cc = c(true);
        cc.images = cc.image ? [cc.image] : [];
        delete cc.image;
        return cc.images;
      }
      return cc.image ? [cc.image] : [];
    }
    function setNoScreens() {
      var cc = c(true);
      delete cc.images;
      cc.image = "";
    }
    var shotBox = h("div", { class: "ce-gallery" });
    function drawShots() {
      shotBox.innerHTML = "";
      var list = shots(false);
      list.forEach(function (p, k) {
        shotBox.appendChild(h("div", { class: "ce-gallery__item" }, [
          h("div", { class: "ce-block__head" }, [
            h("span", { class: "ce-block__type" }, "Screen " + (k + 1)),
            h("div", { class: "ce-mini" }, [
              icon("Move left", "↑", function () { move(shots(true), k, -1); drawShots(); changed(false); }, k === 0),
              icon("Move right", "↓", function () { move(shots(true), k, 1); drawShots(); changed(false); }, k === list.length - 1),
              icon("Remove screen", "✕", function () {
                var arr = shots(true); arr.splice(k, 1);
                if (!arr.length) setNoScreens();
                drawShots(); changed(false);
              })
            ])
          ]),
          mediaBox(shots, k, { placeholder: "Empty" })
        ]));
      });
      var cc = c();
      if (!list.length) {
        var dots = "image" in cc;
        shotBox.appendChild(h("p", { class: "ed-help" }, dots
          ? "No screens: the card shows only the dotted backdrop."
          : "No screens chosen, so the card shows the banner picture."));
        shotBox.appendChild(h("button", { class: "ed-btn ed-btn--ghost ed-btn--small ce-add", type: "button", onclick: function () {
          if (dots) delete c(true).image; else setNoScreens();
          drawShots(); changed(false);
        } }, dots ? "Use the banner picture instead" : "Show only the dots instead"));
      }
      if (list.length < 3) {
        shotBox.appendChild(h("button", { class: "ed-btn ed-btn--ghost ed-btn--small ce-add", type: "button", onclick: function () {
          shots(true).push(""); drawShots(); changed(false);
        } }, "+ Add a screen"));
      }
    }
    drawShots();

    // tags
    var tagBox = h("div", { class: "ce-meta" });
    function tags(create) {
      var cc = c(create);
      if (!Array.isArray(cc.tags)) { if (!create) return []; cc.tags = []; }
      return cc.tags;
    }
    function drawTags() {
      tagBox.innerHTML = "";
      var list = tags(false);
      list.forEach(function (t, k) {
        tagBox.appendChild(h("div", { class: "ce-tag" }, [
          input(tags, k, { placeholder: "e.g. Product Design" }),
          h("div", { class: "ce-mini" }, [
            icon("Move earlier", "↑", function () { move(tags(true), k, -1); drawTags(); changed(false); }, k === 0),
            icon("Move later", "↓", function () { move(tags(true), k, 1); drawTags(); changed(false); }, k === list.length - 1),
            icon("Remove tag", "✕", function () { tags(true).splice(k, 1); drawTags(); changed(false); })
          ])
        ]));
      });
      tagBox.appendChild(h("button", { class: "ed-btn ed-btn--ghost ed-btn--small ce-add", type: "button", onclick: function () {
        tags(true).push(""); drawTags(); changed(false);
        var ins = tagBox.querySelectorAll("input");
        if (ins.length) ins[ins.length - 1].focus();
      } }, "+ Add a tag"));
    }
    drawTags();

    cardPrev = h("div", { class: "ce-cardprev" });
    var big = check("Preview as the big card (first card when there's an odd number)", cardLarge, function (on) {
      cardLarge = on; drawCard();
    });

    return card("card",
      [h("span", { class: "ce-card__title" }, "Home page card"), h("span", { class: "ce-card__num" }, "screens, tags, stamp")],
      [
        cardPrev,
        h("div", { class: "ce-checks" }, [big]),
        field("Title on the card", input(c, "title", { optional: true, placeholder: doc.title || "Same as the page title" }), { optional: true }),
        field("Short description", input(c, "description", { multiline: true, optional: true, placeholder: "Leave empty to use the page description" }), { optional: true }),
        h("p", { class: "ce-sub" }, "Screens on the card (up to 3)"),
        h("p", { class: "ed-help" }, "Tall phone screens get a phone frame; wide pictures just get rounded corners."),
        shotBox,
        h("p", { class: "ce-sub" }, "Tags"),
        tagBox,
        h("p", { class: "ce-sub" }, "Stamp"),
        stampEditor(c)
      ]);
  }

  function stampEditor(c) {
    var D = (window.Stamp && window.Stamp.defaults) || {};
    var wrap = h("div", { class: "ed-fields" });
    function st(create) {
      var cc = c(create);
      if (!cc.stamp || typeof cc.stamp !== "object") {
        if (!create) return {};
        cc.stamp = {};
      }
      return cc.stamp;
    }
    function draw() {
      wrap.innerHTML = "";
      var raw = c().stamp;
      var mode = raw === false ? "none" : typeof raw === "string" ? "image" : "drawn";
      wrap.appendChild(radios("Stamp", [["drawn", "Rubber stamp"], ["image", "My own picture"], ["none", "No stamp"]], mode, function (m) {
        var cc = c(true);
        if (m === "none") { cc._stampWas = cc.stamp; cc.stamp = false; }
        else if (m === "image") { cc._stampWas = cc.stamp; cc.stamp = ""; }
        else { cc.stamp = cc._stampWas && typeof cc._stampWas === "object" ? cc._stampWas : {}; }
        draw(); changed(false);
      }));
      if (mode === "none") {
        wrap.appendChild(h("p", { class: "ed-help" }, "The card has no stamp."));
        return;
      }
      if (mode === "image") {
        wrap.appendChild(mediaBox(c, "stamp", { placeholder: "Pick a picture" }));
        wrap.appendChild(h("p", { class: "ed-help" }, "Shown as it is, 72px wide, in the corner of the card."));
        return;
      }
      var o = st(false);
      var logoMode = o.logo === false || (o.middle && !o.logo) ? "word" : (o.logo || o._own) ? "own" : "house";
      wrap.appendChild(radios("In the middle", [["house", "My logo"], ["own", "Another logo"], ["word", "A word"]], logoMode, function (m) {
        var x = st(true);
        if (m === "house") { delete x.middle; delete x._own; x.logo = ""; }
        else if (m === "own") { delete x.middle; if (!x.logo) x.logo = ""; x._own = true; }
        else { delete x._own; x.logo = false; if (!x.middle) x.middle = "WIP"; }
        draw(); changed(false);
      }));
      if (logoMode === "own") {
        wrap.appendChild(mediaBox(st, "logo", { placeholder: "Your house logo until you pick one" }));
        wrap.appendChild(h("p", { class: "ed-help" }, "Dark parts of the logo print as ink. A dark mark on a white or see-through background works best."));
        wrap.appendChild(check("Print the light parts instead (for a light logo)", !!o.invertLogo, function (on) {
          if (on) st(true).invertLogo = true; else delete st(true).invertLogo;
          changed(false);
        }));
      }
      if (logoMode === "word") {
        wrap.appendChild(field("Word in the middle", input(st, "middle", { placeholder: "e.g. WIP" })));
      }
      wrap.appendChild(h("div", { class: "ce-row" }, [
        field("Text along the top", input(st, "top", { optional: true, placeholder: D.top || "" }), { optional: true }),
        field("Text along the bottom", input(st, "bottom", { optional: true, placeholder: D.bottom || "" }), { optional: true })
      ]));
      var ink = h("input", { type: "color", class: "ce-color", "aria-label": "Ink colour" });
      ink.value = /^#[0-9a-f]{6}$/i.test(o.ink || "") ? o.ink : (D.ink || "#3e7d1e");
      ink.addEventListener("input", function () { st(true).ink = ink.value.toUpperCase(); changed(false); });
      var rot = h("input", { type: "range", min: -45, max: 45, step: 1, class: "ce-range", "aria-label": "Rotation in degrees" });
      var rotVal = h("span", { class: "ce-range__val" });
      rot.value = o.rotation != null ? o.rotation : (D.rotation || 0);
      rotVal.textContent = rot.value + "°";
      rot.addEventListener("input", function () { st(true).rotation = Number(rot.value); rotVal.textContent = rot.value + "°"; changed(false); });
      wrap.appendChild(h("div", { class: "ce-row" }, [
        h("div", { class: "ed-field" }, [
          h("span", { class: "ed-label" }, "Ink colour"),
          h("div", { class: "ce-inline" }, [ink, h("button", { class: "ed-btn ed-btn--ghost ed-btn--small", type: "button", onclick: function () {
            delete st(true).ink; draw(); changed(false);
          } }, "House green")])
        ]),
        h("div", { class: "ed-field" }, [
          h("span", { class: "ed-label" }, "Tilt"),
          h("div", { class: "ce-inline" }, [rot, rotVal])
        ])
      ]));
    }
    draw();
    return wrap;
  }

  function radios(label, opts, value, onPick) {
    return h("div", { class: "ed-field" }, [
      h("span", { class: "ed-label" }, label),
      h("div", { class: "ce-widths ce-seg", role: "radiogroup", "aria-label": label }, opts.map(function (o) {
        return h("button", { type: "button", role: "radio", "aria-checked": String(o[0] === value),
          onclick: function () { if (o[0] !== value) onPick(o[0]); } }, o[1]);
      }))
    ]);
  }

  function scheduleCard() {
    clearTimeout(cardTimer);
    cardTimer = setTimeout(drawCard, 150);
  }

  // the card as the home page draws it (same markup and styles as js/home.js)
  function drawCard() {
    if (!cardPrev || !doc) return;
    var d = clean(doc), c = d.card || {};
    var title = c.title || d.title || "";
    var desc = c.description || d.description || "";
    var list = (c.images && c.images.length ? c.images : [c.image != null ? c.image : (d.hero && d.hero.image)])
      .filter(Boolean).slice(0, 3);
    var a = h("div", { class: "card" + (cardLarge ? " card--large" : "") });
    var image = h("div", { class: "card__image" });
    if (list.length) {
      var m = h("div", { class: "card__mockups card__mockups--" + list.length });
      list.forEach(function (p) {
        var im = h("img", { class: "card__shot", alt: "" });
        thumbUrl(p).then(function (u) { if (u) im.src = u; });
        im.addEventListener("load", function () { if (im.naturalWidth > im.naturalHeight) im.classList.add("card__shot--wide"); });
        m.appendChild(im);
      });
      image.appendChild(m);
    }
    if (typeof c.stamp === "string") {
      var si = h("img", { class: "card__stamp", alt: "", width: 72, height: 72 });
      if (c.stamp) thumbUrl(c.stamp).then(function (u) { if (u) si.src = u; });
      image.appendChild(si);
    } else if (c.stamp !== false) {
      var cv = h("canvas", { class: "card__stamp", width: 72, height: 72 });
      image.appendChild(cv);
      var opts = Object.assign({}, c.stamp || {});
      var logo = typeof opts.logo === "string" && opts.logo ? thumbUrl(opts.logo) : Promise.resolve(null);
      logo.then(function (u) {
        if (u) opts.logo = u;
        if (window.Stamp && cv.isConnected) window.Stamp.draw(cv, opts, "");
      });
    }
    a.appendChild(image);
    a.appendChild(h("div", { class: "card__body" }, [
      h("div", { class: "card__text" }, [
        h("h3", { class: "card__title" }, title),
        desc ? h("p", { class: "card__desc" }, desc) : null
      ]),
      (c.tags || []).filter(Boolean).length
        ? h("ul", { class: "tags" }, c.tags.filter(Boolean).map(function (t) { return h("li", { class: "tag" }, t); }))
        : null
    ]));
    cardPrev.innerHTML = "";
    var holder = h("div", { class: "ce-cardprev__inner" + (cardLarge ? " is-large" : "") }, [a]);
    cardPrev.appendChild(holder);
    fitCard();
  }
  function fitCard() {
    var holder = cardPrev && cardPrev.firstChild;
    if (!holder || !cardPrev.clientWidth) return;
    var natural = cardLarge ? 1280 : 616;
    holder.style.zoom = Math.min(1, (cardPrev.clientWidth - 28) / natural);
  }
  window.addEventListener("resize", fitCard);

  /* ----- a section ----- */
  function sectionCard(sec, i) {
    var key = "s" + i;
    var label = (typeof sec.nav === "string" && sec.nav) || (typeof sec.heading === "string" && sec.heading) || "Untitled section";
    var flags = [];
    if (sec.hidden) flags.push(h("span", { class: "ce-flag ce-flag--draft" }, "Hidden (draft)"));
    if (sec.nav === false) flags.push(h("span", { class: "ce-flag" }, "Not in side list"));

    var titleEl = h("span", { class: "ce-card__title" }, label);
    var inList = sec.nav !== false;
    var navInput = input(self(sec), "nav", {
      placeholder: "e.g. Research",
      after: function (v) { titleEl.textContent = v || sec.heading || "Untitled section"; }
    });
    navInput.disabled = !inList;
    if (!inList) navInput.value = sec._navWas || "";

    var blocks = h("div", { class: "ce-blocks" });
    sec.blocks.forEach(function (b, j) { blocks.appendChild(blockEditor(b, sec, j)); });

    function addBlock(b) {
      sec.blocks.push(b);
      open.add(key);
      changed(true);
    }

    return card(key,
      [
        h("span", { class: "ce-card__num" }, String(i + 1)),
        titleEl,
        flags,
        h("span", { class: "ce-card__tools" }, [
          icon("Move section up", "↑", function () { swapOpen(i, i - 1); move(doc.sections, i, -1); changed(true); }, i === 0),
          icon("Move section down", "↓", function () { swapOpen(i, i + 1); move(doc.sections, i, 1); changed(true); }, i === doc.sections.length - 1),
          icon("Remove section", "✕", function () {
            if (!confirm("Remove the section “" + label + "”? (Hiding it keeps it as a draft instead.)")) return;
            doc.sections.splice(i, 1);
            reopenAfterRemove(i);
            changed(true);
          })
        ])
      ],
      [
        h("div", { class: "ce-row" }, [
          field("Side list label", navInput),
          field("Heading on the page", input(self(sec), "heading", { optional: true, placeholder: "Same as the label" }), { optional: true })
        ]),
        h("div", { class: "ce-checks" }, [
          check("Show in the side list", inList, function (on) {
            if (on) { sec.nav = sec._navWas || ""; delete sec._navWas; }
            else { sec._navWas = typeof sec.nav === "string" ? sec.nav : ""; sec.nav = false; }
            changed(true);
          }),
          check("Brighter green divider", sec.accent === "bright", function (on) {
            if (on) sec.accent = "bright"; else delete sec.accent;
            changed(false);
          }),
          check("Hide this section (draft)", !!sec.hidden, function (on) {
            if (on) sec.hidden = true; else delete sec.hidden;
            changed(true);
          })
        ]),
        h("p", { class: "ce-sub" }, "Content"),
        blocks,
        h("div", { class: "ce-blocks-add" }, [
          h("button", { class: "ed-btn ed-btn--ghost ed-btn--small", type: "button", onclick: function () { addBlock({ text: "" }); } }, "+ Text"),
          h("button", { class: "ed-btn ed-btn--ghost ed-btn--small", type: "button", onclick: function () { addBlock({ image: "", alt: "", caption: "" }); } }, "+ Picture or video"),
          h("button", { class: "ed-btn ed-btn--ghost ed-btn--small", type: "button", onclick: function () { addBlock({ images: [{ src: "", alt: "" }, { src: "", alt: "" }], caption: "" }); } }, "+ Side-by-side pictures"),
          h("button", { class: "ed-btn ed-btn--ghost ed-btn--small", type: "button", onclick: function () { addBlock({ embed: "", title: "", caption: "" }); } }, "+ Live embed")
        ])
      ],
      { hidden: sec.hidden });
  }

  // keep the right cards open when sections move or go
  function swapOpen(a, b) {
    var A = open.has("s" + a), B = open.has("s" + b);
    open.delete("s" + a); open.delete("s" + b);
    if (A) open.add("s" + b);
    if (B) open.add("s" + a);
    if (focusKey === "s" + a) focusKey = "s" + b;
  }
  function reopenAfterRemove(i) {
    var keep = new Set(["overview"].filter(function (k) { return open.has(k); }));
    open.forEach(function (k) {
      var n = /^s(\d+)$/.exec(k);
      if (!n) return;
      var x = +n[1];
      if (x < i) keep.add(k); else if (x > i) keep.add("s" + (x - 1));
    });
    open = keep;
    focusKey = null;
  }

  function addSection() {
    doc.sections.push({ nav: "New section", blocks: [{ text: "" }] });
    var i = doc.sections.length - 1;
    open.add("s" + i);
    focusKey = null;
    changed(true);
    var cards = el.form.querySelectorAll(".ce-card");
    var last = cards[cards.length - 1];
    if (last) {
      last.scrollIntoView({ block: "start", behavior: "smooth" });
      var first = last.querySelector("input");
      if (first) { first.focus(); first.select(); }
    }
  }

  /* ----- one block ----- */
  function blockEditor(b, sec, j) {
    var kind = "embed" in b ? "embed" : b.images ? "gallery" : "image" in b ? "image" : "text";
    var names = { text: "Text", image: VIDEO.test(b.image || "") ? "Video" : "Picture", gallery: "Side-by-side pictures", embed: "Live embed" };
    var list = sec.blocks;
    var head = h("div", { class: "ce-block__head" }, [
      h("span", { class: "ce-block__type" }, names[kind]),
      h("div", { class: "ce-mini" }, [
        icon("Move up", "↑", function () { move(list, j, -1); changed(true); }, j === 0),
        icon("Move down", "↓", function () { move(list, j, 1); changed(true); }, j === list.length - 1),
        icon("Remove", "✕", function () {
          var empty = kind === "text" ? !(b.title || b.text) : kind === "image" ? !b.image : false;
          if (!empty && !confirm("Remove this " + names[kind].toLowerCase() + " block?")) return;
          list.splice(j, 1); changed(true);
        })
      ])
    ]);
    var body = [];
    var o = self(b);
    if (kind === "text") {
      body.push(field("Small heading", input(o, "title", { optional: true, placeholder: "e.g. Reason 1" }), { optional: true }));
      body.push(field("Text", input(o, "text", { multiline: true, long: true, optional: true, placeholder: "Write here. A blank line starts a new paragraph." }), { fmt: true }));
    } else if (kind === "image") {
      body.push(mediaBox(o, "image"));
      body.push(field("Alt text", input(o, "alt", { placeholder: "What the picture shows, for screen readers" })));
      body.push(field("Caption", input(o, "caption", { optional: true, placeholder: "Shows under the picture" }), { optional: true }));
      body.push(field("Width in px", input(o, "imageWidth", { type: "number", min: 40, placeholder: "Full width" }), { optional: true, help: "Leave empty to fill the column. A number makes it narrower, centred." }));
      if (b.decor) body.push(h("p", { class: "ce-note" }, "This picture has decorations (leaves, doodles) around it. They're kept; change them in content.js."));
    } else if (kind === "gallery") {
      var g = h("div", { class: "ce-gallery" });
      b.images.forEach(function (im, k) {
        if (typeof im === "string") { im = b.images[k] = { src: im }; }
        g.appendChild(h("div", { class: "ce-gallery__item" }, [
          h("div", { class: "ce-block__head" }, [
            h("span", { class: "ce-block__type" }, "Picture " + (k + 1)),
            h("div", { class: "ce-mini" }, [
              icon("Move left", "↑", function () { move(b.images, k, -1); changed(true); }, k === 0),
              icon("Move right", "↓", function () { move(b.images, k, 1); changed(true); }, k === b.images.length - 1),
              icon("Remove picture", "✕", function () { b.images.splice(k, 1); changed(true); })
            ])
          ]),
          mediaBox(self(im), "src"),
          field("Alt text", input(self(im), "alt", { placeholder: "What the picture shows" }))
        ]));
      });
      body.push(g);
      body.push(h("button", { class: "ed-btn ed-btn--ghost ed-btn--small ce-add", type: "button", onclick: function () {
        b.images.push({ src: "", alt: "" }); changed(true);
      } }, "+ Add a picture"));
      body.push(h("p", { class: "ed-help" }, "Up to three show in a row; more wrap onto the next row."));
      body.push(field("Caption", input(o, "caption", { optional: true, placeholder: "Shows under the pictures" }), { optional: true }));
    } else {
      body.push(field("Web address", input(o, "embed", { type: "url", placeholder: "https://… (a live demo or prototype)" })));
      body.push(field("What it is", input(o, "title", { optional: true, placeholder: "e.g. Live demo of the tank" }), { optional: true, help: "Read out by screen readers." }));
      body.push(field("Caption", input(o, "caption", { optional: true, placeholder: "Shows under the window" }), { optional: true }));
      body.push(h("div", { class: "ce-row" }, [
        field("Width in px", input(o, "width", { type: "number", min: 200, placeholder: "390" }), { optional: true }),
        field("Height in px", input(o, "height", { type: "number", min: 200, placeholder: "760" }), { optional: true })
      ]));
    }
    return h("div", { class: "ce-block" }, [head].concat(body));
  }

  /* ================= pictures ================= */

  var urlCache = {};
  // a URL the editor can show for a path in the case study's folder
  function thumbUrl(path) {
    if (!path) return Promise.resolve("");
    if (pending[path]) return Promise.resolve(pending[path].blob);
    if (/^(https?:|data:)/.test(path)) return Promise.resolve(path);
    if (urlCache[path]) return Promise.resolve(urlCache[path]);
    var parts = path.split("/").filter(Boolean);
    if (parts.indexOf("..") >= 0) return Promise.resolve("case-studies/" + slug + "/" + path);
    var walk = Promise.resolve(studyDir);
    parts.slice(0, -1).forEach(function (p) { walk = walk.then(function (d) { return d.getDirectoryHandle(p); }); });
    return walk.then(function (d) { return d.getFileHandle(parts[parts.length - 1]); })
      .then(function (fh) { return fh.getFile(); })
      .then(function (f) { return (urlCache[path] = URL.createObjectURL(f)); })
      .catch(function () { return ""; });
  }

  var pickTarget = null;
  el.fileInput.addEventListener("change", function () {
    var f = el.fileInput.files && el.fileInput.files[0];
    el.fileInput.value = "";
    if (f && pickTarget) pickTarget(f);
  });

  // a picture slot: thumbnail, its file name, upload / choose from the folder / clear
  function mediaBox(obj, key, opts) {
    opts = opts || {};
    var thumb = h("div", { class: "ce-media__thumb" });
    var name = h("div", { class: "ce-media__name" });
    var choose = h("select", { "aria-label": "Choose a picture already in this case study's folder" });
    function fill() {
      var v = obj()[key] || "";
      name.textContent = v || "No picture yet";
      name.classList.toggle("is-new", !!pending[v]);
      thumb.innerHTML = "";
      if (!v) {
        thumb.appendChild(h("span", {}, opts.placeholder || "Grey box until you add one"));
      } else {
        thumbUrl(v).then(function (u) {
          if ((obj()[key] || "") !== v) return;
          thumb.innerHTML = "";
          if (!u) { thumb.appendChild(h("span", {}, "Not found in the folder")); return; }
          thumb.appendChild(VIDEO.test(v) ? h("video", { src: u, muted: true, playsInline: true }) : h("img", { src: u, alt: "" }));
        });
      }
      choose.innerHTML = "";
      choose.appendChild(h("option", { value: "", text: "From the folder…" }));
      folderFiles.concat(Object.keys(pending).filter(function (p) { return folderFiles.indexOf(p) < 0; })).forEach(function (p) {
        choose.appendChild(h("option", { value: p, text: p, selected: p === v }));
      });
      if (!v) choose.value = "";
    }
    function set(v) {
      obj(true)[key] = v;
      fill();
      changed(false);
    }
    function take(file) {
      if (!MEDIA.test(file.name)) { setStatus("That isn't a picture or video this page can show.", "error"); return; }
      addPending(file).then(set).catch(fail);
    }
    choose.addEventListener("change", function () { if (choose.value) set(choose.value); });

    var box = h("div", { class: "ce-media" }, [
      thumb,
      h("div", { class: "ce-media__side" }, [
        name,
        h("div", { class: "ce-media__btns" }, [
          h("button", { class: "ed-btn ed-btn--small", type: "button", onclick: function () {
            pickTarget = take; el.fileInput.click();
          } }, "Upload…"),
          choose,
          h("button", { class: "ed-btn ed-btn--ghost ed-btn--small", type: "button", onclick: function () { set(""); } }, "Clear")
        ]),
        h("span", { class: "ed-help" }, "Or drop a file on this box.")
      ])
    ]);
    box.addEventListener("dragover", function (e) { if (hasFiles(e)) { e.preventDefault(); box.classList.add("is-over"); } });
    box.addEventListener("dragleave", function () { box.classList.remove("is-over"); });
    box.addEventListener("drop", function (e) {
      if (!hasFiles(e)) return;
      e.preventDefault(); e.stopPropagation();
      box.classList.remove("is-over");
      hideDropzone();
      var f = e.dataTransfer.files[0];
      if (f) take(f);
    });
    fill();
    return box;
  }

  // keep a new file until Save, with a tidy name that isn't taken
  function addPending(file) {
    var ext = (/(\.[^.]+)$/.exec(file.name) || ["", ""])[1].toLowerCase();
    var base = tidy(file.name.replace(/\.[^.]+$/, "")) || "picture";
    var n = 1;
    function taken(nm) { return folderFiles.indexOf(nm) >= 0 || pending[nm]; }
    var nm = base + ext;
    while (taken(nm)) { n++; nm = base + "-" + n + ext; }
    var entry = { file: file, blob: URL.createObjectURL(file), data: "" };
    pending[nm] = entry;
    if (file.size > PREVIEW_DATA_LIMIT) return Promise.resolve(nm);
    return new Promise(function (resolve) {
      var r = new FileReader();
      r.onload = function () { entry.data = r.result; resolve(nm); };
      r.onerror = function () { resolve(nm); };
      r.readAsDataURL(file);
    });
  }

  // drag feedback for the whole page
  function hasFiles(e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, "Files") >= 0; }
  var depth = 0;
  function hideDropzone() { depth = 0; el.dropzone.classList.remove("is-on"); }
  document.addEventListener("dragenter", function (e) { if (hasFiles(e) && doc) { depth++; el.dropzone.classList.add("is-on"); } });
  document.addEventListener("dragleave", function () { if (--depth <= 0) hideDropzone(); });
  document.addEventListener("dragover", function (e) { if (hasFiles(e)) e.preventDefault(); });
  document.addEventListener("drop", function (e) { if (hasFiles(e)) { e.preventDefault(); hideDropzone(); } });

  /* ================= live preview ================= */

  var ready = false, timer = null, lastFocus = null;
  var width = 1440;

  function loadPreview() {
    ready = false;
    el.preview.src = "case-study.html?preview=1&p=" + encodeURIComponent(slug);
    sizePreview();
  }
  window.addEventListener("message", function (e) {
    if (e.data && e.data.type === "cs-preview-ready" && e.source === el.preview.contentWindow) {
      ready = true;
      sendPreview(focusKey);
    }
  });
  function schedulePreview() {
    clearTimeout(timer);
    timer = setTimeout(function () { sendPreview(null); }, 180);
  }
  function sendFocus(key) {
    if (key === lastFocus) return;
    lastFocus = key;
    clearTimeout(timer);
    sendPreview(key);
  }
  function sendPreview(key) {
    if (!ready || !doc) return;
    var files = {};
    Object.keys(pending).forEach(function (k) { if (pending[k].data) files[k] = pending[k].data; });
    var focus = key == null || key === "card" ? null : key === "overview" ? "overview" : key.slice(1);
    el.preview.contentWindow.postMessage({ type: "cs-preview", slug: slug, data: clean(doc), files: files, focus: focus }, "*");
  }

  // keep the 1440px-wide page (or a 390px phone) scaled to fit the pane
  function sizePreview() {
    var W = el.stage.clientWidth, H = el.stage.clientHeight;
    if (!W) return;
    var s = Math.min(1, (W - 24) / width);
    el.scale.style.width = width + "px";
    el.scale.style.transform = "translateX(-50%) scale(" + s + ")";
    el.preview.style.width = width + "px";
    el.preview.style.height = Math.ceil(H / s) + "px";
  }
  window.addEventListener("resize", sizePreview);
  document.querySelectorAll(".ce-widths button").forEach(function (b) {
    b.addEventListener("click", function () {
      width = +b.getAttribute("data-w");
      document.querySelectorAll(".ce-widths button").forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
      sizePreview();
    });
  });

  /* ================= save ================= */

  // a copy without the editor's own notes (keys starting with _)
  function clean(v) {
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === "object") {
      var o = {};
      Object.keys(v).forEach(function (k) { if (k.charAt(0) !== "_" && v[k] !== undefined) o[k] = clean(v[k]); });
      return o;
    }
    return v;
  }

  // write the content back as readable JavaScript (multi-line text in `backticks`)
  function pad(n) { return new Array(n + 1).join("  "); }
  function str(s) {
    if (s.indexOf("\n") >= 0) {
      return "`" + s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${") + "`";
    }
    return JSON.stringify(s);
  }
  function keyName(k) { return /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k); }
  function isFlat(v) {
    return v === null || typeof v !== "object" ? !(typeof v === "string" && v.indexOf("\n") >= 0) : false;
  }
  function ser(v, ind) {
    if (v === null) return "null";
    if (typeof v === "string") return str(v);
    if (typeof v !== "object") return String(v);
    if (Array.isArray(v)) {
      if (!v.length) return "[]";
      if (v.every(isFlat)) {
        var one = "[" + v.map(function (x) { return ser(x, 0); }).join(", ") + "]";
        if (one.length + ind * 2 < 100) return one;
      }
      if (v.every(function (x) { return x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).every(function (k) { return isFlat(x[k]); }); })) {
        var short = v.map(function (x) { return inlineObj(x); });
        if (short.every(function (s) { return s.length + (ind + 1) * 2 < 110; })) {
          return "[\n" + short.map(function (s) { return pad(ind + 1) + s + ","; }).join("\n") + "\n" + pad(ind) + "]";
        }
      }
      return "[\n" + v.map(function (x) { return pad(ind + 1) + ser(x, ind + 1) + ","; }).join("\n") + "\n" + pad(ind) + "]";
    }
    var keys = Object.keys(v).filter(function (k) { return v[k] !== undefined; });
    if (!keys.length) return "{}";
    if (ind > 1 && keys.every(function (k) { return isFlat(v[k]); })) {
      var flat = inlineObj(v);
      if (flat.length + ind * 2 < 100) return flat;
    }
    return "{\n" + keys.map(function (k) {
      return pad(ind + 1) + keyName(k) + ": " + ser(v[k], ind + 1) + ",";
    }).join("\n") + "\n" + pad(ind) + "}";
  }
  function inlineObj(x) {
    var keys = Object.keys(x).filter(function (k) { return x[k] !== undefined; });
    return keys.length ? "{ " + keys.map(function (k) { return keyName(k) + ": " + ser(x[k], 0); }).join(", ") + " }" : "{}";
  }

  function build() {
    if (doc.card && Array.isArray(doc.card.tags)) {
      doc.card.tags = doc.card.tags.filter(function (t) { return String(t).trim() !== ""; });
    }
    var head = header || "";
    if (head.indexOf("case-study-editor.html") < 0) head += EDITOR_NOTE + "\n";
    return head + "caseStudy(" + ser(clean(doc), 0) + ");\n";
  }

  el.save.addEventListener("click", save);
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (doc) save();
    }
  });

  var saving = false;
  function save() {
    if (!doc || saving) return;
    var text = build();
    // safety: read what we're about to write and make sure it matches the editor
    try {
      if (JSON.stringify(parse(text)) !== JSON.stringify(clean(doc))) throw new Error("mismatch");
    } catch (e) {
      fail(new Error("Couldn't save: the new content.js didn't read back the same (" + e.message + "). Nothing was changed."));
      return;
    }
    saving = true;
    el.save.disabled = true;
    setStatus("Saving…");
    var used = Object.keys(pending).filter(function (nm) { return JSON.stringify(doc).indexOf(JSON.stringify(nm)) >= 0; });
    var chain = Promise.resolve();
    used.forEach(function (nm, i) {
      chain = chain.then(function () {
        setStatus("Copying " + nm + (used.length > 1 ? " (" + (i + 1) + " of " + used.length + ")" : "") + "…");
        return writeIn(studyDir, nm, pending[nm].file);
      });
    });
    chain.then(function () {
      return writeIn(studyDir, "content.backup.js", originalText);
    }).then(function () {
      return writeIn(studyDir, "content.js", text);
    }).then(function () {
      originalText = text;
      header = leadingComment(text);
      pending = {};
      return scanFolder();
    }).then(function () {
      setDirty(false, "Saved " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
      renderForm();
      schedulePreview();
      return listStudies();
    }).catch(fail).then(function () {
      saving = false;
      el.save.disabled = false;
    });
  }

  function writeIn(d, name, data) {
    return d.getFileHandle(name, { create: true }).then(function (fh) {
      return fh.createWritable();
    }).then(function (w) {
      return w.write(data).then(function () { return w.close(); });
    });
  }

  /* ================= status ================= */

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

  // for testing the save format without a browser folder
  window.__cse = { parse: parse, ser: ser, clean: clean, normalize: normalize, leadingComment: leadingComment };
})();
