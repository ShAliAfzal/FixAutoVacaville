import { describe, expect, it } from "vitest";
import { priceReplyForQuery } from "@/lib/priceLookup";

const phone = "(707) 898-7313";

describe("chatbot price replies", () => {
  it("quotes a posted oil change price when the customer asks for it", () => {
    const oil = priceReplyForQuery("how much is an oil change", phone);
    expect(oil.kind).toBe("one");
    expect(oil.text).toContain("Regular $65 / Synthetic $85");
  });

  it("quotes the selected service price when the customer asks how much", () => {
    const selected = priceReplyForQuery("how much", phone, "oil-change");
    expect(selected.kind).toBe("one");
    expect(selected.text).toContain("Regular $65 / Synthetic $85");
  });

  it("uses the call or request fallback when that service has no posted price", () => {
    const brakes = priceReplyForQuery("how much", phone, "brakes");
    expect(brakes.kind).toBe("none");
    expect(brakes.text).toContain("Pricing depends on the vehicle");
    expect(brakes.text).toContain(phone);

    const collision = priceReplyForQuery("how much is collision repair", phone);
    expect(collision.kind).toBe("none");
    expect(collision.text).toContain("I can take your request");
  });

  it("does not dump the full price list for a general how much question", () => {
    const general = priceReplyForQuery("how much?", phone);
    expect(general.kind).toBe("none");
    expect(general.text).toContain("Pricing depends on the vehicle");
    expect(general.text).not.toContain("Here are our posted prices");
  });
});
