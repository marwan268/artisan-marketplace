import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Clock,
  HelpCircle,
  ChevronDown,
  MessageSquare,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

function Contact() {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>();

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    // Simulate a network request
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setIsSubmitting(false);
    reset();
    toast.success(t("contact.messageSent"));
    console.log("Contact form data:", data);
  };

  const contactInfoCards = [
    {
      icon: Mail,
      title: t("contact.emailTitle"),
      value: "support@artisanmarketplace.com",
      color: "text-sky-600",
      bgColor: "bg-sky-50 dark:bg-sky-950/40",
    },
    {
      icon: Phone,
      title: t("contact.phoneTitle"),
      value: "+1 (555) 010-2040",
      color: "text-emerald-600",
      bgColor: "bg-emerald-50 dark:bg-emerald-950/40",
    },
    {
      icon: MapPin,
      title: t("contact.locationTitle"),
      value: t("contact.locationValue"),
      color: "text-rose-600",
      bgColor: "bg-rose-50 dark:bg-rose-950/40",
    },
  ];

  const faqItems = [
    {
      question: t("contact.faq1Question"),
      answer: t("contact.faq1Answer"),
    },
    {
      question: t("contact.faq2Question"),
      answer: t("contact.faq2Answer"),
    },
    {
      question: t("contact.faq3Question"),
      answer: t("contact.faq3Answer"),
    },
    {
      question: t("contact.faq4Question"),
      answer: t("contact.faq4Answer"),
    },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-10">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-semibold text-foreground">
          {t("contact.title")}
        </h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          {t("contact.subtitle")}
        </p>
      </div>

      {/* Contact Info Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {contactInfoCards.map((item) => (
          <Card
            key={item.title}
            className="group rounded-2xl border-border/70 bg-background/70 py-0 transition hover:shadow-md"
          >
            <CardContent className="flex items-start gap-4 p-5">
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  item.bgColor,
                )}
              >
                <item.icon className={cn("h-5 w-5", item.color)} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {item.title}
                </p>
                <p className="mt-0.5 truncate text-sm text-muted-foreground">
                  {item.value}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content: Form + Side Info */}
      <div className="grid gap-6 lg:grid-cols-[1fr_0.45fr]">
        {/* Contact Form */}
        <Card className="rounded-2xl border-border/70">
          <CardHeader>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              <CardTitle>{t("contact.formTitle")}</CardTitle>
            </div>
            <CardDescription>{t("contact.formDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="contact-name">{t("contact.nameLabel")}</Label>
                  <Input
                    id="contact-name"
                    placeholder={t("contact.namePlaceholder")}
                    aria-invalid={!!errors.name}
                    {...register("name", {
                      required: t("contact.nameRequired"),
                      minLength: {
                        value: 2,
                        message: t("contact.nameMin"),
                      },
                    })}
                  />
                  {errors.name && (
                    <p className="text-xs text-destructive">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="contact-email">
                    {t("contact.emailLabel")}
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder={t("contact.emailPlaceholder")}
                    aria-invalid={!!errors.email}
                    {...register("email", {
                      required: t("contact.emailRequired"),
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: t("contact.emailInvalid"),
                      },
                    })}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Subject */}
              <div className="space-y-2">
                <Label htmlFor="contact-subject">
                  {t("contact.subjectLabel")}
                </Label>
                <Input
                  id="contact-subject"
                  placeholder={t("contact.subjectPlaceholder")}
                  aria-invalid={!!errors.subject}
                  {...register("subject", {
                    required: t("contact.subjectRequired"),
                    minLength: {
                      value: 3,
                      message: t("contact.subjectMin"),
                    },
                  })}
                />
                {errors.subject && (
                  <p className="text-xs text-destructive">
                    {errors.subject.message}
                  </p>
                )}
              </div>

              {/* Message */}
              <div className="space-y-2">
                <Label htmlFor="contact-message">
                  {t("contact.messageLabel")}
                </Label>
                <Textarea
                  id="contact-message"
                  rows={5}
                  placeholder={t("contact.messagePlaceholder")}
                  aria-invalid={!!errors.message}
                  {...register("message", {
                    required: t("contact.messageRequired"),
                    minLength: {
                      value: 10,
                      message: t("contact.messageMin"),
                    },
                    maxLength: {
                      value: 2000,
                      message: t("contact.messageMax"),
                    },
                  })}
                />
                {errors.message && (
                  <p className="text-xs text-destructive">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                {isSubmitting ? (
                  t("contact.sending")
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {t("contact.sendMessage")}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Side Info */}
        <div className="space-y-4">
          <Card className="rounded-2xl border-border/70 bg-background/70">
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                  <Clock className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {t("contact.hoursTitle")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("contact.hoursValue")}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  {t("contact.responseTimeTitle")}
                </p>
                <p className="text-xs leading-5 text-muted-foreground">
                  {t("contact.responseTimeValue")}
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  {t("contact.socialTitle")}
                </p>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-xs text-foreground transition hover:bg-accent"
                >
                  {t("contact.followInstagram")}
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* FAQ Section */}
      <section className="space-y-5 rounded-3xl border border-border/70 bg-card/60 p-6 sm:p-8">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold text-foreground [font-family:var(--font-display)]">
              {t("contact.faqTitle")}
            </h2>
          </div>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            {t("contact.faqSubtitle")}
          </p>
        </div>

        <Separator />

        <div className="grid gap-3">
          {faqItems.map((faq, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              className="w-full rounded-xl border border-border/70 bg-background/70 text-left transition hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-3 px-5 py-4">
                <span className="text-sm font-medium text-foreground">
                  {faq.question}
                </span>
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
                  openFaq === idx
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden px-5 pb-4">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Contact;
