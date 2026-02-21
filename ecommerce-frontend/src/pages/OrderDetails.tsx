import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetOrder } from "@/features/orders/api/use-get-order";
import { useUpdateOrderShippingAddress } from "@/features/orders/api/use-update-order-shipping-address";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { getApiErrorMessage } from "@/services/api/errors";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

const formatDate = (value?: string): string => {
  if (!value) return "N/A";
  return new Date(value).toLocaleString();
};

const shippingAddressSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  address: z.string().trim().min(1, "Address is required"),
  city: z.string().trim().min(1, "City is required"),
  postalCode: z.string().trim().min(1, "Postal code is required"),
  country: z.string().trim().min(1, "Country is required"),
  phone: z.string().trim().min(1, "Phone is required"),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
});

type ShippingAddressValues = z.infer<typeof shippingAddressSchema>;

function OrderDetails() {
  const { t, i18n } = useTranslation();
  const { id = "" } = useParams();
  const { data, isPending, isError } = useGetOrder(id);
  const updateAddressMutation = useUpdateOrderShippingAddress(id);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const order = data?.data?.order;
  const orderId = order?.id ?? order?._id ?? id;
  const canEditAddress = order?.status === "pending";
  const itemNames = (order?.orderItems ?? [])
    .map((item) => item.name)
    .filter(Boolean);
  const { t: translateDynamic } = useBatchTranslation(
    itemNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const addressForm = useForm<ShippingAddressValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      address: "",
      city: "",
      postalCode: "",
      country: "",
      phone: "",
      email: "",
    },
  });

  useEffect(() => {
    if (!order?.shippingAddress) return;
    addressForm.reset({
      firstName: order.shippingAddress.firstName ?? "",
      lastName: order.shippingAddress.lastName ?? "",
      address: order.shippingAddress.address ?? "",
      city: order.shippingAddress.city ?? "",
      postalCode: order.shippingAddress.postalCode ?? "",
      country: order.shippingAddress.country ?? "",
      phone: order.shippingAddress.phone ?? "",
      email: order.shippingAddress.email ?? "",
    });
  }, [addressForm, order?.shippingAddress]);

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

  const sellerLabel =
    typeof order.seller === "string"
      ? order.seller
      : `${order.seller?.firstName ?? ""} ${order.seller?.lastName ?? ""}`.trim() ||
        order.seller?.email ||
        "N/A";

  const onSubmitAddress = async (values: ShippingAddressValues) => {
    try {
      await updateAddressMutation.mutateAsync({
        ...values,
        email: values.email || undefined,
      });
      toast.success("Shipping address updated.");
      setIsEditingAddress(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "errors.failedUpdateShippingAddress"));
    }
  };

  const getOrderItemProductId = (
    product: string | { _id?: string; id?: string } | undefined,
  ): string | null => {
    if (!product) return null;
    if (typeof product === "string") return product;
    return product._id ?? product.id ?? null;
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6">
        <Link to="/orders" className="text-sm text-muted-foreground hover:text-foreground">
          {t("orders.orders")}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">{t("orders.orderDetails")}</h1>
        <p className="text-sm text-muted-foreground">
          {order.orderNumber || `Order ${orderId}`}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
        <section className="space-y-4">
          <Card className="rounded-2xl border-border/70">
            <CardHeader>
              <CardTitle className="text-base">Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.orderItems.map((item, idx) => (
                <div key={`${orderId}-item-${idx}`} className="flex items-start justify-between gap-4 border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-14 overflow-hidden rounded-lg border border-border/60 bg-muted">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div>
                      {getOrderItemProductId(item.product) ? (
                        <Link
                          to={`/products/${getOrderItemProductId(item.product)}`}
                          className="font-medium text-foreground transition hover:text-primary"
                        >
                          {translateDynamic(item.name)}
                        </Link>
                      ) : (
                        <p className="font-medium text-foreground">
                          {translateDynamic(item.name)}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      {getOrderItemProductId(item.product) && (
                        <Link
                          to={`/products/${getOrderItemProductId(item.product)}`}
                          className="inline-flex text-xs text-primary hover:underline"
                        >
                          {t("productsPage.viewDetails")}
                        </Link>
                      )}
                    </div>
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/70">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">Shipping Address</CardTitle>
                {canEditAddress && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingAddress((prev) => !prev)}
                  >
                    {isEditingAddress ? "Cancel" : "Edit"}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              {isEditingAddress ? (
                <form
                  className="grid gap-3 sm:grid-cols-2"
                  onSubmit={addressForm.handleSubmit(onSubmitAddress)}
                >
                  <div className="space-y-1">
                    <Label htmlFor="shipping-first-name">First name</Label>
                    <Input id="shipping-first-name" {...addressForm.register("firstName")} />
                    {addressForm.formState.errors.firstName && (
                      <p className="text-xs text-destructive">
                        {addressForm.formState.errors.firstName.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="shipping-last-name">Last name</Label>
                    <Input id="shipping-last-name" {...addressForm.register("lastName")} />
                    {addressForm.formState.errors.lastName && (
                      <p className="text-xs text-destructive">
                        {addressForm.formState.errors.lastName.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="shipping-address">Address</Label>
                    <Input id="shipping-address" {...addressForm.register("address")} />
                    {addressForm.formState.errors.address && (
                      <p className="text-xs text-destructive">
                        {addressForm.formState.errors.address.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="shipping-city">City</Label>
                    <Input id="shipping-city" {...addressForm.register("city")} />
                    {addressForm.formState.errors.city && (
                      <p className="text-xs text-destructive">
                        {addressForm.formState.errors.city.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="shipping-postal-code">Postal code</Label>
                    <Input id="shipping-postal-code" {...addressForm.register("postalCode")} />
                    {addressForm.formState.errors.postalCode && (
                      <p className="text-xs text-destructive">
                        {addressForm.formState.errors.postalCode.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="shipping-country">Country</Label>
                    <Input id="shipping-country" {...addressForm.register("country")} />
                    {addressForm.formState.errors.country && (
                      <p className="text-xs text-destructive">
                        {addressForm.formState.errors.country.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="shipping-phone">Phone</Label>
                    <Input id="shipping-phone" {...addressForm.register("phone")} />
                    {addressForm.formState.errors.phone && (
                      <p className="text-xs text-destructive">
                        {addressForm.formState.errors.phone.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="shipping-email">Email (optional)</Label>
                    <Input id="shipping-email" {...addressForm.register("email")} />
                    {addressForm.formState.errors.email && (
                      <p className="text-xs text-destructive">
                        {addressForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditingAddress(false)}
                      disabled={updateAddressMutation.isPending}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={updateAddressMutation.isPending}>
                      {updateAddressMutation.isPending ? "Saving..." : "Save address"}
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <p>
                    {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                  </p>
                  <p>{order.shippingAddress.address}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                  <p>{order.shippingAddress.phone}</p>
                  {order.shippingAddress.email && <p>{order.shippingAddress.email}</p>}
                  {canEditAddress && (
                    <p className="pt-2 text-xs text-muted-foreground">
                      You can update this address while the order is pending.
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4">
          <Card className="rounded-2xl border-border/70">
            <CardHeader>
              <CardTitle className="text-base">{t("orders.summary")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium capitalize">{order.status}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-medium">
                  {order.isPaid ? "Paid" : "Cash on Delivery"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Seller</span>
                <span className="font-medium">{sellerLabel}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Items</span>
                <span>{formatCurrency(order.itemsPrice ?? 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{formatCurrency(order.shippingPrice ?? 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatCurrency(order.taxPrice ?? 0)}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between text-base font-semibold">
                <span>Total</span>
                <span>{formatCurrency(order.totalPrice ?? 0)}</span>
              </div>
              <div className="pt-2 text-xs text-muted-foreground">
                <p>Created: {formatDate(order.createdAt)}</p>
                {order.updatedAt && <p>Updated: {formatDate(order.updatedAt)}</p>}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </main>
  );
}

export default OrderDetails;
