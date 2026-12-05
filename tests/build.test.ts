import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";

// Run after `astro build`; reads the generated home page.
let html = "";
beforeAll(() => {
  if (!existsSync("dist/index.html")) throw new Error("dist/index.html missing: run `npm run build` first");
  html = readFileSync("dist/index.html", "utf8");
});

describe("built home page", () => {
  it("leads with the headline", () => {
    expect(html).toContain("Most activity is normal. My job is the rest.");
  });
  it("links the pcap card to the right repo", () => {
    expect(html).toContain('href="https://github.com/bmattblake/IQ-PCAP-Analyzer"');
  });
  it("ships without Bootstrap or alert()", () => {
    expect(html.toLowerCase()).not.toContain("bootstrap");
    expect(html).not.toContain("alert(");
  });
  it("flags exactly one timeline bar", () => {
    expect(html.match(/<span[^>]*\bdata-flagged/g)).toHaveLength(1);
  });
  it("has a skip link to the main content", () => {
    expect(html).toMatch(/href="#main"/);
    expect(html).toMatch(/id="main"/);
  });
  it("has every section the nav points to", () => {
    for (const id of ["about", "experience", "projects", "contact"]) expect(html).toContain(`id="${id}"`);
  });
  it("inlines the four project illustrations instead of screenshots", () => {
    const projectsHtml = html.slice(html.indexOf('id="projects"'), html.indexOf('id="credentials"'));
    expect(projectsHtml.match(/<svg[^>]*role="img"/g)).toHaveLength(4);
    expect(projectsHtml).not.toMatch(/\.(png|webp|jpg)/);
  });
  it("lays credentials out on shared rows so the columns line up", () => {
    const section = html.slice(html.indexOf('id="credentials"'), html.indexOf('id="contact"'));
    expect(section).toContain("md:grid-flow-col");
    expect(section).toContain("md:grid-cols-2");
    expect(section).not.toContain("Honors and leadership");
    expect(section.match(/data-credential/g)).toHaveLength(5);
  });
  it("links each certification to its public verification page", () => {
    const section = html.slice(html.indexOf('id="credentials"'), html.indexOf('id="contact"'));
    expect(section.match(/href="https:\/\/www\.credly\.com\/badges\/[^"]+"/g)).toHaveLength(2);
    expect(section).toContain('href="https://www.skills.google/public_profiles/90e22f31-1c63-453f-ab95-7e33d6e0bd1a/badges/1611953"');
  });
  it("shows the three results", () => {
    for (const v of ["40%", "50%", "38,000+"]) expect(html).toContain(v);
  });
});
