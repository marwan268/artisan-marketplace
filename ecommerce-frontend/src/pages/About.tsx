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
    { icon: Users, value: "5000+", label: t("about.statArtisans") },
    { icon: Heart, value: "50K+", label: t("about.statCustomers") },
    { icon: Globe, value: "100+", label: t("about.statCountries") },
  ];

  const values = [
    {
      icon: Hammer,
      title: t("about.valueQualityTitle"),
      description: t("about.valueQualityDesc"),
    },
    {
      icon: Leaf,
      title: t("about.valueSustainableTitle"),
      description: t("about.valueSustainableDesc"),
    },
    {
      icon: Star,
      title: t("about.valueEmpowermentTitle"),
      description: t("about.valueEmpowermentDesc"),
    },
  ];

  const team = [
    {
      name: "Amine BOUAAYDA",
      role: t("about.teamRole"),
      bio: t("about.teamBioAmine"),
      initial: "A",
    },
    {
      name: "Marouane NACIRI",
      role: t("about.teamRole"),
      bio: t("about.teamBioMarouane"),
      initial: "M",
    },
    {
      name: "Walid Hdayach",
      role: t("about.teamRole"),
      bio: t("about.teamBioWalid"),
      initial: "W",
    },
    {
      name: "Zakaria ELGHENAM",
      role: t("about.teamRole"),
      bio: t("about.teamBioZakaria"),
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
            {t("about.heroDescription")}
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
            src="https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80"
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
            src="https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=1200&q=80"
            alt={t("about.storyImageAlt")}
            className="h-72 w-full object-cover sm:h-96"
          />
        </div>

        <div className="space-y-5">
          <h2 className="text-3xl font-bold text-foreground [font-family:var(--font-display)] sm:text-4xl">
            {t("about.storyTitle")}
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
          {t("about.valuesTitle")}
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
          {t("about.teamTitle")}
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
      <section className="my-12 rounded-2xl border border-border/70 bg-card p-8 text-center sm:p-12">
        <h2 className="text-3xl font-bold text-foreground [font-family:var(--font-display)] sm:text-4xl">
          {t("about.ctaTitle")}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
          {t("about.ctaDescription")}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Button asChild size="lg" className="rounded-full px-7">
            <Link to="/products">
              {t("about.ctaStartShopping")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-full px-7">
            <Link to="/artisans">{t("about.ctaBecomeArtisan")}</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}

export default About;
