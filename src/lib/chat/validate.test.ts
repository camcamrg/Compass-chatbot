import { describe, it, expect } from "vitest";
import { parseChatRequest, MAX_MESSAGE_LEN } from "./validate";

// Feature: chat API request validation (audience: api-consumer)
describe("parseChatRequest", () => {
  it("accepts a normal message", () => {
    expect(parseChatRequest({ message: "What does a nurse do?" })).toEqual({
      ok: true,
      message: "What does a nurse do?",
    });
  });

  it("rejects an empty message (400)", () => {
    expect(parseChatRequest({ message: "" })).toMatchObject({ ok: false, status: 400 });
  });

  it("rejects a whitespace-only message (400)", () => {
    expect(parseChatRequest({ message: "   \n\t " })).toMatchObject({ ok: false, status: 400 });
  });

  it("rejects a missing message field (400)", () => {
    expect(parseChatRequest({})).toMatchObject({ ok: false, status: 400 });
  });

  it("rejects a non-string message (400)", () => {
    expect(parseChatRequest({ message: 42 })).toMatchObject({ ok: false, status: 400 });
    expect(parseChatRequest({ message: null })).toMatchObject({ ok: false, status: 400 });
    expect(parseChatRequest({ message: ["hi"] })).toMatchObject({ ok: false, status: 400 });
  });

  it("rejects a non-object body (400)", () => {
    expect(parseChatRequest(null)).toMatchObject({ ok: false, status: 400 });
    expect(parseChatRequest("hello")).toMatchObject({ ok: false, status: 400 });
    expect(parseChatRequest(undefined)).toMatchObject({ ok: false, status: 400 });
  });

  it("accepts a message at the max length", () => {
    expect(parseChatRequest({ message: "a".repeat(MAX_MESSAGE_LEN) })).toMatchObject({ ok: true });
  });

  it("rejects a message over the max length (400)", () => {
    expect(parseChatRequest({ message: "a".repeat(MAX_MESSAGE_LEN + 1) })).toMatchObject({
      ok: false,
      status: 400,
    });
  });

  it("does not throw on injection-looking input (treated as plain text)", () => {
    const evil = "'; drop table occupation; -- %_";
    expect(parseChatRequest({ message: evil })).toEqual({ ok: true, message: evil });
  });
});
