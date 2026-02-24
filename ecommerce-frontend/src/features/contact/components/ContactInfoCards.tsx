import { Mail, MapPin, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function ContactInfoCards() {
  const { t } = useTranslation();

  const contactInfoCards = [
    {
      icon: Mail,
      title: t("contact.emailTitle"),
      value: "support@artisanmarketplace.com",
      color: "text-primary",
      bgColor: "bg-primary/15",
    },
    {
      icon: Phone,
      title: t("contact.phoneTitle"),
      value: "+1 (555) 010-2040",
      color: "text-secondary-foreground",
      bgColor: "bg-secondary/50",
    },
    {
      icon: MapPin,
      title: t("contact.locationTitle"),
      value: t("contact.locationValue"),
      color: "text-accent-foreground",
      bgColor: "bg-accent/70",
    },
  ];

  return (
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
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">{item.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default ContactInfoCards;
