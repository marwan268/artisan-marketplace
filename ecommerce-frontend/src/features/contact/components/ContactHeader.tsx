import { useTranslation } from "react-i18next";

function ContactHeader() {
  const { t } = useTranslation();

  return (
    <div>
      <h1 className="text-3xl font-semibold text-foreground">{t("contact.title")}</h1>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">{t("contact.subtitle")}</p>
    </div>
  );
}

export default ContactHeader;
