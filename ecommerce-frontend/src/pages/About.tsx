import { useTranslation } from "react-i18next";

import AboutCtaSection from "@/features/about/components/AboutCtaSection";
import AboutHeroSection from "@/features/about/components/AboutHeroSection";
import AboutTeamSection from "@/features/about/components/AboutTeamSection";
import AboutWhyChooseSection from "@/features/about/components/AboutWhyChooseSection";

function About() {
  const { i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";

  return (
    <main className="mx-auto w-full max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-10">
      <AboutHeroSection isRtl={isRtl} />
      <AboutWhyChooseSection isRtl={isRtl} />
      <AboutTeamSection isRtl={isRtl} />
      <AboutCtaSection isRtl={isRtl} />
    </main>
  );
}

export default About;
