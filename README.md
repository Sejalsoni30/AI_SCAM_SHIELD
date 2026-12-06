# AI Scam Shield — Detect, Explain & Prevent Digital Scams

**AI Scam Shield** is a privacy-first web app that helps people spot digital scams in suspicious SMS, WhatsApp messages, emails, UPI payment prompts, and URLs. Built with special coverage for scams common in India (UPI collect-request / QR fraud, fake bank KYC blocks, "digital arrest" video calls, Telegram prepaid task scams, fake courier/customs alerts, AnyDesk/APK scams, and Hinglish lures) while remaining effective globally.

> Built for **PromptWars x Sphoorthy Engineering College**.

---

## Key Features

- **Instant Risk Verdict & Score (0–100):** Classifies messages or URLs as **Low**, **Medium**, or **High** risk with an accessible semicircle risk gauge.
- **Inline Red-Flag Highlighting:** Highlights risky phrases, lookalike domains, and UPI/credential traps directly inside the pasted message with hover/tap explanations.
- **Plain-Language Explanations & Action Plans:** Clear summary of why a message looks risky, green **What to do now** steps, red **What NOT to do** warnings, and an Indian Cybercrime Emergency callout (**1930** / `cybercrime.gov.in`) for High-risk verdicts.
- **One-Click Sample Cases:** Test real-world KYC, UPI QR, Telegram job, legitimate OTP (false-positive guard), and lookalike URL examples immediately.
- **Zero-Config Graceful Fallbacks:** Works out-of-the-box with **zero environment variables** (offline heuristics + in-memory store + `localStorage` session mirror), and upgrades automatically when Firebase Firestore and/or Gemini/Anthropic keys are configured.
- **Privacy-First Redaction:** Never stores raw messages—phone numbers, emails, OTPs/PINs, Aadhaar/PAN/card numbers, UPI IDs, and URL paths/queries are automatically redacted server-side before saving a ≤160-character snippet.
- **Scam Awareness Guide (`/learn`):** Searchable, filterable encyclopedia of 9 major scams with 3-step breakdowns and 5 Golden Safety Rules.
- **Community Scam Reports (`/reports`):** Live community pulse stats, upvoting, and a spam-protected report form with automatic redaction.
- **Dark Mode & Accessibility:** System-aware light/dark theme toggle, ARIA live regions, focus rings, and icon+text verdict badges.

---

## Screenshots

| Desktop Analyzer (Light / Dark) | Mobile Analyzer (390px) |
| --- | --- |
| `![Desktop Analyzer](./public/screenshots/desktop-analyzer.png)` | `![Mobile Analyzer](./public/screenshots/mobile-analyzer.png)` |

| Scam Awareness Guide (`/learn`) | Community Reports (`/reports`) |
| --- | --- |
| `![Scam Guide](./public/screenshots/learn-guide.png)` | `![Community Reports](./public/screenshots/community-reports.png)` |

---

## Architecture

```mermaid
flowchart LR
  U["User Input (Text or URL)"] --> V["Zod Validation & Rate Limit"]
  V --> H["Offline Heuristics Engine (lib/heuristics/)"]
  H --> L{"LLM Key Configured?"}
  L -- Yes (<=8s) --> AI["Gemini / Anthropic JSON Analysis"]
  L -- No / Timeout / Error --> M["Merge (50% Rules + 50% AI) or Rules-Only"]
  AI --> M
  M --> R["Redact PII & URL Paths (redact.ts)"]
  R --> DB{"Firebase Env Vars Present?"}
  DB -- Yes --> FS["FirestoreStore (scam_checks) via firebase-admin"]
  DB -- No / Runtime Error --> MEM["MemoryStore + Client localStorage Mirror"]
  FS --> RES["200 JSON Response + Storage Badge"]
  MEM --> RES
```

### Three Resilient Layers

1. **Analysis (`lib/heuristics/` + `lib/llm/`):** Pure deterministic TypeScript detectors always run first (`0–100` score, combination bonus, and legit-OTP false-positive guard). If `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` is present, the LLM layer enhances the verdict within an 8-second `AbortController` timeout and merges scores (`0.5 * heuristic + 0.5 * llm`). Any missing key, timeout, or invalid JSON silently falls back to rules-only.
2. **Storage (`lib/db/`):** A single `Store` interface switches between `FirestoreStore` (server-only via `firebase-admin`) and `MemoryStore` (with pre-seeded reports from `data/seedReports.ts`). Runtime Firestore errors transparently fall back to `MemoryStore` with a `Local mode (demo)` badge.
3. **UI (`app/` & `components/`):** All API failures become friendly toast notifications; core scam analysis always succeeds even if storage is unavailable.

---

## Local Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables (optional — works with all vars empty):**

   ```bash
   cp .env.example .env.local
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Without any keys set, you will see the **Local mode (demo)** and **Rule-based** badges.

---

## Firestore Setup (Cloud Storage)

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and create a project (Google Analytics is not needed).
2. Open **Build > Firestore Database > Create database > Start in production mode** and choose a region (`asia-south1` Mumbai recommended for India).
3. Go to the **Rules** tab, paste the contents of `firestore.rules` from this repo, and click **Publish**:

   ```text
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```

   All database reads and writes run exclusively through `firebase-admin` inside Next.js API routes (`runtime = "nodejs"`), which bypasses client rules safely without ever exposing Firebase config to the browser.

4. Go to **Project settings > Service accounts > Generate new private key** (downloads a `.json` file — never commit this file).
5. Copy `project_id`, `client_email`, and `private_key` from that JSON into `.env.local`:

   ```env
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```

   Keep the surrounding quotes around `FIREBASE_PRIVATE_KEY` and preserve the `\n` escape sequences.

6. On **Vercel**, add the same three variables in **Project Settings > Environment Variables**, pasting `FIREBASE_PRIVATE_KEY` exactly as in `.env.local`.

---

## Enabling AI Mode (Optional)

Set one provider in `.env.local` (leave keys blank to keep offline **Rule-based** mode):

```env
# Gemini (recommended)
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.0-flash

# Or Anthropic
# LLM_PROVIDER=anthropic
# ANTHROPIC_API_KEY=your-anthropic-api-key
# ANTHROPIC_MODEL=claude-sonnet-4-5
```

---

## Testing & Verification

```bash
npm run lint     # ESLint checks
npm test         # Vitest unit tests (heuristics, URL analysis, redact.ts, MemoryStore, private key parser)
npm run build    # Production Next.js build
```

---

## Deployment

### Vercel (Recommended)

1. Push the repository to GitHub (`.gitignore` excludes `.env*` and service account JSON files).
2. Import the repository in [Vercel](https://vercel.com).
3. Optionally add the Firebase and/or Gemini/Anthropic environment variables under **Project Settings > Environment Variables**.
4. Click **Deploy**.

### Render (Alternative)

1. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repo.
2. Set **Build Command:** `npm install && npm run build`
3. Set **Start Command:** `npm start`
4. Add environment variables in the Render dashboard if using Cloud Storage or AI mode.

---

## Privacy Design & Limitations

- **Zero Raw Message Retention:** `lib/db/redact.ts` strips phone numbers, email addresses, UPI IDs (`name@bank`), Aadhaar/PAN/card patterns, 4–8 digit OTP/PIN runs, and URL paths/queries (retaining only the domain) before writing a max-160-char snippet.
- **No Accounts Required:** Session history uses an anonymous browser-generated UUID stored in `localStorage`, with a one-click **Delete my history** button.
- **Serverless In-Memory Limitation:** When running without Firestore on serverless hosts (e.g., Vercel), the in-memory `MemoryStore` resets between cold starts/invocations—which is why the client also mirrors check history to `localStorage` so users never lose their recent checks in demo mode.

---

## Future Work

- **Screenshot OCR:** Upload SMS/WhatsApp/QR screenshots to extract and analyze text on-device.
- **Multilingual UI:** Full Hindi, Telugu, Tamil, and Marathi interfaces and voice readouts.
- **Browser Extension:** Inline link & WhatsApp Web warning badges.
- **Moderation Dashboard:** Admin review queue for flagging/hiding spam community reports.

---

## Manual QA Checklist

- [ ] **4 Core Samples:** Run all 4 primary samples on `/` and verify verdicts are **High** (Fake Bank KYC SMS), **High** (UPI QR / Collect Lure), **High or Medium** (Telegram Task Job Scam), and **Low** (Legitimate Bank OTP Alert).
- [ ] **Local Demo Mode (No Env Vars):** With `.env.local` absent or all vars empty, confirm the `Local mode (demo)` badge appears, analysis succeeds, recent checks persist across page refresh via `localStorage`, and 5 seeded reports appear on `/reports`.
- [ ] **Firestore Cloud Mode:** With the 3 `FIREBASE_*` vars set, run a check, refresh `/`, verify the `Cloud storage` badge appears, history persists, and inspect `scam_checks` in the Firebase Console to confirm only a redacted snippet (never the raw message) was saved.
- [ ] **Community Reports Persistence:** Submit a report on `/reports` (including a phone number/URL in the optional example box), verify it is auto-redacted, upvote it, and refresh to confirm persistence.
- [ ] **Build & Quality Gates:** Confirm `npm run lint && npm test && npm run build` all pass with exit code 0.
