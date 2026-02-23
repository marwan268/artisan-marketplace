import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import OrderDetailsHeader from "@/features/orders/components/OrderDetailsHeader";
import OrderItemsCard from "@/features/orders/components/OrderItemsCard";
import OrderShippingAddressCard from "@/features/orders/components/OrderShippingAddressCard";
import OrderSummaryCard from "@/features/orders/components/OrderSummaryCard";
import useOrderDetailsPage from "@/features/orders/hooks/use-order-details-page";

function OrderDetails() {
  const { t } = useTranslation();
  const { id = "" } = useParams();
  const {
    order,
    orderId,
    isPending,
    isError,
    sellerLabel,
    canEditAddress,
    isEditingAddress,
    setIsEditingAddress,
    translateDynamic,
    addressForm,
    updateAddressMutation,
    onSubmitAddress,
    getOrderItemProductId,
  } = useOrderDetailsPage(id);

  if (!id) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-sm text-muted-foreground">{t("orders.orderNotFound")}</p>
      </main>
    );
  }

  if (isPending) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-sm text-muted-foreground">{t("orders.loadingOrderDetails")}</p>
      </main>
    );
  }

  if (isError || !order) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        <p className="text-sm text-muted-foreground">{t("orders.orderNotFound")}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <OrderDetailsHeader orderNumber={order.orderNumber || `Order ${orderId}`} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
        <section className="space-y-4">
          <OrderItemsCard
            orderId={orderId}
            items={order.orderItems}
            translateDynamic={translateDynamic}
            getOrderItemProductId={getOrderItemProductId}
          />

          <OrderShippingAddressCard
            shippingAddress={order.shippingAddress}
            canEditAddress={canEditAddress}
            isEditingAddress={isEditingAddress}
            setIsEditingAddress={setIsEditingAddress}
            addressForm={addressForm}
            onSubmitAddress={onSubmitAddress}
            isSaving={updateAddressMutation.isPending}
          />
        </section>

        <aside className="space-y-4">
          <OrderSummaryCard order={order} sellerLabel={sellerLabel} />
        </aside>
      </div>
    </main>
  );
}

export default OrderDetails;
