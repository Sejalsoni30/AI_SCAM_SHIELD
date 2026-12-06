import type { ScamReport } from "@/lib/types";

export const SEED_REPORTS: ScamReport[] = [
  {
    id: "seed-1",
    createdAt: "2026-12-05T10:15:00.000Z",
    category: "Fake KYC / Bank Block Phishing",
    channel: "sms",
    description:
      "Received an SMS claiming my SBI YONO KYC expired and my account would be blocked tonight unless I clicked a shortened link.",
    redactedExample:
      "Dear Customer, your SBI KYC is suspended. Update within 24 hours at https://bit.ly/[REDACTED] or call [PHONE].",
    upvotes: 14,
    status: "visible",
  },
  {
    id: "seed-2",
    createdAt: "2026-12-05T08:40:00.000Z",
    category: "UPI Collect / QR Fraud",
    channel: "upi",
    description:
      "OLX buyer offered to pay an advance via QR code and insisted I enter my UPI PIN to receive the money.",
    redactedExample:
      "Scan this QR on PhonePe and enter UPI PIN [OTP] to receive Rs 4,500 advance from [UPI_ID].",
    upvotes: 19,
    status: "visible",
  },
  {
    id: "seed-3",
    createdAt: "2026-12-04T18:20:00.000Z",
    category: "Task / Work-From-Home Job Scam",
    channel: "whatsapp",
    description:
      "Recruiter on WhatsApp offered Rs 5,000/day for liking YouTube videos, then moved to Telegram and asked for a Rs 1,000 prepaid VIP task deposit.",
    redactedExample:
      "Part-time WFH job! Earn Rs 3,000-8,000 daily by liking videos. Join Telegram and pay Rs [OTP] registration fee.",
    upvotes: 23,
    status: "visible",
  },
  {
    id: "seed-4",
    createdAt: "2026-12-04T14:05:00.000Z",
    category: "Digital Arrest / Authority Impersonation",
    channel: "call",
    description:
      "Automated IVR claimed my mobile number would be disconnected by TRAI in 2 hours and transferred me to someone posing as CBI on video call.",
    redactedExample:
      "TRAI notice: illegal parcel found in your name. Stay on video call with CBI officer, keep confidential, do not tell anyone.",
    upvotes: 11,
    status: "visible",
  },
  {
    id: "seed-5",
    createdAt: "2026-12-03T16:50:00.000Z",
    category: "Fake Courier / Customs Parcel Scam",
    channel: "sms",
    description:
      "Fake India Post message stating a parcel could not be delivered due to incomplete address and asking for card details for a Rs 25 redelivery fee.",
    redactedExample:
      "India Post: Your package is on hold. Pay Rs 25 redelivery fee at https://indiapost-track.xyz/[REDACTED].",
    upvotes: 8,
    status: "visible",
  },
];
