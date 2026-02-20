import { HandHeart, ShieldCheck, Store } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function HomeWhyChooseSection() {
  const { t } = useTranslation();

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
        <Card className="rounded-2xl border-border/70 bg-background/70 py-0">
          <CardContent className="p-5">
            <Store className="h-5 w-5 text-sky-600" />
            <h3 className="mt-3 text-base font-semibold text-foreground">
              {t("home.independentMakersTitle")}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("home.independentMakersDesc")}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-background/70 py-0">
          <CardContent className="p-5">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h3 className="mt-3 text-base font-semibold text-foreground">
              {t("home.trustedCheckoutTitle")}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("home.trustedCheckoutDesc")}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-background/70 py-0">
          <CardContent className="p-5">
            <HandHeart className="h-5 w-5 text-rose-600" />
            <h3 className="mt-3 text-base font-semibold text-foreground">
              {t("home.humanSupportTitle")}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("home.humanSupportDesc")}
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export default HomeWhyChooseSection;
