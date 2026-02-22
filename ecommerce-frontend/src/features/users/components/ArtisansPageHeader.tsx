import { useTranslation } from "react-i18next";

function ArtisansPageHeader() {
  const { t } = useTranslation();

  return (
    <div className="mb-8">
      <h1 className="text-3xl font-semibold text-foreground [font-family:var(--font-display)] sm:text-4xl">
        {t("artisansPage.title")}
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
        {t("artisansPage.subtitle")}
      </p>
    </div>
  );
}

export default ArtisansPageHeader;
