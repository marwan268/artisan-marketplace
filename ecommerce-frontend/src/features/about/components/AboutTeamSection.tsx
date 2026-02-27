import { Dribbble, Facebook, Instagram, Linkedin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AboutTeamSectionProps {
  isRtl: boolean;
}

function AboutTeamSection({ isRtl }: AboutTeamSectionProps) {
  const { t } = useTranslation();

  const teamMembers = [
    {
      name: "Walid Hdayach",
      role: "Fullstack Developper",
      image: "/team/walid-hdayach.jpg",
    },
    {
      name: "Amine BOUAAYDA",
      role: "Fullstack Developper",
      image: "/team/amine-bouaayda.jpg",
    },
    {
      name: "Zakaria Elghenam",
      role: "Fullstack Developper",
      image: "/team/zakaria-elghenam.jpg",
    },
    {
      name: "Marouane Naciri",
      role: "Fullstack Developper",
      image: "/team/marouane-naciri.jpg",
    },
  ];

  return (
    <section className="rounded-3xl border border-border/70 bg-card/70 p-6 shadow-sm sm:p-8">
      <div
        className={cn(
          "mb-6 grid gap-4 lg:grid-cols-[1fr_0.95fr]",
          isRtl && "lg:[&>*:first-child]:order-2 lg:[&>*:last-child]:order-1",
        )}
      >
        <div className={isRtl ? "text-right" : "text-left"}>
          <p className="text-sm text-muted-foreground">{t("about.team.title")}</p>
          <h2 className="max-w-md text-3xl font-semibold leading-tight text-foreground [font-family:var(--font-display)] sm:text-4xl">
            {t("about.team.heading")}
          </h2>
        </div>
        <div className={cn("space-y-3", isRtl ? "text-right" : "text-left")}>
          <p className="max-w-md text-sm leading-7 text-muted-foreground">
            {t("about.team.description")}
          </p>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/artisans">{t("about.team.viewAll")}</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {teamMembers.map((member) => (
          <article key={member.name} className="space-y-2">
            <div className="group relative overflow-hidden rounded-2xl border border-border/70 bg-background/70">
              <img
                src={member.image}
                alt={member.name}
                className="h-64 w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-x-3 bottom-3 rounded-full border border-white/25 bg-black/45 px-3 py-1.5 backdrop-blur">
                <div className="flex items-center justify-center gap-3 text-white/90">
                  <Facebook className="h-3.5 w-3.5" />
                  <Linkedin className="h-3.5 w-3.5" />
                  <Instagram className="h-3.5 w-3.5" />
                  <Dribbble className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground">{member.name}</h3>
            <p className="text-xs text-muted-foreground">{member.role}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default AboutTeamSection;
