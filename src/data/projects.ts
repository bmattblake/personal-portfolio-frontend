// Illustrations are inlined as raw SVG so their text uses the page font.
import honeypot from "../assets/projects/honeypot.svg?raw";
import fim from "../assets/projects/file-integrity.svg?raw";
import pcap from "../assets/projects/pcap.svg?raw";
import keylogger from "../assets/projects/keylogger.svg?raw";

export interface Project {
  title: string;
  url: string;
  blurb: string;
  /** Inline SVG markup; carries its own <title> and <desc> for screen readers. */
  art: string;
}

const gh = (repo: string) => `https://github.com/bmattblake/${repo}`;

export const projects: Project[] = [
  {
    title: "SIEM honeypot lab",
    url: gh("SIEM-Honeypot-Lab"),
    blurb: "An exposed Azure VM feeding Microsoft Sentinel, which maps real-world RDP brute-force attempts by country.",
    art: honeypot,
  },
  {
    title: "File integrity monitor",
    url: gh("Sentinel-File-Inegrity-Monitor"),
    blurb: "A Java tool that baselines the folders you choose and reports any file that's added, changed or deleted.",
    art: fim,
  },
  {
    title: "Pcap analyzer",
    url: gh("IQ-PCAP-Analyzer"),
    blurb: "Reads packet captures, summarizes the traffic inside, and follows a TCP conversation between two hosts.",
    art: pcap,
  },
  {
    title: "Keylogger (exfiltration research)",
    url: gh("Cypher-Keylogger"),
    blurb: "Built to study how keystroke data leaves a machine over SMTP, the kind of exfiltration DLP and insider threat monitoring need to catch.",
    art: keylogger,
  },
];
