import express from "express";
import {
  protect,
  requireAdmin,
  requireArtisanOrAdmin,
  requireVerified,
} from "../middlewares/auth.middleware.ts";
import {
  createOrderSchema,
  markAsPaidSchema,
  updateShippingAddressSchema,
  updateOrderStatusSchema,
} from "../schemas/order.schema.ts";
import {
  adminMarkOrderAsPaid,
  adminUpdateOrderStatus,
  createOrder,
  deleteOrder,
  getOrder,
  getOrders,
  getSellerOrders,
  getSellerOrdersFiltered,
  getUserOrders,
  markOrderAsPaid,
  updateOrderShippingAddress,
  updateOrderStatus,
} from "../controller/order.controller.ts";
import { validate } from "../middlewares/validate.ts";

const router = express.Router();

// Customer routes
// router.get("/:id", protect, requireVerified, getOrder);

router.post(
  "/",
  protect,
  requireVerified,
  validate(createOrderSchema),
  createOrder,
);

router.get("/my-orders", protect, requireVerified, getUserOrders);

// Only admin can access to these endpoint
router.get("/", protect, requireVerified, requireAdmin, getOrders);
router.patch(
  "/admin/:id/status",
  protect,
  requireVerified,
  requireAdmin,
  validate(updateOrderStatusSchema),
  adminUpdateOrderStatus,
);
router.patch(
  "/admin/:id/mark-paid",
  protect,
  requireVerified,
  requireAdmin,
  validate(markAsPaidSchema),
  adminMarkOrderAsPaid,
);
router.delete("/admin/:id", protect, requireVerified, requireAdmin, deleteOrder);
router.get("/:id", protect, requireVerified, getOrder);
router.patch(
  "/:id/shipping-address",
  protect,
  requireVerified,
  validate(updateShippingAddressSchema),
  updateOrderShippingAddress,
);

// delete order and update order
router.patch(
  "/:id",
  protect,
  requireVerified,
  requireArtisanOrAdmin,
  deleteOrder,
);

router.delete(
  "/:id",
  protect,
  requireVerified,
  requireArtisanOrAdmin,
  deleteOrder,
);

// Seller routes
router.get("/seller/orders", protect, requireVerified, getSellerOrders);
router.get("/seller/orders/filtered", protect, requireVerified, getSellerOrdersFiltered);

// Update Status Order
router.patch(
  "/:id/status",
  protect,
  requireVerified,
  validate(updateOrderStatusSchema),
  updateOrderStatus,
);

// Mark order as paid
router.patch(
  "/:id/mark-paid",
  protect,
  requireVerified,
  validate(markAsPaidSchema),
  markOrderAsPaid,
);

export default router;
