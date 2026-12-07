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
  title: "Dive",
  // Full description, shown at the top of the case study page
  description:
    "Turning thoughts into colourful fish. Dive is a voice journal where every entry becomes a watercolour fish in your tank. I conceived and made it as part of Socratica End of Term F26, and there's a demo version that anyone can try.",

  // The card on the home page. The title comes from above unless you add title: here.
  // images: ["screen-1.png", "screen-2.png"] = 1–3 screens shown small on the dotted card ("image" for one); none = dots only; leave both out to use the hero image.
  card: {
    // Short description for the card ("" = use the full description above)
    description: "Turning thoughts into colourful fish, one voice memo at a time.",
    // Screens shown small on the card's dotted backdrop (1–3)
    images: ["s-typing.webp", "s-tank.webp", "s-memory-joy.webp"],
    tags: ["Personal Project", "Product Design"],

    // The rubber stamp on the cover. Leave it out for the house stamp,
    // or change only what you need — the rest comes from js/stamp.js.
    stamp: {
      logo: "", // e.g. "logo.png" in this folder; "" = house logo
      top: "Self initiated", // text along the top
      bottom: "2026", // text along the bottom
    },
  },

  // Big image at the top. "" = empty placeholder.
  hero: {
    image: "cover.webp",
    alt: "Five watercolour goldfish in blue, gold, pink, green and yellow, each painted from a journal entry",
  },

  meta: [
    { label: "Role", value: "Product designer :P" },
    { label: "Tools", value: "Figma, Photoshop and Claude" },
    { label: "Timeline", value: "2 weeks" },
    { label: "Status", value: "Published (demo version)" },
  ],

  sections: [
    {
      nav: "Context",
      heading: "Journaling helps me in therapy, but sitting down to write never sticks",
      blocks: [
        {
          text: `Since getting diagnosed and going to therapy, I've realized how important it is to keep a journal, a record I can recall and talk through during my sessions. Yet I can't make it a habit. My biggest barrier is **sitting down and writing**, and a few other things keep me from fully engaging:

- **Perfectionism:** I'm very particular about my handwriting and what I draw in personal projects, so I end up not capturing my thoughts properly.
- **Flow:** following from that, with my ADHD my thoughts go a bit too quickly for my hands to keep up.
- **Accessibility and practicality:** I can't just journal when I'm out and about or when inspiration hits, because I always forget to bring supplies.
- **My wrist** just hurts from writing overall (massive RIP).

Rambling helps me get my thoughts out, so I started voice journaling more. It has helped tremendously, both to feel better in the moment and to record memories while they're fresh.

I still wanted a creative way to see my ramblings, and a quick way to find my thoughts before a therapy session. So I created **Dive**: an app that runs on my phone and lets me voice memo my thoughts.`,
        },
      ],
    },

    {
      nav: "Demo",
      heading: "Demo of the app",
      accent: "bright",
      blocks: [
        {
          image: "dive-flow.mp4",
          alt: "Screen recording: writing an entry, the fish colouring in as you go, putting it in the tank, then scooping it back out with the net",
          caption: "Screen recording of the demo build. The entries shown are sample text.",
          imageWidth: 320,
        },
        {
          text: `1. Dive gives you a prompt, like "what made me smile today, even a little?" Record it, or type it out.
2. The grey fish colours in as you talk, based on the feelings in what you say.
3. When you're done, the watercolour finishes drying and you get your fish of the day.
4. Put it in this month's tank, where it swims with all your other entries.
5. Later, drag the net over a fish to scoop up the memory: the date, the emotions it found and your full transcript.`,
        },
      ],
    },

    {
      nav: "Concept",
      heading: "Why fish, and literally not anything else",
      blocks: [
        {
          text: `Growing up, I always had pet fish. When I'm stressed, one of my coping strategies is watching fish tank sensory videos. I also like to joke that my brain turns fish-like when I'm knee-deep in designing.`,
        },
        {
          title: "Ideation",
          text: `I started by sketching what the app's functions would be. The design requirements:

- I should be able to record my voice and store it in a database.
- I should be able to see and retrieve my voice notes in the form of fish.
- I should be able to switch between tanks, with each tank standing for a month.
- I should be able to fish out a fish to see its voice memo.
- The fish should move realistically and have colours assigned to them.`,
        },
      ],
    },

    {
      nav: "How I made it",
      heading: "Designer first, vibe coding second",
      blocks: [
        {
          text: `I've been experimenting with vibe coding for a good while, but I wanted the design and visuals to still be made by me, since I'm a designer first and foremost. That also gave me the most control and consistency over the visual style.

1. **A bullet-journal design system:** I built the design system in Figma with all the type and buttons I thought would look good. A bullet journal style fit the vibe of a journaling app.
2. **Sketches at Socratica Sunday Sesh:** I fleshed out my ideas further there, where I first demoed my sketches.
3. **Flat screens, interactions and illustrations:** I built the flat screens and interactions in Figma, and added illustrations I made in Photoshop.
4. **Prompting the interactions:** then I used Claude and prompted the interactions into a working app.
5. **Test, refine, repeat:** I tested the prototype with friends and asked Claude to create flats for me to iterate on. I kept refining and testing until I was happy with the prototype.`,
        },
        {
          title: "Onboarding",
          text: "A short welcome asks your name, what you want from Dive, which habits you'd like to build, and which tank your fish will live in this month.",
        },
        {
          images: [
            { src: "s-name.webp", alt: "Welcome screen asking what should we call you" },
            { src: "s-goals.webp", alt: "Goal options such as Understand my emotions and Aid with therapy sessions" },
            { src: "s-choose-tank.webp", alt: "Choose your tank: glass tank, with round bowl and tall vase as other options" },
          ],
          caption: "Name, goals and choosing this month's tank",
          imageWidth: 240,
        },
        {
          title: "The everyday loop",
          text: "Record an entry, get a fish, take care of your tank, and scoop up a memory when you need it, like right before a therapy session.",
        },
        {
          images: [
            { src: "s-prompt.webp", alt: "Record a fish memo with the prompt what made me smile today, even a little" },
            { src: "s-typing.webp", alt: "Typed entry with the fish half coloured in gold and green" },
            { src: "s-fish-of-day.webp", alt: "Here's your fish of the day, with a Put it in the tank button" },
          ],
          caption: "A prompt, the fish colouring in as you write, and your fish of the day",
          imageWidth: 240,
        },
        {
          images: [
            { src: "s-tank.webp", alt: "December tank with five colourful fish and Add, Filter, Scoop and Feed tools" },
            { src: "s-habits-done.webp", alt: "Habit tracker: finish all your tasks to feed the fishies" },
            { src: "s-feed.webp", alt: "Dragging the food shaker over the tank" },
          ],
          caption: "Your tank, and feeding the fish once your habits are done",
          imageWidth: 240,
        },
        {
          images: [
            { src: "s-scoop.webp", alt: "Dragging the net over a blue fish in the tank" },
            { src: "s-memory-sad.webp", alt: "Memory view: Fish emotion identified as sadness and trust, with the transcript" },
            { src: "s-filter-month.webp", alt: "Sort your fishies by dates, emotions or month" },
          ],
          caption: "Scooping a fish to read the memory, and filtering by month. Journal entries are sample text.",
          imageWidth: 240,
        },
      ],
    },

    {
      nav: "Creative direction",
      heading: "How do the watercolour fishies work?",
      blocks: [
        {
          text: `In digital art, there's a method where you paint in greyscale first, then use sliders or gradient maps to "colour it in." I drew two layers for each fish: the line art, and a greyscale watercolour version. Then I asked Claude to imitate a gradient map that adjusts the colour and intensity of the greyscale layer.`,
        },
        {
          images: [
            { src: "layer-lineart.webp", alt: "Fish line art" },
            { src: "layer-greyscale.webp", alt: "Greyscale watercolour fish texture" },
            { src: "layer-colour.webp", alt: "The same fish painted gold with green fins" },
          ],
          caption: "Line art + greyscale wash → coloured with a gradient map",
        },
        {
          title: "Plutchik's wheel of emotions",
          text: `Each fish's colour comes from Plutchik's wheel of emotions, which I use to describe how I'm feeling. What's special about this wheel is that the outer rim holds the mildest version of each emotion and the centre holds the most intense, and the depth of the colour shows that intensity.`,
        },
        {
          image: "plutchik-palette.webp",
          alt: "Colour wheel of Plutchik's eight emotions in pastel watercolour hues, with a table of mild, base and strong words for each emotion",
          caption: "The colour study: each emotion keeps its traditional hue, and intensity works like a painter's water",
        },
        {
          text: `The wheel helps me be clear about how I'm feeling. From the voice memo's transcript, Dive identifies my top three emotions and colours the fish in with them. Opening a fish shows which emotions it found, and the words that gave them away.`,
        },
        {
          image: "s-memory-joy.webp",
          alt: "Memory view: Fish emotion identified as joy, anticipation and fear, with the matching words",
          imageWidth: 260,
        },
        {
          title: "Lightfastness",
          text: `To stay true to the watercolour feel, I wanted to bring in lightfastness: how well pigments and art supplies hold up to light. The more a painting is exposed to light over time, the more it fades.

So when I go back to a previous month, the fishies in that tank have faded, like a fresh watercolour painting next to an older one. I think it's an amazing allegory for emotions and memories.`,
        },
        {
          images: [
            { src: "tank-fresh.webp", alt: "This month's tank with bright fish" },
            { src: "tank-faded.webp", alt: "The same tank viewed months later, with paler fish" },
          ],
          caption: "This month: fresh paint. An earlier month: faded by the light.",
        },
      ],
    },

    {
      nav: "Socratica EOT",
      heading: "Socratica EOT and my experience",
      blocks: [
        {
          text: `I demoed the app at Socratica's end of term demo event. I did not expect the overwhelming support I got for my silly side project, or how overwhelmed I'd feel talking to that many people.

It's very validating as a product designer to see your designs and hard work loved by others. Grateful to Socratica for this opportunity!`,
        },
        {
          images: [
            { src: "event-demo.webp", alt: "Mai at her table explaining Dive, with the fish tank app open on her laptop and her sketchbook on an easel" },
            { src: "event-table.webp", alt: "Mai giving a peace sign behind her demo table with the app, sketchbook, sticky notes and a watercolour palette" },
          ],
          caption: "Explaining the fishies at my demo table",
        },
      ],
    },

    {
      nav: "Try it",
      heading: "Use the app",
      blocks: [
        {
          text: `Want to try out the demo version and see how it works? Pick a name and a tank, write an entry, and watch your fish paint itself in, right here in the window below.`,
        },
        {
          embed: "https://fish-tank-live.vercel.app/tank",
          title: "Dive demo app, live",
          caption: "The live demo. Your entries stay in your own browser.",
        },
      ],
    },

    {
      nav: "What I've learnt",
      heading: "What I've learnt",
      blocks: [
        {
          title: "Creating personal products nourishes the soul",
          text: `As a designer with a lot of school projects, I don't have much time for personal ones :( Coming up to 4th year, I realized this lack of personal exploration was keeping me stagnant and more prone to burnout.

This project showed me how much fun I can have experimenting with products, and it reignited my passion for it.`,
        },
        {
          title: "Good creative direction is about clear intent and consistency",
          text: `Being a product designer, I've learned that what makes a good app is the thoughtfulness behind every interaction.

Guiding the creative direction myself, I could explore while keeping everything consistent and centred on the watercolour theme, and that's narratively satisfying. When I presented it at the EOT demo, everyone loved how thoughtful the app was and how well the concepts fit together.`,
        },
        {
          title: "Products you make for yourself can be loved by others too",
          text: `I've been making silly apps and interactions like this for myself for a while, but I never liked sharing them because they feel personal. After sharing at EOT, I realized a lot of people also need an app like this to stay consistent, and that something I made for myself can help them too.`,
        },
      ],
    },

    {
      nav: "Next steps",
      heading: "Next steps",
      blocks: [
        {
          text: `EOT participants asked for the app to be shared more widely, so I'm fixing its usability and working with engineer friends to bring Dive to everyone!`,
        },
      ],
    },
  ],
});
