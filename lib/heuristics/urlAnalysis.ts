import type { RedFlagMatch, Severity } from "@/lib/types";
import { DetectorOutput, levenshtein, makeRedFlag } from "./matchHelper";

const URL_IN_TEXT_RE =
  /\b(?:https?:\/\/|www\.)[^\s<>"']+|(?:bit\.ly|tinyurl\.com|cutt\.ly|rb\.gy|t\.co|is\.gd|shorturl\.at|ow\.ly)\/[^\s<>"']+/gi;

const BARE_URL_RE = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?$/i;

const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "cutt.ly",
  "rb.gy",
  "t.co",
  "is.gd",
  "shorturl.at",
  "ow.ly",
  "goo.gl",
  "tiny.cc",
]);

const SUSPICIOUS_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "icu",
  "vip",
  "loan",
  "buzz",
  "tk",
  "ml",
  "ga",
  "cf",
  "work",
  "surf",
]);

const OFFICIAL_DOMAINS = new Set([
  "sbi.co.in",
  "onlinesbi.sbi",
  "hdfcbank.com",
  "icicibank.com",
  "axisbank.com",
  "kotak.com",
  "rbi.org.in",
  "incometax.gov.in",
  "uidai.gov.in",
  "indiapost.gov.in",
  "cybercrime.gov.in",
  "npci.org.in",
  "paytm.com",
  "phonepe.com",
  "google.com",
  "amazon.in",
  "amazon.com",
  "flipkart.com",
  "fedex.com",
  "dhl.com",
]);

const BRAND_TOKENS = [
  "sbi",
  "onlinesbi",
  "hdfc",
  "hdfcbank",
  "icici",
  "icicibank",
  "axisbank",
  "kotak",
  "paytm",
  "phonepe",
  "gpay",
  "google",
  "amazon",
  "flipkart",
  "indiapost",
  "incometax",
  "uidai",
  "fedex",
  "npci",
  "rbi",
];

const SENSITIVE_PATH_RE = /(?:login|signin|verify|update|kyc|secure|reward|claim|pan|aadhaar)/i;

function isOfficialHost(host: string): boolean {
  const normalized = host.toLowerCase().replace(/^www\./, "");
  for (const official of OFFICIAL_DOMAINS) {
    if (normalized === official || normalized.endsWith(`.${official}`)) {
      return true;
    }
  }
  return false;
}

function normalizeHomoglyphs(token: string): string {
  return token
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
}

function findLookalikeBrand(host: string): string | null {
  if (isOfficialHost(host)) return null;
  const labels = host.toLowerCase().split(".").slice(0, -1);
  const joined = labels.join("-");
  const normalized = normalizeHomoglyphs(joined);

  for (const brand of BRAND_TOKENS) {
    if (joined.includes(brand) || normalized.includes(brand)) {
      return brand;
    }
    for (const label of labels) {
      const subParts = label.split("-");
      for (const part of subParts) {
        const cleanPart = normalizeHomoglyphs(part);
        if (cleanPart.length >= 4 && brand.length >= 4) {
          const dist = levenshtein(cleanPart, brand);
          if (dist > 0 && dist <= 1) {
            return brand;
          }
        }
      }
    }
  }

  return null;
}

function isIpHost(host: string): boolean {
  return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith("[");
}

export function extractUrlsWithPositions(
  text: string
): Array<{ raw: string; start: number; end: number }> {
  const trimmed = text.trim();
  if (!/\s/.test(trimmed) && BARE_URL_RE.test(trimmed)) {
    const start = text.indexOf(trimmed);
    return [{ raw: trimmed, start, end: start + trimmed.length }];
  }

  const found: Array<{ raw: string; start: number; end: number }> = [];
  const re = new RegExp(URL_IN_TEXT_RE.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const raw = match[0].replace(/[.,!?;:)\]]+$/, "");
    found.push({
      raw,
      start: match.index,
      end: match.index + raw.length,
    });
  }
  return found;
}

export function isStandaloneUrlInput(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  return /^https?:\/\//i.test(trimmed) || /^www\./i.test(trimmed) || BARE_URL_RE.test(trimmed);
}

export function detectUrls(text: string): DetectorOutput {
  const urls = extractUrlsWithPositions(text);
  if (urls.length === 0) {
    return { flag: null, categories: [] };
  }

  const reasons: string[] = [];
  let totalWeight = 0;
  const flaggedMatches: RedFlagMatch[] = [];

  for (const item of urls) {
    const toParse = /^https?:\/\//i.test(item.raw)
      ? item.raw
      : `https://${item.raw}`;

    let parsed: URL;
    try {
      parsed = new URL(toParse);
    } catch {
      continue;
    }

    const host = parsed.hostname.toLowerCase();
    const official = isOfficialHost(host);
    let urlRisk = 0;

    if (/^http:\/\//i.test(item.raw)) {
      urlRisk += 10;
      reasons.push("uses unencrypted http:// instead of https://");
    }

    if (isIpHost(host)) {
      urlRisk += 25;
      reasons.push("uses a raw IP address instead of a domain name");
    }

    if (SHORTENERS.has(host.replace(/^www\./, ""))) {
      urlRisk += 18;
      reasons.push(`uses URL shortener (${host}) that hides the true destination`);
    }

    const tld = host.split(".").pop() ?? "";
    if (SUSPICIOUS_TLDS.has(tld)) {
      urlRisk += 18;
      reasons.push(`uses high-risk TLD (.${tld})`);
    }

    if (host.split(".").length >= 4 && !official) {
      urlRisk += 12;
      reasons.push("contains excessive subdomains");
    }

    if (item.raw.includes("@")) {
      urlRisk += 22;
      reasons.push("contains '@' userinfo trick to disguise the real host");
    }

    if (host.includes("xn--")) {
      urlRisk += 20;
      reasons.push("uses punycode (xn--) homograph domain");
    }

    const lookalikeBrand = findLookalikeBrand(host);
    if (lookalikeBrand) {
      urlRisk += 22;
      reasons.push(`impersonates brand "${lookalikeBrand}" on an unofficial domain (${host})`);
    }

    if (item.raw.length > 100 && !official) {
      urlRisk += 8;
      reasons.push("unusually long URL");
    }

    if (!official && SENSITIVE_PATH_RE.test(parsed.pathname + parsed.search)) {
      urlRisk += 14;
      reasons.push("requests login/KYC/verification on an unofficial domain");
    }

    if (urlRisk > 0) {
      totalWeight += urlRisk;
      flaggedMatches.push({
        start: item.start,
        end: item.end,
        text: item.raw,
      });
    }
  }

  if (flaggedMatches.length === 0) {
    return { flag: null, categories: [] };
  }

  const cappedWeight = Math.min(85, totalWeight);
  const severity: Severity =
    cappedWeight >= 25 ? "high" : cappedWeight >= 14 ? "medium" : "low";
  const uniqueReasons = Array.from(new Set(reasons));

  return {
    flag: makeRedFlag(
      "suspicious-url",
      "Suspicious or Phishing Link",
      severity,
      cappedWeight,
      flaggedMatches,
      `Link risk signals: ${uniqueReasons.join("; ")}. Always check the exact domain before tapping.`
    ),
    categories: ["phishing_url"],
    signalTag: "url_risk",
  };
}
