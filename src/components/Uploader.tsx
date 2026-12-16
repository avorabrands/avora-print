"use client";
import { useEffect, useRef, useState } from "react";
import { upload as blobUpload } from "@vercel/blob/client";
import { FileIcon, TrashIcon, UploadIcon } from "./icons";

export type Uploaded = { id: string; name: string; size: number };
type Pending = { key: string; name: string; progress: number; error?: string };

const fmtSize = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function Uploader({
  value, onChange, purpose = "artwork", maxFiles = 5, maxSizeMb = 50, allowed = ["pdf", "png", "jpg", "jpeg", "svg", "ai", "eps"], label = "Upload your artwork", name, endpoint = "/api/upload",
}: { value: Uploaded[]; onChange: (f: Uploaded[]) => void; purpose?: string; maxFiles?: number; maxSizeMb?: number; allowed?: string[]; label?: string; name?: string; endpoint?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [drag, setDrag] = useState(false);
  const current = useRef(value);
  useEffect(() => { current.current = value; }, [value]);

  const upload = (file: File) => {
    const key = Math.random().toString(36).slice(2);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const fail = (error: string) => setPending((p) => [...p.filter((x) => x.key !== key), { key, name: file.name, progress: 0, error }]);
    if (!allowed.includes(ext)) return fail(`.${ext} isn't supported. Use ${allowed.join(", ").toUpperCase()}.`);
    if (file.size > maxSizeMb * 1048576) return fail(`File is larger than ${maxSizeMb} MB.`);
    setPending((p) => [...p, { key, name: file.name, progress: 0 }]);
    const done = (f: Uploaded) => { setPending((p) => p.filter((x) => x.key !== key)); onChange([...current.current, f]); };
    const progress = (n: number) => setPending((p) => p.map((x) => (x.key === key ? { ...x, progress: n } : x)));
    // Customer uploads go straight to private file storage when the site has it (no server size limit).
    if (endpoint === "/api/upload") {
      fetch("/api/upload/blob", { cache: "no-store" }).then((r) => r.json()).then(async (mode: { blob?: boolean; prefix?: string }) => {
        if (!mode.blob) return viaServer();
        if (!mode.prefix) return fail("Upload failed. Please refresh the page and try again.");
        try {
          const b = await blobUpload(`${mode.prefix}${crypto.randomUUID()}.${ext}`, file, {
            access: "private", handleUploadUrl: "/api/upload/blob", clientPayload: JSON.stringify({ purpose }),
            multipart: file.size > 8 * 1048576, onUploadProgress: (e) => progress(Math.min(99, Math.round(e.percentage))),
          });
          const res = await fetch("/api/upload/blob/finalize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pathname: b.pathname, name: file.name, purpose }) });
          const body = (await res.json().catch(() => ({}))) as { file?: Uploaded; error?: string };
          if (res.ok && body.file) done(body.file); else fail(body.error ?? "Upload failed. Please try again.");
        } catch (e) {
          const msg = e instanceof Error ? e.message.replace(/^Vercel Blob: /, "") : "";
          fail(/too many|supported|larger|size/i.test(msg) ? msg : "Upload failed. Please check your connection and try again.");
        }
      }).catch(() => fail("Network error — check your connection and retry."));
      return;
    }
    viaServer();
    function viaServer() {
    const xhr = new XMLHttpRequest();
    const fd = new FormData();
    fd.append("file", file);
    fd.append("purpose", purpose);
    xhr.upload.onprogress = (e) => e.lengthComputable && progress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let body: { file?: Uploaded; error?: string } = {};
      try { body = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && body.file) done(body.file);
      else fail(body.error ?? "Upload failed. Please try again.");
    };
    xhr.onerror = () => fail("Network error — check your connection and retry.");
    xhr.open("POST", endpoint);
    xhr.send(fd);
    }
  };

  const handle = (list: FileList | null) => {
    if (!list) return;
    const room = maxFiles - value.length - pending.filter((p) => !p.error).length;
    Array.from(list).slice(0, Math.max(0, room)).forEach(upload);
  };

  return (
    <div>
      <div
        className="dropzone"
        data-drag={drag}
        role="button"
        tabIndex={0}
        aria-label={`${label}. Accepted: ${allowed.join(", ")}. Max ${maxSizeMb} MB per file.`}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), input.current?.click())}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
      >
        <UploadIcon size={28} />
        <p style={{ fontWeight: 600 }}>{label}</p>
        <p className="xs muted">Drag & drop or click to browse · {allowed.map((a) => a.toUpperCase()).join(", ")} · up to {maxSizeMb} MB · max {maxFiles} files</p>
        <input ref={input} type="file" hidden multiple accept={allowed.map((a) => "." + a).join(",")} onChange={(e) => { handle(e.target.files); e.target.value = ""; }} />
      </div>
      {(value.length > 0 || pending.length > 0) && (
        <ul className="file-list" aria-live="polite">
          {value.map((f) => (
            <li key={f.id} className="file-item">
              <FileIcon size={18} />
              <a className="file-item__name" href={`/api/files/${f.id}`} target="_blank" rel="noopener">{f.name}</a>
              <span className="xs muted">{fmtSize(f.size)}</span>
              <span className="tag tag--success">Uploaded</span>
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => onChange(value.filter((x) => x.id !== f.id))}><TrashIcon size={16} /></button>
              {name && <input type="hidden" name={name} value={f.id} />}
            </li>
          ))}
          {pending.map((p) => (
            <li key={p.key} className="file-item" style={p.error ? { borderColor: "#f4c7c1", background: "var(--danger-soft)" } : undefined}>
              <FileIcon size={18} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="file-item__name">{p.name}</div>
                {p.error ? <div className="err">{p.error}</div> : <div className="progress" aria-label={`Uploading ${p.progress}%`}><div style={{ width: `${p.progress}%` }} /></div>}
              </div>
              {p.error ? <button type="button" aria-label="Dismiss" onClick={() => setPending((x) => x.filter((y) => y.key !== p.key))}><TrashIcon size={16} /></button> : <span className="xs muted">{p.progress}%</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
