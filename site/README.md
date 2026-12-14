# flexrouter interactive tour

Source for **https://notnotnotnoone.github.io/flexrouter/**, a static Next.js scroll-story that walks through the flexrouter dashboard using demo data.

```bash
cd site
npm install
npm run dev
```

| Command | What it runs |
|---|---|
| `npm test` | Unit and component tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run build` | Copy-rule check, then static export to `out/` |
| `npm run smoke` | Playwright walk-through (needs `npm run dev` and `npx playwright install chromium`) |

No em dashes or en dashes are allowed under `src/`; the build enforces this.

A push to `master` that touches `site/` deploys it through [`.github/workflows/site.yml`](../.github/workflows/site.yml).

Screenshots in `public/tour/` come from the flexrouter 2.3.0 dashboard at 1600x1000 in dark mode, against demo data. Retake them only when the dashboard UI changes.