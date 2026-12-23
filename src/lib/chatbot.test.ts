import { describe, expect, it } from "vitest";
import { isPriceQuestion } from "@/lib/chatbot";

describe("chatbot price detection", () => {
  it("treats cost questions as price asks and leaves normal answers alone", () => {
    expect(isPriceQuestion("how much is an oil change")).toBe(true);
    expect(isPriceQuestion("what is the price")).toBe(true);
    expect(isPriceQuestion("2018 Honda Civic")).toBe(false);
    expect(isPriceQuestion("oil leak")).toBe(false);
    expect(isPriceQuestion("Collision Repair")).toBe(false);
  });
});
