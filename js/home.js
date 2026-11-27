/* =========================================================
   Home page — Case Studies cards
   Builds a card for every case study in case-studies/index.js,
   using the "card" part of each case study's content.js
   (falling back to its title, description and hero image).
   Card pictures are shown as small mockups on the dotted backdrop:
   card.images: ["screen-1.png", "screen-2.png"] (1–3 screens), or
   card.image: "one.png". Phone-shaped images get a phone frame.
   Each card links to case-study.html?p=<folder name>.
   ========================================================= */
(function () {
  "use strict";

  var FOLDER = "case-studies/";
  var mount = document.getElementById("case-study-cards");
  if (!mount) return;

  var order = [];
  var data = {};
  var stamps = [];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function load(src, done) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = s.onerror = done;
    document.body.appendChild(s);
  }

  // content.js files call caseStudy({...}) — note which folder each came from
  window.caseStudy = function (d) {
    var cur = document.currentScript;
    var slug = cur && cur.getAttribute("data-slug");
    if (slug) data[slug] = d;
  };

  // case-studies/index.js calls caseStudyList([...])
  window.caseStudyList = function (list) {
    order = (list || []).filter(function (n) { return /^[\w-]+$/.test(n); });
  };

  load(FOLDER + "index.js", function () {
    var left = order.length;
    if (!left) return render();
    order.forEach(function (slug) {
      var s = document.createElement("script");
      s.src = FOLDER + slug + "/content.js";
      s.setAttribute("data-slug", slug);
      s.onload = s.onerror = function () { if (--left === 0) render(); };
      document.body.appendChild(s);
    });
  });

  function img(slug, path) {
    if (!path) return "";
    return /^(https?:|data:|\/)/.test(path) ? path : FOLDER + slug + "/" + path;
  }

  function card(slug, large) {
    var d = data[slug];
    if (!d) return "";
    var c = d.card || {};
    var title = c.title || d.title || "";
    // card.description is the short card text; empty or missing = the page description
    var desc = c.description || d.description;
    var shots = (c.images && c.images.length ? c.images : [c.image != null ? c.image : (d.hero && d.hero.image)])
      .filter(Boolean).slice(0, 3);
    // stamp: false = none, "file.png" = a ready-made image, {…} or nothing = drawn stamp
    var stampHTML = "";
    if (typeof c.stamp === "string") {
      stampHTML = '<img class="card__stamp" src="' + esc(img(slug, c.stamp)) + '" alt="" width="72" height="72">';
    } else if (c.stamp !== false) {
      stamps.push({ slug: slug, options: c.stamp || {} });
      stampHTML = '<canvas class="card__stamp" data-stamp="' + (stamps.length - 1) + '" width="72" height="72" aria-hidden="true"></canvas>';
    }
    var tags = c.tags || [];

    return '<a class="card' + (large ? " card--large" : "") + '" href="case-study.html?p=' + encodeURIComponent(slug) + '">' +
      '<div class="card__image">' +
        (shots.length
          ? '<div class="card__mockups card__mockups--' + shots.length + '">' +
              shots.map(function (s) {
                return '<img class="card__shot" src="' + esc(img(slug, s)) + '" alt="" loading="lazy">';
              }).join("") +
            "</div>"
          : "") +
        stampHTML +
      "</div>" +
      '<div class="card__body">' +
        '<div class="card__text">' +
          '<h3 class="card__title">' + esc(title) + "</h3>" +
          (desc ? '<p class="card__desc">' + esc(desc) + "</p>" : "") +
        "</div>" +
        (tags.length ? '<ul class="tags">' + tags.map(function (t) { return '<li class="tag">' + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
      "</div>" +
    "</a>";
  }

  function render() {
    var found = order.filter(function (slug) { return data[slug]; });
    // Odd number of case studies: the first one gets the big full-width card
    // on its own row, and the rest pair up two per row so nothing is left alone.
    var large = found.length % 2 === 1;
    var cards = found.map(function (slug, i) { return card(slug, large && i === 0); });
    var rows = [];
    if (large) rows.push('<div class="row">' + cards.shift() + "</div>");
    for (var i = 0; i < cards.length; i += 2) {
      rows.push('<div class="row">' + cards.slice(i, i + 2).join("") + "</div>");
    }
    mount.innerHTML = rows.join("") ||
      '<p class="cards-empty">No case studies listed yet — add one to case-studies/index.js.</p>';
    // wide pictures (laptop shots, boards…) drop the phone frame
    mount.querySelectorAll(".card__shot").forEach(function (im) {
      function check() { if (im.naturalWidth > im.naturalHeight) im.classList.add("card__shot--wide"); }
      if (im.complete && im.naturalWidth) check(); else im.addEventListener("load", check);
    });
    if (window.Stamp) {
      mount.querySelectorAll("canvas[data-stamp]").forEach(function (cv) {
        var st = stamps[+cv.getAttribute("data-stamp")];
        window.Stamp.draw(cv, st.options, FOLDER + st.slug + "/");
      });
    }
  }
})();
