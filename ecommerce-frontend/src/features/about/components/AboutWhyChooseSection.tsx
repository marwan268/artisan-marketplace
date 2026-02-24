import { Shield, TrendingUp, UserRoundCheck } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AboutWhyChooseSectionProps {
  isRtl: boolean;
}

function AboutWhyChooseSection({ isRtl }: AboutWhyChooseSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
      <div className="overflow-hidden rounded-3xl border border-border/70">
        <img
          src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=80"
          alt={t("about.peopleAlt")}
          className="h-64 w-full object-cover sm:h-72 lg:h-[300px]"
        />
      </div>

      <Card className="rounded-3xl border-border/70 bg-card/70 py-0">
        <CardContent className={cn("space-y-2 p-4 sm:p-5", isRtl ? "text-right" : "text-left")}>
          <p className="text-sm text-muted-foreground">{t("about.whyChoose.title")}</p>
          <h2 className="font-serif text-2xl leading-tight text-foreground sm:text-[28px]">
            {t("about.whyChoose.heading")}
          </h2>
          <Accordion type="single" collapsible defaultValue="item-1" className="mt-1">
            <AccordionItem value="item-1">
              <AccordionTrigger className="py-3 text-sm">
                <span className={cn("inline-flex items-center gap-2", isRtl && "flex-row-reverse")}>
                  <TrendingUp className="h-4 w-4 text-primary" />
                  {t("about.whyChoose.tailoredTitle")}
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3 text-sm">
                {t("about.whyChoose.tailoredDesc")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger className="py-3 text-sm">
                <span className={cn("inline-flex items-center gap-2", isRtl && "flex-row-reverse")}>
                  <UserRoundCheck className="h-4 w-4 text-primary" />
                  {t("about.whyChoose.clientTitle")}
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3 text-sm">
                {t("about.whyChoose.clientDesc")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger className="py-3 text-sm">
                <span className={cn("inline-flex items-center gap-2", isRtl && "flex-row-reverse")}>
                  <Shield className="h-4 w-4 text-primary" />
                  {t("about.whyChoose.securityTitle")}
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3 text-sm">
                {t("about.whyChoose.securityDesc")}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </section>
  );
}

export default AboutWhyChooseSection;
