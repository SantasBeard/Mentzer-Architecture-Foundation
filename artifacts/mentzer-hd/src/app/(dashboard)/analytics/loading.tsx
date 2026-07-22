export default function AnalyticsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-36 animate-pulse rounded-lg bg-muted/50" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl border border-border bg-muted/30" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-xl border border-border bg-muted/30" />
      <div className="h-64 animate-pulse rounded-xl border border-border bg-muted/30" />
    </div>
  );
}
