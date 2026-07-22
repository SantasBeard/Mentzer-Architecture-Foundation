export default function NotificationsLoading() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-muted/50" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-muted/40" />
      </div>
      <div className="mb-4 flex items-center justify-between">
        <div className="h-8 w-36 animate-pulse rounded-lg bg-muted/50" />
      </div>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="flex items-start gap-4 border-b border-border px-5 py-4 last:border-0"
          >
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-muted/50" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-20 animate-pulse rounded bg-muted/40" />
              <div className="h-4 w-48 animate-pulse rounded bg-muted/50" />
              <div className="h-3 w-72 animate-pulse rounded bg-muted/40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
