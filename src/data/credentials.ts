export interface Credential {
  title: string;
  detail: string;
}

export const credentials: { certs: Credential[]; education: Credential[]; honors: Credential[] } = {
  certs: [
    { title: "GISP", detail: "GIAC Information Security Professional" },
    { title: "Security+", detail: "CompTIA" },
    { title: "Google Cloud Essentials", detail: "Google Cloud" },
  ],
  education: [
    { title: "B.S. Cybersecurity Analytics and Operations", detail: "Penn State University, 2024" },
    { title: "A.A.S. Information Technology", detail: "Prince George's Community College, 2021" },
  ],
  honors: [
    { title: "Leadership Award", detail: "Cybersecurity Analytics and Operations" },
    { title: "Dean's List", detail: "Fall 2023 and Spring 2024" },
    { title: "President, Berks Technology Club", detail: "2022–2024" },
  ],
};
