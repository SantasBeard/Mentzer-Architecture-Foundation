export default function WorkoutsLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-8 w-36 animate-pulse rounded-lg bg-muted/50" />
        <div className="h-9 w-32 animate-pulse rounded-lg bg-muted/50" />
      </div>
      <div className="space-y-3">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-xl border border-border bg-muted/30"
          />
        ))}
      </div>
    </div>
  );
}
