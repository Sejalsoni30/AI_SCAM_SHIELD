import { DetectorOutput, findRegexMatches, makeRedFlag } from "./matchHelper";

const BRAND_OR_AUTHORITY_PATTERNS = [
  /\b(?:sbi|state bank|hdfc|icici|axis bank|kotak|rbi|reserve bank|income tax|it department|uidai|aadhaar|trai|cbi|ed|ncb|cyber cell|police|fedex|dhl|india post|customs|electricity board|mseb|bescom|tpddl|phonepe|paytm|gpay|google pay)\b/gi,
];

const ACTION_OR_THREAT_RE =
  /\b(?:update|verify|kyc|block(?:ed)?|suspend(?:ed)?|disconnect(?:ed)?|arrest|parcel|seized|customs|call\s+(?:\+?\d|this|immediately)|click|http|bit\.ly|tinyurl|claim|reward|cashback|fee|fine|legal|turant|bhejo|approve|scan)\b/i;

export function detectImpersonation(text: string): DetectorOutput {
  const matches = findRegexMatches(text, BRAND_OR_AUTHORITY_PATTERNS);
  if (matches.length === 0) {
    return { flag: null, categories: [] };
  }

  // Only flag impersonation when paired with an action/threat signal (prevents flagging benign bank alerts)
  if (!ACTION_OR_THREAT_RE.test(text)) {
    return { flag: null, categories: [] };
  }

  const isLawEnforcement = matches.some((m) =>
    /\b(?:cbi|ed|ncb|police|cyber cell|trai|income tax|customs)\b/i.test(m.text)
  );
  const isCourier = matches.some((m) =>
    /\b(?:fedex|dhl|india post|customs)\b/i.test(m.text)
  );
  const isUpiApp = matches.some((m) =>
    /\b(?:phonepe|paytm|gpay|google pay)\b/i.test(m.text)
  );

  const categories: DetectorOutput["categories"] = isLawEnforcement
    ? ["digital_arrest"]
    : isCourier
      ? ["courier_customs"]
      : isUpiApp
        ? ["upi_fraud"]
        : ["bank_kyc"];

  return {
    flag: makeRedFlag(
      "impersonation",
      "Authority or Brand Impersonation",
      isLawEnforcement ? "high" : "medium",
      16,
      matches,
      "Scammers impersonate trusted banks, couriers, or government agencies alongside urgent demands to gain instant compliance."
    ),
    categories,
  };
}
