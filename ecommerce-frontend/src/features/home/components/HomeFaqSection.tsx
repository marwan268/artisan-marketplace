import { CircleHelp } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

function HomeFaqSection() {
  const { t } = useTranslation();

  const items = [
    {
      id: "faq-1",
      question: t("home.faqQ1"),
      answer: t("home.faqA1"),
    },
    {
      id: "faq-2",
      question: t("home.faqQ2"),
      answer: t("home.faqA2"),
    },
    {
      id: "faq-3",
      question: t("home.faqQ3"),
      answer: t("home.faqA3"),
    },
    {
      id: "faq-4",
      question: t("home.faqQ4"),
      answer: t("home.faqA4"),
    },
    {
      id: "faq-5",
      question: t("home.faqQ5"),
      answer: t("home.faqA5"),
    },
  ];

  return (
    <section className="space-y-5 rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="inline-flex items-center gap-2 text-2xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-3xl">
          <CircleHelp className="h-5 w-5 text-primary" />
          {t("home.faqTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("home.faqSubtitle")}
        </p>
      </div>

      <div className="rounded-2xl border border-border/70 bg-background/80 px-4 sm:px-5">
        <Accordion type="single" collapsible defaultValue="faq-1" className="w-full">
          {items.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export default HomeFaqSection;

