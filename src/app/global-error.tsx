"use client";
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en"><body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
      <div style={{ textAlign: "center", padding: 24 }}><h1>Avora Print is temporarily unavailable</h1><p>Please try again in a moment.</p><button onClick={reset} style={{ padding: "10px 18px", borderRadius: 8, border: 0, background: "#0B68AB", color: "#fff", cursor: "pointer" }}>Retry</button></div>
    </body></html>
  );
}
