import type { ImageMetadata } from "astro";
import honeypot from "../assets/siem-honeypot.png";
import fim from "../assets/sentinel.png";
import pcap from "../assets/iqpcap.png";
import keylogger from "../assets/keylogger.png";

export interface Project {
  title: string;
  url: string;
  blurb: string;
  image: ImageMetadata;
  alt: string;
}

const gh = (repo: string) => `https://github.com/bmattblake/${repo}`;

export const projects: Project[] = [
  {
    title: "SIEM honeypot lab",
    url: gh("SIEM-Honeypot-Lab"),
    blurb: "An exposed Azure VM feeding Microsoft Sentinel, which maps real-world RDP brute-force attempts by country.",
    image: honeypot,
    alt: "Microsoft Sentinel world map of failed RDP logins",
  },
  {
    title: "File integrity monitor",
    url: gh("Sentinel-File-Inegrity-Monitor"),
    blurb: "A Java tool that baselines the folders you choose and reports any file that's added, changed or deleted.",
    image: fim,
    alt: "File integrity monitor reporting changed files",
  },
  {
    title: "Pcap analyzer",
    url: gh("IQ-PCAP-Analyzer"),
    blurb: "Reads packet captures, summarizes the traffic inside, and follows a TCP conversation between two hosts.",
    image: pcap,
    alt: "Pcap analyzer output summarizing network traffic",
  },
  {
    title: "Keylogger (exfiltration research)",
    url: gh("Cypher-Keylogger"),
    blurb: "Built to study how keystroke data leaves a machine over SMTP, the kind of exfiltration DLP and insider threat monitoring need to catch.",
    image: keylogger,
    alt: "Keylogger research script and captured output",
  },
];
