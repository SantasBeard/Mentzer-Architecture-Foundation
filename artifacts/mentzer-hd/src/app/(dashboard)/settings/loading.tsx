export default function SettingsLoading() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="h-8 w-32 animate-pulse rounded-lg bg-muted/50" />
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          className="h-40 animate-pulse rounded-xl border border-border bg-muted/30"
        />
      ))}
    </div>
  );
}
