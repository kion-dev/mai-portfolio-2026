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
  title: "Nourish",
  // Full description, shown at the top of the case study page
  description:
    "Finding a restaurant you can trust, with less effort and no fear. Nourish is an allergen-friendly restaurant app for people with food allergies and dietary restrictions. It began as Epice, a team class project with swipe-to-match restaurant discovery. I came back to it alone, talked to the people it was meant for, and rebuilt it around safety instead of social discovery.",

  // The card on the home page. The title comes from above unless you add title: here.
  // images: ["screen-1.png", "screen-2.png"] = 1–3 screens shown small on the dotted card ("image" for one); none = dots only; leave both out to use the hero image.
  card: {
    // Short description for the card ("" = use the full description above)
    description: "Redesigning food discovery for inclusivity and safety.",
    // Screens shown small on the card's dotted backdrop (1–3)
    images: ["nourish-search.png", "nourish-allergies.png"],
    tags: ["UX Process", "Visual Design"],

    // The rubber stamp on the cover. Leave it out for the house stamp,
    // or change only what you need — the rest comes from js/stamp.js.
    stamp: {
      logo: "", // e.g. "logo.png" in this folder; "" = house logo
      top: "Classwork", // text along the top
      bottom: "2025", // text along the bottom
    },
  },

  // Big image at the top. "" = empty placeholder.
  hero: {
    image: "hero.png",
    alt: "Nourish final screens: Discover, restaurant details, food diary and search",
  },

  meta: [
    { label: "Project Type", value: "Classwork, GBDA 306: Ethics and Values in Design" },
    { label: "Timeline", value: "Original Epice: April 2023, team of 5\n\nRedesign: March 2025, 3 weeks, solo" },
    { label: "Role", value: "Sole designer: UX designer, UX researcher, visual designer" },
    { label: "Tools and Skills", value: "Figma, surveys, interviews, value-sensitive design, playtesting" },
  ],

  sections: [
    {
      nav: "The short version",
      blocks: [
        {
          text: `- **Problem:** Epice was meant for diners with allergies, but it was cluttered, hard to read, and built on assumptions. It did not know if it was an allergy tool or just another restaurant finder.
- **What I did:** Ran a stakeholder analysis, surveyed 7 people, interviewed a UX designer, and turned the values I found into 27 design requirements.
- **What changed:** A visual allergy setup, a private food diary, safety alerts with an emergency line, and a high-contrast teal system with a mascot, Nour.`,
        },
      ],
    },

    {
      nav: "The problem",
      heading: "The problem",
      blocks: [
        {
          title: "Eating out is a gamble",
          text: `More than 3 million Canadians live with food allergy, and 1 in 2 households is affected ([Food Allergy Canada](https://foodallergycanada.ca/wp-content/uploads/Food-Allergy-Facts.pdf)). In a 2021 survey of 10,009 Canadians, only 27.7% of people with an allergy or intolerance believed menus label allergens properly, and 46% had reacted to food at a restaurant at least once ([Dalhousie Agri-Food Analytics Lab](https://cdn.dal.ca/content/dam/dalhousie/pdf/sites/agri-food/Dal%20Report%20Allergies%20EN%20%28Oct%2020%202021%29.pdf)).

Restaurants are also where the stakes are highest. In the US, nearly half of reported fatal food allergy reactions over a 13-year period came from restaurant or food service food ([CDC, 2017](https://www.cdc.gov/mmwr/volumes/66/wr/mm6615a2.htm)).

The tools people use to pick restaurants, like Google Maps and Yelp, rarely list allergens or keep menus current. So diners with restrictions do the checking themselves, and still do not fully trust what they find.

**How might we help someone with dietary restrictions find a restaurant they can trust, with the least effort and no fear?**`,
        },
        {
          title: "Where Epice went wrong",
          text: `Epice was built to answer that question. Looking back two years later, it did not.

1. **Way too much information.** Onboarding was a wall of text, checkboxes and buttons before users got any value.
2. **A wild goose chase.** Discovery had so many filters that reaching a safe restaurant took too long.
3. **"I can't read…"** Poor colour and text contrast made screens hard to read, for the very people who most need clarity.
4. **Research by assumption.** We relied on secondary papers and never spoke to people with allergies. Our persona, Cameron, was built around social media and "Instagrammability", not safety.`,
        },
        {
          image: "epice-screens.png",
          alt: "Epice (2023): pink screens with a long filter form, checkbox diet list, yes/no allergy prompt, swipe card and saved restaurants",
          caption: "Epice, the 2023 version. Allergies were one dropdown among many filters, and the diet list was a column of small checkboxes.",
        },
        {
          text: `The app failed the users it was built for. That last point mattered most to me: an app designed for a specific group that never consults that group is guessing with their health.`,
        },
      ],
    },

    {
      nav: "Research",
      heading: "Research",
      blocks: [
        {
          text: `This time I started with people, not papers. I mapped who the app affects, guessed what each group values, then tested those guesses.`,
        },
        {
          title: "Where we started: the 2023 team research",
          text: `In 2023, my team built Epice on a literature review of academic and industry sources. It surfaced four barriers to deciding where to eat:

1. **Decision fatigue.** Too many food options lead to cognitive overload and frustration.
2. **Limited existing resources.** Google Maps and Yelp do not reliably list allergens, ingredients, or even current menus.
3. **Unreliable information.** Menus are often outdated, missing prices, or silent on allergens.
4. **A social and emotional layer.** Many people discover food through social media, but posts are inconsistent. Dining out is social, and being excluded from safe options creates tension.

Those barriers were right, but we never checked them with the people living them. In 2025 I went back and did.`,
        },
        {
          title: "What I did in 2025",
          text: `- **Stakeholder analysis:** 7 direct and 6 indirect groups, to learn who is affected and what they might gain or lose.
- **Survey:** 7 people who eat out often, many with allergies or close to someone who has them, on how groups choose restaurants and what they trust.
- **Interview and app walkthrough:** 1 professional UX designer who eats out 5 to 6 times a week, for expert critique and eating-out habits.
- **Secondary research:** [Begen et al., 2017](https://doi.org/10.1111/cea.13072) plus 9 public health studies and industry reports, on how diners with allergies cope today.`,
        },
      ],
    },

    {
      nav: "Secondary research",
      heading: "What the evidence says",
      blocks: [
        {
          text: `Before talking to anyone, I reviewed public health studies and industry reports to check that the problem was real and to see where design could help. Each finding shaped a feature.`,
        },
        {
          title: "Staff knowledge is unreliable",
          text: `Fewer than half of US restaurant managers (44%), cooks (41%) and servers (33%) reported any food allergy training ([CDC, 2017](https://www.cdc.gov/mmwr/volumes/66/wr/mm6615a2.htm)). In a UK study, only 56% of staff could name three allergens, yet confidence was high ([Bailey et al., 2011](https://pubmed.ncbi.nlm.nih.gov/21488998)).

**For Nourish:** users cannot rely on asking a server. Nourish shows verification shields and community safety ratings, plus the restaurant's phone number to call ahead.`,
        },
        {
          title: "Telling staff is not enough",
          text: `33% of Canadians with food allergy have had a severe reaction while dining out, and 78% of those happened even though the restaurant knew ([Food Allergy Canada data, via Castanet](https://www.castanetkamloops.net/news/Writers-Bloc/524201/How-allergy-friendly-restaurants-are-cashing-in)).

**For Nourish:** location-aware alerts and a one-tap emergency line, for when prevention fails.`,
        },
        {
          title: "Fear shrinks people's world",
          text: `64% of UK 16 to 24 year olds with allergies avoided eating out in the past six months. Those who do eat out mostly return to the same places or research menus first ([FSA, 2018](https://www.djsresearch.co.uk/FoodMarketResearchInsightsAndFindings/article/Fear-caused-by-food-allergies-stopping-young-people-from-eating-out-survey-reveals-04238)).

**For Nourish:** discovery has to make new places feel safe to try, not just list them.`,
        },
        {
          title: "Safety beats price",
          text: `80% of Canadians with food allergy say a restaurant's allergen policies influence where they eat. Only 39% name cost as a barrier, compared with 65% of other diners ([Food Allergy Canada, 2024](https://foodallergycanada.ca/allergy-awareness-is-a-win-for-restaurants-safety-confidence-drive-dining-choices-for-80-of-canadians-with-food-allergies)).

**For Nourish:** restaurant cards lead with a safety score ("98% rated safe"), with price second.`,
        },
        {
          title: "One diner decides for the group",
          text: `44% of people without allergies also factor allergies into where they eat with others ([Food Allergy Canada, 2024](https://foodallergycanada.ca/wp-content/uploads/Recipe-for-Success-Consumer-Experience-Report.pdf)).

**For Nourish:** Cameron's goal is to never be the reason the group cannot go somewhere.`,
        },
        {
          title: "Too many options backfire when choices are hard",
          text: `A meta-analysis of 99 observations found choice overload grows with task difficulty, set complexity and uncertain preferences ([Chernev et al., 2015](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual)). Picking a safe restaurant hits all three.

**For Nourish:** results are pre-filtered by the user's profile, and one card shows at a time.`,
        },
        {
          title: "People trust written symbols",
          text: `More than 7 in 10 UK adults with food hypersensitivity rely on menus to decide and like to see allergen symbols on them ([Food Standards Agency](https://science.food.gov.uk/article/142308-allergen-information-for-non-prepacked-foods-consumer-experiences-behaviours-and-attitudes)).

**For Nourish:** icon tiles in onboarding and diet badges on every restaurant.`,
        },
        {
          title: "The emotional load is real",
          text: `Adults with food allergy describe anxiety, fear and a loss of spontaneity from constant vigilance ([Roleston et al., 2025](https://www.hcplive.com/view/anxiety-social-struggles-coping-strategies-adults-food-allergies)).

**For Nourish:** a calm, friendly tone through Nour, instead of clinical warnings.`,
        },
        {
          title: "Existing tools fall short",
          text: `- **Google Maps, Yelp:** huge coverage, reviews and hours, but no reliable allergen data and menus often out of date.
- **[Spokin](https://apps.apple.com/us/app/spokin-manage-food-allergies/id1201909035):** restaurant reviews from people with the same allergies, but reviewers note limited coverage outside North America and few options beyond allergies ([AppsHunter](https://appshunter.io/ios/topics/iavoid-food-allergy)).
- **[AllergyEats](https://marlvel.ai/apps/allergyeats):** a crowdsourced allergy-friendly restaurant guide, but US-focused, and reviewers report outdated listings ([AppsHunter](https://appshunter.io/ios/topics/food-allergy-app-restaurant)).
- **[Fig](https://ntro.it.com/best-app-for-people-with-dietary-restrictions):** broad diet profiles, from low-FODMAP to allergen-free, but built for grocery scanning, with restaurant info only for paid users.

No tool combined allergies and diets, restaurant safety signals, and a private reaction log in one place. That gap is where Nourish sits.`,
        },
      ],
    },

    {
      nav: "Key insight",
      heading: "What people told me",
      blocks: [
        {
          title: "Primary research findings",
          text: `1. **I had the values wrong.** I guessed my peers valued collaboration, innovation and critique. They rated **self-expression, well-being and happiness** highest. The UX designer added **accessibility and efficiency**.
2. **Trust is split.** Participants were divided on whether restaurants report allergens accurately, but said they would trust an app built to surface that information.
3. **Groups decide together.** People mostly eat out in groups, choose by majority vote, and weigh price, location and food quality first.
4. **Typing out allergies is a slog.** Most people react to more than one of the 14 common allergens, so long typed profiles get abandoned.
5. **Tracking matters.** Keeping a food log is a known coping strategy, useful for doctor visits and for remembering safe favourites.`,
        },
        {
          title: "The key insight",
          text: `People with restrictions are not looking for social validation. They want to try new places without being scared that a meal will make them sick. That meant Nourish had to set up a person's needs once, then quietly work around them every time after.`,
        },
        {
          title: "Revising Cameron",
          text: `Cameron, our persona, is a vegetarian with celiac disease. The old Cameron cared about social media and photogenic restaurants. The new Cameron wants safe, affordable places to eat with friends, without being the reason the group cannot go somewhere.

- **Needs:** safe, affordable, inclusive restaurant options
- **Pain points:** too many unclear choices; no reliable allergen information
- **Goal:** enjoy dining out with friends without being excluded`,
        },
        {
          title: "What Cameron tells us to build",
          text: `- Simplify onboarding → aim to halve the allergy profile steps → less decision fatigue
- Clear allergen-safe labelling → icons and verified safety info → inclusivity
- Accessibility → high contrast and screen reader support → equal access
- Personalized recommendations → only safe, relevant restaurants → less overload
- Food diary and journaling → self-expression without forced social features`,
        },
        {
          title: "Journey to the Feast",
          text: `Cameron's journey map showed the worst frustration in the **discovery** and **decision** phases, where the group debates options and Cameron has to check each one. Epice touched on discovery too, but the redesign makes it the core of the app. That shift is what turns Nourish into a tool for people with dietary needs, rather than another general food finder.`,
        },
      ],
    },

    {
      nav: "Values",
      heading: "From values to requirements",
      blocks: [
        {
          text: `I used value-sensitive design to turn what people told me into something I could build. Each value became design objectives, and each objective became concrete requirements: 27 in total, from a 3-step questionnaire to a high-contrast mode.`,
        },
        {
          title: "Who Nourish affects",
          text: `I like to think of the stakeholders as the ingredients in a good fried rice: each one changes the dish.

- **People with allergies and dietary restrictions:** direct, primary users
- **Other UX designers:** direct and indirect
- **My professor and TAs:** direct, for the class
- **Friends and family who follow users' recommendations:** indirect

Across these groups, four values kept coming up: usability and accessibility, education and knowledge, trust, and support and inclusivity. Without hearing from stakeholders, Epice would have stayed built on assumptions, leaving ethical gaps in an app aimed at the very people it never asked.`,
        },
        {
          title: "Testing my guesses",
          text: `- **People who eat out (survey):** I guessed collaboration, innovation and constructive criticism. Research found self-expression, well-being and happiness.
- **Professional UX designer (interview):** I guessed expertise, knowledge and objectivity. Research found well-being, accessibility and efficiency.

Some values pulled against each other. Rather than pick a winner, I wrote a design rule for each tension.`,
        },
        {
          image: "value-tensions.png",
          alt: "Three value tensions, each settled by one design rule: alerts you control, a private food diary, and showing unverified matches with a flag",
          caption: "Read left to right: each rule in the middle keeps both values on either side in play.",
        },
        {
          image: "value-map-peers.png",
          alt: "Value map for people who eat out: happiness, self-expression, well-being",
          caption: "Values, objectives and requirements for people who eat out.",
        },
        {
          image: "value-map-designer.png",
          alt: "Value map for the UX designer: accessibility, efficiency, well-being",
          caption: "Values, objectives and requirements from the UX designer.",
        },
      ],
    },

    {
      nav: "Design process",
      heading: "Design process: from Epice to hi-fi",
      blocks: [
        {
          text: `1. **Lo-fi sketches:** reimagined onboarding and the allergy profile setup.
2. **Wireframes:** prototyped the new "safe choice" flows in grayscale, testing structure before style. Icon tiles replaced Epice's checkbox lists, the questionnaire gained a progress bar, and discover became a single-card deck with skip, save and like.
3. **Mid-fi:** added the diary and journaling, and simplified navigation to four tabs.
4. **Hi-fi:** rebuilt the visual system in teal and black, and introduced Nour.

Every step tied back to a goal: fewer choices per screen for decision fatigue, verified allergen icons for inclusivity, and a high-contrast palette for accessibility.`,
        },
        {
          image: "wireframes.png",
          alt: "Grayscale wireframes: icon-tile questionnaire, discover card deck, cuisine search and loading screen",
          caption: "Wireframes: structure before style.",
        },
      ],
    },

    {
      nav: "Solution",
      heading: "Key design decisions",
      accent: "bright",
      blocks: [
        {
          text: `Each decision below traces back to a value from research. I also learned to say no: with 27 requirements on the table, I kept the ones that served safety and cut the rest.`,
        },
        {
          title: "1. A visual allergy setup, done once",
          text: `**Why:** typed allergy profiles were the most tiring part of Epice, and people need to fill them in only once.

**What I did:** the questionnaire is three short steps with large icon tiles: 9 allergens (peanuts, gluten, dairy, shellfish, fish, egg, tree nuts, red meat, corn), then 9 diets (vegan, vegetarian, pescatarian, keto, paleo, low-FODMAP, halal, kosher, low-sodium). A progress bar shows how far along you are, "maybe later" lets you skip, and "Can't find your accommodation? Request here" catches what the tiles miss. My target was half the steps of the old checkbox form. The last two screens explain that Nourish keeps learning from the places you like and save.`,
        },
        {
          images: [
            { src: "epice-profile.png", alt: "Before: Epice edit profile screen with a checkbox list of diets" },
            { src: "nourish-allergies.png", alt: "After: Nourish allergy questionnaire with large icon tiles" },
          ],
          caption: "Before: Epice buried diets in a checkbox list on the profile page. After: large icon tiles, one tap each.",
        },
        {
          image: "onboarding.png",
          alt: "Nourish onboarding: Nour's welcome, allergy and diet tiles, personalization screens and a safety alert",
          caption: "The full onboarding flow, introduced by Nour.",
        },
        {
          title: "2. Safety alerts that respect attention",
          text: `**Why:** my peers wanted the app to feel fun. Constant pop-ups would kill that, but missing a warning could hurt someone. This was the biggest value tension in the project.

**What I did:** alerts fire only when you are at a restaurant that may conflict with your profile, and you choose how many you get: Minimal, Standard or Comprehensive. The alert speaks as Nour, in plain words, with a crisis line (9-1-1) at the top. An emergency contact list sits one tap away.`,
        },
        {
          image: "safety-alert.png",
          alt: "Lock-screen safety alert from Nour with a 9-1-1 crisis line, next to the splash screen",
          caption: "Nour's safety alert on the lock screen, with the crisis line first.",
        },
        {
          title: "3. Search that already knows your needs",
          text: `**Why:** discovery was where users got stuck. Every extra filter was a step between them and a safe meal.

**What I did:** search opens with a casual prompt, "What ya craving today?", recent searches and cuisine cards. Results are already filtered by your profile, so you never set the same filters twice. A shield marks restaurants verified as allergen-friendly or "trusted by the community". A great match that is not verified still appears, with a subtle flag, so taste and safety both stay visible.`,
        },
        {
          images: [
            { src: "epice-filters.png", alt: "Before: Epice filters screen with sliders and dropdowns" },
            { src: "nourish-search.png", alt: "After: Nourish search with recent searches and cuisine cards" },
          ],
          caption: "Before: Epice asked for price, distance, diet, allergens, cuisine and dining style on every search. After: search starts from what you crave, and the Discover card (top of the page) leads with \"98% rated safe\" and a diet badge.",
        },
        {
          title: "4. A private food diary",
          text: `**Why:** logging meals is how people with allergies track reactions and prepare for doctor visits. Epice had planned public profiles, which clashed with something this personal.

**What I did:** the diary logs date and time, reaction, symptoms and notes, and lists past meals by week. It is private by default, with an option to share with a doctor or a close friend. I dropped the social features entirely.`,
        },
        {
          image: "diary.png",
          alt: "Food diary: past meals by week and the Log a Meal sheet",
          caption: "The food diary and the Log a Meal sheet.",
        },
        {
          title: "5. A brand built on trust: teal, black, and Nour",
          text: `**Why:** the UX designer flagged Epice's palette and accessibility as weak points. A safety app also needs to feel calm, not clinical.

**What I did:** I renamed the app Nourish and rebuilt the visual system in high-contrast teal and black. Teal comes from food allergy awareness campaigns such as FARE's #TealTakeover. Nour, a smiling bowl hugging itself, gives warnings and onboarding a friendly voice, nourishing the user. Navigation shrank to four tabs: Home, Food Diary, Search and Settings.`,
        },
        {
          image: "nour-splash.png",
          alt: "Nour, the Nourish mascot: a smiling teal bowl hugging itself",
          caption: "Nour, the Nourish mascot.",
        },
      ],
    },

    {
      nav: "Testing",
      heading: "Testing and iteration",
      blocks: [
        {
          text: `I playtested the redesign with 5 people, 2 of whom have dietary restrictions, and brought it back to the same UX designer for a heuristic review. I watched how fast people finished onboarding, whether they recognized the safety labels, and how quickly they reached a useful result.`,
        },
        {
          title: "What I heard → what I changed",
          text: `- **"The simpler flow worked, but the visuals felt flat."** → Stronger type hierarchy, bolder graphics, and Nour added as a guide.
- **UX designer: strong flows, but accessibility still needed work.** → Raised colour contrast and designed for screen reader support.`,
        },
      ],
    },

    {
      nav: "Impact",
      heading: "Outcome and reflection",
      blocks: [
        {
          text: `Nourish now does one job clearly: help people with restrictions eat out safely. Testers described it as safer, clearer and easier to use than Epice. This was a class project, so I have no launch metrics. If it shipped, I would track time to finish setup, time from opening the app to saving a restaurant, and how often safety alerts are dismissed versus acted on.`,
        },
        {
          title: "What I learned",
          text: `- **Ethical design is good UX.** Putting the primary users first made the app clearer for everyone.
- **Assumptions are not research.** My own guesses about stakeholder values were wrong, and asking people changed the whole direction.
- **Not everything belongs in the app.** Picking a purpose and cutting features did more than adding them.`,
        },
        {
          title: "What is still open",
          text: `The hardest part was keeping discovery fun while putting safety first. Of all the values, happiness is the one I served least. Next, I would test with people who have severe allergies, run a larger study on whether "trusted by the community" ratings earn real trust, and get a professional accessibility audit.`,
        },
      ],
    },

    {
      nav: "Sources",
      heading: "Sources",
      blocks: [
        {
          text: `- [Food Allergy Canada, Food Allergy Facts](https://foodallergycanada.ca/wp-content/uploads/Food-Allergy-Facts.pdf)
- [Food Allergy Canada, Recipe for Success report (2024)](https://foodallergycanada.ca/wp-content/uploads/Recipe-for-Success-Consumer-Experience-Report.pdf)
- [Dalhousie Agri-Food Analytics Lab, Food Allergies and Intolerances (2021)](https://cdn.dal.ca/content/dam/dalhousie/pdf/sites/agri-food/Dal%20Report%20Allergies%20EN%20%28Oct%2020%202021%29.pdf)
- [CDC MMWR, Restaurant Food Allergy Practices (2017)](https://www.cdc.gov/mmwr/volumes/66/wr/mm6615a2.htm)
- [Bailey et al., Restaurant staff's knowledge of anaphylaxis (2011)](https://pubmed.ncbi.nlm.nih.gov/21488998)
- [Food Standards Agency, Young people and food allergies (2018)](https://www.food.gov.uk/print/pdf/node/1222)
- [Food Standards Agency, Allergen information for non-prepacked foods](https://science.food.gov.uk/article/142308-allergen-information-for-non-prepacked-foods-consumer-experiences-behaviours-and-attitudes)
- [Chernev, Böckenholt & Goodman, Choice overload meta-analysis (2015)](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual)
- [Roleston et al., adults with food allergy (2025), via HCPLive](https://www.hcplive.com/view/anxiety-social-struggles-coping-strategies-adults-food-allergies)
- [Begen et al., Clinical & Experimental Allergy (2017)](https://doi.org/10.1111/cea.13072)`,
        },
      ],
    },
  ],
});
