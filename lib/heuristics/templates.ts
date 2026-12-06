import type { Severity } from "@/lib/types";
import type { ScamCategory } from "./matchHelper";

export interface CategoryTemplate {
  scamType: string;
  doList: string[];
  dontList: string[];
}

const TEMPLATES: Record<ScamCategory, CategoryTemplate> = {
  upi_fraud: {
    scamType: "UPI Collect / QR Fraud",
    doList: [
      "Verify any incoming payment directly inside your official UPI or bank app without tapping links.",
      "Decline and block the sender in PhonePe, Google Pay, or Paytm if you see an unexpected collect request.",
      "If you lost money, call 1930 immediately or report at cybercrime.gov.in and freeze your account via your bank's official helpline.",
    ],
    dontList: [
      "Never enter your UPI PIN or scan a QR code to RECEIVE money—PINs are only for sending money.",
      "Do not approve unknown collect requests or tap cashback claim links.",
    ],
  },
  bank_kyc: {
    scamType: "Fake KYC / Bank Block Phishing",
    doList: [
      "Open your bank's official mobile app or call the customer care number printed on the back of your debit/credit card to check KYC status.",
      "Delete the message and report the SMS/number on Chakshu (sancharsaathi.gov.in) or cybercrime.gov.in.",
      "If you clicked or shared details, call 1930 and block your card/netbanking immediately.",
    ],
    dontList: [
      "Do not click shortened links or unverified URLs claiming your account will be blocked.",
      "Never share your OTP, ATM PIN, CVV, PAN, or Aadhaar on chat or phone calls.",
    ],
  },
  job_task: {
    scamType: "Task / Work-From-Home Job Scam",
    doList: [
      "Verify the company's official website and careers portal before engaging with recruiters.",
      "Block the Telegram/WhatsApp group and report payment handles at cybercrime.gov.in or by calling 1930.",
      "Warn friends or family if you were referred into a 'prepaid task' group.",
    ],
    dontList: [
      "Never pay registration fees, security deposits, or 'VIP task' top-ups to earn wages.",
      "Do not trust screenshots of big payouts shown in Telegram channels.",
    ],
  },
  lottery_prize: {
    scamType: "Lottery / Cashback Prize Scam",
    doList: [
      "Check official offers only inside the verified brand app or website.",
      "Report fraudulent prize messages or payment requests at cybercrime.gov.in or call 1930.",
    ],
    dontList: [
      "Never pay 'processing fees', 'GST', or 'customs clearance' to claim a prize you never entered.",
      "Do not share bank details or click unknown reward links.",
    ],
  },
  digital_arrest: {
    scamType: "Digital Arrest / Authority Impersonation",
    doList: [
      "Disconnect the call immediately and verify independently through your local police station or official helpline.",
      "Remember: Indian law enforcement (CBI, ED, Police, TRAI) NEVER conducts 'digital arrests' or demands money on video calls.",
      "Report the incident at cybercrime.gov.in or dial 1930 right away.",
    ],
    dontList: [
      "Do not stay on continuous Skype/WhatsApp video calls or follow secrecy instructions ('do not tell anyone').",
      "Never transfer money to 'safe custody' or 'verification' bank accounts.",
    ],
  },
  remote_access: {
    scamType: "Remote Access / Malware APK Scam",
    doList: [
      "Uninstall AnyDesk, TeamViewer, QuickSupport, or any unknown APK immediately and turn off mobile data/Wi-Fi.",
      "Contact your bank using the official app or the number on the back of your card to secure your accounts.",
      "Call 1930 or file a complaint at cybercrime.gov.in if any transaction occurred.",
    ],
    dontList: [
      "Never install screen-sharing apps or APK files sent over WhatsApp/SMS by customer support.",
      "Do not read out your 9-digit AnyDesk code or grant accessibility permissions.",
    ],
  },
  courier_customs: {
    scamType: "Fake Courier / Customs Parcel Scam",
    doList: [
      "Track parcels only on the official India Post, FedEx, or DHL website using your real tracking ID.",
      "Report fake customs threats at cybercrime.gov.in or dial 1930.",
    ],
    dontList: [
      "Do not transfer money for 'seized parcel clearance' or talk to 'customs/NCB officers' on video calls.",
      "Never click tracking links from unknown mobile numbers.",
    ],
  },
  phishing_url: {
    scamType: "Phishing / Lookalike Link",
    doList: [
      "Navigate to services by typing the official website address yourself or using the official app.",
      "If you entered credentials on the link, change your passwords immediately and alert your bank via the number on your card.",
      "Report phishing domains at cybercrime.gov.in or call 1930.",
    ],
    dontList: [
      "Do not log in, enter OTPs, or download files from lookalike or shortened URLs.",
      "Do not trust a link just because it contains a familiar brand name.",
    ],
  },
  credential_theft: {
    scamType: "OTP / Credential Harvesting Scam",
    doList: [
      "Use your bank's official app or the customer care number on the back of your card for any verification.",
      "If you shared an OTP or card number, call 1930 and report at cybercrime.gov.in immediately.",
    ],
    dontList: [
      "Never share OTPs, PINs, CVVs, passwords, or Aadhaar/PAN details with anyone over call, SMS, or links.",
    ],
  },
  general_scam: {
    scamType: "Suspicious Social Engineering",
    doList: [
      "Pause and verify the claim independently using the official app or the number on your bank card.",
      "Report suspicious scam attempts at cybercrime.gov.in or call 1930 if money or data is at risk.",
    ],
    dontList: [
      "Do not act under urgency, secrecy, or fear.",
      "Never send money or credentials to unverified contacts.",
    ],
  },
  safe: {
    scamType: "No Obvious Scam Pattern Detected",
    doList: [
      "Still double-check the sender ID and verify any unexpected requests through your bank's official app or the number on your card.",
      "If anything still feels suspicious or you notice unauthorized activity, call 1930 or report at cybercrime.gov.in.",
    ],
    dontList: [
      "Never share your OTP, UPI PIN, CVV, or password—even if a message appears to come from a trusted brand.",
    ],
  },
};

export function getTemplateForCategory(category: ScamCategory): CategoryTemplate {
  return TEMPLATES[category] ?? TEMPLATES.general_scam;
}

export function buildSummary(
  verdict: Severity,
  scamType: string,
  flagLabels: string[]
): string {
  if (verdict === "low" && flagLabels.length === 0) {
    return "No strong scam indicators were detected in this message. It looks consistent with a normal informational alert, though you should always stay cautious and verify unexpected requests via official apps.";
  }

  const topFlags = flagLabels.slice(0, 3).join(", ");
  if (verdict === "high") {
    return `High risk of ${scamType}. Multiple warning signs were found (${topFlags}). Do not click links, share OTPs/PINs, or send money—verify only through official channels.`;
  }

  if (verdict === "medium") {
    return `Moderate risk (${scamType}). Warning signs detected include ${topFlags}. Pause and verify independently using an official app or website before taking action.`;
  }

  return `Low overall risk, though minor signals were noted (${topFlags}). Stay cautious and never share OTPs, PINs, or personal details.`;
}
