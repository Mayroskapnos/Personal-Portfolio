import { ArrowRight, ArrowUpRight } from "react-bootstrap-icons";
import {
  awards,
  coursework,
  credentials,
  education,
  experience,
  introduction,
  languages,
} from "../content/profile";
import { additionalProjects, featuredProjects, projects, research } from "../content/projects";
import { expertise, otherSkills } from "../content/skills";
import "./portfolioDetails.css";

function GoTo({ title, open, children }) {
  return (
    <button className="record-link" type="button" onClick={() => open(title)}>
      {children || title} <ArrowRight aria-hidden="true" />
    </button>
  );
}

function List({ items }) {
  return (
    <ul className="record-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function ProjectList({ items, open }) {
  return (
    <ul className="record-projects">
      {items.map(({ title, context }) => (
        <li key={title}>
          <button type="button" onClick={() => open(title)}>
            {title} <ArrowUpRight aria-hidden="true" />
          </button>
          <p className="record-meta">{context}</p>
        </li>
      ))}
    </ul>
  );
}

function ProjectDetails({ project, open }) {
  return (
    <>
      <p className="record-meta">{project.context}</p>
      <p>{project.description}</p>
      {project.challenge && (
        <>
          <h3>{project === research ? "Research question" : "Challenge"}</h3>
          <p>{project.challenge}</p>
        </>
      )}
      {project.contributions && (
        <>
          <h3>{project === research ? "Research approach" : "My contribution"}</h3>
          <List items={project.contributions} />
        </>
      )}
      {project.technologies && (
        <>
          <h3>Tools and methods</h3>
          <p>{project.technologies.join(" · ")}</p>
        </>
      )}
      {project.outcome && (
        <>
          <h3>Outcome</h3>
          <p>{project.outcome}</p>
        </>
      )}
      {project === research && (
        <GoTo title="Contact" open={open}>
          Discuss the research
        </GoTo>
      )}
      <GoTo title="Projects" open={open}>
        All projects
      </GoTo>
    </>
  );
}

function About({ open }) {
  return (
    <>
      <p>
        I'm {introduction.name}. {introduction.biography}
      </p>
      <h3>Education</h3>
      {education.map(({ title, period, institution, detail }) => (
        <div className="record-entry" key={title}>
          <h4>{title}</h4>
          <p>{institution}</p>
          <p className="record-meta">
            {period} · {detail}
          </p>
        </div>
      ))}
      <GoTo title={research.title} open={open}>
        Explore my diploma research
      </GoTo>
      <h3>Awards</h3>
      {awards.map(({ description, project }) => (
        <div key={description} className="record-entry">
          <p>{description}</p>
          {project && <GoTo title={project} open={open} />}
        </div>
      ))}
      <h3>Certifications and training</h3>
      <ul className="record-credentials">
        {credentials.map(({ title, issuer, detail }) => (
          <li key={title}>
            <strong>{title}</strong>
            <p className="record-meta">
              {issuer} · {detail}
            </p>
          </li>
        ))}
      </ul>
      <h3>Coursework in progress</h3>
      <p>{coursework}</p>
      <h3>Languages</h3>
      <List items={languages} />
      <GoTo title="Skills" open={open}>
        Explore technical skills
      </GoTo>
    </>
  );
}

function Experience({ open }) {
  return experience.map(({ role, organization, period, description, project }) => (
    <article key={role} className="record-entry">
      <h3>{role}</h3>
      <p className="record-meta">
        {organization} · {period}
      </p>
      <p>{description}</p>
      {project && <GoTo title={project} open={open} />}
    </article>
  ));
}

function Skills({ open }) {
  return (
    <>
      {expertise.map(({ title, skills }) => (
        <div className="record-entry" key={title}>
          <h3>
            <GoTo title={title} open={open} />
          </h3>
          <p>{skills.join(" · ")}</p>
        </div>
      ))}
      <h3>Additional skills</h3>
      <List items={otherSkills} />
      <h3>Languages</h3>
      <List items={languages} />
    </>
  );
}

function SkillDetails({ skill, open }) {
  return (
    <>
      <p>{skill.description}</p>
      <List items={skill.skills} />
      <h3>Related projects</h3>
      {skill.projects.map((title) => (
        <GoTo key={title} title={title} open={open} />
      ))}
      <GoTo title="Skills" open={open}>
        All skills
      </GoTo>
    </>
  );
}

export function PortfolioDetails({ section, open }) {
  if (section === "About") return <About open={open} />;
  if (section === "Experience") return <Experience open={open} />;
  if (section === "Skills") return <Skills open={open} />;
  if (section === "Projects") {
    return (
      <>
        <ProjectList items={featuredProjects} open={open} />
        <h3>Additional work</h3>
        <ProjectList items={additionalProjects} open={open} />
      </>
    );
  }
  const project = projects.find(({ title }) => section === title);
  if (project) return <ProjectDetails project={project} open={open} />;
  const skill = expertise.find(({ title }) => section === title);
  if (skill) return <SkillDetails skill={skill} open={open} />;
  return null;
}
