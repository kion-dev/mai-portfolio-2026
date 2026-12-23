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

// Edited with case-study-editor.html: saving there rewrites this file, so comments below this line aren't kept.

caseStudy({
  title: "W Store: Marketing and Graphics",
  description: "A year of photos, graphics and reels for the W Store, the University of Waterloo's campus shop for clothing, gifts and printing.",
  card: {
    description: "Photos, graphics and reels for Waterloo's campus store, from launch day to W Days.",
    image: "Banner.png",
    tags: ["Marketing", "Photography + Video"],
    stamp: { top: "W Store", bottom: "Waterloo" },
  },
  hero: {
    image: "Banner.png",
    alt: "A tilted grid of W Store Instagram posts: students modelling Waterloo hoodies and jackets, and sale graphics with prices",
  },
  meta: [
    { label: "Role", value: "Marketing Staff + Graphic Design" },
    { label: "Timeline", value: "Sep 2024 - Aug 2025" },
    { label: "Tools", value: "Adobe Suite, DSLR Camera" },
    { label: "Skills", value: "Graphic Design, Photography, Videography, Marketing" },
  ],
  sections: [
    {
      nav: "The job",
      heading: "One campus store, a lot of things to post about",
      blocks: [
        {
          text: `The W Store is where Waterloo students buy their hoodies, their gifts and their printing. In one school year that meant an artist collection, a pop up, two graduations, three sales and a move-in week, all on one Instagram account.

As marketing staff, I made content for that account: product shoots, sale graphics and short videos. I also designed some of what we were selling and promoting, like the Maple Leaf Collection and the Summer Savings logo.

This page follows **81 posts from September 2024 to September 2025**, in the order they went up. 35 of them are reels and 46 are photo or graphic posts.`,
        },
      ],
    },
    {
      nav: "Approach",
      heading: "Four kinds of posts, on repeat",
      blocks: [
        {
          text: `I pushed myself to try something new with every project while keeping to the brand requirements. Looking back, almost everything falls into four groups:

- **Product shoots:** students wearing the clothes around campus, like the Homecoming hoodies, the Friday Faves and Nike x Warriors.
- **Campaigns:** several posts building up to one date, like the Pop Up, W Days and Summer Savings.
- **Student life:** studying, printing, chasing a WatCard, trying to save money. The store is in the story, but it isn't always the point.
- **Geese:** it's Waterloo. They got a ball game, a plush adoption and, eventually, their own survival guide.`,
        },
      ],
    },
    {
      nav: "September 2024",
      heading: "September: a launch, a jacket day and Homecoming",
      blocks: [
        {
          title: "Starting with an artist's collection",
          text: "My first post here is from the launch of the Indigenous Collection by [Tsista Kennedy](https://uwaterloo.ca/news/w-store-launches-new-indigenous-collection), an Anishinaabe Onyota'a:ka artist who grew up partly in Kitchener-Waterloo. His artwork for the collection features Canada geese.",
        },
        {
          embed: "https://www.instagram.com/p/C_tadiFyudy/embed/",
          title: "Tsista Kennedy Indigenous Collection photos",
          caption: "Tsista Kennedy Indigenous Collection, Sep 9",
          height: 600,
        },
        {
          title: "Building up to the Pop Up",
          text: "The W Store Pop Up ran October 1 and 2. I made three reels for it: one the Friday before, one the day before and one on opening day. The first borrows a meme format to announce the new merch.",
        },
        {
          embed: "https://www.instagram.com/reel/DAb1O9KRaWp/embed/",
          title: "W Store Pop Up reel 1",
          caption: "Pop Up reel 1, Sep 27",
          height: 700,
        },
        {
          title: "Everything from September",
          text: `- **Sep 9:** [Tsista Kennedy photoshoot](https://www.instagram.com/p/C_tadiFyudy/)
- **Sep 17:** [Custom Jacket Day graphic](https://www.instagram.com/p/DABdjlLAyS8/)
- **Sep 20:** [Mr. Goose ball game reel](https://www.instagram.com/reel/DAJwbnJtSZ6/)
- **Sep 21:** [Homecoming Warriors hoodie shoot](https://www.instagram.com/p/DALvZu_JQXv/)
- **Sep 27:** [Pop Up reel 1](https://www.instagram.com/reel/DAb1O9KRaWp/)
- **Sep 30:** [Pop Up reel 2](https://www.instagram.com/reel/DAjV4apyI-v/)`,
        },
      ],
    },
    {
      nav: "October 2024",
      heading: "October: graduation, and my first big post",
      blocks: [
        {
          title: "The graduation post",
          text: "A mascot plush in a cap and gown, a striped tie, a mug, and hand-drawn doodles over the photo. It went up jointly with the university's main account and became **my first post to pass 360 likes**.",
        },
        {
          embed: "https://www.instagram.com/p/DBbqn_MuBC4/embed/",
          title: "Graduation post",
          caption: "Graduation post, Oct 22",
          height: 600,
        },
        {
          title: "Showing a service, not just a product",
          text: "The W Store does printing too. For self-serve print, I made a “print with me” reel, desk setup and all.",
        },
        {
          embed: "https://www.instagram.com/reel/DBhH1r5xkD-/embed/",
          title: "Self-serve print with me reel",
          caption: "Self-serve print with me, Oct 24",
          height: 700,
        },
        {
          title: "Everything from October",
          text: `- **Oct 1:** [Pop Up reel 3](https://www.instagram.com/reel/DAljMN8xmHs/)
- **Oct 7:** [September photo dump](https://www.instagram.com/p/DA1h1TPSEqT/)
- **Oct 18:** [Study with me reel](https://www.instagram.com/reel/DBRa3iCJEUn/)
- **Oct 21:** [Hello Fall](https://www.instagram.com/p/DBZITZyObqu/)
- **Oct 22:** [Graduation post](https://www.instagram.com/p/DBbqn_MuBC4/)
- **Oct 24:** [Self-serve print with me](https://www.instagram.com/reel/DBhH1r5xkD-/)
- **Oct 31:** [Halloween reel](https://www.instagram.com/reel/DBzE1nIxJxA/) (I'm the ghost, someone else edited it)
- **Oct 31:** [October photo dump](https://www.instagram.com/p/DBzVW7MsL6-/)`,
        },
      ],
    },
    {
      nav: "November 2024",
      heading: "November: 16 posts and two sales",
      accent: "bright",
      blocks: [
        {
          title: "W Days, start to finish",
          text: `W Days ran November 25 to 27, and it's the fullest campaign here. It got five posts in one week:

1. **Before:** a carousel of deals on the Friday, with the prices drawn right on the photos.
2. **During:** one reel a day. I'm running in the first one, and another is a Dress to Impress round with a 1957 theme.
3. **After:** a wrap up reel the day after it ended.`,
        },
        {
          embed: "https://www.instagram.com/p/DCsEJI6xDUF/embed/",
          title: "W Days announcement post",
          caption: "W Days deals, Nov 22",
          height: 600,
        },
        {
          embed: "https://www.instagram.com/reel/DCzfwlcxVC0/embed/",
          title: "W Days reel 1",
          caption: "W Days reel 1, Nov 25",
          height: 700,
        },
        {
          title: "Everything from November",
          text: `- **Nov 1:** [First Friday Fave](https://www.instagram.com/p/DB1v-Qri5TE/)
- **Nov 1:** [Frights and Frost Sale](https://www.instagram.com/p/DB2RMCkAIJm/)
- **Nov 4:** [Frights and Frost Sale reel](https://www.instagram.com/reel/DB9qoVlRfOA/)
- **Nov 5:** [Frights and Frost Sale, second post](https://www.instagram.com/p/DB_mVz6AuHe/)
- **Nov 8:** [“How I'm cooked” reel](https://www.instagram.com/reel/DCIAI6Ex3ur/)
- **Nov 12:** [It's time: Christmas Jellycats](https://www.instagram.com/reel/DCRvw4huwC4/)
- **Nov 14:** [Holiday bundles](https://www.instagram.com/p/DCW4KoLxgBf/)
- **Nov 15:** [Goose plush adoption](https://www.instagram.com/reel/DCaKX4Ox2BE/)
- **Nov 18:** [Buying gifts is a snap](https://www.instagram.com/reel/DChvCkUxLBz/)
- **Nov 20:** [Friday Fave models](https://www.instagram.com/p/DCmt1b2x-uv/)
- **Nov 21:** [Christmas shopping](https://www.instagram.com/reel/DCpZrBPyQ97/)
- **Nov 22:** [W Days deals](https://www.instagram.com/p/DCsEJI6xDUF/)
- **Nov 25:** [W Days reel 1](https://www.instagram.com/reel/DCzfwlcxVC0/)
- **Nov 26:** [Dress to Impress: 1957](https://www.instagram.com/reel/DC13rGXhgEt/)
- **Nov 27:** [W Days reel, last day](https://www.instagram.com/reel/DC4bMTYMcGD/)
- **Nov 28:** [W Days wrap up](https://www.instagram.com/reel/DC656lyIpJL/)`,
        },
      ],
    },
    {
      nav: "December 2024",
      heading: "December: gifts, toques and the holidays",
      blocks: [
        {
          title: "From gift guides to jokes",
          text: "The month starts with gifts and winter gear, including a Nike x Warriors shoot. Later on the posts get sillier, and they keep going right through the holidays.",
        },
        {
          embed: "https://www.instagram.com/p/DDe-iqrPXpM/embed/",
          title: "Nike x Warriors shoot",
          caption: "Nike x Warriors, Dec 12",
          height: 600,
        },
        {
          title: "Everything from December",
          text: `- **Dec 5:** [Gift giver](https://www.instagram.com/reel/DDNgDk0t5-R/)
- **Dec 9:** [Toques!](https://www.instagram.com/p/DDXzIOkiVyF/)
- **Dec 11:** [Silly WatCard chase](https://www.instagram.com/reel/DDdExLygRwa/)
- **Dec 12:** [Nike x Warriors](https://www.instagram.com/p/DDe-iqrPXpM/)
- **Dec 20:** [Reconnecting with nature](https://www.instagram.com/reel/DDzoyN4xKTB/)
- **Dec 21:** [Models wanted](https://www.instagram.com/p/DD2Rcktsf_x/)
- **Dec 26:** [Trying to save money, chill guy](https://www.instagram.com/reel/DEDQWQnRAKy/)
- **Dec 28:** [Winter photos](https://www.instagram.com/p/DEIZ4xOh_Ni/)
- **Dec 30:** [You're just here for the goose plush](https://www.instagram.com/reel/DENjgqGRZe6/)`,
        },
      ],
    },
    {
      nav: "January 2025",
      heading: "January: retro clothes and more geese",
      blocks: [
        {
          title: "Letting the clothes be the joke",
          text: "New term, new reels. In this one, the clothes pick their owner instead of the other way around.",
        },
        {
          embed: "https://www.instagram.com/reel/DFGlLCiRfSZ/embed/",
          title: "Sometimes the clothes just choose you reel",
          caption: "Sometimes the clothes just choose you, Jan 21",
          height: 700,
        },
        {
          title: "Everything from January",
          text: `- **Jan 1:** [Happy New Year, geese](https://www.instagram.com/p/DESfVfSMCw5/)
- **Jan 9:** [UW Retro Collection](https://www.instagram.com/p/DEnq2XKxDxn/)
- **Jan 21:** [Clothes choose you](https://www.instagram.com/reel/DFGlLCiRfSZ/)
- **Jan 23:** [Hot To Go](https://www.instagram.com/reel/DFLrfkGx5r9/)
- **Jan 24:** [Are you a goose?](https://www.instagram.com/p/DFOBKu9ROIW/)
- **Jan 30:** [Where will the wind take us](https://www.instagram.com/reel/DFdrPvZRz4B/)`,
        },
      ],
    },
    {
      nav: "Feb - Apr 2025",
      heading: "Feb - Apr 2025",
      hidden: true,
      blocks: [
        { text: "" },
      ],
    },
    {
      nav: "May 2025",
      heading: "May: custom gear, and graduation again",
      blocks: [
        {
          title: "The graduation post, round two",
          text: "For spring convocation I brought back the hand-drawn GRAD banner from October, this time with a goose in a grad cap. It went up jointly with the alumni account and **blew up again: 634 likes**, against 364 for the first one.",
        },
        {
          embed: "https://www.instagram.com/p/DKKohsagCu2/embed/",
          title: "Spring graduation post",
          caption: "Graduation post, May 27",
          height: 700,
        },
        {
          title: "Everything from May",
          text: `- **May 7:** [Pay attention to clouds](https://www.instagram.com/reel/DJXWXxQhxyZ/)
- **May 11:** [Happy Mother's Day](https://www.instagram.com/p/DJhA7pPhme0/)
- **May 12:** [Custom program hoodies](https://www.instagram.com/p/DJkQMszvohe/)
- **May 13:** [Custom Jacket Day](https://www.instagram.com/p/DJmoKMlg0xz/)
- **May 27:** [Graduation post](https://www.instagram.com/p/DKKohsagCu2/)
- **May 29:** [Dad products](https://www.instagram.com/p/DKPdniLzyH-/)
- **May 30:** [Friday Fave](https://www.instagram.com/p/DKSp2tIR79H/)`,
        },
      ],
    },
    {
      nav: "June 2025",
      heading: "June: convocation, and a collection I designed",
      accent: "bright",
      blocks: [
        {
          title: "The Maple Leaf Collection",
          text: "**I designed this one!** It's a maple leaf built out of lots of little icons, with the W Store logo as part of the stem. It went on a white tee and a red enamel mug. I got to post about it too, first in June and again on Canada Day.",
        },
        {
          embed: "https://www.instagram.com/p/DLQUqI7Opt_/embed/",
          title: "Maple Leaf Collection tee",
          caption: "Maple Leaf Collection, Jun 23",
          height: 700,
        },
        {
          title: "Everything from June",
          text: `- **Jun 2:** [May photo dump](https://www.instagram.com/p/DKaUHLtRdYX/)
- **Jun 4:** [What's New Wednesday](https://www.instagram.com/p/DKfaXdVRf2E/)
- **Jun 10:** [Congrats grads](https://www.instagram.com/p/DKuMxhZNMt3/)
- **Jun 11:** [Celebration bundle](https://www.instagram.com/p/DKxfDclRa_9/)
- **Jun 12:** [Convocation reel](https://www.instagram.com/reel/DKz8sUWJcFF/)
- **Jun 13:** [Told them I'm finally free from school](https://www.instagram.com/p/DK2LuTzg5gF/)
- **Jun 15:** [Happy Father's Day](https://www.instagram.com/p/DK7mZulgqy5/)
- **Jun 17:** [One day @uwaterloo](https://www.instagram.com/reel/DLA3C9WxnrM/)
- **Jun 23:** [Maple Leaf Collection](https://www.instagram.com/p/DLQUqI7Opt_/)
- **Jun 24:** [Free Pride cookie](https://www.instagram.com/p/DLSPQN7uRHS/)
- **Jun 27:** [Friday Fave](https://www.instagram.com/p/DLaO44jOFyA/)`,
        },
      ],
    },
    {
      nav: "July 2025",
      heading: "July: Summer Savings",
      blocks: [
        {
          title: "One look for a whole sale",
          text: "I designed the Summer Savings logo. The campaign ran across a carousel and two reels, and the same yellow suns and sunglasses show up in all three so they read as one sale.",
        },
        {
          embed: "https://www.instagram.com/p/DL-MbKjAmlw/embed/",
          title: "Summer Savings post",
          caption: "Summer Savings, Jul 11",
          height: 700,
        },
        {
          title: "Everything from July",
          text: `- **Jul 1:** [Maple Leaf Collection, Canada Day](https://www.instagram.com/p/DLkdsjxAVtR/)
- **Jul 2:** [What's New Wednesday](https://www.instagram.com/p/DLnlIodRUSU/)
- **Jul 3:** [June photo dump](https://www.instagram.com/p/DLqL1j2viUl/)
- **Jul 11:** [Summer Savings](https://www.instagram.com/p/DL-MbKjAmlw/)
- **Jul 15:** [Summer Savings reel 1](https://www.instagram.com/reel/DMJDV_2IOM4/)
- **Jul 23:** [Be you @uwaterloo](https://www.instagram.com/p/DMdhaFMy0Tv/)
- **Jul 28:** [Japanese stationery](https://www.instagram.com/p/DMqio35Pgkb/)
- **Jul 30:** [What's New Wednesday](https://www.instagram.com/p/DMvr7kRPppz/)
- **Jul 31:** [Summer Savings reel 2](https://www.instagram.com/reel/DMyICZCAnHn/)`,
        },
      ],
    },
    {
      nav: "August 2025",
      heading: "August: care kits and move-in week",
      blocks: [
        {
          title: "UWaterloo Care Kits",
          text: "A graphic for the store's ready-made kits, with a golden ticket giveaway tucked into the corner. This one took off too, with 360 likes.",
        },
        {
          embed: "https://www.instagram.com/p/DNlv-ejTGzV/embed/",
          title: "UWaterloo Care Kits graphic",
          caption: "UWaterloo Care Kits, Aug 20",
          height: 700,
        },
        {
          title: "The KATSEYE move-in reel",
          text: "Posted the Friday before the September long weekend. **845 likes**, the highest of any post I've featured on this page.",
        },
        {
          embed: "https://www.instagram.com/reel/DN869wIjuuw/embed/",
          title: "KATSEYE move-in week reel",
          caption: "KATSEYE move-in week, Aug 29",
          height: 700,
        },
        {
          title: "Everything from August",
          text: `- **Aug 1:** [Mr. Goose, fashion icon](https://www.instagram.com/p/DM0rzdBPaoM/)
- **Aug 8:** [July photo dump](https://www.instagram.com/p/DNG1L0_xmBE/)
- **Aug 15:** [What plush would you be?](https://www.instagram.com/reel/DNYwHl0SOAF/)
- **Aug 20:** [UWaterloo Care Kits](https://www.instagram.com/p/DNlv-ejTGzV/)
- **Aug 21:** [New arrivals haul](https://www.instagram.com/reel/DNn2-9NOvIf/)
- **Aug 28:** [W Store classics](https://www.instagram.com/reel/DN6TEopkoEV/)
- **Aug 29:** [KATSEYE move-in week](https://www.instagram.com/reel/DN869wIjuuw/)`,
        },
      ],
    },
    {
      nav: "September 2025",
      heading: "September: one last goose",
      blocks: [
        {
          title: "Mr. Goose's School Survival Guide",
          text: "A year after his ball game, Mr. Goose got his own episode, title card and all.",
        },
        {
          embed: "https://www.instagram.com/reel/DOWgEBwDtQA/embed/",
          title: "Mr. Goose's School Survival Guide reel",
          caption: "Mr. Goose's School Survival Guide, Sep 8",
          height: 700,
        },
        {
          title: "Everything from September",
          text: `- **Sep 1:** [Move-in day](https://www.instagram.com/p/DOEOjEMDlHN/)
- **Sep 8:** [Mr. Goose's School Survival Guide](https://www.instagram.com/reel/DOWgEBwDtQA/)`,
        },
      ],
    },
    {
      nav: "Looking back",
      heading: "What I took from it",
      blocks: [
        {
          title: "The posts that took off",
          text: `- **845 likes:** KATSEYE move-in week reel
- **634 likes:** spring graduation post
- **364 likes:** fall graduation post
- **360 likes:** UWaterloo Care Kits

*Counted in December 2026.*`,
        },
        {
          text: `- **The moment matters as much as the product.** None of those four were sales. They were about graduating, moving in and getting ready for the term.
- **A good idea is worth bringing back.** The hand-drawn grad banner worked in October, so it came back in May and did even better.
- **A campaign needs one clear look.** By Summer Savings, the logo, the suns and the sunglasses tied every post together.
- **Next time, I'd track more than likes.** Likes show what people enjoyed, not what brought them into the store. I'd want saves, shares and sales next to each campaign.`,
        },
      ],
    },
    {
      nav: "Print and Graphic Work",
      hidden: true,
      blocks: [
        {
          text: "A lot of my best graphic works were here at the store as I pushed myself to try something new with every project, while maintaining the brand requirements. ",
        },
        { image: "", alt: "", caption: "" },
      ],
    },
  ],
});
