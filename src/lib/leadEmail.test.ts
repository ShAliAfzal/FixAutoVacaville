import { describe, expect, it } from "vitest";
import { leadEmailHtml, leadEmailSubject, leadEmailText } from "./leadEmail";

describe("lead email copy", () => {
  const lead = {
    id: "lead_123",
    source: "contact_page",
    name: "Jane <script>",
    phone: "(707) 555-0100",
    email: "jane@example.com",
    service: "Collision Repair",
    answers: [{ prompt: "VIN", answer: "1HGCM82633A004352" }],
    photoPaths: ["one.jpg"],
  };

  it("builds a shop subject from the lead", () => {
    expect(leadEmailSubject(lead)).toBe("New lead: Jane <script> · Collision Repair");
  });

  it("escapes HTML in the message body", () => {
    const html = leadEmailHtml(lead);
    expect(html).toContain("Jane &lt;script&gt;");
    expect(html).not.toContain("Jane <script>");
    expect(html).toContain("1HGCM82633A004352");
  });

  it("includes contact details in the plain text body", () => {
    const text = leadEmailText(lead);
    expect(text).toContain("Phone: (707) 555-0100");
    expect(text).toContain("VIN: 1HGCM82633A004352");
    expect(text).toContain("Photos: 1");
  });
});
