"use client";
import { useActionState, useState } from "react";
import { sendProof } from "@/app/actions/admin/orders";
import { Uploader, type Uploaded } from "../Uploader";
import { FormAlert, SubmitButton, type FormState } from "../FormBits";

export function ProofSender({ orderId, itemId }: { orderId: string; itemId: number }) {
  const [file, setFile] = useState<Uploaded[]>([]);
  const [s, act] = useActionState(sendProof.bind(null, orderId, itemId), null as FormState);
  return (
    <form action={act} className="stack" style={{ gap: 8 }}>
      <FormAlert state={s} />
      <Uploader value={file} onChange={(v) => setFile(v.slice(-1))} purpose="proof" endpoint="/api/admin/upload" maxFiles={1} allowed={["pdf", "png", "jpg", "jpeg"]} label="Upload proof (PDF/JPG/PNG)" />
      <input type="hidden" name="fileId" value={file[0]?.id ?? ""} />
      <textarea name="message" className="textarea" style={{ minHeight: 60 }} placeholder="Message to customer (optional)" aria-label="Message to customer" />
      <SubmitButton className="btn btn--dark btn--sm" disabled={!file.length} pendingText="Sending…">Send proof to customer</SubmitButton>
    </form>
  );
}
