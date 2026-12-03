# Portfolio redesign implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Bootstrap site with an Astro site in direction C ("signal in the noise"), with a React contact form that posts to the existing Azure Function.

**Architecture:** Static Astro pages built from typed data files in `src/data/`. One React island (`ContactForm`) hydrates on visibility. GitHub Actions builds the site with Node 22 and uploads `dist/` to Azure Static Web Apps.

**Tech stack:** Astro 7.4, TypeScript (strict), Tailwind CSS 4.3 (`@tailwindcss/vite`), React 19 via `@astrojs/react` 7, `@fontsource-variable/public-sans`, Vitest 5 + Testing Library + jsdom.

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-redesign-design.md`

## Global constraints

- Node `>=22.23.4` (Astro 7.4 engines). `package.json` `engines.node` = `">=22.23.4"`.
- Colors: paper `#F7F8FA`, ink `#1B2430`, slate `#5B6675`, rule `#C4CBD4`, signal `#D7263D`, signal-ink `#B3192C`. Red appears only on the flagged tick and on error text.
- Public Sans only, weights 400 and 600. Sentence case. No uppercase labels.
- Contact payload, exactly: `{ name, email, subject, body, answer: "don't spam my API", captchaToken }` → `POST https://api.blake-tech.com/email`, `Content-Type: application/json`.
- reCAPTCHA v2 site key `6LcuPjwuAAAAAF2qzfvtTI-vgfbGPfQJFqY1UEx9`.
- LinkedIn `https://www.linkedin.com/in/m-blake`; GitHub `https://github.com/bmattblake`; email `matthew.blake@blake-tech.com`.
- Facts only from the spec's Content section. No `alert()` anywhere.

## Review focus

1. reCAPTCHA script blocked (ad blocker, CSP): the form shows an inline error naming the email fallback instead of hanging. → Task 4 test `shows fallback when captcha fails to load`.
2. API returns 500 with a non-JSON body: inline failure message, no uncaught error. → Task 4 test `handles non-JSON error body`.
3. Double-click on Send: exactly one request. → Task 4 test `ignores submit while sending`.
4. 360px-wide screen: no horizontal scroll. → Task 6 Playwright check `scrollWidth <= innerWidth` at 360px.
5. CSP blocks the CAPTCHA frame or the API call: header allows `frame-src https://www.google.com`, `script-src https://www.google.com https://www.gstatic.com`, `connect-src https://api.blake-tech.com`. → Task 5 test on `staticwebapp.config.json`.

---

### Task 1: Scaffold, design tokens and typed content

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `src/styles/global.css`, `src/data/site.ts`, `src/data/experience.ts`, `src/data/projects.ts`, `src/data/credentials.ts`, `tests/data.test.ts`
- Move: `src/images/{siem-honeypot,sentinel,iqpcap,keylogger}.png`, `src/images/2023_suit.jpg` → `src/assets/`

**Interfaces — produces:**
- `site: { name; role; headline; summary; email; linkedin; github; openTo: string[]; clearance: string; stats: {value: string; label: string}[] }`
- `experience: { company; title; start; end; bullets: string[] }[]` (newest first)
- `projects: { title; repo; url; blurb; image: ImageMetadata; alt }[]` (spec order)
- `credentials: { certs: string[]; education: {school; degree; year}[]; honors: string[] }`
- Tailwind theme colors `paper ink slate rule signal signal-ink`; font `--font-sans: "Public Sans Variable"`.

- [ ] Write `tests/data.test.ts`: every project `url` starts with `https://github.com/bmattblake/`; Pcap URL ends `IQ-PCAP-Analyzer`; project titles in spec order; `site.stats` values are `["40%", "50%", "38,000+"]`; `experience[0].title` contains "Insider Threat"; `site.linkedin === "https://www.linkedin.com/in/m-blake"`.
- [ ] Run `npx vitest run tests/data.test.ts` → FAIL (modules missing).
- [ ] Install deps, write config and data files per the spec.
- [ ] Run tests → PASS; `npx astro check` → 0 errors.
- [ ] Commit `feat: scaffold Astro site with typed content`.

### Task 2: Hero timeline generator

**Files:** Create `src/lib/ticks.ts`, `tests/ticks.test.ts`

**Interfaces — produces:** `generateTicks(count: number, flaggedIndex: number, seed?: number): { height: number; flagged: boolean }[]` with heights as percentages.

- [ ] Tests: same inputs → identical output; length = count; exactly one `flagged` at `flaggedIndex` with height 100; every other height between 12 and 45; throws `RangeError` if `flaggedIndex` is out of range.
- [ ] Run → FAIL. Implement with a small seeded PRNG (mulberry32) mixed with two sine terms. Run → PASS.
- [ ] Commit `feat: deterministic event timeline`.

### Task 3: Layout and static sections

**Files:** Create `src/layouts/Base.astro`, `src/components/{Header,Hero,Timeline,Proof,WhatIDo,Experience,Projects,Credentials,Footer,Icon}.astro`, `src/pages/index.astro`, `tests/build.test.ts`

**Interfaces — consumes:** Task 1 data and Task 2 `generateTicks(84, 61)` (48 visible under 640px by hiding bars with an index ≥ 48 other than the flagged one via a CSS class).

- [ ] `tests/build.test.ts` reads `dist/index.html` after `astro build` and asserts: contains "Most activity is normal. My job is the rest."; contains `href="https://github.com/bmattblake/IQ-PCAP-Analyzer"`; no `bootstrap`; no `alert(`; exactly one element with `data-flagged`; has a skip link `href="#main"`; section ids `about experience projects contact`.
- [ ] Build + run → FAIL. Implement the sections per the spec's Layout. Timeline motion: CSS `@keyframes` grow from `scaleY(0)`, staggered by `--i`; the flagged bar's delay comes last; all of it inside `@media (prefers-reduced-motion: no-preference)`.
- [ ] Build + run → PASS. Commit `feat: hero, experience, projects and credentials sections`.

### Task 4: Contact form island

**Files:** Create `src/lib/contact.ts`, `src/components/ContactForm.tsx`, `src/components/Contact.astro`, `tests/contact.test.ts`, `tests/ContactForm.test.tsx`

**Interfaces — produces:**
- `buildPayload(f: {name; email; subject; message}, captchaToken: string): ContactPayload`
- `sendContact(payload: ContactPayload, fetchImpl = fetch): Promise<{ ok: true } | { ok: false; reason: "server" | "network"; detail: string }>`
- `<ContactForm siteKey={string} email={string} />`, used as `client:visible`.

- [ ] `tests/contact.test.ts`: payload keys/values exactly as Global constraints (`message` → `body`); posts to the API URL with a JSON header; 200 → `{ok:true}`; 500 with body `"oops"` → `{ok:false, reason:"server"}` (handles non-JSON error body); rejected fetch → `reason:"network"`.
- [ ] `tests/ContactForm.test.tsx` (jsdom, `window.grecaptcha` stubbed): missing token → inline "Check the box to confirm you're not a robot." and no fetch; success → "Message sent. I'll get back to you soon." and fields cleared; failure → message containing `matthew.blake@blake-tech.com`; ignores submit while sending (two clicks → one fetch); shows fallback when captcha fails to load (script `onerror` → message containing the email).
- [ ] Run → FAIL. Implement; the script is injected once with `?render=explicit` and `onload` callback, rendering with `grecaptcha.render(el, { sitekey })`. Run → PASS.
- [ ] Commit `feat: contact form posting to existing API`.

### Task 5: Metadata, headers, 404

**Files:** Create `public/favicon.svg`, `public/og.png` (1200×630, generated by `scripts/og.py` with Pillow), `src/pages/404.astro`, `public/staticwebapp.config.json`, `tests/config.test.ts`

- [ ] `tests/config.test.ts`: config has `responseOverrides["404"].rewrite === "/404.html"`; `globalHeaders["Content-Security-Policy"]` contains `frame-src https://www.google.com`, `connect-src 'self' https://api.blake-tech.com`, and `https://www.gstatic.com` in `script-src`; `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`.
- [ ] Run → FAIL; implement; run → PASS. Title "Matthew Blake | Insider threat and threat detection analyst", meta description, OG/Twitter tags in `Base.astro`; no keywords meta.
- [ ] Commit `feat: metadata, security headers and 404 page`.

### Task 6: Deploy pipeline, cleanup, visual check

**Files:** Modify `.github/workflows/azure-static-web-apps-zealous-moss-092226f0f.yml`, `readme.md`, `.gitignore`; delete old `src/index.html`, `src/styles.css`, `src/app.js`, `src/contact.js`, unused `src/images/*`.

- [ ] Workflow: add `actions/setup-node@v4` (`node-version: 22`, npm cache), `npm ci`, `npm test`, `npm run build`, then deploy with `app_location: "dist"`, `output_location: ""`, `skip_app_build: true`. (This differs from the spec's Oryx build: building in Actions pins Node 22 and runs tests before deploying.)
- [ ] `npm test && npm run build` → all green.
- [ ] Playwright screenshots of `astro preview` at 1440px and 360px; at 360px `document.documentElement.scrollWidth <= window.innerWidth`. Review against the spec and fix what looks off.
- [ ] Commit `chore: build in CI, remove old site`; push the `redesign-astro` branch and open the PR to `main`.
