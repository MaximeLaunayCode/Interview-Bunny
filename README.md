# Interview Bunny 🐰👔

An interview-prep app for iOS and Android, with a bunny coach in a tie who asks the questions, listens, and gives tips at every step.

Built with Expo SDK 58 (React Native 0.88, Expo Router, Reanimated 4), in English and French.

## Run it

```bash
npm install
npx expo start
```

- **iPhone / Android, quickest:** install **Expo Go** (SDK 58) and scan the QR code.
- **Full native feel (recommended):** some native pieces (iOS context-menu previews, Liquid Glass, native tab bar minimize) are best in a development build:
  ```bash
  npx expo run:ios       # needs Xcode
  npx expo run:android   # needs Android Studio
  ```
- **Browser preview:** press `w`. On desktop the app is shown inside an iPhone frame with a floating tab bar (the web build only exists for previewing).

## What's inside

| Area | Where |
| --- | --- |
| Onboarding questionnaire (16 steps: welcome, goal, pains, social proof, swipe cards, solution, preferences, notification priming, processing, live demo, shareable result, paywall) | `src/app/onboarding.tsx`, `src/features/onboarding/` |
| Today: countdown to the interview, streak, readiness, "Today's 3" questions, mock-interview card, tip of the day, progress | `src/app/(tabs)/today/` |
| Practice: searchable bank of 56 questions in 8 categories, favorites, long-press context menus, question detail with coaching and sample answers | `src/app/(tabs)/practice/` |
| Practice session: Bunny reads the question aloud, you type or speak (voice recording with live level meter and playback), then get carrots, STAR beats, what worked and what to try | `src/app/session/[id].tsx`, `src/features/session/` |
| Mock interview: 3, 5 or 8 questions back to back, then a shareable scorecard | `src/app/mock.tsx` |
| Playbook: 11 short articles (STAR, "tell me about yourself", nerves, salary, thank-you email template…) | `src/app/(tabs)/playbook/`, `src/content/tips.ts` |
| Me: stats, weekly activity, profile, history, reminders, voice, haptics, language, Bunny's tie colour, Pro | `src/app/(tabs)/me/` |
| Bunny mascot (SVG, 10 moods, blinking, ear twitch, hop, talking mouth, 6 tie colours) | `src/components/bunny/` |
| Coach engine (on-device, no server): scores structure, evidence, ownership, key words, length and filler words | `src/lib/coach.ts` |

## Apple-style details

Native tab bar (Liquid Glass on iOS 26, Material bottom navigation on Android), large collapsing titles with a native search bar, long-press context menus with live previews, form sheets with detents and a grabber, SF Symbols, SF Pro Rounded type, spring animations everywhere, and haptics on every meaningful touch. Light and dark mode follow the system.

## Before the App Store

- **Payments are simulated.** `src/features/paywall/PaywallView.tsx` unlocks Pro locally. Wire it to RevenueCat or StoreKit / Play Billing, and update the prices in `src/i18n/strings.ts`.
- **Testimonials and the review quote are placeholders.** Replace them with real ones (`src/features/onboarding/Story.tsx`, paywall strings).
- **Bundle id** is `com.interviewbunny.app` in `app.json`. Change it to yours.
- Feedback is generated on the device from the text you type (voice answers use a quick self-check). An AI model could later give deeper feedback on transcripts.
