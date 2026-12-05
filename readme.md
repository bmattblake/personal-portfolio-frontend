# Matthew Blake's portfolio

Live at [www.blake-tech.com](https://www.blake-tech.com/). Hosted on Azure Static Web Apps.

Built with [Astro](https://astro.build), TypeScript and Tailwind CSS. The contact form is the only React component; it posts to the Azure Function at `api.blake-tech.com`.

## Editing content

Text lives in typed files under `src/data/`, so you don't need to touch any components:

| File | What it holds |
|---|---|
| `src/data/site.ts` | Name, headline, summary, the three results, "What I do", links, roles you're open to |
| `src/data/experience.ts` | Jobs, newest first |
| `src/data/projects.ts` | Project cards (screenshots live in `src/assets/`) |
| `src/data/credentials.ts` | Certifications, education, honors |

## Commands

Requires Node 22.23.4 or newer.

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Local dev server at http://localhost:4321 |
| `npm run build` | Build to `dist/` and write `dist/staticwebapp.config.json` with CSP hashes |
| `npm test` | Run the tests (run `npm run build` first; some tests read `dist/`) |
| `npm run check` | Type-check |
| `python3 scripts/og.py` | Re-render the share image `public/og.png` (needs Playwright + Chrome) |

## Deployment

GitHub Actions builds and tests on every push and pull request, then uploads `dist/` to Azure Static Web Apps. Pull requests get their own preview URL; merging to `main` publishes the live site.

Security headers (CSP, HSTS and others) are defined in `staticwebapp.config.json`. The build fills in hashes for Astro's inline scripts, so don't add `'unsafe-inline'` to `script-src`.
