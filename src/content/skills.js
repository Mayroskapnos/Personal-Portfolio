import { buildings, research, training } from "./projects";

export const expertise = [
  {
    title: "Development",
    subtitle: "Full-Stack · APIs · Systems",
    description: "I build web applications and automate cybersecurity lab components across the full stack.",
    skills: ["Python", "C", "C++", "Java", "Kotlin", "JavaScript", "React", "HTML/CSS", "APIs"],
    projects: [training.title, buildings.title],
  },
  {
    title: "Cybersecurity",
    subtitle: "Pentesting · Analysis · Labs",
    description:
      "I work on offensive security, practical Red Team and Blue Team exercises, and security research into electric vehicle charging.",
    skills: [
      "Ethical hacking",
      "Penetration testing",
      "Red Team",
      "Blue Team",
      "Web security",
      "Linux security",
      "Network reconnaissance",
      "Flipper Zero",
    ],
    projects: [research.title, training.title],
  },
  {
    title: "DevOps & Cloud",
    subtitle: "Docker · Git · Infrastructure",
    description: "I use Docker, Git and Linux to develop and run lab environments.",
    skills: ["Docker", "Git", "Linux", "Networking fundamentals", "JSON", "Environment configuration (.env)"],
    projects: [training.title],
  },
  {
    title: "Blockchain & Web3",
    subtitle: "Smart Contracts · Payments",
    description:
      "I developed a custom currency, Kotlin smart contracts and a rewards system for sustainable buildings.",
    skills: ["Solidity", "Kotlin", "Smart contracts", "Digital payments", "Reward logic"],
    projects: [buildings.title],
  },
];

export const otherSkills = [
  "Photo editing and graphic design in Photoshop",
  "Team coordination, communication and technical community leadership through IEEE DUTh",
];
