import CheckoutEmptyState from "@/features/orders/components/CheckoutEmptyState";
import CheckoutHeader from "@/features/orders/components/CheckoutHeader";
import CheckoutOrderSummaryCard from "@/features/orders/components/CheckoutOrderSummaryCard";
import CheckoutPaymentCard from "@/features/orders/components/CheckoutPaymentCard";
import CheckoutShippingAddressCard from "@/features/orders/components/CheckoutShippingAddressCard";
import useCheckoutPage from "@/features/orders/hooks/use-checkout-page";

function Checkout() {
  const {
    items,
    subtotal,
    taxPrice,
    total,
    isPending,
    translateDynamic,
    form,
    onSubmit,
    shippingPrice,
  } = useCheckoutPage();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <CheckoutHeader />

      {items.length === 0 ? (
        <CheckoutEmptyState />
      ) : (
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]"
        >
          <section className="space-y-6">
            <CheckoutShippingAddressCard form={form} />
            <CheckoutPaymentCard form={form} />
          </section>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <CheckoutOrderSummaryCard
              items={items}
              subtotal={subtotal}
              shippingPrice={shippingPrice}
              taxPrice={taxPrice}
              total={total}
              isPending={isPending}
              translateDynamic={translateDynamic}
            />
          </aside>
        </form>
      )}
    </main>
  );
}

export default Checkout;
