import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

interface AuthSplitCardProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
  imageAlt: string;
  imageUrl: string;
}

function AuthSplitCard({
  title,
  description,
  children,
  footer,
  imageAlt,
  imageUrl,
}: AuthSplitCardProps) {
  const { i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <aside
          className={`relative hidden min-h-[540px] md:block ${
            isRtl ? "md:order-2" : "md:order-1"
          }`}
        >
          <img src={imageUrl} alt={imageAlt} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 rounded-xl border border-white/20 bg-black/35 p-4 text-white backdrop-blur">
            <p className="text-sm font-semibold tracking-wide">ARTISAN MARKETPLACE</p>
            <p className="mt-1 text-xs text-white/90">
              Handmade collections from trusted artisans.
            </p>
          </div>
        </aside>

        <section
          className={`flex min-h-[540px] flex-col p-6 text-start sm:p-7 ${
            isRtl ? "md:order-1" : "md:order-2"
          }`}
        >
          <div>
            <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
          </div>

          <div className="mt-6 flex-1">{children}</div>
          <div className="mt-6 border-t border-border pt-4">{footer}</div>
        </section>
      </div>
    </div>
  );
}

export default AuthSplitCard;
