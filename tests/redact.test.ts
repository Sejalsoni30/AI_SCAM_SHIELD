import { describe, expect, it } from "vitest";
import { createRedactedSnippet, redactText } from "@/lib/db/redact";

describe("privacy redaction (redact.ts)", () => {
  it("masks Indian and international phone numbers", () => {
    const out = redactText("Call +91 98765 43210 or 9876543210 immediately.");
    expect(out).not.toContain("98765");
    expect(out).not.toContain("43210");
    expect(out).toContain("[PHONE]");
  });

  it("masks email addresses", () => {
    const out = redactText("Reply to scammer.help@gmail.com for refund.");
    expect(out).not.toContain("scammer.help@gmail.com");
    expect(out).toContain("[EMAIL]");
  });

  it("masks UPI IDs without confusing them with emails", () => {
    const out = redactText("Send Rs 500 to fastcash99@okaxis or 9876543210@ybl");
    expect(out).not.toContain("fastcash99@okaxis");
    expect(out).not.toContain("9876543210@ybl");
    expect(out).toContain("[UPI_ID]");
  });

  it("masks OTP and PIN digit runs (4-8 digits)", () => {
    const out = redactText("Your OTP is 482910 and PIN is 1234.");
    expect(out).not.toContain("482910");
    expect(out).not.toContain("1234");
    expect(out).toContain("[OTP]");
  });

  it("masks Aadhaar, PAN, and card number patterns", () => {
    const out = redactText(
      "PAN ABCDE1234F Aadhaar 1234 5678 9012 Card 4111 2222 3333 4444"
    );
    expect(out).not.toContain("ABCDE1234F");
    expect(out).not.toContain("5678");
    expect(out).not.toContain("4111");
    expect(out).toContain("[PAN]");
    expect(out).toContain("[AADHAAR]");
    expect(out).toContain("[CARD]");
  });

  it("masks URL paths and query params while keeping only the domain", () => {
    const out = redactText(
      "Click https://sbi-kyc.xyz/login/verify?token=secret123&phone=9876543210 now"
    );
    expect(out).toContain("https://sbi-kyc.xyz/[REDACTED]");
    expect(out).not.toContain("secret123");
    expect(out).not.toContain("verify");

    const shortenerOut = redactText("Update at https://bit.ly/sbi-kyc-now now");
    expect(shortenerOut).toBe("Update at https://bit.ly/[REDACTED] now");
  });

  it("truncates snippets to max 160 characters", () => {
    const longInput = "URGENT scam alert! ".repeat(20);
    const snippet = createRedactedSnippet(longInput, 160);
    expect(snippet.length).toBeLessThanOrEqual(160);
    expect(snippet.endsWith("...")).toBe(true);
  });
});
