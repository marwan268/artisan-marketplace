import { BadgeCheck, Headset, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";

function HomeTrustStrip() {
  const { t } = useTranslation();
  const items = [
    {
      key: "verified",
      icon: BadgeCheck,
      label: t("home.verifiedSellers"),
    },
    {
      key: "secure",
      icon: ShieldCheck,
      label: t("home.secureDelivery"),
    },
    {
      key: "support",
      icon: Headset,
      label: t("home.supportResponse"),
    },
  ];

  return (
    <section className="rounded-2xl border border-border/70 bg-card/60 p-3 shadow-sm backdrop-blur sm:p-4">
      <div className="grid gap-2 sm:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.key}
            className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-background/70 px-3 py-2 text-sm text-foreground"
          >
            <item.icon className="h-4 w-4 text-primary" />
            <span className="font-medium">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HomeTrustStrip;
