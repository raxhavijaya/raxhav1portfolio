// src/app/page.js

import Hero from "../components/sections/Hero";
import SkillsSection from "../components/sections/SkillsSection";
import ProjectsHighlights from "../components/sections/ProjectsHighlights";
import ContactSection from "../components/sections/ContactSection";

export default function HomePage() {
  return (
    <>
      {/* Hero / Intro */}
      <Hero />

      {/* Skills / Tech Stack */}
      <SkillsSection />

      {/* Featured Projects */}
      <ProjectsHighlights />

      {/* CTA Contact */}
      <ContactSection />
    </>
  );
}
