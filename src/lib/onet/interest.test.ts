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
});
