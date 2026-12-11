/* =========================================================
   PLAYGROUND CONTENT
   Easiest: open play-editor.html (in the Portfolio folder) in Chrome to
   add, crop, describe and reorder pieces. It rewrites this file when
   you press Save, so comments added below this box aren't kept.

   By hand: put files in this "play" folder and add one line each.
   They appear in this order, each in the shortest of three columns.
     { src: "sketch.png", alt: "What it shows", caption: "Optional caption" },
     { src: "loop.mp4", alt: "What happens" },          ← videos loop, muted
     { src: "photo.jpg", crop: { x: 0, y: 0.2, w: 1, h: 0.5 } }  ← part of it shows
     { src: "poster.jpg", link: "https://…" }        ← opens a link
     { src: "menu.webp", pdf: "menu.pdf" }              ← tile shows the picture, click opens the PDF
     { embed: "https://…", ratio: "16/9", title: "…" } ← live page, YouTube…
     { src: "", ratio: "4/5" }                         ← dark placeholder
   crop numbers are fractions of the whole picture (0–1): left, top,
   width, height. Visitors can click a piece to see all of it.
   hidden: true keeps a piece here but off the page.
   ========================================================= */

playground([

  { src: "roots-black-side-1.png", alt: "W Store Photography: Showcasing the new Roots Crewneck + Used for candid posts\n", crop: { x: 0, y: 0.2879, w: 1, h: 0.6626 } },
  { src: "dsc-0588-1-1.png", alt: "W Store Photography: Showcasing the 1957 Collection", crop: { x: 0, y: 0.0833, w: 1, h: 0.6626 } },
  { src: "ticket-3-symphony.webp", pdf: "ticket-3-symphony.pdf", alt: "Toronto Symphony Tickets Commission" },
  { src: "ticket-1.webp", pdf: "ticket-1.pdf", alt: "VIA train ticket commission " },
  { src: "img-1224-1.png", alt: "W Store: Grad Photos", crop: { x: 0.2949, y: 0, w: 0.5336, h: 1 }, hidden: true },
  { src: "", ratio: "4/5", hidden: true },
  { src: "", ratio: "1/1", hidden: true },
  { src: "", ratio: "3/4", hidden: true },
  { src: "", ratio: "16/9", hidden: true },
  { src: "", ratio: "2/3", hidden: true },
  { src: "", ratio: "4/3", hidden: true },
  { src: "", ratio: "9/16", hidden: true },
  { src: "", ratio: "1/1", hidden: true },

]);
