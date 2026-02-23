import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { toast } from "sonner";

import { useGetCurrentUser } from "@/features/accounts/api/use-get-current-user";
import { useGetMyOrders } from "@/features/orders/api/use-get-my-orders";
import { useCreateOrder } from "@/features/orders/api/use-create-order";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { getApiErrorMessage } from "@/services/api/errors";
import type { CreateOrderInput } from "@/services/api/orders";
import { selectCartSubtotal, useCartStore } from "@/stores/cart.store";

const SHIPPING_PRICE = 0;
const TAX_RATE = 0.1;

export const checkoutSchemaFactory = (t: (key: string) => string) =>
  z.object({
    firstName: z.string().trim().min(1, t("checkout.firstNameRequired")),
    lastName: z.string().trim().min(1, t("checkout.lastNameRequired")),
    address: z.string().trim().min(1, t("checkout.addressRequired")),
    city: z.string().trim().min(1, t("checkout.cityRequired")),
    postalCode: z.string().trim().min(1, t("checkout.postalCodeRequired")),
    country: z.string().trim().min(1, t("checkout.countryRequired")),
    phone: z.string().trim().min(6, t("checkout.phoneRequired")),
    email: z.string().trim().email(t("checkout.invalidEmail")),
    paymentMethod: z.enum(["cod"]),
    notes: z.string().max(500, t("checkout.notesTooLong")).optional(),
  });

export type CheckoutValues = z.infer<ReturnType<typeof checkoutSchemaFactory>>;

function useCheckoutPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const subtotal = useCartStore(selectCartSubtotal);
  const clearCart = useCartStore((state) => state.clearCart);
  const { data: currentUserResponse } = useGetCurrentUser();
  const { data: ordersResponse } = useGetMyOrders();
  const { mutateAsync, isPending } = useCreateOrder();

  const taxPrice = useMemo(() => Number((subtotal * TAX_RATE).toFixed(2)), [subtotal]);
  const total = subtotal + SHIPPING_PRICE + taxPrice;
  const currentUser = currentUserResponse?.data?.user;
  const previousOrders = ordersResponse?.data?.orders ?? [];
  const latestShippingAddress = previousOrders[0]?.shippingAddress;
  const cartItemNames = items.map((item) => item.name).filter(Boolean);
  const { t: translateDynamic } = useBatchTranslation(
    cartItemNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const checkoutSchema = useMemo(() => checkoutSchemaFactory(t), [t]);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      address: "",
      city: "",
      postalCode: "",
      country: "Morocco",
      phone: "",
      email: "",
      paymentMethod: "cod",
      notes: "",
    },
  });

  useEffect(() => {
    if (!currentUser) return;
    form.setValue("firstName", currentUser.firstName ?? "");
    form.setValue("lastName", currentUser.lastName ?? "");
    form.setValue("email", currentUser.email ?? "");
  }, [currentUser, form]);

  useEffect(() => {
    if (!latestShippingAddress) return;

    const currentAddress = form.getValues("address");
    const currentCity = form.getValues("city");
    const currentPostalCode = form.getValues("postalCode");
    const currentCountry = form.getValues("country");
    const currentPhone = form.getValues("phone");

    if (!currentAddress) form.setValue("address", latestShippingAddress.address ?? "");
    if (!currentCity) form.setValue("city", latestShippingAddress.city ?? "");
    if (!currentPostalCode) form.setValue("postalCode", latestShippingAddress.postalCode ?? "");
    if (!currentCountry) form.setValue("country", latestShippingAddress.country ?? "");
    if (!currentPhone) form.setValue("phone", latestShippingAddress.phone ?? "");
  }, [form, latestShippingAddress]);

  const onSubmit = async (values: CheckoutValues) => {
    if (items.length === 0) {
      toast.error(t("checkout.cartEmptyToast"));
      return;
    }
    const groupedBySeller = items.reduce<Record<string, typeof items>>((acc, item) => {
      const key = item.sellerId || "unknown-seller";
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});

    const groups = Object.values(groupedBySeller);
    if (groups.some((group) => group.some((item) => !item.sellerId))) {
      toast.error(t("checkout.missingArtisanToast"));
      return;
    }

    try {
      const orderIds: string[] = [];

      for (const groupItems of groups) {
        const groupSubtotal = groupItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        );
        const groupTax = Number((groupSubtotal * TAX_RATE).toFixed(2));

        const payload: CreateOrderInput = {
          orderItems: groupItems.map((item) => ({
            product: item.productId,
            quantity: item.quantity,
            price: item.price,
            name: item.name,
            image: item.image || "https://placehold.co/200x200.png",
          })),
          shippingAddress: {
            firstName: values.firstName,
            lastName: values.lastName,
            address: values.address,
            city: values.city,
            postalCode: values.postalCode,
            country: values.country,
            phone: values.phone,
            email: values.email,
          },
          shippingPrice: SHIPPING_PRICE,
          taxPrice: groupTax,
          notes: values.notes?.trim() || undefined,
        };

        const response = await mutateAsync(payload);
        const order = response.data.order;
        const orderId = order.id ?? order._id;
        if (orderId) orderIds.push(orderId);
      }

      clearCart();
      toast.success(
        orderIds.length > 1
          ? t("checkout.orderPlacedMultiple", { count: orderIds.length })
          : t("checkout.orderPlacedSingle"),
      );
      const params = new URLSearchParams();
      if (orderIds[0]) params.set("orderId", orderIds[0]);
      if (orderIds.length > 1) params.set("orderIds", orderIds.join(","));
      navigate(`/checkout/success${params.toString() ? `?${params.toString()}` : ""}`, {
        replace: true,
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("checkout.placeOrderFailed")));
    }
  };

  return {
    t,
    items,
    subtotal,
    taxPrice,
    total,
    isPending,
    translateDynamic,
    form,
    onSubmit,
    shippingPrice: SHIPPING_PRICE,
  };
}

export default useCheckoutPage;
