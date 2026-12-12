import "server-only";
import { cookies } from "next/headers";
import { createHmac } from "node:crypto";
import type { Order } from "./db/schema";
import type { SessionUser } from "./auth";
import { isStaff } from "./auth";

const COOKIE = "ap_orders";
const secret = () => process.env.SESSION_SECRET ?? "dev-only-secret";
const sign = (n: string) => createHmac("sha256", secret()).update(n).digest("base64url").slice(0, 16);

/** Remember orders placed in this browser so guests can view their confirmation page. */
export async function rememberOrder(orderNumber: string) {
  const jar = await cookies();
  const list = (jar.get(COOKIE)?.value ?? "").split(".").filter(Boolean).slice(-9);
  const entry = `${orderNumber}~${sign(orderNumber)}`;
  if (!list.includes(entry)) list.push(entry);
  jar.set(COOKIE, list.join("."), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function canViewOrder(order: Order, user: SessionUser | null) {
  if (user && (order.userId === user.id || isStaff(user.role))) return true;
  const list = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return list.includes(`${order.orderNumber}~${sign(order.orderNumber)}`);
}

/** Token for "view your order" email links and track-order lookups. */
export const orderToken = (orderNumber: string, email: string) => createHmac("sha256", secret()).update(`${orderNumber}|${email.toLowerCase()}`).digest("base64url").slice(0, 24);
