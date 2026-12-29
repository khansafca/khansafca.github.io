// All words on the site come from this file. Components never hard-code portfolio text.
// Typed from Khansa's folder pages and current site. Spelling fixes are noted with "fixed:".
// TODO items need Khansa's decision before launch; render nothing for them in production.

export const profile = {
  fullName: 'Khansa Farras Callista Armandsyah',
  shortName: 'Khansa',
  nameLines: ['Khansa Farras', 'Callista Armandsyah'],
  title: 'Data Analyst & Scientist',
  cardTitle: 'Data | Machine Learning | AI',
  interests: ['Data Analyst & Scientist', 'Machine Learning Engineer'],
  nameTag: { greeting: 'Hi, my name is', name: 'Khansa', team: "Onboarding 'Mandiri", department: 'International Payment Department' },
  location: 'Bekasi, Indonesia',
  about:
    'Physics graduate from Universitas Negeri Jakarta specializing in software development, AI applications, and data analytics. Experienced in process automation, system testing, and validation, with proficiency in Python, SQL, and web technologies.',
  photo: 'assets/legacy/portrait.jpg',
};

export const contact = {
  email: 'khansaarmandsyah@gmail.com',
  phoneDisplay: '+62 815 1943 3282',
  whatsapp: 'https://wa.me/6281519433282',
  linkedin: 'https://linkedin.com/in/khansafca',
  linkedinDisplay: 'linkedin.com/in/khansafca',
  github: 'https://github.com/khansafca',
  githubDisplay: 'github.com/khansafca',
};

export const shipping = {
  to: 'Hiring Team',
  from: 'Khansa Farras Callista Armandsyah',
  fromCity: 'Bekasi, Indonesia',
  reference: 'KFCA-2026-001', // TODO: Khansa can change this to any reference she likes
  labels: { to: 'To', from: 'From', reference: 'Ref. no.' },
  sticker: 'HANDLE WITH CARE',
  instruction: 'A little package of possibilities. Click to unpack.',
};

// TODO: "an brief explanation about me" was a placeholder under every Contents entry. Write real lines or leave empty.
export const contents = [
  { title: 'About Me', line: '' },
  { title: 'Work', line: '' },
  { title: 'Projects', line: '' },
  { title: 'Organization', line: '' },
  { title: 'Certificates', line: '' },
];

export const education = [
  {
    school: 'Universitas Negeri Jakarta',
    program: 'Physics (computational physics)',
    period: 'September 2021 - October 2025', // fixed: Oktober
    gpa: '3.66/4.00',
    logo: 'assets/legacy/unj_sticker.png',
    stamp: 'UNJ · PHYSICS · 2025',
  },
];

export const work = [
  {
    role: 'Remittance Data Management Intern',
    company: 'PT Bank Mandiri (Persero) Tbk',
    logo: 'assets/legacy/mandiri_sticker.png',
    period: 'August 2026 - February 2027',
    photos: [
      { src: 'assets/legacy/snap-mandiri.jpg', caption: 'Onboarding' },
      { src: 'assets/photos/work-chatbot-presentation.jpg', caption: 'One of the project presentation' }, // TODO: original photo needed (only exists inside the folder page image),
    ],
  },
  {
    role: 'Machine Learning Engineer Intern',
    company: 'PT Konekthing Benda Pintar',
    period: 'February 2024 - June 2024',
    photos: [{ src: 'assets/photos/work-konekthing.jpg', caption: 'Final Project Presentation' }], // TODO: original photo needed,
  },
];

export type Project = {
  id: string;
  number: string;
  org: string;
  title: string;
  tags: string[];
  description: string;
  descriptionLang?: string; // set when the text is not in English, so screen readers pronounce it correctly
  stats?: { value: string; label: string }[];
  results?: { heading: string; note?: string; items: { label: string; value: string }[] }[];
  visuals?: { src: string; caption: string }[];
  links?: { label: string; url: string }[];
  todo?: string[];
};

// TODO: public/assets/legacy/ also holds material from older projects that are not on the folder pages:
// konek.jpg + gui.jpg + charts.jpg (a face-recognition attendance system at Konekthing: FaceNet / OpenFace / Dlib, GUI, MySQL)
// and revou.jpg (a "Sales Vending Machine" dashboard from RevoU). Khansa can add them as projects by writing their text here.
export const projects: Project[] = [
  {
    id: 'lld',
    number: '01',
    org: 'PT Bank Mandiri (Persero) Tbk.',
    title: 'LLD Report Automation',
    tags: ['Microsoft Macro', 'Visual Basic for Applications (VBA)', 'Microsoft Excel'],
    description:
      'Automated monthly LLD reporting by extracting Incoming and Outgoing Payment data from the internal SRA application. Built an Excel VBA solution to consolidate transactions, populate reporting templates, and automatically detect data anomalies, transforming manual reporting into an end-to-end automated workflow.',
    visuals: [
      { src: 'assets/projects/sra-application.png', caption: 'SRA Application (not an actual display)' }, // fixed: Aplication
      { src: 'assets/projects/excel-file.png', caption: 'Excel file' },
    ],
  },
  {
    id: 'chatbot',
    number: '02',
    org: 'PT Bank Mandiri (Persero) Tbk.',
    title: 'International Payment Customer Service Chatbot',
    tags: ['Python', 'NLP', 'Machine Learning', 'JavaScript', 'WhatsApp'], // fixed: Javascripts
    description:
      'Developed an AI-powered WhatsApp chatbot prototype to automate customer service for international payment inquiries. Implemented intent classification, automated response mapping, message processing, and human agent handoff to improve response efficiency and customer support workflows.',
    results: [
      {
        heading: 'Before Automation: Customer Service Chat Analysis',
        note: '3 months',
        items: [
          { label: 'Chats', value: '3343' },
          { label: 'Form Messages', value: '624' },
          { label: 'Share of form messages', value: '18.67%' },
        ],
      },
      {
        heading: 'After Automation: Chatbot Analysis',
        note: '9 days, still ongoing',
        items: [
          { label: 'Chats', value: '236' },
          { label: 'Without handoff flag', value: '102' },
          { label: 'With handoff flag', value: '134' },
        ],
      },
    ],
    visuals: [{ src: 'assets/projects/chatbot-phone.png', caption: 'Example chat: "mau tanya status transaksi saya sudah sampai mana ya?" / "Baik, diproses"' }],
  },
  {
    id: 'simodis',
    number: '03',
    org: 'PT Bank Mandiri (Persero) Tbk.',
    title: 'SIMODIS Auto Validation',
    tags: ['Python', 'NLP', 'Machine Learning', 'JavaScript', 'WhatsApp'], // TODO: copied from the chatbot on the folder page; check these
    description:
      'SiMoDIS Auto RPA adalah aplikasi otomasi (RPA) untuk memvalidasi dan mengoreksi data transaksi SWIFT MT103 di portal pelaporan SIMODIS Bank Indonesia. Aplikasi ini login sendiri, mengunduh data harian, mencari transaksi valas yang gagal validasi, membuat file koreksi mass upload, mengunggahnya kembali, lalu mengulang sampai tidak ada error tersisa. Semua bisa dipantau lewat dashboard lokal secara real-time.',
    descriptionLang: 'id',
    todo: ['Description is in Indonesian; keep or translate to English', 'Check the tool tags'],
  },
  {
    id: 'ssd',
    number: '04',
    org: 'PT Citra Persada Infrastruktur (Thesis)',
    title: 'Application of Single Shot Multibox Detector (SSD) for Illegal Parking Violation Detection Based on Video Footage', // fixed: Ilegal
    tags: ['Python', 'TensorFlow', 'OpenCV', 'DeepSORT', 'Single Shot Multibox Detector'],
    description:
      'Developed an automated vehicle detection and tracking system using SSD and DeepSORT to identify potential illegal parking violations from CCTV footage.',
    stats: [
      { value: '39K+', label: 'Annotations' },
      { value: '3', label: 'Models Tested' }, // fixed: Model Tested
      { value: '96.6%', label: 'Best Reported mAP' },
    ],
  },
];

export const organizations = [
  {
    name: 'Science Club FMIPA UNJ',
    role: 'Lead Public Relation Division',
    period: 'May 2023 - March 2024',
    points: [
      'Led the Public Relations Division and coordinated communication activities.',
      'Managed organizational publications and external relations.',
      'Coordinated a university study visit to Universitas Diponegoro and served as the Master of Ceremony.',
      'Managed the creation and publication of 48 Instagram posts to support organizational engagement.',
    ],
    photos: ['assets/photos/science-club-1.jpg', 'assets/photos/science-club-2.jpg'], // TODO: original photos needed
  },
];

// TODO: all four entries show May - June 2024 on the folder page; check the dates. "13" may be "13th".
export const committees = [
  { name: '13 International Physics Seminar', role: 'Event and Design Division', period: 'May - June 2024' }, // fixed: Devision
  { name: 'SMIC', role: 'Event and Design Division', period: 'May - June 2024' }, // fixed: Devision
  { name: 'Big Data and Coding Lab Assistant', role: '', period: 'May - June 2024' },
  { name: 'Computational Physics Lab Assistant', role: '', period: 'May - June 2024' },
];

export const programs = [
  {
    name: 'Bangkit Academy by Google, Tokopedia, Gojek, and Traveloka, specializing in Machine Learning',
    role: 'Machine Learning Cohort',
    description:
      'Gained hands on experience through technical training and collaborative projects, working with Megalogic to develop Vehicle Counter, an automated traffic monitoring system using Deep Learning and Computer Vision.',
  },
];

export const certifications = {
  heading: 'Certifications',
  kicker: 'always learning',
  totalCount: '13',
  totalHours: '2,220+ hours',
  items: [
    { name: 'Bangkit Academy by Google, Tokopedia, Gojek, and Traveloka', detail: 'specializing in Machine Learning', issuer: 'PT Dicoding Akademi Indonesia', hours: '950 hours' },
    { name: 'RevoU Tech Academy: Learn Data Analytics & Software Development with AI', issuer: 'PT Revolusi Cita Edukasi', hours: '900 hours' },
    { name: 'Data Analytics Training', issuer: 'PT Xquisite AI', hours: '32 hours' },
    { name: 'Belajar Analisis Data dengan Python', issuer: 'Dicoding', hours: '30 hours' },
    { name: 'Machine Learning Specialization', issuer: 'Stanford University & DeepLearning.AI', hours: '94 hours' },
    { name: 'TensorFlow Developer Professional Certificate', issuer: 'DeepLearning.AI', hours: '79 hours' },
    { name: 'Deep Learning Specialization', issuer: 'DeepLearning.AI', hours: '60+ hours' },
    { name: 'TensorFlow: Advanced Techniques Specialization', issuer: 'DeepLearning.AI', hours: '75 hours' },
  ],
};

export const thankYou = {
  heading: 'Thank you',
  kicker: 'reach me out',
  closing: ["let's talk", 'see you soon'],
};

// The typed label on each object: what it holds, not what it is.
export const inTheBox = {
  laptop: 'Projects',
  nametag: 'Work Experience',
  card: 'About Me',
  phone: 'Organizational Experience',
  usb: 'Certificates',
  shirt: 'Education',
  earphones: 'Music Player',
  folder: 'Portfolio 2027', // everything together
};

export const ui = {
  downloadCv: 'Download CV',
  contact: 'Contact',
  backToBox: 'Back to box',
  skip: 'Skip animation',
  viewAsList: 'View as list',
  sound: 'Sound',
  ambientLight: 'Ambient light',
  insideTheBox: 'Inside the box',
  closeHint: 'Close this tip',
  noticeTitle: 'Still being built',
  noticeText: 'This website is a work in progress. More changes and new features are on the way.',
  closeNotice: 'Close this notice',
  openBinder: 'Open the binder',
  closeBinder: 'Close binder',
  closeWindow: 'Close window',
  fan: 'Fan',
  binderHint: 'Drag to turn it. Click to open.',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: 'Page',
  pages: 'Pages',
  pagesBack: 'Back {n} pages',
  pagesForward: 'Forward {n} pages',
  contents: 'Contents',
  hint: 'Almost everything in the box is clickable — try the binder or the laptop.',
};

// Section titles and small field labels used on the "View as list" page and, later, in the box.
export const sections = {
  about: 'About Me',
  work: 'Work Experience',
  projects: 'Projects',
  education: 'Education',
  organizations: 'Organizations',
  committees: 'Committees & Events',
  programs: 'Programs Outside University',
  contact: 'Contact',
  files: 'Files',
};

export const labels = {
  email: 'Email',
  whatsapp: 'WhatsApp',
  linkedin: 'LinkedIn',
  github: 'GitHub',
  tools: 'Tools',
  gpa: 'GPA',
};
