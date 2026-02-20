import { HandHeart, ShieldCheck, Store } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function HomeWhyChooseSection() {
  const { t } = useTranslation();
  const reasons = [
    {
      key: "makers",
      icon: Store,
      title: t("home.independentMakersTitle"),
      description: t("home.independentMakersDesc"),
      color: "text-sky-600",
      image:
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80",
    },
    {
      key: "checkout",
      icon: ShieldCheck,
      title: t("home.trustedCheckoutTitle"),
      description: t("home.trustedCheckoutDesc"),
      color: "text-emerald-600",
      image:
        "https://images.unsplash.com/photo-1556740714-a8395b3bf30f?auto=format&fit=crop&w=1400&q=80",
    },
    {
      key: "support",
      icon: HandHeart,
      title: t("home.humanSupportTitle"),
      description: t("home.humanSupportDesc"),
      color: "text-rose-600",
      image:
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1400&q=80",
    },
  ];

  return (
    <section className="space-y-5 rounded-3xl border border-border/70 bg-card/60 p-6 sm:p-8">
      <div className="max-w-3xl">
        <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
          {t("home.whyChooseTitle")}
        </h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          {t("home.whyChooseDesc")}
        </p>
      </div>

      <Separator />

      <div className="grid gap-4 md:grid-cols-3">
        {reasons.map((reason) => (
          <Card
            key={reason.key}
            className="group overflow-hidden rounded-2xl border-border/70 bg-background/70 py-0 transition hover:shadow-md"
          >
            <div className="relative h-28 overflow-hidden border-b border-border/60">
              <img
                src={reason.image}
                alt={reason.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </div>
            <CardContent className="p-5">
              <reason.icon className={`h-5 w-5 ${reason.color}`} />
              <h3 className="mt-3 text-base font-semibold text-foreground">{reason.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{reason.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export default HomeWhyChooseSection;
