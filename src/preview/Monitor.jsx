import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BoxSeam,
  CodeSlash,
  Download,
  Stack,
  ShieldShaded,
} from "react-bootstrap-icons";
import { ProjectArt } from "./ProjectArt";

const projects = [
  {
    title: "EV Charging Security Assessment",
    image: "charging",
    intro: "Security analysis of EV charging infrastructure using Flipper Zero.",
    tags: ["RFID", "NFC", "RF"],
    detail:
      "My research explores authentication, radio signals and protocols at EV charging touchpoints. The work uses a Flipper Zero, Linux and Python in authorized lab environments.",
  },
  {
    title: "Smart & Green Building Complexes",
    image: "buildings",
    intro: "IoT energy platform with blockchain-based rewards.",
    tags: ["Blockchain", "IoT", "Energy"],
    detail:
      "I built a custom blockchain, Kotlin smart contracts and a web payment flow for a building management concept. The project won first place in The Future of Cities and Smart Sustainable Solutions in June 2025.",
  },
  {
    title: "Cybersecurity Training Environments",
    image: "labs",
    intro: "Practical Red Team and Blue Team security labs.",
    tags: ["Labs", "Security", "Automation"],
    detail:
      "At Campfire Security, I built and automated components for hands-on training labs and developed realistic attack and defence scenarios.",
  },
];

const skills = [
  [
    "Development",
    "Full-Stack · APIs · Systems",
    CodeSlash,
    "I build web applications and automate cybersecurity lab components across the full stack.",
  ],
  [
    "Cybersecurity",
    "Pentesting · Analysis · Labs",
    ShieldShaded,
    "My work includes offensive security, practical Red Team and Blue Team exercises, and EV charging research.",
  ],
  [
    "DevOps & Cloud",
    "Docker · Git · Infrastructure",
    Stack,
    "I use Docker, Git and Linux to develop and run lab environments.",
  ],
  [
    "Blockchain & Web3",
    "Smart Contracts · Payments",
    BoxSeam,
    "I developed a custom currency, Kotlin smart contracts and a rewards system for sustainable buildings.",
  ],
];

const sections = {
  About:
    "I'm Argyrios Gkanatsios, an Electrical and Computer Engineering student at Democritus University of Thrace. I build software and security labs and study how real systems can be protected.",
  Experience: "Cybersecurity Erasmus Intern · Campfire Security, Denmark · March–April 2026",
};

function BrandMark() {
  return (
    <svg className="desk-mark" viewBox="0 0 64 36" aria-hidden="true">
      <path d="M10 24H24" stroke="var(--amber)" strokeWidth="5" />
      <path
        d="M3 34 16 3h2l13 31M57 10A14 14 0 1 0 56 29V19H45"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
      />
      <circle cx="61" cy="3" r="2.4" fill="#40d5ff" />
    </svg>
  );
}

function CodeWindow() {
  return (
    <div className="desk-code" aria-hidden="true">
      <div>
        <i />
        <i />
        <i />
      </div>
      <pre>
        <b>function</b> <em>Portfolio</em>() {"{\n"}
        {"  "}
        <b>const</b> fields = [<em>"software"</em>, <em>"security"</em>];{"\n"}
        {"  "}
        <b>return</b> ({"\n"}
        {"    "}&lt;<b>main</b> className=<em>"portfolio"</em>&gt;{"\n"}
        {"      "}&lt;<b>Header</b> /&gt;{"\n"}
        {"      "}&lt;<b>Expertise</b> fields={"{"}fields{"}"} /&gt;{"\n"}
        {"      "}&lt;<b>Projects</b> /&gt;{"\n"}
        {"      "}&lt;<b>Contact</b> /&gt;{"\n"}
        {"    "}&lt;/<b>main</b>&gt;{"\n"}
        {"  );\n}"}
      </pre>
    </div>
  );
}

export function Monitor({ open, reading = false }) {
  const [offset, setOffset] = useState(0);
  const items = projects.slice(offset).concat(projects.slice(0, offset));
  return (
    <div className={reading ? "desk-screen reading" : "desk-screen projected"}>
      <header className="desk-top">
        <button className="desk-brand" aria-label="Portfolio home" onClick={() => setOffset(0)}>
          <BrandMark />
          <span>
            Argyrios Gkanatsios<small>Software &amp; Security Engineer</small>
          </span>
        </button>
        <nav aria-label="Portfolio">
          {["Home", "Projects", "Experience", "About", "Contact"].map((name) => (
            <button
              key={name}
              aria-current={name === "Home" ? "page" : undefined}
              onClick={() => (name === "Home" ? setOffset(0) : open(name))}
            >
              {name}
            </button>
          ))}
        </nav>
        <a className="desk-cv" href="/ArgyriosGkanatsiosCV.pdf" download>
          Download CV <Download />
        </a>
      </header>
      <div className="desk-hero">
        <div className="desk-label">
          <CodeSlash /> Portfolio
        </div>
        <h1>
          Software Engineering
          <br />
          &amp; <span>Cybersecurity</span>
        </h1>
        <p>
          I design, build and secure real-world systems, <br />
          from software and web applications to <br />
          infrastructure and IoT environments.
        </p>
        <div className="desk-actions">
          <button onClick={() => open("Projects")}>
            Explore Projects <ArrowRight />
          </button>
          <button onClick={() => open("About")}>About Me</button>
        </div>
      </div>
      <CodeWindow />
      <div className="desk-skills">
        {skills.map(([name, text, Icon]) => (
          <button key={name} onClick={() => open(name)}>
            <Icon />
            <span>
              {name}
              <small>{text}</small>
            </span>
          </button>
        ))}
      </div>
      <section className="desk-featured">
        <div>
          <h2>Featured Projects</h2>
          <button onClick={() => open("Projects")}>
            View All Projects <ArrowRight />
          </button>
        </div>
        <div className="desk-cards">
          {items.map(({ title, image, intro, tags }) => (
            <button key={title} onClick={() => open(title)}>
              <ProjectArt type={image} />
              <span>
                <strong>
                  {image === "charging" ? (
                    <>
                      EV Charging <br />
                      Security Assessment
                    </>
                  ) : (
                    title
                  )}
                </strong>
                <small>{intro}</small>
                <span className="desk-tags">
                  {tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </span>
              </span>
              <ArrowUpRight />
            </button>
          ))}
        </div>
        <div className="desk-pager">
          {projects.map(({ title }, i) => (
            <button
              key={title}
              aria-label={"Show " + title + " first"}
              aria-pressed={i === offset}
              onClick={() => setOffset(i)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export function Details({ section, open }) {
  const project = projects.find((p) => p.title === section);
  const skill = skills.find(([name]) => name === section);
  return (
    <section className="desk-details">
      <h2>{section}</h2>
      {section === "Projects" &&
        projects.map((p) => (
          <button key={p.title} onClick={() => open(p.title)}>
            {p.title} <ArrowUpRight />
          </button>
        ))}
      {project && (
        <>
          <p>{project.detail}</p>
          <button onClick={() => open("Projects")}>
            All projects <ArrowRight />
          </button>
        </>
      )}
      {skill && <p>{skill[3]}</p>}
      {sections[section] && <p>{sections[section]}</p>}
      {section === "Experience" && <p>Vice President · IEEE DUTh Student Branch · 2023–2025</p>}
      {section === "Contact" && (
        <>
          <a href="mailto:argi.gkanatsios@outlook.com">argi.gkanatsios@outlook.com</a>
          <a href="https://www.linkedin.com/in/argyrios-gkanatsios-a933a12a6/">
            LinkedIn <ArrowUpRight />
          </a>
        </>
      )}
      <a href="/">
        Open full portfolio <ArrowRight />
      </a>
    </section>
  );
}
