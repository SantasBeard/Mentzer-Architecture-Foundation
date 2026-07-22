"use client";

import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { Dumbbell, Clock, Weight, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { WorkoutSummary } from "@/types";

const MUSCLE_GROUP_COLORS: Record<string, string> = {
  CHEST: "bg-rose-500/15 text-rose-400",
  BACK: "bg-blue-500/15 text-blue-400",
  SHOULDERS: "bg-violet-500/15 text-violet-400",
  TRICEPS: "bg-amber-500/15 text-amber-400",
  BICEPS: "bg-emerald-500/15 text-emerald-400",
  LEGS: "bg-orange-500/15 text-orange-400",
  GLUTES: "bg-pink-500/15 text-pink-400",
  CALVES: "bg-cyan-500/15 text-cyan-400",
  CORE: "bg-yellow-500/15 text-yellow-400",
  FOREARMS: "bg-lime-500/15 text-lime-400",
};

function formatDuration(seconds: number | null): string {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}h ${m % 60}m`;
  return `${m}m`;
}

function formatVolume(volume: number): string {
  if (volume === 0) return "—";
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}t`;
  return `${Math.round(volume)} kg`;
}

interface WorkoutCardProps {
  workout: WorkoutSummary;
  onDelete?: (id: string) => void;
  className?: string;
}

export function WorkoutCard({ workout, onDelete, className }: WorkoutCardProps) {
  const startDate = new Date(workout.startedAt);
  const isToday =
    format(startDate, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");

  return (
    <div
      className={cn(
        "group relative rounded-xl border border-border bg-card transition-all duration-200",
        "hover:border-border/80 hover:shadow-md hover:shadow-black/10",
        className,
      )}
    >
      <Link href={`/workouts/${workout.id}`} className="block p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground truncate leading-tight">
              {workout.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isToday
                ? `Today · ${format(startDate, "h:mm a")}`
                : formatDistanceToNow(startDate, { addSuffix: true })}
            </p>
          </div>
          <time
            dateTime={workout.startedAt}
            className="shrink-0 text-xs tabular-nums text-muted-foreground"
          >
            {format(startDate, "MMM d")}
          </time>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Dumbbell className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium text-foreground">{workout.exerciseCount}</span>{" "}
            exercise{workout.exerciseCount !== 1 ? "s" : ""}
          </span>
          <span className="flex items-center gap-1.5">
            <Weight className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium text-foreground">
              {workout.setCount}
            </span>{" "}
            set{workout.setCount !== 1 ? "s" : ""}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            {formatVolume(workout.totalVolume)}
          </span>
        </div>

        {/* Notes */}
        {workout.notes && (
          <p className="mt-2.5 text-xs text-muted-foreground line-clamp-1 italic">
            &ldquo;{workout.notes}&rdquo;
          </p>
        )}
      </Link>

      {/* Actions menu */}
      {onDelete && (
        <div className="absolute top-3 right-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-lg border border-transparent",
                  "text-muted-foreground transition-all",
                  "opacity-0 group-hover:opacity-100",
                  "hover:border-border hover:bg-accent hover:text-foreground",
                )}
                onClick={(e) => e.preventDefault()}
                aria-label="Workout options"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem asChild>
                <Link href={`/workouts/${workout.id}/edit`} className="flex items-center gap-2">
                  <Pencil className="h-3.5 w-3.5" />
                  Edit workout
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete(workout.id)}
                className="text-destructive focus:text-destructive focus:bg-destructive/10 flex items-center gap-2"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
}

// Skeleton loader
export function WorkoutCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5 animate-pulse">
      <div className="flex justify-between mb-3">
        <div className="space-y-1.5">
          <div className="h-4 w-40 rounded bg-muted" />
          <div className="h-3 w-24 rounded bg-muted" />
        </div>
        <div className="h-3 w-12 rounded bg-muted" />
      </div>
      <div className="flex gap-4">
        <div className="h-3 w-20 rounded bg-muted" />
        <div className="h-3 w-16 rounded bg-muted" />
        <div className="h-3 w-16 rounded bg-muted" />
      </div>
    </div>
  );
}
