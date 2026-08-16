# Interview Arcade editorial standard

The 5,000-question launch library is a quality commitment, not a volume target to fill with near-duplicates. A question is publishable only after it passes every gate below.

## Required item fields

Each question has a stable ID, revision, pack and module ID, learning objective, topic tags, difficulty, format, prompt, four options with immutable option IDs, one correct option, an explanation, source notes, author date, review status and revision history. Code questions also declare a language and pinned runtime/version. Every distractor documents the misconception it is designed to diagnose.

## Quality gates

1. **Draft** — original wording, learning objective and sources are supplied. Do not copy a third-party interview-bank question.
2. **Automated checks** — schema, unique IDs, exactly one answer, duplicate detection, encoding checks and source-link checks pass.
3. **Technical verification** — code/output items compile or run against their declared version; SQL items run against a fixture database.
4. **Independent review** — an editor checks clarity, inclusivity and accessibility; a subject-matter reviewer checks technical accuracy. Security, cloud and code items require both approvals.
5. **Pilot and telemetry** — publish to a beta channel, observe accuracy, skips and ambiguity reports, then promote or rewrite.
6. **Maintenance** — audit volatile items quarterly and immediately on framework, runtime, security or cloud-service changes. Retire, never silently overwrite, a flawed revision.

## Distribution target

The tracked launch commitment lives in `src/contentPlan.ts`: 3,460 shared engineering/career units and 1,540 language-specific units, for exactly 5,000. The release order gives deep coverage to TypeScript/JavaScript, Python, Java, C#, C++, SQL and Go while keeping all supported languages represented.

## Publishing rule

Only records with `published` review status may be included in a stable pack. Draft material and AI-assisted drafts are editorial assets, never learner-facing content. The mobile app keeps a small offline starter bank; versioned remote packs allow a factual correction without an app-store release.
