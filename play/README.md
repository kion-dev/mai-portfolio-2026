# Playground

The gallery on `play.html`: three columns where every piece keeps its own height.

## The editor (easiest)
Open `play-editor.html` (in the Portfolio folder) in **Chrome, Edge or Arc**.
1. Click **Choose the play folder** and pick `Portfolio/play`. Allow the browser to edit it.
   Next time a **Reopen** button skips the picking.
2. **Add pictures, videos or PDFs** with the button, or drop files (or whole folders) anywhere on the page.
   - **PDFs:** the editor makes a picture of page 1 for the gallery tile (saved next to the PDF as
     a .webp). Pick a different page under *PDF page on the tile*. On the playground the tile has a
     small "PDF" tag, and clicking it opens the whole PDF.
   - **Videos:** .mp4, .mov, .m4v and .webm. If a video is marked *Can't play*, the browser can't
     show it (usually iPhone HEVC video). Export it as an .mp4 (H.264), e.g. QuickTime › File ›
     Export As › 1080p, and add that instead.
   More ways to add, wherever you are in the list:
   - Pick a **placeholder** and click *Put a picture, video or PDF here* to fill that exact spot
     (or drop a file on it, in the list or the big box).
   - Drop files on any piece in the list to put them just before it.
   - **Add at the end** and **Add a placeholder** sit under the list. A new placeholder goes
     right after the piece you have selected.
3. Pick a piece on the left to edit it:
   - **Crop**: choose *Free* or a shape (1:1, 4:5, 16:9…), then drag the box and its corners.
     *Whole* removes the crop. Arrow keys nudge the box (hold Shift for bigger steps).
   - **Alt text**: what the picture shows. Pieces without it are marked *No alt*.
   - Caption, link, hide, remove, and **↑ ↓** or drag in the list to reorder.
4. **Save** (or ⌘S). New files are copied into this folder with tidy names, and `content.js`
   is rewritten. The previous list is kept as `content.backup.js`.
5. Refresh `play.html` to see it.

Cropping never changes your files. It only saves which part to show, and visitors can click a
piece on the playground to see all of it (videos open full size, with sound).

The editor page isn't linked from the site. Saving only works on your computer, because it
needs your permission to edit the folder.

## By hand
1. Drop the file into this `play` folder (images, GIFs or videos).
2. Open `content.js` and add a line for it, e.g. `{ src: "my-sketch.png", alt: "…", caption: "Doodle for a client" },`
3. Refresh `play.html`.

Pieces go in list order, each into the shortest column, so put your favourites first.
The editor rewrites `content.js` when it saves, so comments you add to the list aren't kept.

## Options for a piece
- `src` — the file name in this folder (or a full `https://…` address)
- `alt` — what the picture shows, for screen readers
- `caption` — shows on hover and in the full-screen viewer
- `link: "https://…"` — clicking opens that page instead of the full-screen viewer
- `pdf: "menu.pdf"` — with `src` set to a picture of a page: the tile shows the picture, clicking
  opens the PDF (the editor sets this up for you; `page: 2` notes which page the picture is)
- `poster: "frame.jpg"` — a still shown before a video starts
- `controls: true` — show play/pause and sound controls on a video
- `crop: { x: 0, y: 0.2, w: 1, h: 0.5 }` — show only part of it (fractions of the whole picture:
  left, top, width, height). The editor writes these for you
- `ratio: "4/5"` — set the shape yourself (needed for placeholders and embeds; optional otherwise)
- `embed: "https://…"` — a live page, YouTube/Vimeo player or Figma prototype
- `hidden: true` — keep it in the list but off the page

## Good to know
- Clicking a piece shows the whole thing, uncropped: images open full screen and zoom (the same
  viewer as the case studies), videos open in a full-size player with sound.
- Videos play muted on a loop, only while they're on screen. With "reduce motion" turned
  on in the visitor's system settings they don't autoplay and show controls instead.
- Keep videos small: export as .mp4 (H.264), around 720–1080px wide. Large files slow the page.
- The column count is `--cols` in `css/play.css` (3 on desktop, 2 on tablets, 1 on small phones).
