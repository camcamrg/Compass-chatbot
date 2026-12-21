import { describe, it, expect, vi } from "vitest";
import { coach } from "./coach";
import type { Occupation } from "@/lib/onet/retrieve";
import type { ChatMessage } from "@/lib/ai/openrouter";

const SOFTWARE_DEV: Occupation = {
  onetSocCode: "15-1252.00",
  title: "Software Developers",
  description: "Design, develop, and test applications and systems software.",
};

// Behaviour (Gherkin):
//   Feature: Grounded coaching answers (Closed RAG)
describe("coach — grounded coaching engine", () => {
  // Scenario: a matching occupation is found
  //   Given retrieval returns an occupation
  //   When the user asks about it
  //   Then the answer is grounded, cites that occupation, and the model is fed the record
  it("grounds and cites when an occupation is retrieved", async () => {
    const retrieve = vi.fn().mockResolvedValue([SOFTWARE_DEV]);
    const generate = vi.fn().mockResolvedValue("Software Developers build software.");

    const result = await coach("what does a software developer do?", { retrieve, generate });

    expect(result.grounded).toBe(true);
    expect(result.citations).toEqual([
      { onetSocCode: "15-1252.00", title: "Software Developers" },
    ]);
    expect(generate).toHaveBeenCalledOnce();

    const sentMessages = generate.mock.calls[0][0] as ChatMessage[];
    const userContent = sentMessages.find((m) => m.role === "user")?.content ?? "";
    expect(userContent).toContain("15-1252.00");
    expect(userContent).toContain("Software Developers");
    expect(userContent).toContain("Design, develop, and test");
  });

  // Scenario: tasks are available
  //   Given a retrieved occupation with tasks
  //   Then the tasks are included in the grounded context
  it("includes tasks in the context when present", async () => {
    const withTasks: Occupation = {
      ...SOFTWARE_DEV,
      tasks: ["Write and test code", "Review pull requests"],
    };
    const retrieve = vi.fn().mockResolvedValue([withTasks]);
    const generate = vi.fn().mockResolvedValue("ok");

    await coach("what does a software developer do?", { retrieve, generate });

    const sentMessages = generate.mock.calls[0][0] as ChatMessage[];
    const userContent = sentMessages.find((m) => m.role === "user")?.content ?? "";
    expect(userContent).toContain("Key tasks:");
    expect(userContent).toContain("Write and test code");
  });

  // Scenario: skills are available
  //   Given a retrieved occupation with rated skills
  //   Then the skills (with importance) are included in the grounded context
  it("includes skills by importance in the context when present", async () => {
    const withSkills: Occupation = {
      ...SOFTWARE_DEV,
      skills: [
        { name: "Programming", importance: 4.5, level: 5 },
        { name: "Critical Thinking", importance: 4.0, level: 4 },
      ],
    };
    const retrieve = vi.fn().mockResolvedValue([withSkills]);
    const generate = vi.fn().mockResolvedValue("ok");

    await coach("what skills does a software developer need?", { retrieve, generate });

    const sentMessages = generate.mock.calls[0][0] as ChatMessage[];
    const userContent = sentMessages.find((m) => m.role === "user")?.content ?? "";
    expect(userContent).toContain("Top skills");
    expect(userContent).toContain("Programming");
    expect(userContent).toContain("importance 4.5");
  });

  // Scenario: knowledge + education (job zone) are available
  it("includes knowledge and typical preparation when present", async () => {
    const enriched: Occupation = {
      ...SOFTWARE_DEV,
      knowledge: [{ name: "Computers and Electronics", importance: 4.8, level: 6 }],
      jobZone: {
        zone: 4,
        name: "Job Zone Four: Considerable Preparation Needed",
        education: "Most require a bachelor's degree.",
        experience: "A considerable amount of work-related experience.",
        training: "Several years.",
      },
    };
    const retrieve = vi.fn().mockResolvedValue([enriched]);
    const generate = vi.fn().mockResolvedValue("ok");

    await coach("what knowledge and education does a software developer need?", { retrieve, generate });

    const sentMessages = generate.mock.calls[0][0] as ChatMessage[];
    const userContent = sentMessages.find((m) => m.role === "user")?.content ?? "";
    expect(userContent).toContain("Top knowledge areas");
    expect(userContent).toContain("Computers and Electronics");
    expect(userContent).toContain("Typical preparation");
    expect(userContent).toContain("Job Zone 4");
    expect(userContent).toContain("bachelor's degree");
  });

  // Scenario: BLS wages are available
  it("includes BLS wages when present", async () => {
    const withWage: Occupation = {
      ...SOFTWARE_DEV,
      wage: { annualMedian: 132270, annualMean: 138110, hourlyMedian: 63.59, hourlyMean: 66.4 },
    };
    const retrieve = vi.fn().mockResolvedValue([withWage]);
    const generate = vi.fn().mockResolvedValue("ok");

    await coach("what does a software developer earn?", { retrieve, generate });

    const sentMessages = generate.mock.calls[0][0] as ChatMessage[];
    const userContent = sentMessages.find((m) => m.role === "user")?.content ?? "";
    expect(userContent).toContain("BLS OEWS");
    expect(userContent).toContain("$132,270");
  });

  // Scenario: no occupation matches
  //   Given retrieval returns nothing
  //   When the user asks something
  //   Then the engine does NOT call the model (no invented facts) and is not grounded
  it("does not call the model when nothing is retrieved", async () => {
    const retrieve = vi.fn().mockResolvedValue([]);
    const generate = vi.fn();

    const result = await coach("qwertyuiop nonsense", { retrieve, generate });

    expect(result.grounded).toBe(false);
    expect(result.citations).toEqual([]);
    expect(generate).not.toHaveBeenCalled();
  });

  // Scenario: empty input
  //   Given an empty message
  //   Then neither retrieval nor the model is called
  it("handles an empty message without hitting retrieval or the model", async () => {
    const retrieve = vi.fn();
    const generate = vi.fn();

    const result = await coach("   ", { retrieve, generate });

    expect(result.grounded).toBe(false);
    expect(retrieve).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });

  // Scenario: several occupations are grounded on
  //   Then every one is cited
  it("cites every occupation it grounded on", async () => {
    const occs: Occupation[] = [
      SOFTWARE_DEV,
      { onetSocCode: "15-1253.00", title: "Software QA Analysts", description: "Test software." },
    ];
    const retrieve = vi.fn().mockResolvedValue(occs);
    const generate = vi.fn().mockResolvedValue("ok");

    const result = await coach("software roles", { retrieve, generate });

    expect(result.citations).toEqual([
      { onetSocCode: "15-1252.00", title: "Software Developers" },
      { onetSocCode: "15-1253.00", title: "Software QA Analysts" },
    ]);
  });

  // Scenario: the grounding rule is always sent to the model
  it("sends the no-outside-knowledge rule to the model", async () => {
    const retrieve = vi.fn().mockResolvedValue([SOFTWARE_DEV]);
    const generate = vi.fn().mockResolvedValue("ok");

    await coach("what does a software developer do?", { retrieve, generate });

    const sentMessages = generate.mock.calls[0][0] as ChatMessage[];
    const system = sentMessages.find((m) => m.role === "system")?.content ?? "";
    expect(system).toMatch(/only facts present in the provided records/i);
    expect(system).toMatch(/never add outside knowledge/i);
  });
});
