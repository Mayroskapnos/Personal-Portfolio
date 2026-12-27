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

import { cvUrl } from "../content/contact";
import { introduction } from "../content/profile";
import { featuredProjects, projects } from "../content/projects";
import { expertise } from "../content/skills";
import { ContactDetails, CvDetails } from "./ContactDetails";
import { PortfolioDetails } from "./PortfolioDetails";

const expertiseIcons = {
  Development: CodeSlash,
  Cybersecurity: ShieldShaded,
  "DevOps & Cloud": Stack,
  "Blockchain & Web3": BoxSeam,
};

export const sectionNames = [
  "Home",
  "Projects",
  "Experience",
  "About",
  "Skills",
  "Contact",
  "CV",
  ...projects.map(({ title }) => title),
  ...expertise.map(({ title }) => title),
];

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
  const items = featuredProjects.slice(offset).concat(featuredProjects.slice(0, offset));
  return (
    <div className={reading ? "desk-screen reading" : "desk-screen projected"}>
      <header className="desk-top">
        <button className="desk-brand" aria-label="Portfolio home" onClick={() => setOffset(0)}>
          <BrandMark />
          <span>
            {introduction.name}
            <small>{introduction.role}</small>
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
        <a className="desk-cv" href={cvUrl} download>
          Download CV <Download />
        </a>
      </header>
      <div className="desk-hero">
        <div className="desk-label">
          <CodeSlash /> Portfolio
        </div>
        <h1>
          {introduction.fields[0]}
          <br />
          &amp; <span>{introduction.fields[1]}</span>
        </h1>
        <p>
          {introduction.overview[0]} <br />
          {introduction.overview[1]} <br />
          {introduction.overview[2]}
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
        {expertise.map(({ title: name, subtitle }) => {
          const Icon = expertiseIcons[name];
          return (
            <button key={name} onClick={() => open(name)}>
              <Icon />
              <span>
                {name}
                <small>{subtitle}</small>
              </span>
            </button>
          );
        })}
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
          {featuredProjects.map(({ title }, i) => (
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
  return (
    <section className="desk-details" aria-labelledby="desk-section-title">
      <h2 id="desk-section-title" tabIndex={-1}>
        {section}
      </h2>
      {section === "Contact" && <ContactDetails />}
      {section === "CV" && <CvDetails />}
      {section !== "Contact" && section !== "CV" && (
        <div className="portfolio-records">
          <PortfolioDetails section={section} open={open} />
        </div>
      )}
    </section>
  );
}
