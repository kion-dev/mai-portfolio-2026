/* =========================================================
   CASE STUDY CONTENT
   Duplicate the _template folder to start a new one.
   It opens at:  case-study.html?p=<folder name>

   Text tips:
   - Blank line = new paragraph
   - Lines starting with "- " become a bulleted list ("1. " for numbered)
   - **bold**, *italic*, [link text](https://…)
   - Image paths are relative to this folder: "hero.png"
   - Leave an image as "" to show a grey placeholder while drafting
   - Sections: add, remove or reorder freely — the side list updates itself
     (nav: false = not in the side list, hidden: true = draft, not shown)
   ========================================================= */

caseStudy({
  title: "Fish Tank",
  // Full description, shown at the top of the case study page
  description: "A voice journaling app that turns my ramblings into fish swimming in a tank.",

  // The card on the home page. The title comes from above unless you add title: here.
  // images: ["screen-1.png", "screen-2.png"] = 1–3 screens shown small on the dotted card ("image" for one); none = dots only; leave both out to use the hero image.
  card: {
    // Short description for the card ("" = use the full description above)
    description: "",
    image: "",
    tags: ["Tag Name", "Tag Name"],

    // The rubber stamp on the cover. Leave it out for the house stamp,
    // or change only what you need — the rest comes from js/stamp.js.
    stamp: {
      logo: "",                // e.g. "logo.png" in this folder; "" = house logo
      top: "Self initiated",   // text along the top
      bottom: "2026",          // text along the bottom
    },
  },

  // Big image at the top. "" = empty placeholder.
  hero: { image: "", alt: "" },

  // Details row (Timeline / Role / Tools…). Empty for now — add items like:
  // { label: "Timeline", value: "2 weeks" },
  meta: [],

  // Image under the overview. Delete this line to hide it.
  intro: { image: "", alt: "" },

  sections: [
    {
      nav: "Context",
      heading: "Context",
      blocks: [
        {
          text: `Growing up, I have always had pet fish.

Ever since going to therapy, I realized the importance of keeping a journal/ diary with me but my biggest barrier is **sitting down and writing**, which leads me to not want to journal often.

I find that **rambling** helps to better get my thoughts out, so I started doing voice journaling around September of this year and it has helped tremendously.

But I wanted a creative way to visualize my ramblings, so I created Fish Tank!`,
        },
      ],
    },

    {
      nav: "Ideation",
      heading: "Ideation process",
      blocks: [
        {
          text: `I started out sketching what the functions of the app would be like. The design requirements are:

- I should be able to record my voice and store it on a database
- I should be able to see and retrieve my voice notes in the form of the fish
- I should be able to toggle through different tanks which symbolize different months
- I should be able to fish a fish to see the voice memo
- The fish should move realistically and have colors that will be assigned to it`,
        },
        { image: "", alt: "Sketches of the Fish Tank app", caption: "" },
      ],
    },

    {
      nav: "Demo",
      heading: "Demo of the app",
      accent: "bright",
      blocks: [
        // Put the video in this folder and write its name here, e.g. "demo.mp4"
        { image: "", alt: "Demo of the Fish Tank app", caption: "Hello! Welcome to my demo of my Fish Tank Recording app" },
      ],
    },

    {
      nav: "Try it",
      heading: "Use the app",
      blocks: [
        {
          // Add the link when it's live, e.g. "Want to try out the app? [Open Fish Tank](https://…)"
          text: `Want to try out the app?`,
        },
      ],
    },
  ],
});
