/**
 * Per-post overrides over the dashboard (K-215; the founder's decision of 27 Nov 2026: the sprint-1 guide edits go
 * through code, not admin.kheelona.com, whose Website tab cannot save `lead`, `answer` or `photo` today).
 *
 * They live with the redesign, not in src/content/en-IN: only the redesign's story pages read them, and they link the
 * redesign-only guide pages, which are not routes of src/content/en-IN/routes.ts.
 *
 * tools/generate-stories.mjs applies them over the dashboard's published posts (the API on a production build, the
 * committed snapshot otherwise), before the journal gate, so the result passes the same checks:
 *   - `fields`: these post fields replace the dashboard's (`updated`: the later of the two dates wins).
 *   - `insert`: dashboard-shaped body nodes, placed `after` or `before` the ONE top-level block whose text is exactly
 *     the anchor. No such block, or two → the build fails. Every inserted text already in the post → skipped with a
 *     warning (the dashboard caught up: remove the entry); only some of them → the build fails.
 *   - `head`: the head image from the repo (WebP on the page, `<image>-640.webp` for phones when present; `card` is the
 *     share image, `cardSize` its pixels), instead of the post's `photo` or uploaded cover. Also the post's card image.
 * While an entry is here, dashboard edits to its fields and inserts do not show on the site. To hand a post back to
 * the dashboard, delete its entry (or this file); nothing else depends on it.
 *
 * NO IMPORTS, AND NOTHING BUT ERASABLE TYPESCRIPT: the generator imports this file with Node's type stripping.
 */

interface Mark {
  readonly type: "link";
  readonly attrs: { readonly href: string };
}
interface Bold {
  readonly type: "bold";
}
interface Text {
  readonly type: "text";
  readonly text: string;
  readonly marks?: readonly (Mark | Bold)[];
}
interface Block {
  readonly type: "paragraph" | "heading";
  readonly attrs?: { readonly level: 2 | 3 };
  readonly content: readonly Text[];
}
/** A plain bulleted list as the dashboard saves one: no attrs, exactly one paragraph per item. */
interface List {
  readonly type: "bulletList";
  readonly content: readonly { readonly type: "listItem"; readonly content: readonly [Block] }[];
}
export interface StoryOverride {
  readonly fields?: Readonly<Record<string, unknown>>;
  readonly insert?: readonly (({ readonly after: string; readonly before?: never } | { readonly before: string; readonly after?: never }) & { readonly nodes: readonly (Block | List)[] })[];
  readonly head?: { readonly image: string; readonly alt: string; readonly card: string; readonly cardSize: readonly [number, number] };
}

const p = (...content: readonly Text[]): Block => ({ type: "paragraph", content });
const h2 = (text: string): Block => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });
const t = (text: string): Text => ({ type: "text", text });
const a = (text: string, href: string): Text => ({ type: "text", text, marks: [{ type: "link", attrs: { href } }] });
/** Bold words, as the dashboard saves a list item's lead-in: its punctuation inside the bold, the next text starting with a space. */
const b = (text: string): Text => ({ type: "text", text, marks: [{ type: "bold" }] });
const ul = (...items: readonly Block[]): List => ({ type: "bulletList", content: items.map((item) => ({ type: "listItem" as const, content: [item] as const })) });

export const storyOverrides: Readonly<Record<string, StoryOverride>> = {
  "screen-free-does-not-mean-silent": {
    fields: {
      lead: "Which screen-free toys suit a child aged 3+, type by type, and how to choose the ones that fill a home with talk.",
      answer: {
        question: "What are screen-free toys for children aged 3+?",
        text: "Screen-free toys are toys with no display. For a child aged 3+, that means blocks, puzzles, crayons and dough, pretend-play sets, picture books, puppets, board games, and audio or talking toys. The best ones give your child something to do or say. A simple test: will this toy wait for my child, or perform at them?",
      },
      updated: "2026-12-24",
    },
    /* K-241 (sprint-3 day-one link, 00-index.md "Day-one link plan"; the plan's new sentence, as its own paragraph); K-246 (sprint-4 day-one link, same plan, S4-A row 7). */
    insert: [
      { after: "Choose something your child can do, build or say, rather than watch: a box of blocks, a puppet, a book you’ll read together, crayons with a roll of paper. Then play with it together, the first time at least.", nodes: [p(t("For a longer list, read "), a("Screen-free gift ideas for 4 and 5 year olds in India", "/screen-free-gifts-for-4-and-5-year-olds"), t("."))] },
      { after: "Both are screen-free. Choose by what you want more of at home: listening, or talking.", nodes: [p(t("Buying a story box or a story toy? Read "), a("A bedtime story toy for kids in India: six things to check before you buy", "/bedtime-story-toy-for-kids"), t("."))] },
    ],
    head: {
      image: "/assets/img/stories/covers/screen-free-does-not-mean-silent.webp",
      alt: "Khelu by Kheelona, a plush rabbit, beside toy blocks, a crayon and two speech bubbles, with the words \"Screen-free does not mean silent\".",
      card: "/og/screen-free-does-not-mean-silent.jpg",
      cardSize: [1200, 675],
    },
  },

  "the-gentle-way-off-the-phone": {
    fields: {
      title: "How to reduce screen time for kids: a 7-day plan",
      metaTitle: "How to reduce screen time for kids: a 7-day plan · Kheelona",
      accent: null,
      description: "How to reduce screen time for kids aged 3+: a gentle 7-day plan, what to give instead of a phone, and the 3-6-9-12 rule explained.",
      author: "Apoorva Sahu",
      sources: [
        {
          label: "Indian Academy of Pediatrics, “Guidelines on Screen Time and Digital Wellness in Infants, Children and Adolescents”, Indian Pediatrics, 2022, pp. 239–240.",
          url: "https://www.indianpediatrics.net/mar2022/235.pdf",
        },
        {
          label: "American Academy of Pediatrics, Council on Communications and Media, “Media and Young Minds”, Pediatrics, 2016, Recommendations: Families.",
          url: "https://doi.org/10.1542/peds.2016-2591",
        },
        { label: "Serge Tisseron, “Les balises 3-6-9-12+” (in French).", url: "https://www.3-6-9-12.org/les-balises-3-6-9-12/" },
      ],
      updated: "2026-12-24",
    },
    insert: [
      {
        before: "Days 1 and 2: notice when the phone comes out",
        nodes: [
          h2("What is the 3-6-9-12 rule for screen time?"),
          p(t("It is a set of age markers from the French psychiatrist Serge Tisseron, first published in 2008: no screens before 3, no games console of their own before 6, no internet before 9, and no internet alone before 12.[^3] It says what to introduce and when, not how many minutes a day, so it sits beside the limits above.")),
          p(t("For a child aged 3+, it comes to this: limit screens, share them and talk about what you watched; let a personal console wait until 6; let the internet wait until 9, and then with an adult alongside.[^3]")),
          p(t("One difference to know. India's paediatricians draw the first line at 2, not 3: the Indian Academy of Pediatrics says children below 2 should not be exposed to any type of screen.[^1]")),
        ],
      },
      {
        after: "For the slots where your hands are full, Kheelu is one screen-free option. It is a plush toy for ages 3 to 7 that answers your child, then asks a question back, and you can read every conversation in the parent app. It is not a toy for children under 3. If your child is 3, keep a grown-up nearby while they play.",
        nodes: [
          h2("How do I detox my child from screen time?"),
          p(t("Gradually, and as a family. A sudden ban leaves a gap, and the gap turns into a fight, which is why the plan above replaces one slot at a time. For a reset, the Indian Academy of Pediatrics suggests \"digital fasting\": a time when nobody at home uses a device, as short daily breaks or longer weekend ones.[^1]")),
          p(t("It also suggests marking places where no one uses a gadget, such as the bedroom, the dining table and the car.[^1]")),
          p(t("Pick one fasting time and one such place this week, and keep to them yourself. A detox that applies only to the child feels like a punishment. One the whole family keeps feels like a house rule.")),
        ],
      },
      /* K-246 fold (S4-B "what to give a child instead of a phone"; decision 2026-12-08-k244-k246-signoffs items 5 and 7):
         the writer's Changes 1-4, word for word (output/2026-W49/content/sprint4/S4-B-fold-into-7-day-guide.md). The second
         insert is anchored on the detox section's last paragraph (the insert above), so it must stay AFTER it: inserts apply in
         this order, each anchor matched on the post as it stands. */
      {
        after: "Need more ideas for the slot? Try Busy hands, no screens.",
        nodes: [p(t("Out of the house? There is "), a("a swap for every moment", "#what-can-i-give-my-child-instead-of-a-phone"), t(" further down."))],
      },
      {
        after: "Pick one fasting time and one such place this week, and keep to them yourself. A detox that applies only to the child feels like a punishment. One the whole family keeps feels like a house rule.",
        nodes: [
          h2("What can I give my child instead of a phone?"),
          p(t("Something for the hands, something to listen to, or a small job, matched to the moment: crayons and stickers at a restaurant, a spotting game in the car, a story at bedtime. Have it ready before the moment comes. The phone wins when nothing else is within reach. Here is one swap for each of eight moments.")),
          ul(
            p(b("Meals at home:"), t(" a job at the table, such as pouring the water or counting the rotis.")),
            p(b("Waiting at a restaurant:"), t(" crayons, a small pad and a sheet of stickers.")),
            p(b("Car, auto or bus:"), t(" a spotting game, songs, or an audio story.")),
            p(b("Train or flight:"), t(" a sticker book, a thin picture book or a tub of dough, kept back for the journey.")),
            p(b("A queue or a waiting room:"), t(" a game that needs nothing, such as “I spy” or “What’s missing?”")),
            p(b("While you cook:"), t(" a job beside you, such as shelling peas or tearing coriander.")),
            p(b("During your work call:"), t(" blocks, dough or a puzzle on a tray, set out before the call starts.")),
            p(b("The hour before bed:"), t(" a story, read, told or played aloud, with nothing to watch. To begin, try "), a("Short bedtime stories for kids aged 3+", "/short-bedtime-stories-for-kids"), t(".")),
          ),
          h2("What can a child do at a restaurant or in the car without a phone?"),
          p(t("Draw, stick, spot and listen. Keep a small pouch of things that start in seconds and stop anywhere, and save it for outings, so it stays new. At a restaurant, plan for the long wait between ordering and eating. In the car, give your child things to look for and to listen to.")),
          ul(
            p(b("What goes in the pouch:"), t(" crayons and a small pad, a sheet of stickers, a tub of dough, two small cars or animals, and a thin picture book. Check the age printed on each pack.")),
            p(b("Order your child’s food first."), t(" A shorter wait needs less filling.")),
            p(b("Spot and sing on the road:"), t(" three autos, a cow, a yellow number plate; then antakshari, or one song per flyover.")),
            p(b("Play stories aloud on long stretches,"), t(" from a phone left in your bag, a story speaker or a toy that plays stories. Choosing one? Read "), a("A bedtime story toy for kids in India: six things to check before you buy", "/bedtime-story-toy-for-kids"), t(".")),
          ),
          h2("Is it ever fine to hand over the phone?"),
          p(t("Yes. The guidance for this age is a limit, not a ban: up to an hour a day from two to five, in sittings of 20 to 30 minutes at most, always supervised, says the Indian Academy of Pediatrics.[^1] When the phone comes out, sit with your child, choose what plays, and say when it will end.")),
          p(t("Save it for the days that need it: a long flight, a sick day, a deadline. The same guideline asks families to share screen time with their child, to make sure there is interaction.[^1] Then go back to your swaps the next day.")),
        ],
      },
      { after: "Some days will slip: a long journey, a sick day, a deadline. It happens. Go back to your list and pick up where you stopped.", nodes: [p(t("Festival weeks can slip too. For those, read "), a("how to handle screens over the Diwali holidays", "/stories/screen-time-during-diwali-holidays"), t("."))] },
    ],
    head: {
      image: "/assets/img/stories/covers/the-gentle-way-off-the-phone.webp",
      alt: "Khelu by Kheelona, a plush rabbit, beside seven coloured dots and two speech bubbles, with the words \"Reduce screen time: a 7-day plan\".",
      card: "/og/the-gentle-way-off-the-phone.jpg",
      cardSize: [1200, 675],
    },
  },

  "a-toy-that-talks-vs-a-toy-that-listens": {
    fields: { updated: "2026-11-27" },
    insert: [
      {
        after: "A toy that repeats is a mirror. It can be funny, but it can’t answer a question, and it never asks one of its own. A toy with a handful of sentences has nothing new to say once your child has heard them all.",
        nodes: [
          p(
            t("How each kind works, and what to check before you buy one, is in "),
            a("Talking toys: a toy that repeats, or a toy that talks back?", "/talking-toys-that-talk-back"),
            t(" For soft toys, read "),
            a("Talking soft toys and bunnies", "/talking-soft-toys-and-bunnies"),
            t("."),
          ),
        ],
      },
    ],
  },

  "does-a-three-year-old-need-an-ai-tutor": {
    fields: { updated: "2026-12-26" },
    insert: [
      {
        before: "What child-safety groups advise about AI toys at this age, and our answer, is in our guide to what to look for in a safe AI toy.",
        nodes: [p(t("Choosing between a robot and a soft toy? Read "), a("AI robot or AI plush for a child aged 3+?", "/ai-robot-or-ai-plush"))],
      },
      /* K-268: the thinking-skills article's day-one link (its draft's exact sentence). */
      {
        after: "Try this: after your child’s next “why”, answer in a sentence, then ask, “What do you think?” Count to five before you say more.",
        nodes: [p(t("More everyday ideas, from sorting games to answering \"why?\", are in our guide to "), a("thinking skills development", "/stories/thinking-skills-development"), t("."))],
      },
    ],
  },

  /* K-207 (sprint-2 day-one links, 00-index.md "Day-one link plan"): one link paragraph each to the two new guide pages. */
  "learning-toys-for-a-three-year-old": {
    fields: { updated: "2026-12-26" },
    insert: [{ after: "A better question: what is my 3-year-old working on right now, and does this toy help or get in the way? Here is that list, skill by skill.", nodes: [p(t("Is your child 4 or 5? Read "), a("Learning toys for 4 and 5 year olds, skill by skill", "/learning-toys-for-4-and-5-year-olds"), t("."))] },
      /* K-268: the educational-toys article's day-one link (its draft's exact sentence). */
      { after: "The word “educational” on a box says little about the toy inside. A shape sorter is educational. So is a tablet full of phonics videos. They are not the same purchase.", nodes: [p(t("So what does make a toy educational? Read "), a("Educational toys: what makes a toy educational, and how to choose one", "/stories/educational-toys"), t("."))] }],
  },
  /* K-254 S8 (decision 2026-12-08-k254-fact-fixes): the dashboard's Website tab cannot save lead (K-214), so the approved lead is set here. */
  "screen-time-child-sleep": {
    fields: { updated: "2026-12-13", lead: "Understand how screens impact rest and how the IAP's screen-time guidelines can help your family build calmer nights." },
    insert: [{ after: "We can fill that hour with things that ground them in the real world. A warm bath works wonders. Reading a physical book together in dim light helps their eyes relax. Talking about what happened at school that day gives them a chance to process their emotions. These quiet moments signal to the nervous system that the day is completely done.", nodes: [p(t("Need a story for tonight? Here are "), a("seven short bedtime stories for children aged 3+", "/short-bedtime-stories-for-kids"), t(", each with a read-aloud time."))] }],
    /* K-278 (founder, 24 Dec 2026): the same pictures, smaller files (the dashboard's 1344x768 PNG is 1.36 MB); alt exactly as live. */
    head: {
      image: "/assets/img/stories/covers/screen-time-child-sleep.webp",
      alt: "A wooden elephant toy sits on a striped cloth next to an orange smartphone.",
      card: "/og/screen-time-child-sleep.jpg",
      cardSize: [1200, 685],
    },
  },
  "busy-hands-no-screens": {
    fields: { updated: "2026-12-24" },
    insert: [{ after: "Try this: read a picture book once, then hand it over and let your child tell it back to you from the pictures.", nodes: [p(t("For bedtime, here are "), a("seven short stories to read aloud", "/short-bedtime-stories-for-kids"), t("."))] }],
  },

  /* K-241 (sprint-3 day-one link, 00-index.md "Day-one link plan"): a link paragraph to the Hindi talking-toy guide. */
  "raising-a-bilingual-child-in-india": {
    fields: { updated: "2026-12-26" },
    insert: [{ after: "Try this: this week, ask a grandparent to tell your child one story in the home language, on a call or in person.", nodes: [p(t("Choosing a toy that talks? Read "), a("A talking toy that speaks Hindi: what to check before you buy", "/talking-toy-that-speaks-hindi"), t("."))] },
      /* K-268: the vocabulary article's day-one link (its draft's exact sentence). */
      { after: "They may know fewer words in each language on its own. Count the ideas they have a word for in either language, counting “paani” and “water” once, and the total is about the same as for a child growing up with one language.[^3] Most of the studies it draws on were done in North America and Europe.[^3]", nodes: [p(t("For how words build up across languages from 3 to 5, read our guide to "), a("vocabulary development in children", "/stories/vocabulary-development"), t("."))] }],
  },

  /* K-211 (internal-linking pass, K211-spec.md §5; decision 2026-12-08-k211-links-scope): one link paragraph each. */
  "how-much-screen-time-for-a-3-to-6-year-old": {
    fields: { updated: "2026-12-24" },
    insert: [
      { after: "If your evening wind-down leans on a screen, move the screen earlier and put a bath, a story or a song in its place.", nodes: [p(t("For more on screens and bedtime, read "), a("how screen time affects your child’s sleep", "/stories/screen-time-child-sleep"), t("."))] },
      { after: "Cut back a little at a time, and have something ready to fill the gap. Our seven-day plan, The gentle way off the phone, shows one way to do it.", nodes: [p(t("Holidays and festivals are harder. For those weeks, read "), a("a calm plan for screen time during the Diwali holidays", "/stories/screen-time-during-diwali-holidays"), t("."))] },
    ],
  },
  "why-three-to-six-are-the-years-that-matter-most": {
    fields: { updated: "2026-12-24" },
    insert: [{ after: "Harvard’s Center on the Developing Child says back-and-forth “serve and return” exchanges between a young child and a caring adult help build and strengthen neural connections in the child’s brain. They also support the early language and social skills that later, more complex thinking builds on.[^2]", nodes: [p(t("For everyday examples, from breakfast to bedtime, read "), a("what serve and return looks like at home", "/stories/how-children-learn-by-talking"), t("."))] }],
  },
  "how-children-learn-by-talking": {
    fields: { updated: "2026-12-26" },
    insert: [{ after: "The study shows a link, not cause and effect.[^3] In the study, a turn was an adult speaking and the child replying, or the other way round.[^3] A turn needs both of you.", nodes: [p(t("Why these years in particular? Read "), a("why the early years count for so much", "/stories/why-three-to-six-are-the-years-that-matter-most"), t("."))] },
      /* K-268: the vocabulary article's day-one link (its draft's exact sentence). */
      { after: "You can do it anywhere: answer your child, then ask one back.", nodes: [p(t("To see how this back-and-forth turns into words, read our guide to "), a("vocabulary development in children", "/stories/vocabulary-development"), t("."))] }],
  },
  "how-children-collect-words": {
    fields: { updated: "2026-12-26" },
    insert: [{ after: "Our guide Late talker? What helps a child find their words has the signs to look for, and what helps at home.", nodes: [p(t("If your 3-year-old has words but few sentences, read "), a("what to do when a 3-year-old is not talking in sentences", "/stories/talking-late-or-talking-little"), t("."))] },
      /* K-268: the vocabulary article's day-one link (its draft's exact sentence). */
      { after: "Here is what the research says about talk and words, and what you can do at home today.", nodes: [p(t("For how children learn words, and what's typical at 3, 4 and 5, read our guide to "), a("vocabulary development in children", "/stories/vocabulary-development"), t("."))] }],
  },

  /* K-278 (founder, 24 Dec 2026): the "3 to 7" rules in facts.json changed words in these six posts, so their date moves (no other field is overridden). */
  "questions-parents-ask-about-ai-toys": { fields: { updated: "2026-12-26" } },
  "screen-time-and-tantrums": { fields: { updated: "2026-12-24" } },
  "should-kids-use-ai": { fields: { updated: "2026-12-26" } },
  "talking-toys-and-late-talkers": { fields: { updated: "2026-12-24" } },
  "what-actually-builds-a-sharp-brain": { fields: { updated: "2026-12-24" } },
  "what-to-look-for-in-a-safe-ai-toy": {
    fields: { updated: "2026-12-26" },
    /* K-279 (founder, 24 Dec 2026): the under-fives answer, straight after the answer box. [^2] = the post's own source 2 (Common Sense Media press release). K-281 (founder, 26 Dec 2026, D113): the voice-layer sentence after "…while they play."; this post and the two below carry 2026-12-26 because facts.json now rewrites their safety wording. */
    insert: [{
      before: "What do child-safety groups say about AI toys?",
      nodes: [
        h2("Is an AI toy right for a child under five?"),
        p(t("Common Sense Media advises against AI toys for children aged 5 and under, so weigh that first.[^2] Khelu is made for children aged 3+. If your child is 3, keep a grown-up nearby while they play. Khelu uses our own voice layer, crafted for children, with a safety layer that helps keep conversations on track. The microphone turns on only when someone presses the wake-up button, a light shows while it’s on, and you can read every conversation, word for word, in the parent app.")),
      ],
    }],
  },

  /* K-278: the second dashboard-only post's cover, smaller (same picture; alt exactly as live; the live alt describes a child who is not in the picture, kept until the founder approves a fix). No date change: a picture is not words. */
  "screen-time-during-diwali-holidays": {
    head: {
      image: "/assets/img/stories/covers/screen-time-during-diwali-holidays.webp",
      alt: "A child helping sort marigold flowers on the floor.",
      card: "/og/screen-time-during-diwali-holidays.jpg",
      cardSize: [1200, 685],
    },
  },
};
