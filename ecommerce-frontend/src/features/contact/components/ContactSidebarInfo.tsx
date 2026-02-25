import { Clock } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function ContactSidebarInfo() {
  const { t } = useTranslation();

  return (
    <Card className="rounded-3xl border-border/70 bg-card/80 shadow-sm">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15">
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{t("contact.hoursTitle")}</p>
            <p className="text-xs text-muted-foreground">{t("contact.hoursValue")}</p>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">{t("contact.responseTimeTitle")}</p>
          <p className="text-xs leading-5 text-muted-foreground">{t("contact.responseTimeValue")}</p>
        </div>

        <Separator />

        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">{t("contact.socialTitle")}</p>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/85 px-3 py-1.5 text-xs text-foreground transition hover:bg-accent"
          >
            {t("contact.followInstagram")}
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export default ContactSidebarInfo;
