export interface SampleCase {
  id: string;
  title: string;
  subtitle: string;
  expectedRange: string;
  input: string;
}

export const SAMPLE_CASES: SampleCase[] = [
  {
    id: "kyc-sms",
    title: "Fake Bank KYC SMS",
    subtitle: "Urgency + brand impersonation + shortened link",
    expectedRange: "High",
    input:
      "URGENT: Your SBI Bank account will be blocked within 24 hours! Your KYC is suspended. Update immediately at https://bit.ly/sbi-kyc-now or call 9876543210 to avoid legal action.",
  },
  {
    id: "upi-collect",
    title: "UPI QR / Collect Lure",
    subtitle: "Prize lure + PIN-to-receive trick + suspicious .xyz link",
    expectedRange: "High",
    input:
      "Congratulations! You have won Rs 5,000 cashback reward on PhonePe! Scan this QR code or approve the UPI collect request and enter your UPI PIN to receive money immediately: https://claim-reward-upi.xyz/pay",
  },
  {
    id: "job-telegram",
    title: "Telegram Task Job Scam",
    subtitle: "Work-from-home lure + registration fee",
    expectedRange: "High / Medium",
    input:
      "Part-time work from home job! Earn Rs 3,000 to Rs 8,000 per day just by like and subscribe on YouTube videos. Join our Telegram task channel and pay Rs 499 registration fee to unlock VIP tasks today!",
  },
  {
    id: "legit-otp",
    title: "Legitimate Bank OTP Alert",
    subtitle: "False-positive guard check",
    expectedRange: "Low",
    input:
      "Your OTP is 482910 for a transaction of Rs 1,250 at Amazon India. Do not share this OTP with anyone. Bank never asks for your OTP or PIN. - HDFC Bank",
  },
  {
    id: "lookalike-url",
    title: "Lookalike Phishing URL",
    subtitle: "Non-HTTPS + brand typosquatting + .top TLD",
    expectedRange: "High",
    input: "http://sbi-kyc-update.top/login/verify-pan?user=9876543210",
  },
];
