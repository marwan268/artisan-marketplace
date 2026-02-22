import { useTranslation } from "react-i18next";

function AccountHeader() {
  const { t } = useTranslation();

  return (
    <>
      <h1 className="text-3xl font-semibold text-zinc-900">{t("account.title")}</h1>
      <p className="mt-1 text-sm text-zinc-600">{t("account.subtitle")}</p>
    </>
  );
}

export default AccountHeader;
