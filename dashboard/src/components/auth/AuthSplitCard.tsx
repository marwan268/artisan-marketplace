import type { ReactNode } from "react";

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
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden min-h-[560px] md:block">
          <img src={imageUrl} alt={imageAlt} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 rounded-xl border border-white/20 bg-black/35 p-4 text-white backdrop-blur">
            <p className="text-sm font-semibold tracking-wide">ARTISAN DASHBOARD</p>
            <p className="mt-1 text-xs text-white/90">
              Manage products, orders, and your artisan storefront.
            </p>
          </div>
        </aside>

        <section className="flex min-h-[560px] flex-col p-6 sm:p-7">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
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
