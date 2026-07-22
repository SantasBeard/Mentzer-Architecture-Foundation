"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { Trash2, Plus, GripVertical, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { SetRow } from "./set-row";
import { cn } from "@/lib/utils";
import { DEFAULT_SET } from "@/types/workout-form";
import type { WorkoutFormValues } from "@/types/workout-form";

const MUSCLE_COLORS: Record<string, string> = {
  CHEST: "bg-rose-500/15 text-rose-400 border-rose-500/20",
  BACK: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  SHOULDERS: "bg-violet-500/15 text-violet-400 border-violet-500/20",
  TRICEPS: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  BICEPS: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  FOREARMS: "bg-lime-500/15 text-lime-400 border-lime-500/20",
  LEGS: "bg-orange-500/15 text-orange-400 border-orange-500/20",
  GLUTES: "bg-pink-500/15 text-pink-400 border-pink-500/20",
  CALVES: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
  CORE: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
};

interface ExerciseBlockProps {
  exerciseIndex: number;
  onRemove: () => void;
  isDragging?: boolean;
}

export function ExerciseBlock({
  exerciseIndex,
  onRemove,
  isDragging,
}: ExerciseBlockProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { control, register, watch } = useFormContext<WorkoutFormValues>();

  const exerciseName = watch(`exercises.${exerciseIndex}.exerciseName`);
  const muscleGroup = watch(`exercises.${exerciseIndex}.muscleGroup`);
  const equipment = watch(`exercises.${exerciseIndex}.equipment`);

  const {
    fields: setFields,
    append: appendSet,
    remove: removeSet,
  } = useFieldArray({
    control,
    name: `exercises.${exerciseIndex}.sets`,
  });

  const muscleLabel =
    muscleGroup.charAt(0) + muscleGroup.slice(1).toLowerCase();
  const equipmentLabel =
    equipment.charAt(0) + equipment.slice(1).toLowerCase();
  const colorClass =
    MUSCLE_COLORS[muscleGroup] ?? "bg-muted/50 text-muted-foreground border-border";

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card overflow-hidden transition-shadow",
        isDragging && "shadow-xl shadow-black/20 rotate-1",
      )}
    >
      {/* Exercise header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/30">
        {/* Drag handle */}
        <span
          className="text-muted-foreground/40 hover:text-muted-foreground cursor-grab active:cursor-grabbing transition-colors"
          title="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </span>

        {/* Exercise name & badges */}
        <div className="flex-1 flex items-center gap-2 min-w-0">
          <h4 className="font-semibold text-sm text-foreground truncate">
            {exerciseName}
          </h4>
          <span
            className={cn(
              "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
              colorClass,
            )}
          >
            {muscleLabel}
          </span>
          <span className="shrink-0 rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[10px] text-muted-foreground">
            {equipmentLabel}
          </span>
        </div>

        {/* Controls */}
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setCollapsed((v) => !v)}
          className="rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          title={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronUp className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={onRemove}
          className="rounded p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          title="Remove exercise"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {!collapsed && (
        <>
          {/* Exercise notes */}
          <div className="px-4 pt-3 pb-2">
            <input
              type="text"
              placeholder="Exercise notes (optional)…"
              {...register(`exercises.${exerciseIndex}.notes`)}
              className="w-full rounded-lg border border-border/60 bg-muted/20 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>

          {/* Sets table header */}
          <div
            className="grid items-center gap-1.5 px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground select-none"
            style={{ gridTemplateColumns: "28px 1fr 1fr 72px 72px auto" }}
          >
            <span className="text-center">#</span>
            <span className="text-right pr-6">Weight</span>
            <span className="text-center">Reps</span>
            <span className="text-center">RIR</span>
            <span className="text-center">Tempo</span>
            <span />
          </div>

          {/* Set rows */}
          <div className="pb-1">
            {setFields.map((field, si) => (
              <SetRow
                key={field.id}
                exerciseIndex={exerciseIndex}
                setIndex={si}
                onRemove={() => removeSet(si)}
                isOnly={setFields.length === 1}
              />
            ))}
          </div>

          {/* Add set */}
          <div className="px-4 py-3 border-t border-border/50">
            <button
              type="button"
              onClick={() =>
                appendSet({ ...DEFAULT_SET })
              }
              className="flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add set
            </button>
          </div>
        </>
      )}
    </div>
  );
}
