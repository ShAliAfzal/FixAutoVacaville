import { describe, expect, it } from "vitest";
import { parseImageBlock, parseTableBlock, splitContentAndFaqs } from "./markdown";

describe("parseImageBlock", () => {
  it("reads alt, src and caption", () => {
    expect(parseImageBlock('![A hood](/images/blog/hood.jpg "In the booth")')).toEqual({
      alt: "A hood",
      src: "/images/blog/hood.jpg",
      caption: "In the booth",
    });
    expect(parseImageBlock("![A hood](/images/blog/hood.jpg)")).toEqual({
      alt: "A hood",
      src: "/images/blog/hood.jpg",
    });
  });

  it("ignores remote images and normal text", () => {
    expect(parseImageBlock("![x](https://example.com/x.jpg)")).toBeNull();
    expect(parseImageBlock("See [our page](/estimate).")).toBeNull();
  });
});

describe("parseTableBlock", () => {
  it("reads header and rows, keeping empty cells", () => {
    expect(parseTableBlock("| | A | B |\n|---|---|---|\n| **Why?** | one | two |")).toEqual({
      header: ["", "A", "B"],
      rows: [["**Why?**", "one", "two"]],
    });
  });

  it("ignores blocks without a divider row", () => {
    expect(parseTableBlock("| a |\n| b |\n| c |")).toBeNull();
    expect(parseTableBlock("plain text")).toBeNull();
  });
});

describe("splitContentAndFaqs", () => {
  it("separates the trailing FAQ section", () => {
    const { body, faqs } = splitContentAndFaqs(
      "Intro\n\n## Frequently asked questions\n\n### Why?\n\nBecause.\n\n### How?\n\nLike this.",
    );
    expect(body).toBe("Intro");
    expect(faqs).toEqual([
      { q: "Why?", a: "Because." },
      { q: "How?", a: "Like this." },
    ]);
  });
});
