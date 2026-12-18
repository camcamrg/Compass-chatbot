// Interest ("fit") routing helpers — pure, no server imports, so they are unit
// testable. These map everyday phrasing to O*NET's six RIASEC interest types and
// detect whether a question is a "what careers fit me" question. The actual
// career ranking is done against real O*NET interest scores (see retrieve.ts);
// this layer only interprets the user's words.

export type RiasecType =
  | "Realistic"
  | "Investigative"
  | "Artistic"
  | "Social"
  | "Enterprising"
  | "Conventional";

// Everyday words that signal each interest type. O*NET's own interest keywords
// are too sparse (e.g. no "outdoors"), so this lexicon widens them.
const LEXICON: Record<RiasecType, string[]> = {
  Realistic: [
    "outdoors", "outdoor", "outside", "nature", "hands", "physical", "build",
    "building", "repair", "repairing", "machines", "machinery", "tools",
    "animals", "mechanical", "practical", "equipment", "driving", "installing",
    "fixing", "manual", "labor", "construction",
  ],
  Investigative: [
    "research", "science", "scientific", "analyze", "analysis", "data", "math",
    "mathematics", "investigate", "experiment", "solve", "solving", "theory",
    "biology", "chemistry", "physics", "technical", "curious", "logic", "problems",
  ],
  Artistic: [
    "art", "arts", "creative", "creativity", "design", "music", "musical",
    "writing", "write", "draw", "drawing", "express", "expression", "imagine",
    "imagination", "perform", "performing", "dance", "aesthetic", "paint", "painting",
  ],
  Social: [
    "help", "helping", "people", "teach", "teaching", "care", "caring", "serve",
    "service", "counsel", "counseling", "assist", "support", "community", "health",
    "nurture", "mentor", "volunteer", "kids", "patients", "others",
  ],
  Enterprising: [
    "lead", "leading", "leadership", "sell", "selling", "sales", "business",
    "persuade", "manage", "managing", "startup", "entrepreneur", "negotiate",
    "influence", "marketing", "profit", "politics", "pitch", "convince",
  ],
  Conventional: [
    "organize", "organizing", "detail", "details", "records", "order", "numbers",
    "accounting", "finance", "structure", "administrative", "precise", "systematic",
    "spreadsheet", "spreadsheets", "clerical", "schedule", "organized",
  ],
};

const RIASEC_TYPES = Object.keys(LEXICON) as RiasecType[];

// Phrases that signal "what careers fit someone like X".
const FIT_INTENT =
  /\b(like|likes|liked|enjoy|enjoys|enjoyed|love|loves|interested in|into|passion|good (?:at|with)|prefer|prefers|fits?|suits?|someone who|people who|person who)\b/i;

/** True when the question is asking which careers fit a person's interests. */
export function isFitQuery(query: string): boolean {
  return FIT_INTENT.test(query);
}

/**
 * The RIASEC interest type(s) a query points at, strongest first (at most two).
 * Returns [] when nothing matches.
 */
export function interestTypesFromQuery(query: string): RiasecType[] {
  const text = ` ${query.toLowerCase()} `;
  const scored: { type: RiasecType; hits: number }[] = [];
  for (const type of RIASEC_TYPES) {
    let hits = 0;
    for (const word of LEXICON[type]) {
      if (new RegExp(`\\b${word}\\b`).test(text)) hits += 1;
    }
    if (hits > 0) scored.push({ type, hits });
  }
  scored.sort((a, b) => b.hits - a.hits);
  return scored.slice(0, 2).map((s) => s.type);
}
