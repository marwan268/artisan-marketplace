import { useTranslation } from "react-i18next";

function CheckoutHeader() {
  const { t } = useTranslation();

  return (
    <div className="mb-6">
      <h1 className="text-3xl font-semibold text-foreground [font-family:var(--font-display)]">
        {t("checkout.title")}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("checkout.subtitle")}</p>
    </div>
  );
}

export default CheckoutHeader;
