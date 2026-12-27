import { useCallback, useEffect, useState } from "react";
import { sectionNames } from "./Monitor";

const slug = (name) =>
  name === "Home"
    ? "monitor"
    : name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-$/, "");
const sections = new Map(sectionNames.map((name) => [slug(name), name]));
// Preserve bookmarks previously shared from the one-page portfolio.
const aliases = new Map([
  ["profile", "about"],
  ["expertise", "skills"],
  ["case-studies", "projects"],
  ["case-training-environments", "cybersecurity-training-environments"],
  ["case-smart-building", "smart-green-building-complexes"],
  ["now", "ev-charging-security-assessment"],
  ["research", "ev-charging-security-assessment"],
  ["connect", "contact"],
]);

function fromLocation() {
  const id = window.location.hash.slice(1).toLowerCase();
  return sections.get(aliases.get(id) || id) ?? null;
}

export function useDeskNavigation() {
  const [section, setSection] = useState(fromLocation);
  useEffect(() => {
    const sync = () => setSection(fromLocation());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const open = useCallback((name) => {
    const current = fromLocation();
    if (name === current || !sectionNames.includes(name)) return;
    // Count only entries opened from this site's own desk. A pasted deep link
    // has no known home behind it and must never navigate back off-site on Esc.
    const depth = current ? history.state?.deskDepth : 0;
    history.pushState({ deskDepth: Number.isInteger(depth) ? depth + 1 : null }, "", "#" + slug(name));
    setSection(name);
  }, []);

  const close = useCallback(() => {
    const depth = history.state?.deskDepth;
    if (Number.isInteger(depth) && depth > 0) {
      history.go(-depth);
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      setSection(null);
    }
  }, []);

  return { section, open, close };
}
