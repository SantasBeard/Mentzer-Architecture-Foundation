"use client";

import { TrendingUp, TrendingDown, Minus, Trophy, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProgressStatus } from "@/types/intelligence";

const STATUS_MAP: Record<
  ProgressStatus,
  {
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    bg: string;
    border: string;
    label: string;
  }
> = {
  IMPROVED: {
    icon: TrendingUp,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/20",
    label: "Improving",
  },
  PLATEAU: {
    icon: Minus,
    color: "text-amber-400",
    bg: "bg-amber-400/10",
    border: "border-amber-400/20",
    label: "Plateau",
  },
  REGRESSED: {
    icon: TrendingDown,
    color: "text-rose-400",
    bg: "bg-rose-400/10",
    border: "border-rose-400/20",
    label: "Regressed",
  },
  INSUFFICIENT_DATA: {
    icon: AlertCircle,
    color: "text-muted-foreground",
    bg: "bg-muted/30",
    border: "border-border",
    label: "Insufficient data",
  },
};

interface PerformanceSummaryProps {
  status: ProgressStatus;
  recommendation: string;
  allTimePR: number | null;
  isCurrentPR?: boolean;
  consecutivePlateaus?: number;
  className?: string;
}

export function PerformanceSummary({
  status,
  recommendation,
  allTimePR,
  isCurrentPR = false,
  consecutivePlateaus = 0,
  className,
}: PerformanceSummaryProps) {
  const cfg = STATUS_MAP[status];
  const Icon = cfg.icon;

  return (
    <div
      className={cn(
        "rounded-xl border p-4 space-y-3",
        cfg.bg,
        cfg.border,
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn("rounded-lg p-1.5", cfg.bg)}>
            <Icon className={cn("h-4 w-4", cfg.color)} />
          </div>
          <div>
            <p className={cn("text-sm font-semibold", cfg.color)}>{cfg.label}</p>
            {consecutivePlateaus > 0 && status !== "IMPROVED" && (
              <p className="text-[11px] text-muted-foreground">
                {consecutivePlateaus} session{consecutivePlateaus !== 1 ? "s" : ""} at same level
              </p>
            )}
          </div>
        </div>
        {allTimePR && (
          <div className="flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1.5">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-xs font-semibold text-amber-400">
              {allTimePR.toFixed(1)} kg
            </span>
            {isCurrentPR && (
              <span className="ml-1 rounded-full bg-amber-400 px-1 py-0.5 text-[9px] font-bold text-black">
                NEW
              </span>
            )}
          </div>
        )}
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {recommendation}
      </p>
    </div>
  );
}
