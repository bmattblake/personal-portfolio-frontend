export interface Credential {
  title: string;
  /** Second line. When `url` is set, it's shown as the link text. */
  detail: string;
  url?: string;
}

export const credentials: { certs: Credential[]; education: Credential[] } = {
  certs: [
    {
      title: "GIAC Information Security Professional (GISP)",
      detail: "Verify on Credly",
      url: "https://www.credly.com/badges/5053a174-ecc5-49a0-96e5-7c37a1349da3/public_url",
    },
    {
      title: "CompTIA Security+",
      detail: "Verify on Credly",
      url: "https://www.credly.com/badges/9bed18a5-8d53-4b4d-af37-3f533eea20ad/public_url",
    },
    {
      title: "Google Cloud Essentials (Badge)",
      detail: "Verify on Google Skills",
      url: "https://www.skills.google/public_profiles/90e22f31-1c63-453f-ab95-7e33d6e0bd1a/badges/1611953",
    },
  ],
  education: [
    { title: "B.S. Cybersecurity Analytics and Operations", detail: "Penn State University, 2024" },
    { title: "A.A.S. Information Technology", detail: "Prince George's Community College, 2021" },
  ],
};
