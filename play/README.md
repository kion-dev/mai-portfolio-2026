# Playground

The gallery on `play.html`: three columns where every piece keeps its own height.

## Add something
1. Drop the file into this `play` folder (images, GIFs or videos).
2. Open `content.js` and add a line for it, e.g. `{ src: "my-sketch.png", caption: "Doodle for a client" },`
3. Refresh `play.html`.

Pieces go in list order, each into the shortest column, so put your favourites first.

## Options for a piece
- `src` — the file name in this folder (or a full `https://…` address)
- `alt` — what the picture shows, for screen readers
- `caption` — shows on hover and in the full-screen viewer
- `link: "https://…"` — clicking opens that page instead of the full-screen viewer
- `poster: "frame.jpg"` — a still shown before a video starts
- `controls: true` — show play/pause and sound controls on a video
- `ratio: "4/5"` — set the shape yourself (needed for placeholders and embeds; optional otherwise)
- `embed: "https://…"` — a live page, YouTube/Vimeo player or Figma prototype
- `hidden: true` — keep it in the list but off the page

## Good to know
- Images open full screen and zoom when clicked (the same viewer as the case studies).
- Videos play muted on a loop, only while they're on screen. With "reduce motion" turned
  on in the visitor's system settings they don't autoplay and show controls instead.
- Keep videos small: export as .mp4 (H.264), around 720–1080px wide. Large files slow the page.
- The column count is `--cols` in `css/play.css` (3 on desktop, 2 on tablets, 1 on small phones).
