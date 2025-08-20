// src/app/page.js

import Hero from "../components/sections/Hero";
import ProjectsHighlights from "../components/sections/ProjectsHighlights";
import ContactSection from "../components/sections/ContactSection";
import AboutSection from "../components/sections/AboutSection";


export default function HomePage() {
  return (
    <>
      {/* Hero / Intro */}
      <Hero />

      <AboutSection />

      {/* Featured Projects */}
      <ProjectsHighlights />

      {/* CTA Contact */}
      <ContactSection />
    </>
  );
}
