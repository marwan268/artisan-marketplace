import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  Users,
  Heart,
  Globe,
  Hammer,
  Leaf,
  Star,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";

function About() {
  const { t } = useTranslation();

  const stats = [
    { icon: Users, value: "5000+", label: t("about.artisans") },
    { icon: Heart, value: "50K+", label: t("about.happyCustomers") },
    { icon: Globe, value: "100+", label: t("about.countries") },
  ];

  const values = [
    {
      icon: Hammer,
      title: t("about.handcraftedQuality"),
      description: t("about.handcraftedQualityDesc"),
    },
    {
      icon: Leaf,
      title: t("about.sustainablePractices"),
      description: t("about.sustainablePracticesDesc"),
    },
    {
      icon: Star,
      title: t("about.artisanEmpowerment"),
      description: t("about.artisanEmpowermentDesc"),
    },
  ];

  const team = [
    {
      name: "Amine BOUAAYDA",
      role: "Full Stack Developer",
    
      initial: "A",
    },
    {
      name: "Marouane NACIRI",
      role: "Full Stack Developer",
      
      initial: "M",
    },
    {
      name: "Walid Hdayach",
      role: "Full Stack Developer",
      
      initial: "W",
    },
    {
      name: "Zakaria ELGHENAM",
      role: "Full Stack Developer",
      
      initial: "Z",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl space-y-0 px-4 py-8 sm:px-6 lg:px-10">
      {/* ── Hero Section ── */}
      <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-5">
          <h1 className="text-4xl font-bold leading-tight text-foreground [font-family:var(--font-display)] sm:text-5xl">
            {t("about.heroTitle")}
          </h1>
          <p className="max-w-lg text-base leading-7 text-muted-foreground">
            {t("about.heroDesc")}
          </p>
          <Button asChild size="lg" className="rounded-full px-7">
            <Link to="/products">
              {t("about.exploreCollection")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="overflow-hidden rounded-2xl">
          <img
            src="https://images.unsplash.com/photo-1550697318-929498858774?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt={t("about.heroImageAlt")}
            className="h-72 w-full object-cover sm:h-96"
          />
        </div>
      </section>

      {/* ── Stats Strip ── */}
      <section className="my-12 rounded-2xl bg-primary/90 px-6 py-10 text-primary-foreground sm:px-10">
        <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-2 text-center">
              <stat.icon className="h-7 w-7 opacity-80" />
              <span className="text-3xl font-bold">{stat.value}</span>
              <span className="text-sm opacity-80">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Our Story ── */}
      <section className="grid items-center gap-8 py-12 lg:grid-cols-2 lg:gap-12">
        <div className="overflow-hidden rounded-2xl">
          <img
            src="https://images.unsplash.com/photo-1546989411-fdd94c3c5ebe?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt={t("about.storyImageAlt")}
            className="h-72 w-full object-cover sm:h-96"
          />
        </div>

        <div className="space-y-5">
          <h2 className="text-3xl font-bold text-foreground [font-family:var(--font-display)] sm:text-4xl">
            {t("about.ourStory")}
          </h2>
          <p className="text-sm leading-7 text-muted-foreground">
            {t("about.storyP1")}
          </p>
          <p className="text-sm leading-7 text-muted-foreground">
            {t("about.storyP2")}
          </p>
          <p className="text-sm leading-7 text-muted-foreground">
            {t("about.storyP3")}
          </p>
        </div>
      </section>

      {/* ── Our Core Values ── */}
      <section className="space-y-8 py-12">
        <h2 className="text-center text-3xl font-bold text-foreground [font-family:var(--font-display)] sm:text-4xl">
          {t("about.coreValues")}
        </h2>

        <div className="grid gap-6 sm:grid-cols-3">
          {values.map((value) => (
            <div
              key={value.title}
              className="group rounded-2xl border border-border/70 bg-card p-6 transition hover:shadow-md"
            >
              <value.icon className="h-8 w-8 text-primary" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Meet Our Team ── */}
      <section className="space-y-8 py-12">
        <h2 className="text-center text-3xl font-bold text-foreground [font-family:var(--font-display)] sm:text-4xl">
          {t("about.meetTeam")}
        </h2>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <div
              key={member.name}
              className="group flex flex-col items-center rounded-2xl border border-border/70 bg-card p-6 text-center transition hover:shadow-md"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/80 text-2xl font-semibold text-primary-foreground">
                {member.initial}
              </div>
              <h3 className="mt-4 text-base font-semibold text-foreground">
                {member.name}
              </h3>
              <p className="text-sm text-primary">{member.role}</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Join Our Community CTA ── */}
      <section className="my-12 rounded-2xl bg-[#8B6F47] p-8 text-center text-white sm:p-12">
        <h2 className="text-3xl font-bold text-white [font-family:var(--font-display)] sm:text-4xl">
          {t("about.joinCommunity")}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/90">
          {t("about.joinCommunityDesc")}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Button asChild size="lg" className="rounded-full bg-white px-7 text-[#8B6F47] hover:bg-white/90">
            <Link to="/products">
              {t("about.startShopping")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-full border-white px-7 text-white hover:bg-white/10">
            <Link to="/artisans">{t("about.becomeArtisan")}</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}

export default About;