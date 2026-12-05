import { describe, it, expect } from "vitest";
import { site } from "../src/data/site";
import { experience } from "../src/data/experience";
import { projects } from "../src/data/projects";
import { credentials } from "../src/data/credentials";

describe("site content", () => {
  it("links every project to one of Matthew's GitHub repos", () => {
    for (const p of projects) expect(p.url.startsWith("https://github.com/bmattblake/")).toBe(true);
  });
  it("links the pcap project to IQ-PCAP-Analyzer", () => {
    const pcap = projects.find((p) => p.title.toLowerCase().includes("pcap"));
    expect(pcap?.url.endsWith("IQ-PCAP-Analyzer")).toBe(true);
  });
  it("orders projects as the spec says", () => {
    expect(projects.map((p) => p.title)).toEqual([
      "SIEM honeypot lab",
      "File integrity monitor",
      "Pcap analyzer",
      "Keylogger (exfiltration research)",
    ]);
  });
  it("shows the three public results", () => {
    expect(site.stats.map((s) => s.value)).toEqual(["40%", "50%", "38,000+"]);
  });
  it("lists the current insider threat role first", () => {
    expect(experience[0].title).toContain("Insider Threat");
  });
  it("uses the current LinkedIn URL", () => {
    expect(site.linkedin).toBe("https://www.linkedin.com/in/m-blake");
  });
  it("gives every project an inline SVG illustration", () => {
    for (const p of projects) {
      expect(p.art.trimStart().startsWith("<svg")).toBe(true);
      expect(p.art).toContain('role="img"');
    }
  });
  it("keeps SVG ids unique across all illustrations on the page", () => {
    const ids = projects.flatMap((p) => [...p.art.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("pairs each certification name with its verification link", () => {
    expect(credentials.certs.map((c) => [c.title, c.url])).toEqual([
      ["GIAC Information Security Professional (GISP)", "https://www.credly.com/badges/5053a174-ecc5-49a0-96e5-7c37a1349da3/public_url"],
      ["CompTIA Security+", "https://www.credly.com/badges/9bed18a5-8d53-4b4d-af37-3f533eea20ad/public_url"],
      ["Google Cloud Essentials (Badge)", "https://www.skills.google/public_profiles/90e22f31-1c63-453f-ab95-7e33d6e0bd1a/badges/1611953"],
    ]);
  });
  it("gives every credential the same title-and-detail shape", () => {
    expect(Object.keys(credentials)).toEqual(["certs", "education"]);
    for (const group of [credentials.certs, credentials.education]) {
      for (const item of group) {
        expect(item.title.length).toBeGreaterThan(0);
        expect(item.detail.length).toBeGreaterThan(0);
      }
    }
  });
});
