export interface Role {
  company: string;
  title: string;
  start: string;
  end: string;
  bullets: string[];
}

export const experience: Role[] = [
  {
    company: "Exelon",
    title: "Cybersecurity Risk Analyst, Insider Threat",
    start: "Jun 2025",
    end: "Present",
    bullets: [
      "Lead high-severity insider threat investigations and brief senior leadership on findings and remediation.",
      "Built a DLP data model in Splunk with Active Directory account-type enrichment (privileged, contractor, service) that feeds user risk scoring.",
      "Implement and maintain the organization's Microsoft Purview DLP policies, and built Splunk ES dashboards for anomalous access provisioning and external file sharing.",
    ],
  },
  {
    company: "Exelon",
    title: "Associate Cybersecurity Risk Analyst",
    start: "May 2024",
    end: "Jun 2025",
    bullets: [
      "Enforced policies that cut the number of privileged accounts by 40%.",
      "Built a Python tool for privileged access oversight aligned with NIST SP 800-53 (AC-2, AC-6), with monthly reporting to executives.",
      "Audited Active Directory and NERC CIP-regulated accounts to support compliance investigations.",
    ],
  },
  {
    company: "Exelon",
    title: "Cybersecurity Risk Intern",
    start: "Jun 2023",
    end: "May 2024",
    bullets: [
      "Built Splunk dashboards that demonstrated NERC CIP-007 compliance to auditors.",
      "Managed access provisioning for a workforce of more than 38,000 employees.",
      "Automated data collection and analysis with Python and VBA.",
    ],
  },
  {
    company: "CrossCountry Consulting",
    title: "Information Security Intern",
    start: "Jun 2022",
    end: "Dec 2022",
    bullets: [
      "Assisted with vulnerability assessments across applications, networks, workstations and servers.",
      "Configured DLP rules supporting GDPR compliance and ran monthly phishing campaigns.",
    ],
  },
];
