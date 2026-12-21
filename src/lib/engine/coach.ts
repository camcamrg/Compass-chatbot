import type { Occupation } from "@/lib/onet/retrieve";
import type { ChatMessage } from "@/lib/ai/openrouter";

/**
 * Closed-RAG coaching engine (ADR-0002).
 *
 * Pure and dependency-injected: it takes `retrieve` and `generate` as arguments
 * rather than importing the real (server-only) implementations, so it is fully
 * unit-testable without a database or a live model. The API route wires the real
 * implementations.
 *
 * Grounding is enforced by construction: we retrieve O*NET records first, and
 * generation is given ONLY those records. If nothing is retrieved, we never ask
 * the model to produce facts — we return a graceful no-match instead.
 */

export type RetrieveFn = (query: string, limit?: number) => Promise<Occupation[]>;
export type GenerateFn = (messages: ChatMessage[]) => Promise<string>;

export interface Citation {
  onetSocCode: string;
  title: string;
}

export interface CoachAnswer {
  answer: string;
  citations: Citation[];
  /** true when the answer is grounded in retrieved O*NET records. */
  grounded: boolean;
}

export interface CoachDeps {
  retrieve: RetrieveFn;
  generate: GenerateFn;
}

const SYSTEM_PROMPT = `You are Compass, a careful and warm career coach.
You answer ONLY from the O*NET occupation records given to you in the context.
Rules:
- Use only facts present in the provided records. Never add outside knowledge,
  numbers, pay figures, requirements, or claims that aren't in the records.
- Do NOT list or invent specific tasks, duties, skills, tools, or steps unless
  they appear in the provided records. If a record has only a description, answer
  from that description and do not enumerate task-level specifics from memory.
- Paraphrase the records; do not present remembered details as if they came from
  O*NET.
- If the records don't contain enough to answer, say so plainly and invite the
  user to name a specific job.
- Refer to occupations by their title. Be concise, encouraging, and plain-spoken.
- Never invent O*NET-SOC codes.`;

const NO_MATCH =
  "I couldn't find an O*NET occupation that matches that yet. Try naming a " +
  "specific job — like “registered nurse” or “software developer” — " +
  "and I'll tell you what O*NET says about it.";

function buildContext(occupations: Occupation[]): string {
  return occupations
    .map((o, i) => {
      let record =
        `Record ${i + 1}:\n` +
        `O*NET-SOC Code: ${o.onetSocCode}\n` +
        `Title: ${o.title}\n` +
        `Description: ${o.description}`;
      if (o.tasks && o.tasks.length > 0) {
        record += `\nKey tasks:\n` + o.tasks.map((t) => `- ${t}`).join("\n");
      }
      if (o.skills && o.skills.length > 0) {
        record +=
          `\nTop skills (rated 1-5 by importance):\n` +
          o.skills
            .map((s) => `- ${s.name}${s.importance != null ? ` (importance ${s.importance})` : ""}`)
            .join("\n");
      }
      if (o.knowledge && o.knowledge.length > 0) {
        record +=
          `\nTop knowledge areas (rated 1-5 by importance):\n` +
          o.knowledge
            .map((k) => `- ${k.name}${k.importance != null ? ` (importance ${k.importance})` : ""}`)
            .join("\n");
      }
      if (o.jobZone) {
        const z = o.jobZone;
        record += `\nTypical preparation — ${z.name} (Job Zone ${z.zone}).`;
        if (z.education) record += ` Education: ${z.education}`;
        if (z.experience) record += ` Experience: ${z.experience}`;
        if (z.training) record += ` Training: ${z.training}`;
      }
      if (o.wage) {
        const w = o.wage;
        const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
        const parts: string[] = [];
        if (w.annualMedian != null) parts.push(`median annual ${dollars(w.annualMedian)}`);
        if (w.annualMean != null) parts.push(`mean annual ${dollars(w.annualMean)}`);
        if (w.hourlyMedian != null) parts.push(`median hourly $${w.hourlyMedian}`);
        if (parts.length > 0) {
          record += `\nU.S. wages (BLS OEWS): ${parts.join("; ")}.`;
        }
      }
      return record;
    })
    .join("\n\n");
}

export async function coach(
  userMessage: string,
  { retrieve, generate }: CoachDeps,
): Promise<CoachAnswer> {
  const message = userMessage.trim();
  if (message === "") {
    return { grounded: false, citations: [], answer: NO_MATCH };
  }

  const occupations = await retrieve(message, 3);

  // No grounding → do not ask the model to invent facts.
  if (occupations.length === 0) {
    return { grounded: false, citations: [], answer: NO_MATCH };
  }

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content:
        `O*NET records:\n\n${buildContext(occupations)}\n\n` +
        `Question: ${message}\n\n` +
        `Answer using only these records.`,
    },
  ];

  const answer = await generate(messages);

  return {
    grounded: true,
    citations: occupations.map((o) => ({ onetSocCode: o.onetSocCode, title: o.title })),
    answer,
  };
}
