import axios from "axios";
import i18n from "@/i18n";

const BACKEND_MESSAGE_TO_KEY: Record<string, string> = {
  "authentication required": "errors.authRequired",
  "you are not logged in. please log in to get access.": "errors.authRequired",
  "invalid token. please log in again.": "errors.invalidToken",
  "user recently changed password. please log in again.": "errors.sessionExpired",
  "the user belonging to this token no longer exists.": "errors.userNotFound",
  "access denied. admin privileges required.": "errors.forbidden",
  "access denied. admin or artisan privileges required.": "errors.forbidden",
  "please verify your email address to access this resource.": "errors.emailNotVerified",
  "user with this email already exists": "errors.userWithEmailAlreadyExists",
  "incorrect email or password": "errors.incorrectEmailOrPassword",
  "invalid or expired verification token": "errors.invalidOrExpiredVerificationToken",
  "invalid or expired reset token": "errors.invalidOrExpiredResetToken",
  "passwords do not match": "errors.passwordsDoNotMatch",
  "current password is incorrect": "errors.currentPasswordIncorrect",
  "user not found": "errors.userNotFound",
  "product not found": "errors.productNotFound",
  "category not found": "errors.categoryNotFound",
  "order not found": "errors.orderNotFound",
  "review not found": "errors.reviewNotFound",
  "you have already reviewed this product": "errors.alreadyReviewedProduct",
  "you have already replied to this review": "errors.alreadyRepliedReview",
  "only the product seller can reply to reviews": "errors.onlySellerCanReply",
  "invalid review id": "errors.invalidReviewId",
  "failed to toggle like": "errors.failedToggleLike",
  "failed to add reply": "errors.failedAddReply",
  "failed to update shipping address": "errors.failedUpdateShippingAddress",
  "shipping address can only be updated while order is pending":
    "errors.shippingAddressPendingOnly",
  "you can only update your own order address": "errors.onlyUpdateOwnOrderAddress",
  "you are not authorized to view this order": "errors.notAuthorizedOrder",
  "order items are required": "errors.orderItemsRequired",
  "could not determine seller": "errors.couldNotDetermineSeller",
  "verification email request limit reached. please try again later.":
    "errors.verifyEmailLimitReached",
};

const normalizeMessage = (message: string): string => message.trim().toLowerCase();

const translateIfKey = (value: string): string => {
  if (i18n.exists(value)) {
    return i18n.t(value);
  }
  return value;
};

const getStatusKey = (statusCode?: number): string | null => {
  if (!statusCode) return null;
  if (statusCode === 400) return "errors.badRequest";
  if (statusCode === 401) return "errors.unauthorized";
  if (statusCode === 403) return "errors.forbidden";
  if (statusCode === 404) return "errors.notFound";
  if (statusCode === 409) return "errors.conflict";
  if (statusCode === 422) return "errors.validationFailed";
  if (statusCode === 429) return "errors.tooManyRequests";
  if (statusCode >= 500) return "errors.serverError";
  return null;
};

const mapDynamicBackendMessage = (message: string): string | null => {
  const normalized = normalizeMessage(message);

  if (normalized.startsWith("insufficient stock")) {
    return "errors.insufficientStock";
  }

  if (normalized.startsWith("product ") && normalized.endsWith(" not found")) {
    return "errors.productNotFound";
  }

  if (normalized.startsWith("product ") && normalized.includes(" is not available")) {
    return "errors.productNotAvailable";
  }

  return null;
};

const mapBackendMessageToKey = (message?: string): string | null => {
  if (!message || !message.trim()) return null;

  const normalized = normalizeMessage(message);
  return (
    BACKEND_MESSAGE_TO_KEY[normalized] ??
    mapDynamicBackendMessage(message) ??
    null
  );
};

export const getApiErrorMessage = (
  error: unknown,
  fallbackMessage = "errors.generic",
): string => {
  if (axios.isAxiosError(error)) {
    const statusCode = error.response?.status;
    const message = error.response?.data?.message;

    if (typeof message === "string" && message.trim()) {
      const messageKey = mapBackendMessageToKey(message);
      if (messageKey) {
        return translateIfKey(messageKey);
      }
      return message;
    }

    const statusKey = getStatusKey(statusCode);
    if (statusKey) {
      return translateIfKey(statusKey);
    }

    if (error.code === "ERR_NETWORK") {
      return translateIfKey("errors.network");
    }
  }

  if (error instanceof Error && error.message) {
    const messageKey = mapBackendMessageToKey(error.message);
    if (messageKey) {
      return translateIfKey(messageKey);
    }
    return error.message;
  }

  return translateIfKey(fallbackMessage);
};
