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
  it("lists both certifications", () => {
    expect(credentials.certs.map((c) => c.title)).toEqual(expect.arrayContaining(["GIAC Information Security Professional (GISP)", "Security+"]));
  });
  it("titles each certification by name with its issuer as the detail", () => {
    expect(credentials.certs[0]).toEqual({ title: "GIAC Information Security Professional (GISP)", detail: "GIAC" });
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
