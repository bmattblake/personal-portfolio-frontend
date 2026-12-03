import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

// Run after `npm run build`, which writes dist/staticwebapp.config.json with script hashes.
type Config = { globalHeaders: Record<string, string>; responseOverrides: Record<string, { rewrite?: string }> };
let config: Config;
let csp = "";
beforeAll(() => {
  if (!existsSync("dist/staticwebapp.config.json")) throw new Error("run `npm run build` first");
  config = JSON.parse(readFileSync("dist/staticwebapp.config.json", "utf8"));
  csp = config.globalHeaders["Content-Security-Policy"];
});

describe("Static Web Apps config", () => {
  it("serves the custom 404 page", () => {
    expect(config.responseOverrides["404"].rewrite).toBe("/404.html");
    expect(existsSync("dist/404.html")).toBe(true);
  });
  it("lets the reCAPTCHA frame and scripts load", () => {
    expect(csp).toContain("frame-src https://www.google.com");
    expect(csp).toMatch(/script-src [^;]*https:\/\/www\.gstatic\.com/);
    expect(csp).toMatch(/script-src [^;]*https:\/\/www\.google\.com/);
  });
  it("lets the form reach the contact API", () => {
    expect(csp).toMatch(/connect-src 'self' https:\/\/api\.blake-tech\.com/);
  });
  it("allows every inline script on the page by hash, and nothing inline otherwise", () => {
    expect(csp).not.toMatch(/script-src [^;]*'unsafe-inline'/);
    for (const page of ["dist/index.html", "dist/404.html"]) {
      const html = readFileSync(page, "utf8");
      for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
        const hash = createHash("sha256").update(m[1]).digest("base64");
        expect(csp).toContain(`'sha256-${hash}'`);
      }
    }
  });
  it("sets the basic hardening headers", () => {
    expect(config.globalHeaders["X-Content-Type-Options"]).toBe("nosniff");
    expect(config.globalHeaders["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });
});

describe("page metadata", () => {
  it("has share tags and no keywords list", () => {
    const html = readFileSync("dist/index.html", "utf8");
    expect(html).toContain("<title>Matthew Blake | Insider threat and threat detection analyst</title>");
    expect(html).toMatch(/property="og:image" content="https:\/\/www\.blake-tech\.com\/og\.png"/);
    expect(html).toContain('rel="icon"');
    expect(html).not.toContain('name="keywords"');
  });
});
