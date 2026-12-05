export interface Credential {
  title: string;
  detail: string;
}

export const credentials: { certs: Credential[]; education: Credential[] } = {
  certs: [
    { title: "GIAC Information Security Professional (GISP)", detail: "GIAC" },
    { title: "Security+", detail: "CompTIA" },
    { title: "Google Cloud Essentials", detail: "Google Cloud" },
  ],
  education: [
    { title: "B.S. Cybersecurity Analytics and Operations", detail: "Penn State University, 2024" },
    { title: "A.A.S. Information Technology", detail: "Prince George's Community College, 2021" },
  ],
};
