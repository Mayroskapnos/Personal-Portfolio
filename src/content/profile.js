import { buildings, training } from "./projects";

export const introduction = {
  name: "Argyrios Gkanatsios",
  role: "Software & Security Engineer",
  fields: ["Software Engineering", "Cybersecurity"],
  overview: [
    "I design, build and secure real-world systems,",
    "from software and web applications to",
    "infrastructure and IoT environments.",
  ],
  biography:
    "I study Electrical and Computer Engineering at Democritus University of Thrace. My focus is cybersecurity, especially offensive security. I build software and hands-on labs where Red Team and Blue Team exercises connect engineering with real security challenges.",
};

export const experience = [
  {
    role: "Cybersecurity Erasmus Intern",
    organization: "Campfire Security, Denmark",
    period: "March–April 2026",
    description:
      "I built hands-on training environments, automated lab components and developed realistic Red Team and Blue Team scenarios. I contributed to enterprise cybersecurity training platforms and was selected for client-facing training work.",
    project: training.title,
  },
  {
    role: "Vice President",
    organization: "IEEE DUTh Student Branch",
    period: "2023–2025",
    description:
      "I served in the student branch leadership team, developing my skills in team coordination, communication and technical community leadership.",
  },
];

export const education = [
  {
    title: "Integrated Master's in Electrical & Computer Engineering",
    institution: "Democritus University of Thrace (DUTh)",
    period: "2021–present",
    detail: "Xanthi, Greece · In progress",
  },
  {
    title: "High School Diploma",
    institution: "Avgoulea-Linardatou Microsoft Showcase School",
    period: "2007–2021",
    detail: "Final grade of 19.3/20",
  },
];

export const awards = [
  { description: buildings.outcome, project: buildings.title },
  { description: "Eurobank Excellence Honors for outstanding academic performance in June 2021." },
];

export const credentials = [
  { title: "Cyber Security Winter School - Pro Hacker", issuer: "Campfire Security", detail: "March 2026" },
  {
    title: "Advanced Top 10 Web Security Pro Series",
    issuer: "Campfire Security",
    detail: "Web application security",
  },
  {
    title: "Cyber Security Summer School 2025",
    issuer: "Campfire Security",
    detail: "Hands-on cybersecurity training",
  },
  {
    title: "Ethical Hacking Seminars",
    issuer: "Audax Cybersecurity",
    detail: "Ethical Hacking Seminar and Ultimate Ethical Hacking Seminar",
  },
  { title: "Flipper Zero Series", issuer: "Udemy", detail: "Full Course, Mastery and Beyond" },
  { title: "Advanced Knowledge - Deep Dive in C++", issuer: "Udemy", detail: "Advanced C++ development" },
  {
    title: "ECDL & Microsoft Certifications",
    issuer: "ECDL / Microsoft",
    detail: "Word, Excel and PowerPoint",
  },
  { title: "Photoshop Masterclass", issuer: "Alexandros Karpas", detail: "Graphic design and image editing" },
];

// Projects.jsx lists this course as ongoing, separate from completed credentials.
export const coursework = "Next.js 14 full-stack React course · Udemy · In progress";

// Profile.jsx confirms A2. The B1 entry in Projects.jsx lacks a confirmed status.
export const languages = ["Greek · Native", "English · C2 (MSU)", "German · A2 (ÖSD)"];
