import { describe, expect, it } from "vitest";
import { priceReplyForQuery } from "@/lib/priceLookup";

const phone = "(707) 898-7313";

describe("chatbot price replies", () => {
  it("quotes a posted oil change price when the customer asks for it", () => {
    const oil = priceReplyForQuery("how much is an oil change", phone);
    expect(oil.kind).toBe("one");
    expect(oil.text).toContain("Regular starts at $85 and up");
    expect(oil.text).not.toMatch(/\$65|[Ss]ynthetic|[Mm]inimum/);
  });

  it("quotes the selected service price when the customer asks how much", () => {
    const selected = priceReplyForQuery("how much", phone, "oil-change");
    expect(selected.kind).toBe("one");
    expect(selected.text).toContain("Regular starts at $85 and up");
  });

  it("uses the call or request fallback when that service has no posted price", () => {
    const suspension = priceReplyForQuery("how much", phone, "suspension");
    expect(suspension.kind).toBe("none");
    expect(suspension.text).toContain("Pricing depends on the vehicle");
    expect(suspension.text).toContain(phone);

    const collision = priceReplyForQuery("how much is collision repair", phone);
    expect(collision.kind).toBe("none");
    expect(collision.text).toContain("I can take your request");
  });

  it.each([
    ["how much are new tires", "tires", "New tires start at $65 and up"],
    ["how much to replace my tires", null, "New tires start at $65 and up"],
    ["how much are brakes", null, "Brake job depends on the vehicle, starting at $175 and up"],
    ["how much", "brakes", "starting at $175 and up"],
    ["how much is a new battery", null, "New battery depends on the vehicle, starting at $125 and up"],
    ["how much", "batteries", "starting at $125 and up"],
  ])("quotes the client's starting price for %s (%s)", (query, service, expected) => {
    const reply = priceReplyForQuery(query, phone, service);
    expect(reply.kind).toBe("one");
    expect(reply.text).toContain(expected);
  });

  it("lists new tires first and keeps the other tire prices", () => {
    const tires = priceReplyForQuery("how much", phone, "tires");
    expect(tires.kind).toBe("many");
    expect(tires.text).toMatch(/New tires[\s\S]*Tire balance only[\s\S]*Tire mount and balance[\s\S]*Tire rotation/);
  });

  it("offers the discounted local tow-in with repairs", () => {
    for (const reply of [
      priceReplyForQuery("how much is towing", phone),
      priceReplyForQuery("how much", phone, "towing"),
    ]) {
      expect(reply.text).toContain("discounted local tow-in with repairs");
      expect(reply.text).not.toContain("$");
    }
  });

  it.each([
    "what is your labor rate",
    "mechanic hourly rate",
    "how much is body labor",
    "price for paint and materials",
    "price for paint & materials",
    "what is your minimum service charge",
  ])("does not quote a removed rate for: %s", (query) => {
    const reply = priceReplyForQuery(query, phone, "brakes");
    expect(reply.kind).toBe("none");
    expect(reply.text).not.toContain("$");
  });

  it.each([
    "ac recharge", "oil change", "tires", "new tires", "brake job", "new battery", "wheel alignment",
    "diagnostic", "smog", "safety check", "detailing", "towing",
  ])("leaves the fee and tax line out of the answer for: %s", (service) => {
    const reply = priceReplyForQuery(`how much is ${service}`, phone);
    expect(reply.text).not.toMatch(/minimum|service fee|3\.5%|\btax\b|certificate|storage/i);
    expect(reply).not.toHaveProperty("details");
  });

  it("does not dump the full price list for a general how much question", () => {
    const general = priceReplyForQuery("how much?", phone);
    expect(general.kind).toBe("none");
    expect(general.text).toContain("Pricing depends on the vehicle");
    expect(general.text).not.toContain("Here are our posted prices");
  });
});
