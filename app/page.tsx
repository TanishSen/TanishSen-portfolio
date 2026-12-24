import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Stage } from "@/components/motion/stage";
import { AboutSection } from "@/components/sections/about";
import { AgentsSection } from "@/components/sections/agents";
import { ApproachSection } from "@/components/sections/approach";
import { ContactSection } from "@/components/sections/contact";
import { ExperienceSection } from "@/components/sections/experience";
import { HeroSection } from "@/components/sections/hero";
import { Phrases } from "@/components/sections/phrases";
import { ProjectsSection } from "@/components/sections/projects";
import { SkillsSection } from "@/components/sections/skills";
import { StoriesSection } from "@/components/sections/stories";

/** The order is in DESIGN.md. The orb links to these ids, and a test reads them from this file. */
export default function Home() {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <section id="home">
          <HeroSection />
        </section>
        <Phrases />
        <section id="about" className="section">
          <AboutSection />
        </section>
        <section id="projects" className="section">
          <ProjectsSection />
        </section>
        <section id="agents" className="section">
          <AgentsSection />
        </section>
        <section id="experience" className="section">
          <ExperienceSection />
        </section>
        <section id="stories" className="section">
          <StoriesSection />
        </section>
        <section id="skills" className="section">
          <SkillsSection />
        </section>
        <section id="approach" className="section">
          <ApproachSection />
        </section>
        <section id="contact">
          <ContactSection />
        </section>
      </main>
      <Footer className="border-t-0" />
      <Stage />
    </>
  );
}
