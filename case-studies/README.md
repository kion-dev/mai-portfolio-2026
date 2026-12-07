# Case studies

Every case study uses the same page design (`case-study.html`). You only write the content.

## Add a new case study
1. Duplicate the `_template` folder and rename it, e.g. `plant-app` (lowercase, dashes, no spaces).
2. Drop your images and videos into that folder.
3. Open `plant-app/content.js` and replace the text and image names.
4. Fill in the `card` part (screens and tags) — that's what shows on the home page.
5. Add `"plant-app"` to the list in `case-studies/index.js`. Its card appears on the
   home page in that position and links to the page automatically.
6. Open `case-study.html?p=plant-app` to view the page.

## Home page cards
- `case-studies/index.js` decides **which** case studies get a card and in **what order**
  (two per row). Remove a name or put `//` in front of it to hide a draft.
- Each card uses the case study's `card` settings: `images` (or `image`), `tags`, and optionally
  `title`, `description` and `stamp`. Title and description otherwise come from the page.
- Card pictures sit small on a dotted backdrop, like device mockups. List 1–3 screens:
  `images: ["search.png", "profile.png"]`. Tall (phone) images get a dark phone frame and are
  staggered side by side; wide images get rounded corners instead. Use plain screen exports —
  no background needed. With no images the card shows just the dots and the stamp.

## The stamp
Each card has a rubber stamp drawn by `js/stamp.js`. In a case study's `card`:
- Leave `stamp` out to get the house stamp (house logo, "SELF INITIATED", "2026").
- `stamp: { logo: "logo.png", top: "Client name", bottom: "2025" }`: your own logo
  (put the image in the case study's folder) with your own text. Only list what changes.
- `stamp: { middle: "WIP" }`: a word in the middle instead of a logo.
- More options: `ink` (colour), `rotation`, `grain`, `roughness`, `border`, `textSize`…
  The full list, and the house defaults, are at the top of `js/stamp.js`.
- `stamp: false` hides it; `stamp: "stamp.png"` uses a ready-made image instead.

Logos print best as a dark mark on a transparent or white background
(`threshold` and `invertLogo` adjust which parts print).

When you open the site straight from your computer, stamps with a logo show clean ink
without the grain. Online, or through a local server (e.g. VS Code's Live Server),
they get the full inked look.

## Edit content
- **Sections and the side list:** the side list is built from `sections`, in order.
  - Add a section by copying a `{ … }` block, remove one by deleting it, reorder by moving it.
  - `nav: "Label"` is its name in the side list; `heading: "…"` sets a different heading on the page.
  - `nav: false` keeps a section on the page but out of the side list.
  - `hidden: true` hides a section completely, which is handy for drafts.
  - `overviewNav: "Intro"` renames the first link; `overviewNav: false` removes it.
  - Each case study can have its own set: one might have Personas, another Testing.
- **Blocks** go inside a section:
  - Text: `{ title: "Reason 1", text: "…" }` (both parts are optional)
  - Image: `{ image: "flow.png", alt: "What it shows", caption: "…" }`
  - Images side by side: `{ images: [{ src: "a.png", alt: "" }, { src: "b.png", alt: "" }], caption: "…" }`
  - Video: `{ image: "demo.mp4", alt: "…" }`
  - Live website in a phone-sized window visitors can use: `{ embed: "https://…", title: "What it is", caption: "…" }`
    (optional `height: 760`, `width: 390` in pixels).
  - Leaves or doodles on an image's edge: add `decor: [{ src: "images/decor/leaf.png", left: 5, top: 90, width: 8, rotate: -10, flip: false }]`
    to an image block. `left`/`top` place the decoration's centre and `width` sizes it, all as % of the image.
  - Smaller images (e.g. phone screens): add `imageWidth: 259` to an image block to cap each image at that
    many pixels wide. Side-by-side images stay centred with the same gap between them.
- **Text formatting:** a blank line starts a new paragraph, `- ` makes a bullet, `1. ` makes a numbered list. You can also use `**bold**`, `*italic*` and `[link](https://…)`.
- **Placeholders:** set an image to `""` to show a grey box while you're drafting.

## Change the design
Change `css/case-study.css` (layout and type) or `js/case-study.js` (structure). Every case study updates at once.
