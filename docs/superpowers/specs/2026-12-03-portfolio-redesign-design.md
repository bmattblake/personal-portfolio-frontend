# Portfolio redesign: design

Date: 2026-12-03
Repo: `bmattblake/personal-portfolio-frontend` (live at www.blake-tech.com)

## Intent

www.blake-tech.com is a sales pitch to cybersecurity hiring managers and recruiters. The current site is a Bootstrap page with a generic headline ("Cybersecurity Practitioner") and a broken contact section, and it leaves out the strongest proof Matthew has: measured results from his work at Exelon. The rebuild should look modern and make one clear argument within a few seconds: *this is an insider threat and threat detection analyst with real, measured results, and here's how to reach him.*

## Audience and success

- **Who:** hiring managers and recruiters for insider threat roles first, with threat detection and security engineering roles second. This includes government contract roles, where a recruiter screening candidates checks for clearance eligibility.
- **Success:** within about 10 seconds, a visitor knows the role he's targeting, sees his certifications and three measured results, and can find the contact button. The contact form works the first time.
- **Quality floor:** Lighthouse scores of 95 or higher for performance and accessibility on mobile. The site works with JavaScript off for everything except the contact form.

## Goals

1. Position him for insider threat, while still making sense for detection and security engineering roles.
2. Lead with public, measured results (from his LinkedIn profile) instead of vague claims.
3. A modern, distinctive look (direction C, "signal in the noise," below).
4. Use the existing Azure Function backend for contact, through a working, accessible form.
5. Content kept in typed data files, so Matthew can update jobs and projects without editing markup.

## Non-goals (this version)

- Blog, résumé download, dark mode, analytics.
- Any change to the Azure Function backend (`api.blake-tech.com`).
- New projects. Adding an insider-threat-focused home lab is a good follow-up, but it's separate work.

## Anti-goals (a failure even if it technically works)

- Any internal Exelon detail beyond what's on his public LinkedIn profile. Every claim on the site must trace back to that profile or the existing site.
- Anything that reads as edgy or offensive. The keylogger project is reframed as exfiltration research, not presented as an attack tool.
- A contact form that can break silently, or a page whose heavy JavaScript makes it slow.
- A look that reads as a template: identical card grids, gradient blobs, uppercase eyebrow labels.

## Constraints

- **Hosting:** Azure Static Web Apps (free tier), deployed by the existing GitHub Actions workflow `.github/workflows/azure-static-web-apps-zealous-moss-092226f0f.yml`. The output is static only.
- **Contact API:** `POST https://api.blake-tech.com/email` with a JSON body. The field names must match exactly:
  `{ name, email, subject, body, answer: "don't spam my API", captchaToken }`.
  `answer` stays as-is, because the backend still expects it. The backend validates the reCAPTCHA token on the server.
- **reCAPTCHA v2 checkbox:** site key `6LcuPjwuAAAAAF2qzfvtTI-vgfbGPfQJFqY1UEx9` (public by design). It's loaded from `https://www.google.com/recaptcha/api.js`.
- **Public facts only:** the source of truth for content is his LinkedIn profile PDF (2026-12-03) plus the project descriptions on the current site.

## Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **Astro + TypeScript + Tailwind, contact form as the one React component (island)** | Static HTML by default with no JS on most of the page; React only where state is needed; deploys as plain static files | **Chosen.** It fits a mostly-static content site and still gives the project real React. |
| React single-page app (Vite) | Every visitor downloads the React runtime just to read text; the content isn't in the HTML for search engines without extra work | Rejected: heavier with no benefit for a content site. |
| Next.js | Server rendering, routing and API features the site would never use; server features fit poorly on a free static host | Rejected: overkill. |

Visual directions considered (mockups shown in chat): **A, case file** (memorable, but its classified-document joke may not land with conservative hiring managers), **B, control room** (ties him to infrastructure, less specific to insider threat), **C, signal in the noise** (calm, professional, shows what the work is). **Matthew picked C.**

## Decisions made with Matthew

- **Positioning:** insider threat as the primary pitch, with threat detection and security engineering kept open.
- **Page structure, top to bottom:** hero → what I do → experience → projects → credentials → contact (see Layout).
- **Contact:** a real form that posts to his existing Azure Function (not an email-only button).
- **Monogram "MB"** replaces the Berks Technology Club logo.
- **Left off:** food service, video editing and help desk jobs. Technology Club president stays as one line under education.
- **No résumé download** for now.
- **LinkedIn URL:** `https://www.linkedin.com/in/m-blake` (from his profile; the current site's `/in/matthew-at-psu/` is outdated).
- **Keylogger** stays, listed last, reframed as research into how data gets exfiltrated.

## Design

### Tech stack

- Current stable Astro, TypeScript in strict mode, Tailwind CSS (v4, through its Vite plugin), and `@astrojs/react` for the contact form only.
- The Public Sans font self-hosted through `@fontsource` (no Google Fonts request, so no third-party call on page load).
- Images go through `astro:assets` (resized, converted to WebP/AVIF, lazy-loaded below the hero).
- Bootstrap, the PNG social icons and the `sirv` dev server are removed. Icons are small inline SVGs.

### Visual system (direction C)

| Token | Value | Use |
|---|---|---|
| `paper` | `#F7F8FA` | Page background |
| `ink` | `#1B2430` | Headings, body text, primary button |
| `slate` | `#5B6675` | Secondary text |
| `rule` | `#C4CBD4` | Hairline borders, normal-event ticks |
| `signal` | `#D7263D` | The one flagged event and error states only. Never used for decoration. |
| `signal-ink` | `#B3192C` | Red text on light backgrounds (passes AA) |

- **Type:** Public Sans only. Hero headline about 44–56px (fluid), semibold, tight tracking. Section headings 24–28px. Body 17px, line height 1.6, lines no longer than about 70 characters. Two weights: 400 and 600. Sentence case everywhere, no uppercase labels.
- **Layout:** left-aligned, single column, max content width about 1100px, generous vertical spacing between sections. Hairline rules separate sections instead of cards wherever possible. Cards are used only for projects, which really are separate objects.
- **The signature element:** the hero's event timeline, a row of about 84 thin gray bars of varying height with one tall red bar, captioned "File-sharing events, last 24 hours · 1 flagged". It is generated at build time (deterministic, no client JS), marked `aria-hidden`, and the caption carries the meaning in text. That bar is the only red on the page.
- **Motion:** exactly one moment. On page load, the gray bars grow in left to right over about 600ms, then the red bar rises last. It's skipped completely under `prefers-reduced-motion`. No scroll-triggered entrances anywhere else.

### Layout

```
[MB]                         About · Experience · Projects · Contact
──────────────────────────────────────────────────────────────────
Matthew Blake
Insider threat and threat detection
Most activity is normal. My job is the rest.
Insider threat and cyber risk analyst at a Fortune 200 utility. I build
the detections, dashboards and access controls that surface the one
event worth a second look. GISP · Security+ · DC–Baltimore
 ▁▂▁▃▂▁▂▁▁▂▃▁▂▁▁▂▁▃▁▂▁▁▂▁▂▁▃▁▂▁▁█▁▂▁▁▃▂▁▂▁▁▂▃▁▂▁▁▂
 File-sharing events, last 24 hours                       1 flagged
[Get in touch]  [See experience]        in  gh

Proof (one row, three items, text with a big number, no cards):
40% fewer privileged accounts · 50% less manual access-review time ·
38,000+ employees' access provisioned

WHAT I DO — three short columns
  Insider threat: investigations, DLP (Microsoft Purview), user risk scoring
  Detection: Splunk ES dashboards and data models, Microsoft Sentinel
  Engineering: Python and Power Automate tooling, Azure, AD

EXPERIENCE — vertical timeline (a real sequence, so a timeline fits)
  Exelon · Cybersecurity Risk Analyst, Insider Threat · Jun 2025–present
  Exelon · Associate Cybersecurity Risk Analyst · May 2024–Jun 2025
  Exelon · Cybersecurity Risk Intern · Jun 2023–May 2024
  CrossCountry Consulting · Information Security Intern · Jun–Dec 2022
  (2–3 bullets each, taken from LinkedIn)

PROJECTS — 2×2 grid of cards with screenshot, title, one line, GitHub link
  SIEM honeypot lab → File integrity monitor → Pcap analyzer → Keylogger

CREDENTIALS
  GISP · CompTIA Security+ · Google Cloud Essentials
  B.S. Cybersecurity Analytics and Operations, Penn State (2024)
  A.A.S. Information Technology, Prince George's Community College (2021)
  Cybersecurity Analytics and Operations Leadership Award · Dean's List
  President, Berks Technology Club (2022–2024)

CONTACT
  Open to insider threat, threat detection and security engineering roles.
  Willing to obtain a security clearance.
  [form: name, email, subject, message, reCAPTCHA, Send message]
  or email matthew.blake@blake-tech.com · LinkedIn
──────────────────────────────────────────────────────────────────
© 2026 Matthew Blake
```

(The labels in capitals above are section names for this document, not on-page text.)

### Content

All copy comes from his LinkedIn profile and the current site. Selected experience bullets:

- **Risk Analyst, Insider Threat (2025–present):** leads high-severity insider threat investigations and briefs senior leadership; built a DLP data model in Splunk with account-type enrichment (privileged, contractor, service) for user risk scoring; implements and maintains the organization's Microsoft Purview DLP policies; built Splunk ES dashboards for anomalous access provisioning and external file sharing.
- **Associate Risk Analyst (2024–2025):** policy enforcement that cut privileged accounts by 40%; a Python tool for privileged-access oversight aligned with NIST SP 800-53 (AC-2, AC-6), with monthly reporting to executives; AD and NERC CIP account audits.
- **Intern (2023–2024):** Splunk dashboards showing NERC CIP-007 compliance to auditors; access provisioning for a workforce of 38,000+; Python/VBA automation.
- **CrossCountry Consulting intern (2022):** vulnerability assessments, DLP rules for GDPR, monthly phishing campaigns.

Projects (with corrected links):

| Order | Title | Repo | One-liner |
|---|---|---|---|
| 1 | SIEM honeypot lab | `SIEM-Honeypot-Lab` | Azure honeypot feeding Microsoft Sentinel, mapping real-world RDP brute-force attempts |
| 2 | File integrity monitor | `Sentinel-File-Inegrity-Monitor` | Java tool that watches folders and reports changes |
| 3 | Pcap analyzer | `IQ-PCAP-Analyzer` | Reads packet captures, summarizes traffic, follows a TCP conversation |
| 4 | Keylogger (exfiltration research) | `Cypher-Keylogger` | Built to study how keystroke data leaves a machine over SMTP, the kind of exfiltration DLP and insider-threat monitoring need to catch |

Screenshots reuse `siem-honeypot.png`, `sentinel.png`, `iqpcap.png` and `keylogger.png`. The About/hero area uses no photo. `2023_suit.jpg` appears next to the contact section as a small, round portrait (builder's call on exact placement).

Content lives in `src/data/` as typed TypeScript (`experience.ts`, `projects.ts`, `credentials.ts`, `site.ts`), so editing a job or a project never touches a component.

### Contact form (React island)

- `<ContactForm client:visible />`: hydrates only when it scrolls into view, then injects the reCAPTCHA script and renders the checkbox explicitly (`grecaptcha.render`) so there's no race with script load.
- Fields: name, email (`type="email"`), subject, message. All required, with visible labels (not placeholder-only).
- Submit flow and states: idle → sending (button text "Sending…", disabled only while the request is in flight) → sent (inline confirmation "Message sent. I'll get back to you soon.", form reset, CAPTCHA reset) or failed (inline error that says what to do, e.g. "Couldn't send your message. Try again, or email me directly at …"). A missing CAPTCHA shows an inline error next to the checkbox. No `alert()`.
- The response body is parsed as JSON when possible, with a fallback to text. All errors are caught. Nothing is thrown outside `try`.
- The payload matches the existing one exactly (see Constraints).

### SEO and metadata

- New `<title>` and meta description built around the positioning ("Matthew Blake | Insider threat and threat detection analyst").
- Open Graph and Twitter tags with a generated share image (name, role, the timeline motif).
- Drop the long `keywords` meta tag (search engines ignore it, and it lists other people's names).
- New "MB" favicon in the site palette.

### Deployment

- Work happens on a branch, `redesign-astro`, and a pull request to `main`. The existing workflow already deploys pull requests to an Azure preview URL, so Matthew can review the real site before it goes live. Merging the PR publishes it.
- Workflow change: `app_location: "/"`, `output_location: "dist"`. Azure's build (Oryx) runs `npm install` and `npm run build`. Pin the Node version in `package.json` `engines` to what current Astro requires.
- Add `staticwebapp.config.json` with a custom 404 page and security headers suited to the site: CSP allowing self, `www.google.com`/`www.gstatic.com` for reCAPTCHA, and `connect-src` to `api.blake-tech.com`; plus `X-Content-Type-Options` and `Referrer-Policy`. A security person's portfolio should pass a header scan.
- Remove `src/` (old site), `sirv`, and the old images that are no longer used, in the same PR.

### Quality floor

- Responsive down to 360px wide; the timeline thins to about 48 bars on small screens.
- Visible keyboard focus on every link, button and form field; skip-to-content link.
- Color contrast WCAG AA for all text (red text uses `signal-ink`).
- `prefers-reduced-motion` respected.

## Left to the builder

- Exact spacing scale, breakpoints and component split.
- Tick height pattern (must be deterministic and look like plausible noise).
- Exact wording of the "What I do" lines and the project one-liners, within the facts above.
- Share-image generation method.
- Placement of the portrait near contact.

## Open item for Matthew

- **Testing the form on the preview URL.** The reCAPTCHA key and possibly the API's CORS settings are restricted to blake-tech.com, so the form will likely fail on the Azure preview URL (`*.azurestaticapps.net`). Options: add the preview domain in the reCAPTCHA admin console and to the Function's allowed origins, or review everything else on the preview and test the form right after merging.
