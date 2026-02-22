import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface OrderDetailsHeaderProps {
  orderNumber: string;
}

function OrderDetailsHeader({ orderNumber }: OrderDetailsHeaderProps) {
  const { t } = useTranslation();

  return (
    <div className="mb-6">
      <Link to="/orders" className="text-sm text-muted-foreground hover:text-foreground">
        {t("orders.orders")}
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-foreground">
        {t("orders.orderDetails")}
      </h1>
      <p className="text-sm text-muted-foreground">{orderNumber}</p>
    </div>
  );
}

export default OrderDetailsHeader;
