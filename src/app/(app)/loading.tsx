export default function Loading() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">Loading</span>
      <div className="h-8 w-56 rounded bg-muted" />
      <div className="mt-10 space-y-6">
        {[72, 56, 64, 48].map((width) => (
          <div key={width} className="h-5 rounded bg-muted" style={{ width: `${width}%` }} />
        ))}
      </div>
    </div>
  );
}
