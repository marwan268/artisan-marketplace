// controllers/order.controller.ts
import type { Request, Response } from "express";
import type {
  CreateOrderInput,
  MarkAsPaidInput,
  UpdateShippingAddressInput,
  UpdateOrderStatusInput,
} from "../schemas/order.schema.ts";
import { Product } from "../models/product.model.ts";
import { Order } from "../models/order.model.ts";
import { User } from "../models/user.model.ts";
import type { OrderQueryParams } from "../models/order.types.ts";
import { createNotification } from "../services/notification.service.ts";

const getOrderStatusMessage = (previousStatus: string, nextStatus: string) => {
  if (nextStatus === "cancelled") {
    return `Your order was cancelled.`;
  }
  if (nextStatus === "delivered") {
    return "Your order was delivered successfully.";
  }
  return `Your order status changed from ${previousStatus} to ${nextStatus}.`;
};

// Create order (Cash on Delivery only)
export const createOrder = async (
  req: Request<{}, {}, CreateOrderInput>,
  res: Response,
) => {
  try {
    const userId = (req as any).user?._id;

    if (!userId) {
      return res.status(401).json({
        status: "failed",
        message: "Authentication required",
      });
    }

    const orderItems = req.body.orderItems;

    const products = await Product.find({
      _id: { $in: orderItems.map((item) => item.product) },
    });

    // Check stock and product availability
    for (const orderItem of orderItems) {
      const product = products.find(
        (p) => p._id.toString() === orderItem.product,
      );

      if (!product) {
        return res.status(404).json({
          status: "failed",
          message: `Product ${orderItem.name} not found`,
        });
      }

      if (!product.isActive) {
        return res.status(400).json({
          status: "failed",
          message: `Product ${orderItem.name} is not available`,
        });
      }

      if (product.quantity < orderItem.quantity) {
        return res.status(400).json({
          status: "failed",
          message: `Insufficient stock for ${orderItem.name}. Available: ${product.quantity}`,
        });
      }
    }

    // Get seller from first product
    // const mainProduct = await Product.findById(orderItems[0].product);

    const firstOrderItem = orderItems[0];
    if (!firstOrderItem) {
      return res.status(400).json({
        status: "failed",
        message: "Order items are required",
      });
    }

    const firstProductId = firstOrderItem.product;
    const mainProduct = await Product.findById(firstProductId);
    const sellerId = mainProduct?.seller;

    if (!sellerId) {
      return res.status(400).json({
        status: "failed",
        message: "Could not determine seller",
      });
    }

    // Create order
    const order = await Order.create({
      ...req.body,
      user: userId,
      seller: sellerId,
      isPaid: false, //not paid yet
      status: "pending",
    } as any);

    // Keep denormalized user.orders in sync with the order collection.
    await User.findByIdAndUpdate(userId, {
      $addToSet: { orders: order._id },
    });

    // Update product quantities
    for (const orderItem of orderItems) {
      await Product.findByIdAndUpdate(orderItem.product, {
        $inc: { quantity: -orderItem.quantity },
      });
    }

    // Populate order
    await order.populate([
      { path: "user", select: "firstName lastName email" },
      { path: "seller", select: "firstName lastName email" },
      {
        path: "orderItems.product",
        select: "name price images",
      },
    ]);

    res.status(201).json({
      status: "success",
      message: "Order placed successfully. Payment: Cash on Delivery",
      data: {
        order,
        paymentNote: "Please have exact change ready for delivery",
      },
    });
  } catch (error: any) {
    console.error("Create order error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        status: "failed",
        message: "Order already exists",
      });
    }

    res.status(500).json({
      status: "error",
      message: "Failed to create order",
    });
  }
};

// Get All orders with filtering, sorting, pagination
// Get All orders with filtering, sorting, pagination
export const getOrders = async (
  req: Request<{}, {}, {}, OrderQueryParams>,
  res: Response,
) => {
  try {
    const queryObj = { ...req.query } as any;
    const excludedFields = ["page", "limit", "sort", "fields", "search"];
    excludedFields.forEach((field) => delete queryObj[field]);

    // Build the query
    let query: any = Order.find();

    // Apply filters
    if (req.query.status) {
      query = query.where("status").equals(req.query.status);
    }

    if (req.query.user) {
      query = query.where("user").equals(req.query.user);
    }

    if (req.query.seller) {
      query = query.where("seller").equals(req.query.seller);
    }

    if (req.query.isPaid) {
      query = query.where("isPaid").equals(req.query.isPaid === "true");
    }

    if (req.query.isDelivered) {
      query = query
        .where("isDelivered")
        .equals(req.query.isDelivered === "true");
    }

    if (req.query.startDate || req.query.endDate) {
      const dateFilter: any = {};
      if (req.query.startDate) dateFilter.$gte = new Date(req.query.startDate);
      if (req.query.endDate) dateFilter.$lte = new Date(req.query.endDate);
      query = query.where("createdAt", dateFilter);
    }

    if (req.query.minTotal || req.query.maxTotal) {
      const priceFilter: any = {};
      if (req.query.minTotal) priceFilter.$gte = parseFloat(req.query.minTotal);
      if (req.query.maxTotal) priceFilter.$lte = parseFloat(req.query.maxTotal);
      query = query.where("totalPrice", priceFilter);
    }

    // Search by order number (partial match on orderNumber virtual)
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, "i");
      query = query.where({
        $or: [
          { "shippingAddress.firstName": { $regex: searchRegex } },
          { "shippingAddress.lastName": { $regex: searchRegex } },
          { "shippingAddress.email": { $regex: searchRegex } },
          { "orderItems.name": { $regex: searchRegex } },
        ],
      });
    }

    // Sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(",").join(" ");
      query = query.sort(sortBy);
    } else {
      query = query.sort("-createdAt"); // Default: newest first
    }

    // Field limiting
    if (req.query.fields) {
      const fields = req.query.fields.split(",").join(" ");
      query = query.select(fields);
    }

    // Pagination
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    query = query.skip(skip).limit(limit);

    // Populate related data
    query = query.populate([
      {
        path: "user",
        select: "firstName lastName email",
      },
      {
        path: "seller",
        select: "firstName lastName email",
      },
      {
        path: "orderItems.product",
        select: "name images",
      },
    ]);

    // Execute query
    const orders = await query;

    // Get total count for pagination
    const total = await Order.countDocuments(query.getFilter());

    res.status(200).json({
      status: "success",
      results: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: {
        orders,
      },
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch orders",
    });
  }
};

// Get single order by ID (for non-admin users, checks ownership)
export const getOrder = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id;
    const userRole = (req as any).user?.role;

    // Find order
    const order = await Order.findById(id).populate([
      {
        path: "user",
        select: "firstName lastName email phone",
      },
      {
        path: "seller",
        select: "firstName lastName email shopName phone",
      },
      {
        path: "orderItems.product",
        select: "name images slug categories price",
        populate: {
          path: "categories",
          select: "name slug",
        },
      },
    ]);

    if (!order) {
      return res.status(404).json({
        status: "failed",
        message: "Order not found",
      });
    }

    // Check if user is authorized to view this order
    // Admin can view any order, seller can view their own orders, user can view their own orders
    const isAdmin = userRole === "admin";
    const isSeller = userRole === "artisan" || userRole === "seller";
    const isOrderOwner = order.user._id.toString() === userId?.toString();
    const isOrderSeller = order.seller._id.toString() === userId?.toString();

    if (!isAdmin && !isOrderOwner && !(isSeller && isOrderSeller)) {
      return res.status(403).json({
        status: "failed",
        message: "You are not authorized to view this order",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        order,
      },
    });
  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch order",
    });
  }
};

// Update shipping address for an order (customer action)
export const updateOrderShippingAddress = async (
  req: Request<{ id: string }, {}, UpdateShippingAddressInput>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        status: "failed",
        message: "Order not found",
      });
    }

    if (order.user.toString() !== userId?.toString()) {
      return res.status(403).json({
        status: "failed",
        message: "You can only update your own order address",
      });
    }

    if (order.status !== "pending") {
      return res.status(400).json({
        status: "failed",
        message: "Shipping address can only be updated while order is pending",
      });
    }

    order.shippingAddress = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      address: req.body.address,
      city: req.body.city,
      postalCode: req.body.postalCode,
      country: req.body.country,
      phone: req.body.phone,
      ...(req.body.email ? { email: req.body.email } : {}),
    };
    await order.save();

    const populatedOrder = await Order.findById(order._id).populate([
      {
        path: "user",
        select: "firstName lastName email",
      },
      {
        path: "seller",
        select: "firstName lastName email",
      },
      {
        path: "orderItems.product",
        select: "name images",
      },
    ]);

    res.status(200).json({
      status: "success",
      message: "Shipping address updated successfully",
      data: {
        order: populatedOrder,
      },
    });
  } catch (error) {
    console.error("Update shipping address error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update shipping address",
    });
  }
};

/**
 * @desc    Get order by ID (Admin only)
 * @route   GET /api/admin/orders/:id
 * @access  Private/Admin
 */
export const getOrderById = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    // Build query with population
    let query = Order.findById(id);

    // Populate all related data
    query = query.populate([
      {
        path: "user",
        select: "firstName lastName email phone address createdAt",
      },
      {
        path: "seller",
        select: "firstName lastName email shopName phone",
      },
      {
        path: "orderItems.product",
        select: "name images slug categories price weight dimensions",
        populate: {
          path: "categories",
          select: "name slug",
        },
      },
    ]);

    const order = await query;

    if (!order) {
      return res.status(404).json({
        status: "error",
        message: "Order not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        order,
      },
    });
  } catch (error) {
    console.error("Get order by ID error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch order",
    });
  }
};

/**
 * @desc    Update order (Admin only)
 * @route   PATCH /api/admin/orders/:id
 * @access  Private/Admin
 */
export const updateOrder = async (
  req: Request<{ id: string }, {}, any>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Find order
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        status: "error",
        message: "Order not found",
      });
    }

    const previousStatus = order.status;

    // Update fields
    Object.keys(updateData).forEach((key) => {
      if (key === "shippingAddress") {
        // Merge shipping address updates
        order.shippingAddress = {
          ...order.shippingAddress,
          ...updateData.shippingAddress,
        };
      } else if (key in order) {
        (order as any)[key] = updateData[key];
      }
    });

    // Handle special cases
    if (updateData.status === "delivered" && !order.isPaid) {
      order.isPaid = true;
      order.paidAt = new Date();
    }

    if (updateData.isPaid && !order.paidAt) {
      order.paidAt = new Date();
    }

    if (updateData.isDelivered && !order.deliveredAt) {
      order.deliveredAt = new Date();
    }

    // Save updated order
    const updatedOrder = await order.save();

    if (order.user && previousStatus !== updatedOrder.status) {
      await createNotification({
        user: order.user.toString(),
        type: "order_status",
        title: "Order status updated",
        message: getOrderStatusMessage(previousStatus, updatedOrder.status),
        entityType: "order",
        entityId: order._id.toString(),
      });
    }

    // Populate for response
    const populatedOrder = await Order.findById(updatedOrder._id).populate([
      {
        path: "user",
        select: "firstName lastName email",
      },
      {
        path: "seller",
        select: "firstName lastName",
      },
    ]);

    res.status(200).json({
      status: "success",
      data: {
        order: populatedOrder,
      },
    });
  } catch (error) {
    console.error("Update order error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update order",
    });
  }
};

/**
 * @desc    Delete order (Admin only)
 * @route   DELETE /api/admin/orders/:id
 * @access  Private/Admin
 */
export const deleteOrder = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id;
    const userRole = (req as any).user?.role;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        status: "error",
        message: "Order not found",
      });
    }

    // Check if order can be deleted
    if (!["pending", "cancelled"].includes(order.status)) {
      return res.status(400).json({
        status: "error",
        message:
          "Cannot delete orders that are confirmed, shipped, or delivered",
      });
    }

    const isAdmin = userRole === "admin";
    const isOrderSeller = order.seller.toString() === userId?.toString();
    if (!isAdmin && !isOrderSeller) {
      return res.status(403).json({
        status: "failed",
        message: "You can only delete your own orders",
      });
    }

    await order.deleteOne();
    await User.findByIdAndUpdate(order.user, {
      $pull: { orders: order._id },
    });

    res.status(200).json({
      status: "success",
      message: "Order deleted successfully",
    });
  } catch (error) {
    console.error("Delete order error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete order",
    });
  }
};

/**
 * @desc    Get order statistics (Admin only)
 * @route   GET /api/admin/orders/stats
 * @access  Private/Admin
 */
export const getOrderStatistics = async (
  req: Request<{}, {}, {}, { startDate?: string; endDate?: string }>,
  res: Response,
) => {
  try {
    const { startDate, endDate } = req.query;

    // Build date filter
    const dateFilter: any = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const matchStage: any = {};
    if (startDate || endDate) {
      matchStage.createdAt = dateFilter;
    }

    // Get daily orders for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyOrders = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
          ...matchStage,
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" },
          },
          date: { $first: "$createdAt" },
          count: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
      { $sort: { date: 1 } },
      {
        $project: {
          _id: 0,
          date: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$date",
            },
          },
          count: 1,
          revenue: 1,
        },
      },
    ]);

    // Get orders by status
    const ordersByStatus = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalValue: { $sum: "$totalPrice" },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Get monthly revenue
    const monthlyRevenue = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          month: { $first: "$createdAt" },
          revenue: { $sum: "$totalPrice" },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { month: 1 } },
      {
        $project: {
          _id: 0,
          month: {
            $dateToString: {
              format: "%Y-%m",
              date: "$month",
            },
          },
          revenue: 1,
          orderCount: 1,
        },
      },
      { $limit: 12 },
    ]);

    res.status(200).json({
      status: "success",
      data: {
        dailyOrders,
        ordersByStatus,
        monthlyRevenue,
      },
    });
  } catch (error) {
    console.error("Get order statistics error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch order statistics",
    });
  }
};

/**
 * @desc    Get dashboard overview (Admin only)
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
export const getDashboardOverview = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    // Today's stats
    const todayStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfToday },
        },
      },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
    ]);

    // This month's stats
    const monthStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth },
        },
      },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
    ]);

    // This year's stats
    const yearStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfYear },
        },
      },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
    ]);

    // Total stats
    const totalStats = await Order.aggregate([
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
    ]);

    // Recent orders
    const recentOrders = await Order.find()
      .populate([
        {
          path: "user",
          select: "firstName lastName",
        },
        {
          path: "seller",
          select: "firstName lastName",
        },
      ])
      .sort({ createdAt: -1 })
      .limit(10);

    // Orders by status
    const statusStats = await Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      status: "success",
      data: {
        overview: {
          today: todayStats[0] || { orders: 0, revenue: 0 },
          thisMonth: monthStats[0] || { orders: 0, revenue: 0 },
          thisYear: yearStats[0] || { orders: 0, revenue: 0 },
          allTime: totalStats[0] || { orders: 0, revenue: 0 },
        },
        recentOrders,
        statusStats,
      },
    });
  } catch (error) {
    console.error("Get dashboard overview error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch dashboard data",
    });
  }
};

// Update order status (seller action)
export const updateOrderStatus = async (
  req: Request<{ id: string }, {}, UpdateOrderStatusInput>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const sellerId = (req as any).user?._id;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        status: "failed",
        message: "Order not found",
      });
    }

    // Check if seller owns this order
    if (order.seller.toString() !== sellerId?.toString()) {
      return res.status(403).json({
        status: "failed",
        message: "You can only update your own orders",
      });
    }

    const previousStatus = order.status;

    // Update status
    order.status = req.body.status;

    // Update delivered status if marked as delivered
    if (req.body.status === "delivered") {
      order.isDelivered = true;
      order.deliveredAt = new Date();
    }

    // Update cancelled status
    if (req.body.status === "cancelled") {
      // Restore product quantities
      for (const orderItem of order.orderItems) {
        await Product.findByIdAndUpdate(orderItem.product, {
          $inc: { quantity: orderItem.quantity },
        });
      }
    }

    if (req.body.notes) {
      order.notes = req.body.notes;
    }

    await order.save();

    if (order.user) {
      await createNotification({
        user: order.user.toString(),
        type: "order_status",
        title: "Order status updated",
        message: getOrderStatusMessage(previousStatus, order.status),
        entityType: "order",
        entityId: order._id.toString(),
      });
    }

    res.status(200).json({
      status: "success",
      message: `Order status updated to ${req.body.status}`,
      data: { order },
    });
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update order status",
    });
  }
};

// Mark order as paid (after cash received)
export const markOrderAsPaid = async (
  req: Request<{ id: string }, {}, MarkAsPaidInput>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const sellerId = (req as any).user?._id;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        status: "failed",
        message: "Order not found",
      });
    }

    // Check if seller owns this order
    if (order.seller.toString() !== sellerId?.toString()) {
      return res.status(403).json({
        status: "failed",
        message: "You can only update your own orders",
      });
    }

    // Check if order is delivered
    if (!order.isDelivered) {
      return res.status(400).json({
        status: "failed",
        message: "Order must be delivered before marking as paid",
      });
    }

    // Mark as paid
    order.isPaid = true;
    order.paidAt = req.body.paidAt ? new Date(req.body.paidAt) : new Date();

    await order.save();

    if (order.user) {
      await createNotification({
        user: order.user.toString(),
        type: "order_status",
        title: "Order payment confirmed",
        message: "Your order was marked as paid.",
        entityType: "order",
        entityId: order._id.toString(),
      });
    }

    res.status(200).json({
      status: "success",
      message: "Order marked as paid successfully",
      data: { order },
    });
  } catch (error) {
    console.error("Mark order as paid error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to mark order as paid",
    });
  }
};

// Admin: update any order status
export const adminUpdateOrderStatus = async (
  req: Request<{ id: string }, {}, UpdateOrderStatusInput>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        status: "failed",
        message: "Order not found",
      });
    }

    const previousStatus = order.status;
    const nextStatus = req.body.status;

    if (nextStatus === "cancelled" && previousStatus !== "cancelled") {
      // Restore stock only when transitioning into cancelled.
      for (const orderItem of order.orderItems) {
        await Product.findByIdAndUpdate(orderItem.product, {
          $inc: { quantity: orderItem.quantity },
        });
      }
    }

    order.status = nextStatus;

    if (nextStatus === "delivered") {
      order.isDelivered = true;
      if (!order.deliveredAt) {
        order.deliveredAt = new Date();
      }
    }

    if (req.body.notes) {
      order.notes = req.body.notes;
    }

    await order.save();

    if (order.user) {
      await createNotification({
        user: order.user.toString(),
        type: "order_status",
        title: "Order status updated",
        message: getOrderStatusMessage(previousStatus, order.status),
        entityType: "order",
        entityId: order._id.toString(),
      });
    }

    res.status(200).json({
      status: "success",
      message: `Order status updated to ${req.body.status}`,
      data: { order },
    });
  } catch (error) {
    console.error("Admin update order status error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update order status",
    });
  }
};

// Admin: mark any order as paid
export const adminMarkOrderAsPaid = async (
  req: Request<{ id: string }, {}, MarkAsPaidInput>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        status: "failed",
        message: "Order not found",
      });
    }

    if (!order.isDelivered) {
      return res.status(400).json({
        status: "failed",
        message: "Order must be delivered before marking as paid",
      });
    }

    order.isPaid = true;
    order.paidAt = req.body.paidAt ? new Date(req.body.paidAt) : new Date();

    await order.save();

    if (order.user) {
      await createNotification({
        user: order.user.toString(),
        type: "order_status",
        title: "Order payment confirmed",
        message: "Your order was marked as paid.",
        entityType: "order",
        entityId: order._id.toString(),
      });
    }

    res.status(200).json({
      status: "success",
      message: "Order marked as paid successfully",
      data: { order },
    });
  } catch (error) {
    console.error("Admin mark order as paid error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to mark order as paid",
    });
  }
};

// Get user's orders
export const getUserOrders = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id;

    const orders = await Order.find({ user: userId })
      .populate("seller", "firstName lastName")
      .populate("orderItems.product", "name images")
      .sort("-createdAt");

    res.status(200).json({
      status: "success",
      results: orders.length,
      data: { orders },
    });
  } catch (error) {
    console.error("Get user orders error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch orders",
    });
  }
};

// Get seller's orders with filtering, sorting, pagination
export const getSellerOrdersFiltered = async (
  req: Request<{}, {}, {}, OrderQueryParams>,
  res: Response,
) => {
  try {
    const sellerId = (req as any).user?._id;

    if (!sellerId) {
      return res.status(401).json({
        status: "failed",
        message: "Authentication required",
      });
    }

    let query: any = Order.find({ seller: sellerId });

    if (req.query.status) {
      query = query.where("status").equals(req.query.status);
    }

    if (req.query.isPaid) {
      query = query.where("isPaid").equals(req.query.isPaid === "true");
    }

    if (req.query.isDelivered) {
      query = query.where("isDelivered").equals(req.query.isDelivered === "true");
    }

    if (req.query.startDate || req.query.endDate) {
      const dateFilter: any = {};
      if (req.query.startDate) dateFilter.$gte = new Date(req.query.startDate);
      if (req.query.endDate) dateFilter.$lte = new Date(req.query.endDate);
      query = query.where("createdAt", dateFilter);
    }

    if (req.query.minTotal || req.query.maxTotal) {
      const priceFilter: any = {};
      if (req.query.minTotal) priceFilter.$gte = parseFloat(req.query.minTotal);
      if (req.query.maxTotal) priceFilter.$lte = parseFloat(req.query.maxTotal);
      query = query.where("totalPrice", priceFilter);
    }

    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, "i");
      query = query.where({
        $or: [
          { "shippingAddress.firstName": { $regex: searchRegex } },
          { "shippingAddress.lastName": { $regex: searchRegex } },
          { "shippingAddress.email": { $regex: searchRegex } },
          { "orderItems.name": { $regex: searchRegex } },
        ],
      });
    }

    if (req.query.sort) {
      const sortBy = req.query.sort.split(",").join(" ");
      query = query.sort(sortBy);
    } else {
      query = query.sort("-createdAt");
    }

    if (req.query.fields) {
      const fields = req.query.fields.split(",").join(" ");
      query = query.select(fields);
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    query = query.skip(skip).limit(limit);

    query = query.populate([
      { path: "user", select: "firstName lastName email phone" },
      { path: "orderItems.product", select: "name images" },
    ]);

    const orders = await query;
    const total = await Order.countDocuments(query.getFilter());

    res.status(200).json({
      status: "success",
      results: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: { orders },
    });
  } catch (error) {
    console.error("Get seller orders filtered error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch orders",
    });
  }
};

// Get seller's orders (legacy, no filters)
export const getSellerOrders = async (req: Request, res: Response) => {
  try {
    const sellerId = (req as any).user?._id;

    const orders = await Order.find({ seller: sellerId })
      .populate("user", "firstName lastName email phone")
      .populate("orderItems.product", "name images")
      .sort("-createdAt");

    res.status(200).json({
      status: "success",
      results: orders.length,
      data: { orders },
    });
  } catch (error) {
    console.error("Get seller orders error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch orders",
    });
  }
};
