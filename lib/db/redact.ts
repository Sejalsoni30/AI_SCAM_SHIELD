const COMBINED_URL_RE =
  /\b(?:(?:https?:\/\/|www\.)[^\s<>"']+|(?:bit\.ly|tinyurl\.com|cutt\.ly|t\.co|rb\.gy|is\.gd|shorturl\.at|ow\.ly)\/[^\s<>"']+)/gi;

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

const UPI_RE = /\b[A-Za-z0-9._-]{2,}@[A-Za-z]{2,15}\b/g;

const CARD_RE = /\b(?:\d[ -]?){13,19}\b/g;

const AADHAAR_RE = /\b\d{4}[ -]\d{4}[ -]\d{4}\b|\b\d{12}\b/g;

const PAN_RE = /\b[A-Z]{5}\d{4}[A-Z]\b/gi;

const PHONE_RE =
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{5}[\s.-]?\d{5}\b|\b(?:\+?\d{1,3}[\s.-]?)?\d{10}\b/g;

const OTP_PIN_RE = /\b\d{4,8}\b/g;

function maskUrl(rawUrl: string): string {
  const trailingPunctMatch = rawUrl.match(/[.,!?;:)\]]+$/);
  const trailing = trailingPunctMatch ? trailingPunctMatch[0] : "";
  const cleanUrl = trailing ? rawUrl.slice(0, -trailing.length) : rawUrl;

  const hasProtocol = /^https?:\/\//i.test(cleanUrl);
  const toParse = hasProtocol ? cleanUrl : `https://${cleanUrl}`;

  try {
    const parsed = new URL(toParse);
    const scheme = hasProtocol ? `${parsed.protocol}//` : "";
    const host = parsed.hostname;
    const hasPathOrQuery =
      (parsed.pathname && parsed.pathname !== "/") ||
      Boolean(parsed.search) ||
      Boolean(parsed.hash);
    const masked = hasPathOrQuery ? `${scheme}${host}/[REDACTED]` : `${scheme}${host}`;
    return `${masked}${trailing}`;
  } catch {
    return `[URL]${trailing}`;
  }
}

/**
 * Redacts PII, secrets, financial identifiers, and URL paths/queries from untrusted input.
 * Keeps only URL domains so scam pattern context remains readable without exposing tokens or links.
 */
export function redactText(input: string): string {
  if (!input) return "";

  let text = input;

  // 1. Mask URLs (keep domain only, strip userinfo/path/query/fragment)
  text = text.replace(COMBINED_URL_RE, (match) => maskUrl(match));

  // 2. Mask emails before UPI IDs (emails contain a dot in domain)
  text = text.replace(EMAIL_RE, "[EMAIL]");

  // 3. Mask UPI IDs (e.g., name@okaxis, 9876543210@ybl)
  text = text.replace(UPI_RE, "[UPI_ID]");

  // 4. Mask card numbers (13-19 digits), Aadhaar (12 digits), and PAN
  text = text.replace(CARD_RE, (match) => {
    const digitsOnly = match.replace(/\D/g, "");
    return digitsOnly.length >= 13 && digitsOnly.length <= 19 ? "[CARD]" : match;
  });
  text = text.replace(AADHAAR_RE, "[AADHAAR]");
  text = text.replace(PAN_RE, "[PAN]");

  // 5. Mask phone numbers (10+ digits with optional country code/separators)
  text = text.replace(PHONE_RE, (match) => {
    const digitsOnly = match.replace(/\D/g, "");
    return digitsOnly.length >= 10 && digitsOnly.length <= 13 ? "[PHONE]" : match;
  });

  // 6. Mask OTP/PIN-like 4-8 digit runs
  text = text.replace(OTP_PIN_RE, "[OTP]");

  return text.replace(/\s+/g, " ").trim();
}

/**
 * Produces a redacted snippet bounded to maxLength characters (default 160).
 */
export function createRedactedSnippet(input: string, maxLength = 160): string {
  const redacted = redactText(input);
  if (redacted.length <= maxLength) {
    return redacted;
  }
  if (maxLength <= 3) {
    return redacted.slice(0, maxLength);
  }
  return `${redacted.slice(0, maxLength - 3).trimEnd()}...`;
}
