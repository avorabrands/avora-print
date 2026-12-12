"use client";
export function PrintButton({ label = "Print / Save PDF" }: { label?: string }) {
  return <button type="button" className="btn btn--outline btn--sm" onClick={() => window.print()}>{label}</button>;
}
