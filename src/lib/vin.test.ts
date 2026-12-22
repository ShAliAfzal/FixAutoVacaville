import { describe, expect, it, vi } from "vitest";
import {
  exactOcrVinReads,
  isValidVinCheckDigit,
  isValidVinFormat,
  normalizeVin,
  ocrVinCandidates,
} from "@/lib/vin";
import { extractVinCandidates } from "@/lib/vinOcr";
import { bestVinFromPayloads, extractVinFromPayload } from "@/lib/vinPayload";
import {
  decodeVinWithNhtsa,
  clearVinDecodeCache,
  nhtsaDecodeSucceeded,
  publicSuggestedVin,
  vinLookupCopy,
} from "@/lib/vinDecode";
import { quoteReward } from "@/lib/rewards";
import {
  isNamedServiceQuery,
  priceReplyForQuery,
  priceReplyForSelectedService,
  shouldQuotePrice,
} from "@/lib/priceLookup";

describe("VIN validation", () => {
  it("accepts known valid VINs", () => {
    for (const vin of ["1M8GDM9AXKP042788", "1HGCM82633A004352", "1G4AH59H45G118341"]) {
      expect(isValidVinFormat(vin)).toBe(true);
      expect(isValidVinCheckDigit(vin)).toBe(true);
    }
  });

  it("rejects invalid check digits", () => {
    expect(isValidVinCheckDigit("1M8GDM9A1KP042788")).toBe(false);
    expect(isValidVinCheckDigit("1M8GDM9AXKP042783")).toBe(false);
  });

  it("rejects wrong length and I/O/Q", () => {
    expect(isValidVinFormat("1M8GDM9AXKP04278")).toBe(false);
    expect(isValidVinFormat("1M8GDM9AXKP0427888")).toBe(false);
    expect(isValidVinFormat("1M8GDM9AXKP04278I")).toBe(false);
    expect(isValidVinFormat("1M8GDM9AXKP04278O")).toBe(false);
    expect(isValidVinFormat("1M8GDM9AXKP04278Q")).toBe(false);
  });

  it("normalizes spaces and hyphens", () => {
    expect(normalizeVin("1hgcm82633a004352")).toBe("1HGCM82633A004352");
    expect(normalizeVin("1HG CM826-33A004352")).toBe("1HGCM82633A004352");
  });
});

describe("VIN payload extraction", () => {
  it("strips a leading I from an 18-character barcode", () => {
    expect(extractVinFromPayload("I1HGCM82633A004352")?.vin).toBe("1HGCM82633A004352");
  });

  it("reads a VIN from a QR URL and ignores codes with no VIN", () => {
    expect(extractVinFromPayload("https://example.com/v?vin=1HGCM82633A004352")?.vin).toBe(
      "1HGCM82633A004352",
    );
    expect(extractVinFromPayload("https://example.com/promo")).toBeNull();
  });

  it("reads a registration barcode payload with extra fields", () => {
    expect(extractVinFromPayload("%01FTWW33P96EB84742C42252Y1")?.vin).toBe("1FTWW33P96EB84742");
  });

  it("prefers the check-digit VIN when a scan returns a misread beside the real one", () => {
    expect(extractVinFromPayload("%01FTWW73P96EB84742173520992252Y1")?.vin).not.toBe(
      "3P96EB84742173520",
    );
    expect(
      bestVinFromPayloads([
        "%01FTWW73P96EB84742173520992252Y1",
        "%01FTWW33P96EB84742C42252Y1",
      ])?.vin,
    ).toBe("1FTWW33P96EB84742");
  });
});

describe("OCR correction", () => {
  it("keeps an already valid VIN and does not invent lookalike variants", () => {
    expect(ocrVinCandidates("1HGCM82633A004352")).toEqual(["1HGCM82633A004352"]);
    expect(ocrVinCandidates("1M8GDM9AXKP042788")).toEqual(["1M8GDM9AXKP042788"]);
  });

  it("does not insert, delete, or shift characters to make a VIN", () => {
    expect(exactOcrVinReads("M8GDM9AXKP042788")).toEqual([]);
    expect(exactOcrVinReads("1M8GDM9AXKP0427888")).toEqual([]);
    expect(extractVinCandidates("XX1M8GDM9AXKP042788")).toEqual([]);
    expect(extractVinCandidates("M8GDM9YAXKP042788")).toEqual(["M8GDM9YAXKP042788"]);
    expect(extractVinCandidates("M8GDM9YAXKP042788")).not.toContain("1M8GDM9AXKP042788");
    expect(isValidVinCheckDigit("M8GDM9YAXKP042788")).toBe(true);
  });

  it("reads an exact 17-character VIN from spaced OCR text", () => {
    expect(exactOcrVinReads("VIN 1M8GDM9AXKP042788")).toEqual(["1M8GDM9AXKP042788"]);
    expect(exactOcrVinReads("1 M 8 G D M 9 A X K P 0 4 2 7 8 8")).toEqual(["1M8GDM9AXKP042788"]);
  });
});

describe("decode API", () => {
  it("treats a down API as unavailable without dropping the VIN", async () => {
    clearVinDecodeCache();
    const fetchImpl = vi.fn(async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    const result = await decodeVinWithNhtsa("1HGCM82633A004352", fetchImpl);
    expect(result.unavailable).toBe(true);
    expect(result.vin).toBe("1HGCM82633A004352");
    expect(result.ok).toBe(false);
  });

  it("requires ErrorCode 0 even when HTTP would be 200", () => {
    expect(nhtsaDecodeSucceeded("0")).toBe(true);
    expect(nhtsaDecodeSucceeded("1,400")).toBe(false);
  });

  it("never offers a suggested VIN that contains ! and returns one lookup message", () => {
    expect(publicSuggestedVin("1G4!H5!H45!118341")).toBe("");
    const copy = vinLookupCopy(
      { label: "2005 BUICK", unavailable: true, suggestedVin: "1G4!H5!H45!118341" },
      "1G4AH59H45G118341",
    );
    expect(copy.kind).toBe("vehicle");
    expect(copy.text).toBe("Is this your vehicle? 2005 BUICK");
    expect(copy.text).not.toContain("!");
    expect(copy.text).not.toContain("unavailable");
  });
});

describe("rewards", () => {
  it("awards a single $20 for any 5, 6, or 7 steps", () => {
    const ids = [
      "google-review",
      "google-photo",
      "yelp-review",
      "facebook",
      "instagram",
      "email-survey",
      "carwise-review",
    ];
    expect(quoteReward(ids.slice(0, 5)).amount).toBe(20);
    expect(quoteReward(ids.slice(0, 6)).amount).toBe(20);
    expect(quoteReward(ids).amount).toBe(20);
  });

  it("keeps legacy 5-step claims valid", () => {
    expect(quoteReward(["google", "yelp", "photo-tag", "survey", "carwise"]).amount).toBe(20);
  });
});

describe("price lookup", () => {
  it("returns the listed oil price and does not invent a collision price", () => {
    const oil = priceReplyForQuery("how much is an oil change", "(707) 898-7313");
    expect(oil.kind).toBe("one");
    expect(oil.text).toContain("Regular $65 / Synthetic $85");
    expect(oil.text).toContain("depends on the vehicle");
    expect(oil.text).toContain("Minimum service charge $85");
    expect(oil.text).not.toContain("starting at $85");
    expect(oil.details).toContain("3.5%");
    const diagnostic = priceReplyForQuery("how much is a diagnostic", "(707) 898-7313");
    expect(diagnostic.text).toContain("starting at $165 and up");
    const missing = priceReplyForQuery("how much is collision repair", "(707) 898-7313");
    expect(missing.kind).toBe("none");
  });

  it("lists every tire service and matches the mechanic hourly rate", () => {
    const tires = priceReplyForQuery("how much are tires", "(707) 898-7313");
    expect(tires.kind).toBe("many");
    expect(tires.text).toContain("Tire balance only");
    expect(tires.text).toContain("Tire mount and balance");
    expect(tires.text).toContain("$35/25");
    const tirePrice = priceReplyForQuery("tire price", "(707) 898-7313");
    expect(tirePrice.kind).toBe("many");
    const mechanic = priceReplyForQuery("mechanic hourly rate", "(707) 898-7313");
    expect(mechanic.kind).toBe("one");
    expect(mechanic.text).toContain("$205");
    expect(mechanic.text).toContain("per hour");
  });

  it("answers a specific tire rotation question with only that service", () => {
    const price = priceReplyForQuery("tire rotation price", "(707) 898-7313");
    expect(price.kind).toBe("one");
    expect(price.text).toContain("Tire rotation");
    expect(price.text).toContain("$35/25");
    expect(price.text).not.toContain("Which service");
    const cost = priceReplyForQuery("tire rotation cost", "(707) 898-7313");
    expect(cost.kind).toBe("one");
    expect(cost.text).toContain("$35/25");
  });

  it("quotes the selected service and lists posted prices for a general price ask", () => {
    const selected = priceReplyForQuery("how much", "(707) 898-7313", "oil-change");
    expect(selected.kind).toBe("one");
    expect(selected.text).toContain("Regular $65 / Synthetic $85");
    const brakes = priceReplyForQuery("how much", "(707) 898-7313", "brakes");
    expect(brakes.kind).toBe("none");
    const general = priceReplyForQuery("what are your prices", "(707) 898-7313");
    expect(general.kind).toBe("many");
    expect(general.text).toContain("Here are our posted prices");
    expect(general.text).toContain("Regular $65 / Synthetic $85");
    expect(general.text).toContain("starting at $165 and up");
    const named = priceReplyForQuery("smog", "(707) 898-7313");
    expect(named.kind).toBe("one");
    expect(named.text).toContain("$65+8.25");
  });

  it("treats a service name as a price ask without hijacking a normal answer", () => {
    expect(shouldQuotePrice("how much is an oil change")).toBe(true);
    expect(shouldQuotePrice("oil change")).toBe(true);
    expect(isNamedServiceQuery("diagnostic")).toBe(true);
    expect(shouldQuotePrice("2018 Honda Civic")).toBe(false);
    expect(shouldQuotePrice("oil leak")).toBe(false);
    const barePrice = priceReplyForQuery("price", "(707) 898-7313");
    expect(barePrice.kind).toBe("many");
    expect(barePrice.text).toContain("Here are our posted prices");
    expect(barePrice.text).toContain("Oil change");
  });

  it("quotes a selected service price and asks the caller to phone when the list has none", () => {
    const oil = priceReplyForSelectedService("oil-change", "(707) 898-7313");
    expect(oil.kind).toBe("one");
    expect(oil.text).toContain("Regular $65 / Synthetic $85");
    const brakes = priceReplyForSelectedService("brakes", "(707) 898-7313");
    expect(brakes.kind).toBe("none");
    expect(brakes.text).toContain("call us");
    expect(brakes.text).toContain("(707) 898-7313");
    expect(brakes.text).toContain("price of this service");
  });
});
