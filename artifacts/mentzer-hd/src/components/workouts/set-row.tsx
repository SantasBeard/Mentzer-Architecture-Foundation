"use client";

import { useFormContext } from "react-hook-form";
import { Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { WorkoutFormValues } from "@/types/workout-form";

interface SetRowProps {
  exerciseIndex: number;
  setIndex: number;
  onRemove: () => void;
  isOnly: boolean;
}

export function SetRow({ exerciseIndex, setIndex, onRemove, isOnly }: SetRowProps) {
  const [showExtra, setShowExtra] = useState(false);
  const { register, watch } = useFormContext<WorkoutFormValues>();

  const negatives = watch(`exercises.${exerciseIndex}.sets.${setIndex}.negatives`);
  const base = `exercises.${exerciseIndex}.sets.${setIndex}` as const;
  const setNum = setIndex + 1;

  return (
    <div className="group/set">
      {/* Primary row */}
      <div className="grid items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-muted/30 transition-colors"
        style={{ gridTemplateColumns: "28px 1fr 1fr 72px 72px auto" }}>

        {/* Set number */}
        <span className="text-xs font-semibold text-muted-foreground text-center select-none">
          {setNum}
        </span>

        {/* Weight */}
        <div className="relative">
          <input
            type="number"
            step="0.5"
            min="0"
            placeholder="—"
            {...register(`${base}.weight`)}
            className="w-full rounded-md border border-border bg-background pr-6 pl-2 py-1.5 text-sm text-right tabular-nums focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                document.querySelector<HTMLElement>(`[data-set-reps="${exerciseIndex}-${setIndex}"]`)?.focus();
              }
            }}
          />
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">
            kg
          </span>
        </div>

        {/* Reps */}
        <input
          type="number"
          min="0"
          placeholder="—"
          data-set-reps={`${exerciseIndex}-${setIndex}`}
          {...register(`${base}.reps`)}
          className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-center tabular-nums focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
        />

        {/* RIR */}
        <input
          type="number"
          min="0"
          max="10"
          placeholder="—"
          {...register(`${base}.rir`)}
          title="Reps In Reserve (0 = to failure)"
          className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-center tabular-nums focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
        />

        {/* Tempo */}
        <input
          type="text"
          maxLength={8}
          placeholder="4010"
          {...register(`${base}.tempo`)}
          title="Tempo: eccentric-pause-concentric-pause e.g. 4010"
          className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-center font-mono focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
        />

        {/* Action buttons */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowExtra((v) => !v)}
            title={showExtra ? "Hide extras" : "Show forced reps, negatives, note"}
            className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            {showExtra ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={onRemove}
            disabled={isOnly}
            title={isOnly ? "Can't remove the only set" : "Remove set"}
            className="rounded p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Extra options */}
      {showExtra && (
        <div className="mx-3 mb-2 grid grid-cols-3 gap-2.5 rounded-lg border border-dashed border-border/70 bg-muted/20 p-3">
          {/* Forced reps */}
          <label className="flex flex-col gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Forced reps
            </span>
            <input
              type="number"
              min="0"
              max="20"
              placeholder="0"
              {...register(`${base}.forcedReps`)}
              title="Assisted reps after reaching failure"
              className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          {/* Negatives */}
          <label className="flex flex-col gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Negatives
            </span>
            <div className="flex items-center gap-2 h-[34px]">
              <input
                type="checkbox"
                {...register(`${base}.negatives`)}
                className="h-4 w-4 rounded accent-primary cursor-pointer"
              />
              <span className={cn("text-sm", negatives ? "text-primary font-medium" : "text-muted-foreground")}>
                {negatives ? "Yes" : "No"}
              </span>
            </div>
          </label>

          {/* Set note */}
          <label className="flex flex-col gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Set note
            </span>
            <input
              type="text"
              placeholder="Optional…"
              {...register(`${base}.notes`)}
              className="rounded-md border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
        </div>
      )}
    </div>
  );
}
