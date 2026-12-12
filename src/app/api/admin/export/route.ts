import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { enquiries, orderItems, orders, users } from "@/lib/db/schema";
import { can, getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

const csv = (rows: (string | number | null | undefined)[][]) =>
  rows.map((r) => r.map((c) => { const v = String(c ?? ""); return /[",\n]/.test(v) || /^[=+\-@]/.test(v) ? `"${(/^[=+\-@]/.test(v) ? "'" : "") + v.replace(/"/g, '""')}"` : v; }).join(",")).join("\n");

export async function GET(req: Request) {
  const u = await getCurrentUser();
  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  const perm = type === "enquiries" ? "enquiries" : type === "customers" ? "customers" : "orders";
  if (!u || !can(u.role, perm)) return new NextResponse("Forbidden", { status: 403 });
  let body = "";
  let name = `${type}.csv`;
  if (type === "orders") {
    const status = url.searchParams.get("status");
    const rows = await db.select().from(orders).where(status ? eq(orders.status, status) : undefined).orderBy(desc(orders.createdAt));
    body = csv([["Order", "Date", "Customer", "Email", "Phone", "Company", "GSTIN", "City", "State", "Pincode", "Status", "Payment", "Subtotal", "Discount", "GST", "Shipping", "Total", "Invoice"], ...rows.map((o) => [o.orderNumber, o.createdAt.toISOString(), o.customerName, o.email, o.phone, o.company, o.gstin, o.shippingAddress.city, o.shippingAddress.state, o.shippingAddress.pincode, o.status, o.paymentStatus, o.subtotal, o.discount, o.tax, o.shipping, o.total, o.invoiceNumber])]);
  } else if (type === "order") {
    const id = url.searchParams.get("id") ?? "";
    const [o] = await db.select().from(orders).where(eq(orders.id, id));
    if (!o) return new NextResponse("Not found", { status: 404 });
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
    const a = o.shippingAddress;
    body = csv([["Order", o.orderNumber], ["Customer", o.customerName, o.phone, o.email], ["Deliver to", `${a.name}, ${a.line1}, ${a.line2 ?? ""}, ${a.city}, ${a.state} ${a.pincode}`], ["Delivery", o.deliveryMethod], ["Notes", o.customerNotes], [], ["Item", "Options", "Qty", "Artwork mode", "Artwork status", "Artwork files", "Notes"], ...items.map((i) => [i.productName, i.options.map((x) => `${x.label}: ${x.value}`).join("; "), i.quantity, i.artworkMode, i.artworkStatus, i.artworkFileIds.map((f) => `/api/files/${f}`).join(" "), i.notes])]);
    name = `${o.orderNumber}-job-sheet.csv`;
  } else if (type === "enquiries") {
    const rows = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
    body = csv([["Reference", "Date", "Type", "Status", "Name", "Business", "Email", "Phone", "Category", "Product", "Quantity", "Location", "Required by", "Message"], ...rows.map((e) => [e.reference, e.createdAt.toISOString(), e.type, e.status, e.name, e.business, e.email, e.phone, e.category, e.productInterest, e.quantity, e.deliveryLocation, e.requiredBy, e.message])]);
  } else if (type === "customers") {
    const rows = await db.select().from(users).where(eq(users.role, "customer")).orderBy(desc(users.createdAt));
    body = csv([["Name", "Email", "Phone", "Company", "GSTIN", "Joined", "Marketing opt-in"], ...rows.map((c) => [c.name, c.email, c.phone, c.company, c.gstin, c.createdAt.toISOString(), c.marketingOptIn ? "yes" : "no"])]);
  } else return new NextResponse("Unknown export", { status: 400 });
  return new NextResponse("﻿" + body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" } });
}
