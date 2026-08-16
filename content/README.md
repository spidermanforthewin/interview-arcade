# Content packs

This folder is the authoring boundary for the full interview library. The application ships a compact starter bank in `src/content.ts`, then downloads reviewed, versioned packs after a future Supabase content release is configured.

Run these checks before a pack review:

```bash
npm run content:validate
npm run content:report
```

See [EDITORIAL_STANDARDS.md](EDITORIAL_STANDARDS.md) for the required review and verification workflow.
