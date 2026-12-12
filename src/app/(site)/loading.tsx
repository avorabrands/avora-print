export default function Loading() {
  return (
    <div className="container" style={{ padding: "40px 0 80px" }} aria-busy="true" aria-label="Loading">
      <div className="skeleton" style={{ height: 32, width: "40%", marginBottom: 24 }} />
      <div className="grid grid--4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: "4/5" }} />)}</div>
    </div>
  );
}
