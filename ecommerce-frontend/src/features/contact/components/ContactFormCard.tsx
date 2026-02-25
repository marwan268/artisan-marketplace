import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { MessageSquare, Send } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

function ContactFormCard() {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>();

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setIsSubmitting(false);
    reset();
    toast.success(t("contact.messageSent"));
    console.log("Contact form data:", data);
  };

  return (
    <Card className="rounded-3xl border-border/70 bg-card/90 shadow-sm">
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
            <div className="space-y-2">
              <Label htmlFor="contact-name">{t("contact.nameLabel")}</Label>
              <Input
                id="contact-name"
                placeholder={t("contact.namePlaceholder")}
                aria-invalid={!!errors.name}
                className="h-11 rounded-xl bg-background/85"
                {...register("name", {
                  required: t("contact.nameRequired"),
                  minLength: { value: 2, message: t("contact.nameMin") },
                })}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-email">{t("contact.emailLabel")}</Label>
              <Input
                id="contact-email"
                type="email"
                placeholder={t("contact.emailPlaceholder")}
                aria-invalid={!!errors.email}
                className="h-11 rounded-xl bg-background/85"
                {...register("email", {
                  required: t("contact.emailRequired"),
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: t("contact.emailInvalid"),
                  },
                })}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-subject">{t("contact.subjectLabel")}</Label>
            <Input
              id="contact-subject"
              placeholder={t("contact.subjectPlaceholder")}
              aria-invalid={!!errors.subject}
              className="h-11 rounded-xl bg-background/85"
              {...register("subject", {
                required: t("contact.subjectRequired"),
                minLength: { value: 3, message: t("contact.subjectMin") },
              })}
            />
            {errors.subject && <p className="text-xs text-destructive">{errors.subject.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-message">{t("contact.messageLabel")}</Label>
            <Textarea
              id="contact-message"
              rows={5}
              placeholder={t("contact.messagePlaceholder")}
              aria-invalid={!!errors.message}
              className="rounded-xl bg-background/85"
              {...register("message", {
                required: t("contact.messageRequired"),
                minLength: { value: 10, message: t("contact.messageMin") },
                maxLength: { value: 2000, message: t("contact.messageMax") },
              })}
            />
            {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full rounded-xl px-5 sm:w-auto">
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
  );
}

export default ContactFormCard;
