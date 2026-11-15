/* =========================================================
   CASE STUDY CONTENT
   STARTER: duplicate this _template folder, rename it (e.g. "plant-app"),
   put your images inside it, and edit the text below.
   It then opens at:  case-study.html?p=plant-app
   To give it a card on the home page, add "plant-app" to case-studies/index.js.

   Text tips:
   - Blank line = new paragraph
   - Lines starting with "- " become a bulleted list ("1. " for numbered)
   - **bold**, *italic*, [link text](https://…)
   - Image paths are relative to this folder: "hero.png"
   - Leave an image as "" to show a grey placeholder while drafting
   - Add, remove or reorder sections freely — the side list updates itself
   ========================================================= */

caseStudy({
  title: "Project title",
  // Full description, shown at the top of the case study page
  description: "Description of the project.",

  // The card on the home page. The title comes from above
  // unless you add title: here.
  // images: ["screen-1.png", "screen-2.png"] = 1–3 screens shown small on the dotted card ("image" for one); none = dots only; leave both out to use the hero image.
  card: {
    // Short description for the card ("" = use the full description above)
    description: "",
    image: "",
    tags: ["Tag Name", "Tag Name"],

    // The rubber stamp on the cover. Leave it out for the house stamp,
    // or change only what you need — the rest comes from js/stamp.js.
    // stamp: false hides it; stamp: "my-stamp.png" uses a ready-made image.
    stamp: {
      logo: "", // e.g. "logo.png" in this folder; "" = house logo
      top: "Self initiated", // text along the top
      bottom: "2026", // text along the bottom
      // middle: "WIP",         // a word in the middle instead of the logo
      // ink: "#3E7D1E",        // ink colour
      // rotation: -8           // degrees
    },
  },

  // Big image at the top (main_solution_display). "" = empty placeholder.
  hero: { image: "", alt: "" },

  // Timeline / Status / Team row — add or remove items as you like
  meta: [
    { label: "Timeline", value: "Description of the project." },
    { label: "Status", value: "Description of the project." },
    { label: "Team", value: "Description of the project." },
  ],

  // Image under the overview (img_intro). Delete this line to hide it.
  intro: { image: "", alt: "" },

  // Side list: "Overview" links to the top part. Rename it with
  // overviewNav: "Intro", or remove it with overviewNav: false.

  // SECTIONS — the side list is built from these, in this order.
  // Add one by copying a { … } block; remove one by deleting it.
  //   nav: "Label"    → its name in the side list (and its heading, if no heading is set)
  //   heading: "…"    → the heading on the page, if different from the nav label
  //   nav: false      → shows on the page but not in the side list
  //   hidden: true    → not shown at all; keep it as a draft for later
  sections: [
    {
      nav: "The problem", // label in the side list
      heading: "The problem", // heading on the page (defaults to nav)
      blocks: [
        {
          title: "What is the issue?",
          text: "Description of why this is the issue.",
        },
      ],
    },
    {
      nav: "Why does it matter",
      heading: "Why does it matter?",
      blocks: [
        { title: "Reason 1", text: "Description of reason 1" },
        { title: "Reason 2", text: "Description of reason 2" },
        { title: "Reason 3", text: "Description of reason 3" },
      ],
    },
    {
      nav: "Solution",
      accent: "bright", // brighter green divider, as in Figma
      blocks: [
        { image: "", alt: "", caption: "Description of the image" },
        // Side-by-side images:
        // { images: [{ src: "a.png", alt: "" }, { src: "b.png", alt: "" }], caption: "…" }
        // Videos work too: { image: "demo.mp4", alt: "Demo of the flow" }
      ],
    },
    {
      nav: "Research",
      heading: "The research",
      blocks: [
        { title: "What we did", text: "Description of reason 1" },
        { title: "Synthesis", text: "Description of reason 2" },
        { title: "Design Requirements", text: "Description of reason 3" },
      ],
    },
    {
      nav: "Conclusion",
      heading: "Conclusion and Next Steps",
      blocks: [
        { title: "Conclusion", text: "Description of conclusion" },
        { title: "Next Steps", text: "Description of next steps" },
      ],
    },
  ],
});
