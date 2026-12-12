import "server-only";
import { razorpayEnabled } from "./razorpay";

/**
 * razorpay       — live/test keys configured: real online payments.
 * dev            — local development only (NODE_ENV !== production and ALLOW_DEV_PAYMENTS=true):
 *                  a clearly labelled button simulates a successful payment for testing.
 * payment-link   — no gateway configured in production: order is placed as "awaiting payment"
 *                  and the team sends a payment link. Never marked paid automatically.
 */
export function paymentMode(): "razorpay" | "dev" | "payment-link" {
  if (razorpayEnabled()) return "razorpay";
  if (process.env.NODE_ENV !== "production" && process.env.ALLOW_DEV_PAYMENTS === "true") return "dev";
  return "payment-link";
}
