import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function CheckoutEmptyState() {
  const { t } = useTranslation();

  return (
    <Card className="rounded-2xl border-border/70">
      <CardContent className="space-y-4 py-12 text-center">
        <p className="text-lg font-medium">{t("checkout.emptyCart")}</p>
        <Button asChild>
          <Link to="/products">{t("checkout.goToProducts")}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default CheckoutEmptyState;
