"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { enquiries, enquiryNotes } from "@/lib/db/schema";
import { logActivity, s, staff } from "@/lib/admin";
import { ENQUIRY_STATUSES, inr } from "@/lib/format";
import { canSendEmail, sendMail } from "@/lib/mail";
import { getSettings, whatsappLink } from "@/lib/settings";
import type { FormState } from "@/components/FormBits";

export async function updateEnquiry(id: number, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("enquiries");
  const status = s(fd, "status");
  if (!(ENQUIRY_STATUSES as readonly string[]).includes(status)) return { error: "Invalid status." };
  const assignedTo = s(fd, "assignedTo") || null;
  await db.update(enquiries).set({ status, assignedTo, updatedAt: new Date() }).where(eq(enquiries.id, id));
  await logActivity(u, `updated enquiry (${status})`, "enquiry", id);
  revalidatePath(`/admin/enquiries/${id}`);
  return { ok: true, message: "Saved." };
}

export async function addEnquiryNote(id: number, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("enquiries");
  const note = s(fd, "note");
  if (note.length < 2) return { error: "Write a note." };
  await db.insert(enquiryNotes).values({ enquiryId: id, authorId: u.id, note, followUpAt: s(fd, "followUpAt") || null });
  revalidatePath(`/admin/enquiries/${id}`);
  return { ok: true, message: "Note added." };
}

export async function sendQuote(id: number, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("enquiries");
  const amount = Number(s(fd, "quoteAmount"));
  const details = s(fd, "quoteDetails");
  const validUntil = s(fd, "quoteValidUntil");
  if (!(amount > 0)) return { error: "Enter the quotation amount." };
  if (details.length < 10) return { error: "Describe what the quotation includes." };
  const [e] = await db.update(enquiries).set({ quoteAmount: String(amount), quoteDetails: details, quoteValidUntil: validUntil || null, status: "quoted", updatedAt: new Date() }).where(eq(enquiries.id, id)).returning();
  const { contact } = await getSettings();
  if (fd.get("email") === "on") {
    await sendMail(e.email, `Your quotation ${e.reference} from Avora Print`, `Quotation ${e.reference}`, [
      `Hi ${e.name.split(" ")[0]}, thank you for your enquiry${e.productInterest ? ` about ${e.productInterest}` : ""}.`,
      `Quoted amount: ${inr(amount, { decimals: true })}${validUntil ? ` (valid until ${validUntil})` : ""}.`,
      details,
      `Reply to this email or WhatsApp us at ${contact.phone} to confirm.`,
    ], { label: "Chat on WhatsApp", href: whatsappLink(contact.whatsapp, `Hi Avora, about quotation ${e.reference}`) });
  }
  await db.insert(enquiryNotes).values({ enquiryId: id, authorId: u.id, note: `Quotation ${inr(amount, { decimals: true })} ${fd.get("email") === "on" && canSendEmail() ? "emailed to customer" : "recorded"}.` });
  await logActivity(u, "sent quotation", "enquiry", id);
  revalidatePath(`/admin/enquiries/${id}`);
  return { ok: true, message: fd.get("email") !== "on" ? "Quotation saved." : canSendEmail() ? "Quotation saved and emailed." : "Quotation saved. Email isn't set up, so send it to the customer on WhatsApp or phone." };
}
