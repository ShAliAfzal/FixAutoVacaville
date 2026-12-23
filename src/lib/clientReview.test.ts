import { describe, expect, it } from "vitest";
import {
  answersMapFromStored,
  labeledReviewAnswers,
  sanitizeReviewAnswers,
} from "@/lib/clientReview";

describe("client review answers", () => {
  it("keeps known filled fields and drops unknown or empty ones", () => {
    const answers = sanitizeReviewAnswers({
      "posted:oil-change": " OK ",
      "service:brakes:price": "estimate only",
      unknown: "nope",
      "extra:other": "   ",
    });
    expect(answers).toEqual({
      "posted:oil-change": "OK",
      "service:brakes:price": "estimate only",
    });
  });

  it("labels saved answers for the page and admin", () => {
    const labeled = labeledReviewAnswers({ "posted:oil-change": "OK" });
    expect(labeled[0]?.section).toBe("Posted prices");
    expect(labeled[0]?.value).toBe("OK");
    expect(labeled[0]?.filled).toBe(true);
    expect(labeled[0]?.savedAt).toBeTruthy();
    expect(answersMapFromStored(JSON.stringify(labeled))).toEqual({
      "posted:oil-change": "OK",
    });
  });

  it("drops a FAQ answer after it is put back to the original wording", () => {
    const answers = sanitizeReviewAnswers({
      "faq:rental:3":
        "We update you as parts and labor progress. Contact your adjuster before your authorized rental days run out so coverage can be extended when appropriate.",
    });
    expect(answers).toEqual({});
  });

  it("saves only FAQ answers that were edited", () => {
    const answers = sanitizeReviewAnswers({
      "faq:collision-repair:0": "No. In California you have the right to choose the repair shop that fixes your vehicle. Your insurer may suggest a shop, but the decision is yours. Tell your adjuster you are using Fix Auto Vacaville and we will take it from there.",
      "faq:collision-repair:1": "Most repairs take 3 to 7 days.",
    });
    expect(answers["faq:collision-repair:0"]).toBeUndefined();
    expect(answers["faq:collision-repair:1"]).toBe("Most repairs take 3 to 7 days.");
    const labeled = labeledReviewAnswers(answers);
    expect(labeled[0]?.edited).toBe(true);
    expect(labeled[0]?.original).toContain("It depends on the extent of the damage");
  });

  it("keeps the earlier save date when a field value did not change", () => {
    const first = labeledReviewAnswers(
      { "service:brakes:notes": "test" },
      "2026-12-23T13:00:00.000Z",
    );
    const second = labeledReviewAnswers(
      { "service:brakes:notes": "test", "extra:other": "hours" },
      "2026-12-23T14:00:00.000Z",
      first,
    );
    expect(second.find((row) => row.key === "service:brakes:notes")?.savedAt).toBe(
      "2026-12-23T13:00:00.000Z",
    );
    expect(second.find((row) => row.key === "extra:other")?.savedAt).toBe(
      "2026-12-23T14:00:00.000Z",
    );
  });
});
