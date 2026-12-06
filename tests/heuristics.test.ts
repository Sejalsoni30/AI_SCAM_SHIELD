import { describe, expect, it } from "vitest";
import { SAMPLE_CASES } from "@/data/samples";
import { runHeuristics } from "@/lib/heuristics";

describe("heuristic scam detection engine", () => {
  it("scores Sample 1 (Fake Bank KYC SMS) as High", () => {
    const sample = SAMPLE_CASES.find((s) => s.id === "kyc-sms")!;
    const result = runHeuristics(sample.input);
    expect(result.verdict).toBe("high");
    expect(result.score).toBeGreaterThanOrEqual(60);
    expect(result.inputKind).toBe("text");
    expect(result.redFlags.length).toBeGreaterThanOrEqual(3);
  });

  it("scores Sample 2 (UPI QR / Collect Lure) as High", () => {
    const sample = SAMPLE_CASES.find((s) => s.id === "upi-collect")!;
    const result = runHeuristics(sample.input);
    expect(result.verdict).toBe("high");
    expect(result.score).toBeGreaterThanOrEqual(60);
    expect(result.scamType).toContain("UPI");
  });

  it("scores Sample 3 (Telegram Task Job Scam) as High or Medium", () => {
    const sample = SAMPLE_CASES.find((s) => s.id === "job-telegram")!;
    const result = runHeuristics(sample.input);
    expect(["medium", "high"]).toContain(result.verdict);
    expect(result.score).toBeGreaterThanOrEqual(30);
    expect(result.scamType).toContain("Job");
  });

  it("scores Sample 4 (Legitimate Bank OTP Alert) as Low", () => {
    const sample = SAMPLE_CASES.find((s) => s.id === "legit-otp")!;
    const result = runHeuristics(sample.input);
    expect(result.verdict).toBe("low");
    expect(result.score).toBeLessThan(30);
  });

  it("scores Sample 5 (Lookalike URL) as High and detects url inputKind", () => {
    const sample = SAMPLE_CASES.find((s) => s.id === "lookalike-url")!;
    const result = runHeuristics(sample.input);
    expect(result.inputKind).toBe("url");
    expect(result.verdict).toBe("high");
    expect(result.score).toBeGreaterThanOrEqual(60);
  });

  it("guards against false positives on standard HDFC OTP alerts", () => {
    const legit =
      "Your OTP is 123456. Do not share it with anyone. - HDFC Bank";
    const result = runHeuristics(legit);
    expect(result.verdict).toBe("low");
    expect(result.score).toBeLessThan(30);
  });

  it("detects Hinglish urgency and money-lure keywords", () => {
    const hinglish =
      "Turant verify karein warna aapka account block ho jayega! Inaam paane ke liye paise bhejo aur OTP bhejo.";
    const result = runHeuristics(hinglish);
    expect(result.verdict).toBe("high");
    expect(result.score).toBeGreaterThanOrEqual(60);
  });

  it("detects IP host, @ trick, punycode, and excessive subdomains in URLs", () => {
    const ipUrl = runHeuristics("http://192.168.1.45/login/verify");
    expect(ipUrl.inputKind).toBe("url");
    expect(ipUrl.score).toBeGreaterThanOrEqual(35);

    const atAndPunycode = runHeuristics(
      "https://sbi.co.in@xn--g00gle-xyz.top/a/b"
    );
    expect(atAndPunycode.verdict).toBe("high");
  });

  it("detects brand-lookalike domains such as paytrn and g00gle", () => {
    const paytrn = runHeuristics("https://paytrn-rewards.com/claim");
    expect(paytrn.redFlags.some((f) => f.id === "suspicious-url")).toBe(true);
    expect(paytrn.score).toBeGreaterThanOrEqual(30);

    const googleLookalike = runHeuristics("http://g00gle-security.xyz/verify");
    expect(googleLookalike.verdict).toBe("high");
  });

  it("does not flag official bank domains as lookalikes", () => {
    const official = runHeuristics("https://www.hdfcbank.com/");
    expect(official.verdict).toBe("low");
    expect(official.score).toBe(0);
  });

  it("detects AnyDesk remote access and digital arrest scams", () => {
    const msg =
      "CBI Officer: Digital arrest warrant issued. Stay on video call, do not tell anyone, and install AnyDesk immediately.";
    const result = runHeuristics(msg);
    expect(result.verdict).toBe("high");
    expect(result.score).toBeGreaterThanOrEqual(60);
  });

  it("clamps score between 0 and 100 even when every signal fires", () => {
    const extreme =
      "URGENT!! FINAL WARNING!! CBI Police digital arrest! Your SBI KYC blocked within 24 hours! Share OTP, CVV, PIN, Aadhaar, PAN! Scan QR code to receive Rs 50,000 cashback! Install AnyDesk APK! Call now and do not tell anyone! http://sbi-kyc.xyz@192.168.1.1/login/verify";
    const result = runHeuristics(extreme);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.verdict).toBe("high");
  });

  it("includes cybercrime.gov.in / 1930 and official bank channel advice in templates", () => {
    const result = runHeuristics(SAMPLE_CASES[0].input);
    const combined = [...result.doList, ...result.dontList].join(" ");
    expect(combined).toContain("1930");
    expect(combined).toContain("cybercrime.gov.in");
    expect(combined.toLowerCase()).toContain("card");
  });
});
