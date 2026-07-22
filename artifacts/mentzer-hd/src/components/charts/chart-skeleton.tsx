"use client";

import { cn } from "@/lib/utils";

interface ChartSkeletonProps {
  height?: number;
  className?: string;
  showAxes?: boolean;
}

export function ChartSkeleton({
  height = 280,
  className,
  showAxes = true,
}: ChartSkeletonProps) {
  return (
    <div
      className={cn("w-full animate-pulse", className)}
      style={{ height }}
      aria-hidden
    >
      <div className="flex h-full gap-2">
        {showAxes && (
          <div className="flex w-8 flex-col justify-between py-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-2.5 w-full rounded bg-muted/60" />
            ))}
          </div>
        )}
        <div className="relative flex-1 overflow-hidden rounded-lg bg-muted/20">
          {/* Fake bar/line shimmer */}
          <div className="absolute inset-0 flex items-end justify-around gap-1 px-2 pb-2">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm bg-muted/50"
                style={{
                  height: `${30 + Math.sin(i * 0.9) * 25 + 20}%`,
                  opacity: 0.4 + i * 0.04,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      {showAxes && (
        <div className="mt-1 flex justify-around px-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-2 w-6 rounded bg-muted/50" />
          ))}
        </div>
      )}
    </div>
  );
}

export function StatCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl border border-border bg-card p-5",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <div className="h-3 w-24 rounded bg-muted/60" />
        <div className="h-7 w-7 rounded-lg bg-muted/60" />
      </div>
      <div className="mt-3 space-y-1.5">
        <div className="h-7 w-20 rounded bg-muted/60" />
        <div className="h-3 w-32 rounded bg-muted/40" />
      </div>
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  cols = 4,
  className,
}: {
  rows?: number;
  cols?: number;
  className?: string;
}) {
  return (
    <div className={cn("animate-pulse space-y-0", className)}>
      {/* Header */}
      <div className="flex gap-4 border-b border-border px-4 py-2.5">
        {[...Array(cols)].map((_, i) => (
          <div
            key={i}
            className="h-3 rounded bg-muted/60"
            style={{ flex: i === 0 ? 2 : 1 }}
          />
        ))}
      </div>
      {/* Rows */}
      {[...Array(rows)].map((_, ri) => (
        <div
          key={ri}
          className="flex gap-4 border-b border-border/50 px-4 py-3"
        >
          {[...Array(cols)].map((_, ci) => (
            <div
              key={ci}
              className="h-3 rounded bg-muted/40"
              style={{
                flex: ci === 0 ? 2 : 1,
                opacity: 1 - ri * 0.12,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
