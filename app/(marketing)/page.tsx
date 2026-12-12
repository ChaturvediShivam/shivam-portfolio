"use client";

import Hero from "@/components/sections/Hero";
import FlowDiagram from "@/components/sections/FlowDiagram";
import About from "@/components/sections/About";
import Projects from "@/components/sections/Projects";
import CaseStudies from "@/components/sections/CaseStudies";
import Ebook from "@/components/sections/Ebook";
import Skills from "@/components/sections/Skills";
import WhoIHelp from "@/components/sections/WhoIHelp";
import AIResearch from "@/components/sections/AIResearch";
import CTA from "@/components/sections/CTA";
import Contact from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <Hero />
      <FlowDiagram />
      <Projects />
      <AIResearch />
      <About />
      <CaseStudies />
      <Skills />
      <WhoIHelp />
      <Ebook />
      <CTA />
      <Contact />
    </div>
  );
}
