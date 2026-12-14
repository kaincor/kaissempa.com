/**
 * The Specter case study. The engine's story is told from Aksh's write-up
 * (github.com/akshgarg7/Specter), retold in Kai's voice; the design and the
 * voice are Kai's own. A first draft for Kai to rewrite.
 */

export const LIVE = "https://specter-ten-teal.vercel.app";
export const CODE = "https://github.com/kaincor/specter";
export const ENGINE = "https://github.com/akshgarg7/Specter";
export const VOICE_GLOW = "https://libraries.dev/voice";

export const LEDE =
  "An AI powered web platform designed to help lawyers and legal professionals prepare for negotiation. Built for the 2024 Pear VC + OpenAI Hackathon and won 2nd place.";

/** A run of text: plain, or a link. */
export type Rich = (string | { text: string; href: string })[];

export type Block =
  | { kind: "p"; text: Rich }
  | { kind: "figure"; src: string; w: number; h: number; alt: string; caption: Rich; bare?: boolean }
  /** One of the app's own screens, live, in a window. */
  | { kind: "window"; screen: "upload"; caption: Rich }
  /** The Specter mark beside the cell it lends the visualiser. */
  | { kind: "cell"; caption: Rich }
  /** The visualiser on its own, to switch between who's talking. */
  | { kind: "lab"; caption: Rich };

export type Section = { id: string; title: string; blocks: Block[] };

export const SECTIONS: Section[] = [
  {
    id: "idea",
    title: "Practice against the other side",
    blocks: [
      {
        kind: "p",
        text: [
          "Before a big negotiation, a lawyer reads every precedent they can get their hands on, then rehearses with whoever at the firm is willing to play the other side. Specter plays the other side.",
        ],
      },
      {
        kind: "p",
        text: [
          "You upload the case you’re working on, and Specter cross-references it against prior cases. It plays the negotiation out a hundred times, between an agent for each party, and keeps track of what worked and what didn’t. Then it turns all of that into opposing counsel: a sharper, better-prepared opponent you can argue with out loud, until a deal is verbally confirmed.",
        ],
      },
    ],
  },
  {
    id: "how",
    title: "How it works",
    blocks: [
      {
        kind: "figure",
        src: "/specter/pipeline.webp",
        w: 1400,
        h: 580,
        bare: true,
        alt: "Past cases and the current case feed retrieval, which seeds a hundred simulated negotiations, which build an intelligent opponent persona that becomes a voice bot for opposing counsel, talking with you.",
        caption: ["The whole thing, end to end: past cases and your case go in, and opposing counsel comes out the other side."],
      },
      {
        kind: "p",
        text: [
          "Precedents come first. Every case file gets split into chunks, and each chunk is given a short summary of where it sits in its document before it’s embedded. That way a search lands on the right passage, not just the right words. It all lives in a Pinecone vector database, so facts about the case are a quick lookup away.",
        ],
      },
      {
        kind: "figure",
        src: "/specter/retrieval.webp",
        w: 1400,
        h: 734,
        bare: true,
        alt: "Documents are chunked, each chunk is put in the context of its document, embedded and uploaded to Pinecone, with every stage run in parallel.",
        caption: ["Retrieval. Each chunk carries a summary of where it came from, and every stage runs in parallel."],
      },
      {
        kind: "p",
        text: [
          "Then come a hundred negotiations. Two agents, one for each company, negotiate in parallel, each armed with the retrieved precedents and a different strategy. Every run gets scored for what landed, what backfired and where the deal ended up, which maps out the whole range of ways the real one could go.",
        ],
      },
      {
        kind: "figure",
        src: "/specter/simulation.webp",
        w: 1400,
        h: 497,
        bare: true,
        alt: "Two agents take turns negotiating, with context on the current case and relevant past ones, until they reach consensus.",
        caption: ["One of the hundred: the two agents take turns until they agree."],
      },
      {
        kind: "p",
        text: [
          "What worked becomes the opponent. The hundred runs are distilled into a single persona: how it anchors, what it’s willing to trade and where it digs in. That persona goes on a voice line through OpenAI’s voice API, hosted on Outspeed, and pushes back the way real opposing counsel would.",
        ],
      },
      {
        kind: "p",
        text: [
          "The engine is Aksh’s work. His ",
          { text: "write-up on GitHub", href: ENGINE },
          " goes deeper into all of it.",
        ],
      },
    ],
  },
  {
    id: "app",
    title: "The app",
    blocks: [
      {
        kind: "p",
        text: [
          "I took cues from Harvey, the legal AI a lot of firms already use, so Specter would feel familiar to a lawyer from the first click: a quiet sidebar, the case up front, and one clear thing to do next. Upload, Run status, View runs, Practice, in the order you’d actually go through them.",
        ],
      },
      {
        kind: "window",
        screen: "upload",
        caption: [
          "Upload, live. The sample case is a made-up merger between Granite Turbine Industries and Ember Power Systems, and you’re representing EPS. Drop a file in and it joins the case, right here in your browser.",
        ],
      },
      {
        kind: "p",
        text: [
          "Upload holds the case: its documents, and the precedents Specter found most relevant, each with the holding that matters. Run status and View runs, where you’d watch the hundred simulations and read through their transcripts, are still in the works.",
        ],
      },
    ],
  },
  {
    id: "voice",
    title: "Giving Specter a voice",
    blocks: [
      {
        kind: "p",
        text: [
          "At the hackathon, Practice ran on Outspeed’s stock voice demo: two dark tiles, and a ring that pulsed whenever somebody talked. It worked, and it looked like everybody else’s.",
        ],
      },
      {
        kind: "figure",
        src: "/specter/stock-practice.webp",
        w: 902,
        h: 490,
        alt: "Outspeed's WebRTC example: two dark tiles labelled Outspeed and You, each with a ring visualiser, and call controls below.",
        caption: ["Practice at the hackathon: Outspeed’s WebRTC example, as it came."],
      },
      {
        kind: "p",
        text: [
          "So I gave Specter one of its own. The visualiser is a remix of the dither look from ",
          { text: "Voice Glow by Jakub Antalik", href: VOICE_GLOW },
          ". A soft glow is sampled on a grid, and every cell is switched on or off by an ordered dither, so it’s dense where the voice is loud and scatters as it fades.",
        ],
      },
      {
        kind: "cell",
        caption: [
          "Voice Glow’s pixels are square. I cut mine at the same slant as the eye in the Specter mark, so the whole thing talks in the logo’s own pixels.",
        ],
      },
      {
        kind: "p",
        text: [
          "It leans toward whoever has the floor: opposing counsel to the left, you to the right. While Specter is thinking, it gathers into a single beam that sweeps side to side, so you can tell it’s working on a reply before a word comes out.",
        ],
      },
      {
        kind: "lab",
        caption: ["Specter’s two states, back and forth: speaking, then thinking."],
      },
      {
        kind: "p",
        text: [
          "You don’t need a mic to see it talk, either. Each of Specter’s words is timed by its syllables and given an attack and a decay, longer words get the stress, and it pauses at commas and full stops. So its lines move the dither the way speech would, even when there’s no sound at all.",
        ],
      },
    ],
  },
  {
    id: "next",
    title: "What’s next",
    blocks: [
      {
        kind: "p",
        text: [
          "Run status and View runs are up next, so you can watch the hundred negotiations play out and read why a move worked before you try it yourself.",
        ],
      },
      {
        kind: "p",
        text: [
          "I’d love for the voice to know where you’re sitting, too. A phone can tell which side of it a voice is coming from, but a browser only gets one channel from the mic, so for now Specter leans by whose turn it is, not by direction.",
        ],
      },
      {
        kind: "p",
        text: ["And the visualiser is the first piece of a component library I’m putting together."],
      },
    ],
  },
];

/** Under the hero's Practice room. */
export const HERO_CAPTION =
  "Practice: a sample negotiation with Specter as opposing counsel, playing on a loop.";

/** The languages of the main Specter repo, the backend, as GitHub counts them. */
export const LANGUAGES = [
  { name: "Python", share: 37.3, color: "#3572A5" },
  { name: "Jupyter Notebook", share: 30.7, color: "#DA5B0B" },
  { name: "TypeScript", share: 29, color: "#3178C6" },
  { name: "CSS", share: 2.7, color: "#663399" },
  { name: "JavaScript", share: 0.3, color: "#F1E05A" },
] as const;

export const TEAM = ["Aksh Garg", "Michael Zhang", "Evelyn Tran", "Emily Tran", "Kai Ssempa"];
