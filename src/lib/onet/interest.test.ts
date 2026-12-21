import { describe, it, expect } from "vitest";
import { isFitQuery, interestTypesFromQuery } from "./interest";

describe("interest routing", () => {
  it("detects fit questions and ignores plain lookups", () => {
    expect(isFitQuery("What careers fit someone who likes working outdoors?")).toBe(true);
    expect(isFitQuery("I enjoy helping people — what jobs suit me?")).toBe(true);
    expect(isFitQuery("What does a registered nurse do?")).toBe(false);
  });

  it("maps 'outdoors' to Realistic", () => {
    expect(interestTypesFromQuery("someone who likes working outdoors")).toContain("Realistic");
  });

  it("maps 'helping people' to Social", () => {
    expect(interestTypesFromQuery("I like helping people")).toContain("Social");
  });

  it("returns no types when there is no interest signal", () => {
    expect(interestTypesFromQuery("what does a nurse do")).toEqual([]);
  });

  it("does not treat a plain lookup as a fit question", () => {
    expect(isFitQuery("what does a social worker do?")).toBe(false);
    expect(isFitQuery("compare pay for nurses and teachers")).toBe(false);
  });

  it("returns no types for a fit question with no recognized interest words", () => {
    expect(interestTypesFromQuery("someone who likes qwertyuiop")).toEqual([]);
  });

  it("is case-insensitive", () => {
    expect(interestTypesFromQuery("I LOVE working OUTDOORS")).toContain("Realistic");
  });

  it("returns up to two types for a blended interest", () => {
    const types = interestTypesFromQuery("someone who likes the outdoors and helping people");
    expect(types).toContain("Realistic");
    expect(types).toContain("Social");
    expect(types.length).toBeLessThanOrEqual(2);
  });

  it("matches whole words only, not substrings", () => {
    // "artisan" contains "art" but must not trigger the Artistic type
    expect(interestTypesFromQuery("artisan bakery")).not.toContain("Artistic");
  });
});
