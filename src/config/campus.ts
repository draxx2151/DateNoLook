import type { CampusConfig } from "../types/campus";

/**
 * Single-campus configuration for dateNoLook.
 * Swap these placeholder values to deploy dateNoLook for any individual college campus.
 */
export const campusConfig: CampusConfig = {
  id: "alderwood-university",
  collegeName: "Alderwood University",
  shortName: "Alderwood",
  monogram: "AU",
  emailDomain: "alderwood.edu",
  city: "Alderwood, VT",
  cohortLabel: "Single-Campus Edition",
  currentTerm: "Spring Cohort",
  tagline: "Built exclusively for students walking the same quad.",
  academicYears: ["Freshman", "Sophomore", "Junior", "Senior", "Graduate"],
  departments: [
    {
      id: "computer-science",
      name: "Computer Science",
      shortCode: "CS",
      building: "Turing Hall",
    },
    {
      id: "architecture",
      name: "Architecture",
      shortCode: "ARCH",
      building: "North Studio",
    },
    {
      id: "cognitive-science",
      name: "Cognitive Science",
      shortCode: "COGS",
      building: "Mind & Brain Wing",
    },
    {
      id: "economics",
      name: "Economics",
      shortCode: "ECON",
      building: "Founders Hall",
    },
    {
      id: "literature-film",
      name: "Literature & Film",
      shortCode: "LIT",
      building: "Athenaeum",
    },
    {
      id: "psychology",
      name: "Psychology",
      shortCode: "PSYC",
      building: "Hawthorne House",
    },
    {
      id: "mechanical-engineering",
      name: "Mechanical Engineering",
      shortCode: "ME",
      building: "West Forge",
    },
    {
      id: "visual-arts",
      name: "Visual Arts",
      shortCode: "ART",
      building: "East Terrace",
    },
    {
      id: "environmental-studies",
      name: "Environmental Studies",
      shortCode: "ENV",
      building: "Conservatory",
    },
    {
      id: "applied-mathematics",
      name: "Applied Mathematics",
      shortCode: "MATH",
      building: "Euler Pavilion",
    },
  ],
  graduationBatches: [
    { id: "2027", label: "Class of 2027", cohortName: "Senior" },
    { id: "2028", label: "Class of 2028", cohortName: "Junior" },
    { id: "2029", label: "Class of 2029", cohortName: "Sophomore" },
    { id: "2030", label: "Class of 2030", cohortName: "Freshman" },
    { id: "grad", label: "Graduate Cohort", cohortName: "Grad" },
  ],
  academicStatuses: [
    "Full-Time Undergraduate",
    "Honors / Research Fellow",
    "Graduate Student",
    "Visiting / Exchange",
  ],
  promptTemplates: [
    "My ideal weekend looks like...",
    "A small thing that makes me happy...",
    "My perfect first campus date...",
    "One thing I could talk about for hours...",
    "You can usually find me on campus...",
  ],
  interestOptions: [
    { id: "music", label: "Music", categoryHint: "Playlists & live sets" },
    { id: "movies", label: "Movies", categoryHint: "Indie & late screenings" },
    { id: "sports", label: "Sports", categoryHint: "Intramurals & pickup" },
    { id: "travel", label: "Travel", categoryHint: "Road trips & trains" },
    { id: "food", label: "Food", categoryHint: "Cafés & midnight snacks" },
    { id: "reading", label: "Reading", categoryHint: "Essays & fiction" },
    { id: "photography", label: "Photography", categoryHint: "35mm & campus light" },
    { id: "gaming", label: "Gaming", categoryHint: "Co-op & strategy" },
    { id: "art", label: "Art", categoryHint: "Galleries & sketching" },
    { id: "fitness", label: "Fitness", categoryHint: "Morning runs & yoga" },
    { id: "technology", label: "Technology", categoryHint: "Building & ideas" },
    { id: "nature", label: "Nature", categoryHint: "Trails & botanical walks" },
  ],
  minInterestsRequired: 3,
  vibeQuestions: [
    {
      id: "ideal-weekend",
      category: "Ideal Weekend",
      question: "How does your ideal Saturday on or near campus unfold?",
      options: [
        {
          id: "slow-cafe",
          label: "Slow coffee & browsing books",
          description: "Unhurried morning at a quiet corner table.",
          traitTag: "reflective",
        },
        {
          id: "spontaneous-outing",
          label: "Spontaneous day trip",
          description: "Grabbing friends or a date and driving somewhere new.",
          traitTag: "adventurous",
        },
        {
          id: "creative-project",
          label: "Studio, music, or side project",
          description: "Flow state in the lab, studio, or practice room.",
          traitTag: "maker",
        },
        {
          id: "active-outdoors",
          label: "Morning trail run & sunset picnic",
          description: "Fresh air first, relaxed evening after.",
          traitTag: "outdoors",
        },
      ],
    },
    {
      id: "social-personality",
      category: "Social Personality",
      question: "Where do you feel most energized socially?",
      options: [
        {
          id: "one-on-one",
          label: "Deep one-on-one talks",
          description: "Two people, good tea, losing track of time.",
          traitTag: "intimate",
        },
        {
          id: "small-circle",
          label: "Cozy dinner with 4–5 friends",
          description: "Warm group banter without the crowd.",
          traitTag: "warm",
        },
        {
          id: "campus-mixer",
          label: "Open galleries & campus events",
          description: "Meeting new faces across departments.",
          traitTag: "social",
        },
        {
          id: "quiet-recharge",
          label: "Quiet presence alongside someone",
          description: "Studying or walking together in easy silence.",
          traitTag: "calm",
        },
      ],
    },
    {
      id: "preferred-first-date",
      category: "Preferred First Date",
      question: "Once the reveal is mutual, what first meet sounds right?",
      options: [
        {
          id: "quad-walk",
          label: "Golden-hour quad walk",
          description: "Easy pace through the Sunken Lavender Walk.",
          traitTag: "casual",
        },
        {
          id: "espresso-chat",
          label: "Cortados & bookstore wander",
          description: "Comparing favorite covers at Vesper Espresso.",
          traitTag: "literary",
        },
        {
          id: "atrium-sketch",
          label: "Conservatory Atrium afternoon",
          description: "Warm light, botanical calm, zero pressure.",
          traitTag: "serene",
        },
        {
          id: "late-campus-bites",
          label: "Late-night campus diner run",
          description: "Post-library fries and honest conversation.",
          traitTag: "playful",
        },
      ],
    },
    {
      id: "music-preferences",
      category: "Music Preferences",
      question: "What soundtracks your walk between classes?",
      options: [
        {
          id: "indie-dream",
          label: "Indie, bedroom pop & acoustic",
          description: "Warm guitars and rainy-day vocals.",
          traitTag: "melodic",
        },
        {
          id: "rnb-soul",
          label: "R&B, neo-soul & lo-fi",
          description: "Velvet grooves and late-night beats.",
          traitTag: "groove",
        },
        {
          id: "alt-electronic",
          label: "Alt-electronic & synthwave",
          description: "Atmospheric textures and crisp rhythm.",
          traitTag: "electronic",
        },
        {
          id: "jazz-classical",
          label: "Film scores, jazz & classical",
          description: "Instrumental focus with emotional arcs.",
          traitTag: "cinematic",
        },
      ],
    },
    {
      id: "campus-lifestyle",
      category: "Campus Lifestyle",
      question: "Which rhythm best describes your week at Alderwood?",
      options: [
        {
          id: "early-bird",
          label: "Early mornings & sunlit quads",
          description: "8 a.m. matcha, organized notes, early nights.",
          traitTag: "structured",
        },
        {
          id: "night-owl",
          label: "Midnight library & late ideas",
          description: "Most alive after 10 p.m. when campus quiets.",
          traitTag: "nocturnal",
        },
        {
          id: "balanced-flow",
          label: "Steady balance of study & clubs",
          description: "Show up for work, never miss Friday dinners.",
          traitTag: "balanced",
        },
        {
          id: "creative-bursts",
          label: "Unpredictable creative sprints",
          description: "Following curiosity wherever the week pulls.",
          traitTag: "spontaneous",
        },
      ],
    },
    {
      id: "communication-style",
      category: "Communication Style",
      question: "How do you naturally connect before meeting in person?",
      options: [
        {
          id: "voice-notes",
          label: "Warm voice notes",
          description: "Hearing tone and laughter matters more than text.",
          traitTag: "expressive",
        },
        {
          id: "thoughtful-paragraphs",
          label: "Thoughtful long-form messages",
          description: "Taking time to write replies with real depth.",
          traitTag: "thoughtful",
        },
        {
          id: "quick-banter",
          label: "Playful back-and-forth banter",
          description: "Witty one-liners and shared campus jokes.",
          traitTag: "witty",
        },
        {
          id: "curious-questions",
          label: "Curious deep-dive questions",
          description: "Skipping small talk for what actually excites you.",
          traitTag: "curious",
        },
      ],
    },
  ],
  revealThresholdMessages: 12,
  spots: [
    {
      id: "conservatory-atrium",
      name: "Conservatory Glass Atrium",
      area: "North Commons",
      vibe: "Quiet Botanical",
      walkTime: "3 min from Main Quad",
      description:
        "Warm afternoon light, cedar benches, and acoustic stillness—ideal for a first unhurried conversation.",
    },
    {
      id: "west-quad-espresso",
      name: "Vesper Espresso & Books",
      area: "West Quad",
      vibe: "Cozy & Casual",
      walkTime: "2 min from Science Hall",
      description:
        "Oat cortados, corner booths, and worn poetry paperbacks just off the main footpath.",
    },
    {
      id: "mezzanine-reading-room",
      name: "Old Library Mezzanine",
      area: "Founders Hall",
      vibe: "Golden Hour",
      walkTime: "5 min from Dorm Row",
      description:
        "Arched casement windows overlooking the bell tower—our favorite spot for late-afternoon meets.",
    },
    {
      id: "sunken-garden",
      name: "Sunken Lavender Walk",
      area: "East Terrace",
      vibe: "Evening Stroll",
      walkTime: "4 min from Arts Studio",
      description:
        "Lantern-lit stone paths where most mutual-reveal first walks begin.",
    },
  ],
  samplePrompts: [
    {
      id: "prompt-1",
      question: "What small campus ritual makes your whole week better?",
      answer:
        "Grabbing cinnamon toast on Thursday mornings before my 9 a.m. seminar and sitting by the north terrace fountain with headphones off.",
      authorAlias: "Meadowlark",
      year: "Junior",
      department: "Architecture",
      audioDuration: "0:24",
    },
    {
      id: "prompt-2",
      question: "What could you happily talk about for an hour straight?",
      answer:
        "Why film scores change how you remember a season, and which campus buildings actually look better in the rain.",
      authorAlias: "Solstice",
      year: "Senior",
      department: "Cognitive Science",
      audioDuration: "0:31",
    },
  ],
  communityValues: [
    {
      title: "Verified .edu Circle",
      description:
        "Every member belongs to the same campus directory—no tourists, bots, or endless outside feeds.",
    },
    {
      title: "Blurred Until Mutual",
      description:
        "Photos stay softly veiled behind lavender frosted glass until both people choose to reveal.",
    },
    {
      title: "Real Campus Meetups",
      description:
        "Curated public meeting spots right on campus so moving from chat to coffee feels effortless and safe.",
    },
  ],
};
