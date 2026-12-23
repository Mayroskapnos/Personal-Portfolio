export const PORTFOLIO_MODULES = [
  { id: "home", sectionId: "home", topLabel: "Home", missionLabel: "Home", code: "00", presentation: "Launch", description: "Return home" },
  { id: "expertise", sectionId: "skills", topLabel: "Expertise", missionLabel: "Skills", code: "01", presentation: "Command Core", description: "Inspect capability matrix" },
  { id: "profile", sectionId: "profile", topLabel: "Profile", missionLabel: "Profile", code: "02", presentation: "Archive", description: "Open operator archive" },
  { id: "cv", sectionId: "cv", topLabel: "CV", missionLabel: "CV", code: "03", presentation: "CV Packet", description: "Access professional packet" },
  { id: "projects", sectionId: "case-studies", topLabel: "Projects", missionLabel: "Cases", code: "04", presentation: "Case Files", description: "Review verified case files" },
  { id: "research", sectionId: "now", topLabel: null, missionLabel: "Now", code: "05", presentation: "Research", description: "Inspect current research" },
  { id: "contact", sectionId: "connect", topLabel: "Contact", missionLabel: "Contact", code: "06", presentation: "Uplink", description: "Initialize secure channel" }
];

export const getPortfolioModule = (identifier) =>
  PORTFOLIO_MODULES.find((module) => module.id === identifier || module.sectionId === identifier);

export const navigateToModule = (identifier, options = {}) => {
  const module = getPortfolioModule(identifier);
  const target = module ? document.getElementById(module.sectionId) : null;
  if (!target) return false;

  target.scrollIntoView({
    behavior: options.reducedMotion ? "auto" : "smooth",
    block: "start"
  });
  window.dispatchEvent(
    new CustomEvent("portfolio:navigate", {
      detail: { id: module.id, sectionId: module.sectionId }
    })
  );
  return true;
};
