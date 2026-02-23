import { useTranslation } from "react-i18next";

function ProductsPageHeader() {
  const { t } = useTranslation();

  return (
    <div className="mb-8">
      <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
        {t("productsPage.title")}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("productsPage.subtitle")}
      </p>
    </div>
  );
}

export default ProductsPageHeader;
