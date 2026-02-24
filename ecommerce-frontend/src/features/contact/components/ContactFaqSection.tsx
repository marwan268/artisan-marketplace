import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

function ContactFaqSection() {
  const { t } = useTranslation();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqItems = [
    { question: t("contact.faq1Question"), answer: t("contact.faq1Answer") },
    { question: t("contact.faq2Question"), answer: t("contact.faq2Answer") },
    { question: t("contact.faq3Question"), answer: t("contact.faq3Answer") },
    { question: t("contact.faq4Question"), answer: t("contact.faq4Answer") },
  ];

  return (
    <section className="space-y-5 rounded-3xl border border-border/70 bg-card/60 p-6 sm:p-8">
      <div className="max-w-3xl">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)]">
            {t("contact.faqTitle")}
          </h2>
        </div>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">{t("contact.faqSubtitle")}</p>
      </div>

      <Separator />

      <div className="grid gap-3">
        {faqItems.map((faq, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
            className="w-full rounded-2xl border border-border/70 bg-background/85 text-left transition hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <span className="text-sm font-medium text-foreground">{faq.question}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                  openFaq === idx && "rotate-180",
                )}
              />
            </div>
            <div
              className={cn(
                "grid transition-all duration-300 ease-out",
                openFaq === idx ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden px-5 pb-4">
                <p className="text-sm leading-6 text-muted-foreground">{faq.answer}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

export default ContactFaqSection;
