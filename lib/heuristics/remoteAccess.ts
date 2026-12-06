import { DetectorOutput, findRegexMatches, makeRedFlag } from "./matchHelper";

const REMOTE_ACCESS_PATTERNS = [
  /\b(?:anydesk|teamviewer|quicksupport|rustdesk|ammyy|ultraviewer)\b/gi,
  /\b(?:install (?:this |the )?app|download (?:this |the )?(?:app|apk)|\.apk\b|screen[- ]?shar(?:e|ing))\b/gi,
];

export function detectRemoteAccess(text: string): DetectorOutput {
  const matches = findRegexMatches(text, REMOTE_ACCESS_PATTERNS);
  if (matches.length === 0) {
    return { flag: null, categories: [] };
  }

  return {
    flag: makeRedFlag(
      "remote-access",
      "Remote Access Tool or APK Install Request",
      "high",
      28,
      matches,
      "Scammers ask victims to install AnyDesk, TeamViewer, or unknown APK files so they can view your screen and steal OTPs or banking access."
    ),
    categories: ["remote_access"],
    signalTag: "remote_access",
  };
}
