import express from "express";
import {
  getMyNotifications,
  getUnreadNotificationsCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../controller/notification.controller.ts";
import { protect, requireVerified } from "../middlewares/auth.middleware.ts";

const router = express.Router();

router.use(protect, requireVerified);

router.get("/", getMyNotifications);
router.get("/unread-count", getUnreadNotificationsCount);
router.patch("/read-all", markAllNotificationsAsRead);
router.patch("/:id/read", markNotificationAsRead);

export default router;
