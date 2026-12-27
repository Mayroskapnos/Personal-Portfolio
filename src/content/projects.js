// The three illustrated entries retain the monitor's original order and copy.
// The other work is mentioned in Projects.jsx without formal project names.
export const research = {
  title: "EV Charging Security Assessment",
  image: "charging",
  intro: "Security analysis of EV charging infrastructure using Flipper Zero.",
  tags: ["RFID", "NFC", "RF"],
  context: "Diploma thesis · In progress",
  description:
    "My research explores how to assess the security of electric vehicle charging infrastructure with Flipper Zero. I study charging station interfaces, RFID and NFC authentication, Sub-GHz signals and how chargers respond to users.",
  technologies: ["Flipper Zero", "Linux", "Python", "RFID", "NFC", "Sub-GHz radio"],
  challenge:
    "How can common charging touchpoints be assessed safely for authentication, radio-frequency and protocol weaknesses?",
  contributions: [
    "Map the charging environment and document signals in controlled lab notes.",
    "Compare observed behavior with the expected flows in the protocol documentation.",
    "Work only in authorized conditions, without disrupting public infrastructure, misusing credentials or creating unsafe charging conditions.",
  ],
};

export const buildings = {
  title: "Smart & Green Building Complexes",
  image: "buildings",
  intro: "IoT energy platform with blockchain-based rewards.",
  tags: ["Blockchain", "IoT", "Energy"],
  context: "Smart building concept · June 2025",
  description:
    "A building management concept combining IoT monitoring, renewable-energy optimization, digital payments and incentives for residents.",
  technologies: ["Kotlin", "Smart contracts", "Custom blockchain", "IoT", "Digital payments"],
  challenge:
    "Give residents a transparent way to earn rewards for energy-conscious behavior while keeping building monitoring and payments trustworthy.",
  contributions: [
    "Defined the trust model for building monitoring and resident incentives.",
    "Built an Ethereum-inspired blockchain with its own currency, exchange rate and smart contracts written in Kotlin.",
    "Created a web payment flow and connected it to a cashback rewards system.",
    "Prepared material for the award presentation.",
  ],
  outcome:
    "1st place in The Future of Cities and Smart Sustainable Solutions, awarded by the DUTh Alumni Association in June 2025.",
};

export const training = {
  title: "Cybersecurity Training Environments",
  image: "labs",
  intro: "Practical Red Team and Blue Team security labs.",
  tags: ["Labs", "Security", "Automation"],
  context: "Campfire Security · Erasmus internship · March–April 2026",
  description:
    "Hands-on cybersecurity labs and realistic Red Team and Blue Team scenarios for enterprise training.",
  technologies: ["Full-stack development", "Automation", "Security labs", "Red Team", "Blue Team"],
  challenge:
    "Make training realistic and repeatable while keeping the exercises clear and technically useful for learners.",
  contributions: [
    "Mapped training objectives to realistic attack and defence scenarios.",
    "Built and automated lab components using a full-stack development approach.",
    "Contributed training material and scenarios for client-facing cybersecurity work.",
  ],
  outcome:
    "I contributed to enterprise training platforms and was selected for client-facing cybersecurity training work.",
};

export const featuredProjects = [research, buildings, training];

export const additionalProjects = [
  {
    title: "YouTube Thumbnails",
    context: "Photo editing",
    description:
      "I worked as a photo editor and creator for a YouTube channel, designing thumbnails for its videos.",
  },
  {
    title: "Personal Portfolio",
    context: "Web development",
    description: "I built this website to present my engineering projects, research and experience.",
  },
  {
    title: "Barber Shop Appointment Website",
    context: "Web development",
    description: "I worked on a website for booking appointments at a barber shop.",
  },
];

export const projects = [...featuredProjects, ...additionalProjects];
