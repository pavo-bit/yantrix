import { CardJourney } from "@/features/card/CardJourney";
import { HeroSection } from "@/features/sections/HeroSection";
import { ServicesSection } from "@/features/sections/ServicesSection";
import { ErpSection } from "@/features/sections/ErpSection";
import { WorkSection } from "@/features/sections/WorkSection";
import { ProcessSection } from "@/features/sections/ProcessSection";
import { AboutSection } from "@/features/sections/AboutSection";
import { FaqSection } from "@/features/sections/FaqSection";
import { ContactSection } from "@/features/sections/ContactSection";

export default function Home() {
  return (
    <main id="main-content" className="relative min-h-screen">
      <CardJourney />
      <HeroSection />
      <ServicesSection />
      <ErpSection />
      <WorkSection />
      <ProcessSection />
      <AboutSection />
      <FaqSection />
      <ContactSection />
    </main>
  );
}
