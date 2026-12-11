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

   Your previous version is saved next to this file as content.original.js
   ========================================================= */

// Edited with case-study-editor.html: saving there rewrites this file, so comments below this line aren't kept.

caseStudy({
  title: "Rexolve: taking the chasing out of a disability claim",
  description: "Rexolve is a Sunlife companion for people on short-term disability. It shows what's holding up a claim, who owes it, and roughly when money may arrive, and it sends the follow-ups for you. I led a team of three non-designers through research and owned the final design, in 3 days.",
  card: {
    description: "Leading three non-designers to design a short-term disability companion for Sunlife's uXperience Design Jam, in 3 days.",
    image: "images/card-dashboard.png",
    tags: ["UX Research", "Team Leadership", "Design Jam"],
    stamp: false,
  },
  hero: {
    image: "images/hero.png",
    alt: "Rexolve screens: claim dashboard flagging a missing employer form, a voice-guided statement question, and an estimated payment window",
  },
  meta: [
    { label: "Event", value: "Sunlife uXperience Design Jam" },
    { label: "Timeline", value: "3 days (2026)" },
    {
      label: "My role",
      value: `Team lead
Lead product designer
Research lead`,
    },
    {
      label: "Team",
      value: `Me (Mai Nguyen)
Sunsica Sahayanathan
Alice Chen
Don Carlo Nicholas`,
    },
    { label: "Tools", value: "FigJam, Figma, UX Research and Prototyping" },
  ],
  sections: [
    {
      nav: "TL;DR",
      heading: "TL;DR",
      blocks: [
        {
          text: `When a short-term disability claim stalls on "information pending", the person who is the least able-bodied to chase documents becomes the one chasing: their employer, clinic and insurer, without knowing and tracking who is holding things up.

Through surveying and journey mapping the person's experience to recognize where the gap is, then secondary research on how back injuries limit everyday tasks - we turned these insights into 9 design requirements and 4 hard constraints; then translated it to a full working prototype.

The result was a claims tracker that names what's missing and who owes it, a one-tap request that sends the follow-up for Daniel, a voice-guided statement he can do lying down, and an honest payment window.`,
        },
        {
          title: "My Contribution",
          text: "I planned the research, coached my teammates on UX methods, ran the synthesis, merged three concepts into one direction, and designed the final screens and design system.",
        },
        {
          image: "images/team-presentation.jpg",
          alt: "Our team of four presenting at the uXperience Design Jam, with me speaking into the microphone",
          caption: "Me answering questions with my teammates :P Left to right is Alice, Don, me(!), and Sunsica!",
        },
      ],
    },
    {
      nav: "Challenge",
      heading: "Sunlife's challenge to us",
      blocks: [
        {
          title: "The prompt",
          text: "Design a Sunlife solution that **supports people navigating short-term or long-term disability**: understanding their benefits and next steps, coordinating care and support, protecting their financial and emotional well-being, and working towards a sustainable recovery or return to work.",
        },
      ],
    },
    {
      nav: false,
      heading: "Persona & Problem",
      blocks: [
        {
          title: "Meet Daniel",
          text: `Daniel is a 34-year-old warehouse worker and a new dad. A back injury means he **can't lift, stand for long or drive**, so he's filed for **short-term disability**. Money is tight on one income, and the baby is new.

The brief pointed out that many people on claim go back to work before they're ready because of money. A claim that stalls is the kind most likely to push someone back early, so we decided to focus on the wait as our pivotal moment for this persona.`,
        },
        {
          image: "images/persona.jpg",
          alt: "Daniel's persona card: a 34-year-old warehouse worker and new dad on short-term disability, with his quote, a day in his life, his goals and potential risks",
          caption: "Our persona that we chose, provided by Sunlife.",
        },
        {
          title: "Where he's stuck",
          text: "Daniel has sent his own statement. His insurer's portal now says \"information pending\", but it doesn't say what's missing or from whom: his employer, his clinic, or him. So he calls the clinic and HR during office hours, sits on hold, rereads the guide and searches online, which is all physically hard on his back and eats into time with his baby. His quote shows this frustration:",
        },
        {
          image: "images/persona-quote.jpg",
          alt: "\"I did my part. I need to know whose action is holding this up, and when money may arrive.\"",
          decor: [
            { src: "images/decor/leafy-sprig.png", left: 4.92, top: 83.57, width: 7.82, rotate: -3.46 },
            { src: "images/decor/leaf-branch.png", left: 97.57, top: 18.92, width: 5.66, rotate: -155.06 },
          ],
        },
      ],
    },
    {
      nav: false,
      heading: "Initial Journey Map",
      blocks: [
        {
          text: `I chose to do a user journey map to **first illustrate and make assumptions to my teammates what Daniel's tasks and needs are,** and hypothesized where he would face frustration and need our product's assistance/design. This also helped narrow down the particular phase we had to design for since we were short on time.

Our initial journey map maps Daniel's frustration from his injury to how he gets frustrated and gives up on his chase. **Things go wrong after he submits and sees "information pending" with no detail, followed by manual chasing, which leads to frustration.**`,
        },
        {
          image: "images/journey-map.jpg",
          alt: "Daniel's journey map from injury to giving up, with his mood dropping from relief to anxiety, frustration and defeat",
          caption: "The initial journey map from a general knowledge of how claims actually move between the person's employer, his doctor and the insurer. We then made assumptions on where the frustrations would start which is when he submits it.",
        },
      ],
    },
    {
      nav: false,
      heading: "Research",
      blocks: [
        {
          text: "My teammates had never done UX research before, so I set up a plan with a clear question for each method before anyone started. Halfway through, I revised it: our first plan was too broad, and the survey was the only way to test our biggest assumption, that people are asked for the same information again and again.",
        },
        {
          title: "What we did, and why",
          text: `- **Survey of 7 people who had filed a claim in the past.** To find out what really causes delays, how many follow-ups people typically make, and whether they're asked to repeat themselves.
- **Current-state journey map.** To find the exact moment the experience breaks. We mapped Daniel's steps, actions and feelings from injury to giving up, then refined the map once we learned how claims actually move between HR, the doctor and the insurer.
- **Secondary research on back injuries.** To understand what Daniel's body can and can't handle, so the design wouldn't ask him for things he physically can't do.`,
        },
        {
          title: "What the evidence on back pain and low mobility meant for the solution",
          text: `- **Sitting, standing and driving build pain quickly.** Long calls, hold queues and trips cost him physically. → Short steps that save progress, and callbacks instead of hold queues.
- **Pain flares up for days and can be delayed.** A good day isn't his baseline. → No streaks or penalties; reminders that are forgiving on a bad day.
- **Pain and poor sleep feed each other**, and he has a newborn. → One small ask at a time, with Sunlife carrying the follow-up.
- **When to return to work is his clinician's call.** → A guardrail: the app protects his energy from admin only. It gives no treatment or return-to-work advice.`,
        },
        {
          image: "images/research-board.jpg",
          alt: "Our FigJam research board with the prompt, persona notes, survey questions and grouped sticky notes",
          caption: "Our messy research board.",
        },
      ],
    },
    {
      nav: "Insights",
      heading: "What we learned",
      blocks: [
        {
          title: "1. He can't see the state of his claim",
          text: "Daniel's anxiety comes less from waiting than from not knowing. \"Information pending\" doesn't say what is missing or who owes it.",
        },
        {
          title: "2. The person least able to coordinate is the one expected to",
          text: "Following up has become a second job for Daniel, on top of recovery and a newborn, and it's a job built around phone calls, office hours and sitting at a desk.",
        },
        {
          title: "3. Follow-ups mean retelling the same facts",
          text: "**57%** of our survey respondents were asked for information they felt they had already given, and **half of them** gave the same information 3 to 5 times - which feels frustrating.",
        },
        {
          title: "4. Unclear requirements cause the first friction",
          text: "Confusing forms were the top cause of delay in our survey. Daniel and most of our users had to fill that out while also pulling together the three statements (his, employer's and doctor's) without knowing what \"complete\" looks like.",
        },
        {
          title: "5. Every unclear day feels like a financial risk",
          text: "Payment depends on approval, plan terms and the waiting period. With a baby at home, every silent day feels like a risk.",
        },
        {
          title: "6. Trust is fragile",
          text: "People want their medical details protected, real people they can reach, and honesty over polish. Anything that sounds like a promise and then falls through would do more damage than saying nothing.",
        },
      ],
    },
    {
      nav: "How might we",
      heading: "So,",
      blocks: [
        {
          image: "images/how-might-we.png",
          alt: "How might we take the chasing off Daniel: so he knows what is needed of him, from whom, by when, and when money may arrive, in a way that fits his physical capabilities?",
          decor: [
            {
              src: "images/decor/leaf-branch.png",
              left: 3.48,
              top: 16.7,
              width: 7.36,
              rotate: -24.94,
              flip: true,
            },
            { src: "images/decor/grass.png", left: 95.4, top: 82.72, width: 9.2 },
          ],
        },
        {
          title: "Requirements we brainstormed against",
          text: "Before we start ideating and sketching our solutions, we outlined the necessary requirements and constraints:",
        },
        {
          image: "images/constraints.png",
          alt: "Constraints: no more extra tasks for Daniel and his household; no medical diagnosis and details exposed; no promises or hard approval statements; we cannot judge if Daniel is getting that insurance, as it stays between Daniel's case manager and doctor.",
          decor: [
            { src: "images/decor/sprout.png", left: 5.9, top: 89.37, width: 7.8 },
          ],
        },
        {
          image: "images/design-requirements.png",
          alt: "Key design requirements: effort of follow-up, repetition, clear requirements, clarity, completeness at the source, fit with his body, financial predictability, informed trust and sense of control.",
          caption: "Our design requirements, I had to ensure that it is also clear for my teammates so they feel guided on their ideation.",
          decor: [
            { src: "images/decor/grass.png", left: 95.93, top: 92.36, width: 7.32 },
          ],
        },
      ],
    },
    {
      nav: "Ideation",
      heading: "Three concepts, one direction",
      blocks: [
        {
          text: "Each of us sketched a concept on our own, then I compared them against the requirements and merged the strongest parts. With no design background, my teammates came up with ideas I wouldn't have.",
        },
        {
          title: "What I kept from each",
          text: `- **Sunsica: clarity.** One line per party showing who owes what and when, plus a reminder that drafts the follow-up message for Daniel. That became the core of the dashboard.
- **Don: low effort.** Fill out your statement by voice, check it against the other parties' forms, and have Sunlife wait on hold so Daniel's phone rings only when a person picks up. Voice became the statement flow.
- **Alice: money.** Neither other concept dealt with payment. Her estimated payment timeline became the "When money may arrive" screen.`,
        },
        {
          title: "What I cut, and why",
          text: `- **A full calendar view.** One more thing to manage, for a tired new dad who only really cares about seeing where things stand.
- **Sunlife waiting on hold for him.** Daniel would love it, but it depends on Sunlife's call centre, not just the app, so it's a later phase.`,
        },
        {
          images: [
            {
              src: "images/sketch-sunsica.jpg",
              alt: "Sunsica's sketches: a due-date line per party, file status tabs, a reminder button, a follow-up log and an on-call case manager",
            },
            {
              src: "images/sketch-don.jpg",
              alt: "Don's sketches: voice input filling three forms, lock-screen status, a privacy receipt, a daily recap and Sunlife waiting on hold",
            },
            {
              src: "images/sketch-alice.jpg",
              alt: "Alice's sketches: a payment calendar, a required-documents flow, scan-to-autofill and large buttons",
            },
          ],
          caption: "Sunsica's, Don's and Alice's concepts. I merged them against the 9 requirements.",
        },
      ],
    },
    {
      nav: "Solution",
      heading: "Rexolve",
      accent: "bright",
      blocks: [
        {
          text: "Rexolve takes the chasing out of Daniel's hands. Each feature below comes from a research finding.",
        },
        {
          title: "1. A dashboard that names what's missing, and who owes it",
          text: "*Findings 1 and 4.* Instead of \"information pending\", Daniel sees plain words: \"Your employer's form is missing. Your insurer needs your job description and duties. We can ask your employer for you.\" A checklist tracks each piece (his statement, the clinic note, the job duties form, insurer review, decision) with the date it was sent or is due.",
        },
        {
          images: [
            {
              src: "images/dash-empty.png",
              alt: "Dashboard with no claim yet, offering voice support or talking to support",
            },
            {
              src: "images/card-dashboard.png",
              alt: "Dashboard flagging that the employer's form is missing, with a Request employer's statement button",
            },
          ],
          imageWidth: 259,
          caption: "From \"start your claim\" to \"here's exactly what's missing\", with one clear next step.",
        },
        {
          title: "2. One tap to request, and Sunlife follows up",
          text: "*Findings 2 and 3.* Daniel sends a pre-written request to his employer in one tap, then the app tracks who has responded. Each party sees only what's still needed. His employer never sees anything medical.",
        },
        {
          images: [
            {
              src: "images/request-employer.png",
              alt: "Ready to send this request? Pre-written message to the employer",
            },
            {
              src: "images/follow-up.png",
              alt: "Outstanding to follow up: clinic received, employer pending",
            },
          ],
          imageWidth: 259,
          caption: "The follow-up becomes Rexolve's job instead of Daniel's.",
        },
        {
          title: "3. A statement he can give lying down",
          text: "*Findings 2 and 4, and the back pain research.* Four short spoken questions replace a long form: when symptoms started, which parts of his job he can't do, other income, and when he expects to return. Progress saves automatically. Before he submits, the summary flags anything unclear, like a missing date, so it doesn't bounce back weeks later.",
        },
        {
          images: [
            {
              src: "images/privacy.png",
              alt: "Privacy comes first disclaimer: only you and your insurer can see your health details",
            },
            {
              src: "images/voice-question.png",
              alt: "Question 2: Which parts of your job can't you do right now? with a listening indicator",
            },
            {
              src: "images/summary-flag.png",
              alt: "Summary screen flagging a missing symptom start date to re-record",
            },
          ],
          imageWidth: 259,
          caption: "Privacy promise first, then one question per screen, then a check before submitting.",
        },
        {
          title: "4. An honest money window",
          text: "*Finding 5.* \"When money may arrive: between Oct 28 and Nov 5\", labelled as an estimate based on the standard review, not a set date. It gives Daniel something to plan around without promising an outcome.",
        },
        {
          image: "images/money.png",
          alt: "When money may arrive: estimated window between Oct 28 and Nov 5, with the claim checklist below",
          imageWidth: 259,
          caption: "An estimated window, and what it depends on, instead of silence.",
        },
      ],
    },
    {
      nav: "Design process",
      heading: "From sketches to screens",
      blocks: [
        {
          text: `1. **Solo sketches:** each teammate explored a concept.
2. **Prioritize as a team:** we sorted features into must-haves, nice-to-haves and optional, against the 9 requirements.
3. **User flows:** three flows, submitting a statement, tracking a claim and contacting the employer, mapped in FigJam.
4. **Design system:** I built type, spacing, cards, status labels and buttons as components, so the team could assemble screens quickly.
5. **Critique:** teammates commented on the flows, and I changed the design in response (below).`,
        },
        {
          title: "Changes from team critique",
          text: `- **"The check-in tomorrow morning is unrealistic."** Promising a time is exactly the kind of commitment we'd ruled out. Status copy now says what's happening ("We're following up with your employer") without promising when.
- **"This is very fat-fingerable, and it assumes he's able or comfortable to speak."** Voice is the easy path, not the only one: each question also has a text field, so Daniel can type when talking isn't comfortable.`,
        },
      ],
    },
    {
      nav: "Next steps",
      heading: "What I'd do next",
      blocks: [
        {
          text: "We had 3 days, so Rexolve hasn't been tested with real claimants yet. Here's how I'd measure it, using Google's HEART framework:",
        },
        {
          text: `- **Task success:** can people say what's missing, who owes it, and roughly when money may arrive, within 10 seconds of opening the dashboard?
- **Effort:** how many calls or emails a claimant makes to their employer, clinic or insurer, compared with today. Our survey gives the starting point.
- **Repetition:** how often a claimant is asked again for something they've already given.
- **Adoption:** how many claimants who start the voice statement finish it.
- **Happiness:** a short confidence check, "I know what happens next", after each status change.`,
        },
        {
          text: "I'd also test with people who have mobility limits, check the voice flow against accessibility guidelines, and work through with Sunlife what an employer is legally allowed to see about a missing form.",
        },
      ],
    },
    {
      nav: "Reflection",
      heading: "Reflection",
      blocks: [
        {
          text: "This was the fastest design challenge I've done, and the first time I led a team filled with non-designers so things felt new. Some of my lessons are:",
        },
        {
          title: "Non-designers see what designers miss",
          text: "My teammates brought knowledge I didn't have, about privacy rules, how claims really move between HR and doctors, and what a back injury does to a normal day. Some of our most important requirements came from them and they helped speed up the research process.",
        },
        {
          title: "Leading means designing for your team too",
          text: "As the only designer, I closed the knowledge gap with prep work: a research plan with a reason for each step, a survey script, and short explanations of methods like affinity mapping. That let everyone contribute to research and ideation, instead of waiting for me.",
        },
        {
          title: "Honest beats reassuring",
          text: "My biggest lesson is about tone. It's tempting to comfort someone who's stressed, but promising what Sunlife can't guarantee would break the trust the whole product depends on. Being clear about what we know and don't know turned out to be the most reassuring thing we could offer.",
        },
        {
          images: [
            {
              src: "images/team-event.jpg",
              alt: "Our team of four standing in front of the uXperience Design Jam banner",
            },
            {
              src: "images/team-collaboration.jpg",
              alt: "My teammates and me working on laptops around a table during the design jam",
            },
          ],
          caption: "More moments from the event.",
        },
      ],
    },
  ],
});
