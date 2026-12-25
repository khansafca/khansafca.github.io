// Files shown on the USB drive and the Download CV button.
// Put each file in public/files/ and set `available: true`. Unavailable files are never shown.

export type PortfolioFile = { id: string; label: string; path: string; kind: 'cv' | 'certificate' | 'documentation' | 'presentation' | 'sample'; available: boolean };

export const files: PortfolioFile[] = [
  { id: 'cv', label: 'CV — Khansa Farras Callista Armandsyah', path: 'files/cv-khansa.pdf', kind: 'cv', available: false },
  { id: 'cert-xquisite', label: 'Data Analytics Training — PT Xquisite AI', path: 'files/certificate-xquisite.jpg', kind: 'certificate', available: true },
];
