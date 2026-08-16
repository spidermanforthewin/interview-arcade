# Interview Arcade

A focused, dark-mode mobile app for interview-to-offer preparation. It begins with Java, then expands into applied technical and career tracks. It is intentionally built as a high-signal **MCQ** experience (the request's “MCP” appears to refer to MCQs), with offline-first remote-content delivery.

## 5,000-question library programme

The app ships a compact offline starter bank so first launch stays fast and reliable. The full production library is delivered as reviewed, versioned packs, allowing a correction or new specialty pack without waiting for an app-store release. The exact 5,000-unit taxonomy, language allocation and target mix live in [src/contentPlan.ts](src/contentPlan.ts). Editorial gates and publishing rules are in [content/EDITORIAL_STANDARDS.md](content/EDITORIAL_STANDARDS.md).

```bash
npm run content:check
```

## What is included

- A polished mobile flow: home, daily sprint, module drills, mixed mock, review explanations, results, and progress history.
- Personalized onboarding for target role, experience level, and daily goal; revision-first practice that brings missed questions back sooner; and 25-question timed mock interviews.
- 139 original question cards across Java, DSA, OOP, DBMS, Spring, AI & GenAI, Cloud & AWS, Data & ML, System Design, Security, Behavioral, and Negotiation.
- Language-pack selection for Java, JavaScript, TypeScript, Python, C#, C++, SQL, Go, Kotlin, Dart, Swift, PHP, Ruby, Rust, C, Scala, and R, plus a dedicated Code Drills module with code choice, output-prediction, and bug-hunt questions.
- A Career Studio with a locally saved STAR story builder and a practical offer-negotiation checklist. Career topics are treated as structured practice rather than generic quizzes alone.
- Optional guest, email/password, and Google account flow. Guests stay fully offline; signed-in learners can securely sync their progress to Supabase Postgres.
- Local persistence through AsyncStorage: attempts, accuracy, module mastery, streak, recent sessions, and last unfinished question.
- A versioned content platform designed to scale from the starter bank to 5,000 reviewed learning units without changing screens.
- AdMob native configuration with official Google test IDs, deliberately disabled until consent, real production IDs, and policy review are complete.

## Run it

```bash
npm install
npm start
```

Use an Android emulator/device with an Expo development build for AdMob. Expo Go cannot load `react-native-google-mobile-ads` because it uses native code.

```bash
npx eas build --platform android --profile preview
```

## Quality checks

```bash
npm run typecheck
npm test
```

## Optional account sync

The app opens in guest mode by default and does not require an account. To activate email/password, Google sign-in, and cross-device progress restore, follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md). The project includes an RLS-protected PostgreSQL migration; it deliberately does not contain any database or OAuth secrets.

## Monetization guardrails

The app leaves ad rendering disabled in `src/ads.ts`. When activating it:

1. Implement UMP consent and a visible consent/privacy settings route before requesting ads.
2. Replace only the test IDs with the production ad units held in environment/build configuration.
3. Use an opt-in rewarded ad for a stated non-cash benefit (for example one premium explanation or one bonus mock). Never reward clicks.
4. If using interstitials, show them only after a completed mock result—not on launch, during a question, or after a tap to start—and frequency-cap them.
5. Complete the Play Data safety form, link a public privacy policy in-app and on Play, and declare every SDK's data practices accurately.

## Product roadmap

1. Publish the 5,000-unit library in balanced reviewed packs, including code-output, architecture, and scenario questions. Prioritize AI/GenAI, cloud, system design, Java, SQL, and behavioral preparation over a generic question dump. Validate every code question against its declared language version before release.
2. Add a 15-question diagnostic and a richer mistake notebook with topic-level revision notes. Onboarding, spaced review, and timed mocks are already included.
3. Add a localized offer-comparison tool. It should not provide legal, tax, or financial advice, and compensation data must be location-specific.
4. Configure the included Supabase content release and normalized progress migrations, then publish packs from protected CI. Keep any literal Model Context Protocol / AI integration on the server: never place model credentials in the app.
5. Localize and add language paths only after the Java content is validated.

## Release note

Before publishing, update `android.package` in `app.json` to an identifier you own, configure signing/EAS credentials, and verify the current Play target SDK requirement. As of August 2026, new apps and updates must target Android 16 / API 36 or above. The project uses Expo SDK 54 so it is compatible with the Play Store version of Expo Go during Expo's SDK 57 transition.

## Research used

- [HackerRank 2025 developer-skills report](https://www.hackerrank.com/reports/developer-skills-report-2025) — Java, SQL and REST remain prominent; real-work scenario questions should complement pure algorithms.
- [Spring Boot system requirements](https://docs.spring.io/spring-boot/3.3/system-requirements.html) — Java 17+ is the modern baseline.
- [Google Play target API requirement](https://developer.android.com/google/play/requirements/target-sdk) — current Android publishing target requirements.
- [Google Play better ad experiences guidance](https://support.google.com/googleplay/android-developer/answer/12271244) and [AdMob privacy guidance](https://developers.google.com/admob/android/privacy/gdpr) — natural-break ads and consent requirements.
