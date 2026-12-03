export interface Stat {
  value: string;
  label: string;
}

export const site = {
  name: "Matthew Blake",
  role: "Insider threat and threat detection",
  headline: "Most activity is normal. My job is the rest.",
  summary:
    "Insider threat and cyber risk analyst at a Fortune 200 utility. I build the detections, dashboards and access controls that surface the one event worth a second look.",
  location: "Washington DC–Baltimore",
  email: "matthew.blake@blake-tech.com",
  linkedin: "https://www.linkedin.com/in/m-blake",
  github: "https://github.com/bmattblake",
  recaptchaSiteKey: "6LcuPjwuAAAAAF2qzfvtTI-vgfbGPfQJFqY1UEx9",
  openTo: ["Insider threat", "Threat detection", "Security engineering"],
  clearance: "Willing to obtain a security clearance.",
  stats: [
    { value: "40%", label: "fewer privileged accounts after policy enforcement" },
    { value: "50%", label: "less manual time on privileged access reviews" },
    { value: "38,000+", label: "employees' access provisioned and reviewed" },
  ] satisfies Stat[],
  focus: [
    {
      title: "Insider threat",
      text: "High-severity investigations, Microsoft Purview DLP policy, and user risk scoring built on account-type enrichment.",
    },
    {
      title: "Threat detection",
      text: "Splunk Enterprise Security dashboards and data models for anomalous access and external file sharing. Microsoft Sentinel in the lab.",
    },
    {
      title: "Security engineering",
      text: "Python and Power Automate tooling for access reviews, Azure storage for DLP evidence, and Active Directory audits.",
    },
  ],
} as const;
