"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Dumbbell, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ExerciseData, MuscleGroup } from "@/types";

const MUSCLE_GROUPS: Array<{ value: MuscleGroup | "ALL"; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "CHEST", label: "Chest" },
  { value: "BACK", label: "Back" },
  { value: "SHOULDERS", label: "Shoulders" },
  { value: "TRICEPS", label: "Triceps" },
  { value: "BICEPS", label: "Biceps" },
  { value: "LEGS", label: "Legs" },
  { value: "GLUTES", label: "Glutes" },
  { value: "CALVES", label: "Calves" },
  { value: "CORE", label: "Core" },
  { value: "FOREARMS", label: "Forearms" },
];

const EQUIPMENT_ICONS: Record<string, string> = {
  BARBELL: "🏋️",
  DUMBBELL: "💪",
  CABLE: "🔗",
  MACHINE: "⚙️",
  BODYWEIGHT: "🤸",
  KETTLEBELL: "🫙",
  BANDS: "〰️",
  OTHER: "📦",
};

interface ExerciseSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (exercise: ExerciseData) => void;
}

async function fetchExercises(q: string, muscleGroup: string): Promise<ExerciseData[]> {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (muscleGroup !== "ALL") params.set("muscleGroup", muscleGroup);
  const res = await fetch(`/api/exercises?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load exercises");
  const json = await res.json();
  return json.data as ExerciseData[];
}

export function ExerciseSelector({
  open,
  onOpenChange,
  onSelect,
}: ExerciseSelectorProps) {
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState<MuscleGroup | "ALL">("ALL");

  const { data: exercises = [], isLoading } = useQuery({
    queryKey: ["exercises", activeGroup],
    queryFn: () => fetchExercises("", activeGroup),
    staleTime: 5 * 60 * 1000,
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return exercises;
    const q = search.toLowerCase();
    return exercises.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.muscleGroup.toLowerCase().includes(q),
    );
  }, [exercises, search]);

  // Group by muscle group for display
  const grouped = useMemo(() => {
    const map = new Map<string, ExerciseData[]>();
    for (const ex of filtered) {
      const group = ex.muscleGroup;
      if (!map.has(group)) map.set(group, []);
      map.get(group)!.push(ex);
    }
    return map;
  }, [filtered]);

  function handleSelect(ex: ExerciseData) {
    onSelect(ex);
    onOpenChange(false);
    setSearch("");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] w-full max-w-lg p-0 gap-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-4 pt-4 pb-3 border-b border-border shrink-0">
          <DialogTitle className="text-base">Add Exercise</DialogTitle>
        </DialogHeader>

        {/* Search */}
        <div className="px-4 py-3 border-b border-border shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              autoFocus
              placeholder="Search exercises…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-muted/30 border-muted"
            />
          </div>
        </div>

        {/* Muscle group tabs */}
        <div className="flex gap-1.5 px-4 py-2.5 overflow-x-auto scrollbar-none border-b border-border shrink-0">
          {MUSCLE_GROUPS.map((mg) => (
            <button
              key={mg.value}
              onClick={() => setActiveGroup(mg.value)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                activeGroup === mg.value
                  ? "bg-primary text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground",
              )}
            >
              {mg.label}
            </button>
          ))}
        </div>

        {/* Exercise list */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Dumbbell className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No exercises found</p>
            </div>
          ) : (
            <div className="py-2">
              {Array.from(grouped.entries()).map(([group, exs]) => (
                <div key={group}>
                  {activeGroup === "ALL" && (
                    <p className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {group.charAt(0) + group.slice(1).toLowerCase()}
                    </p>
                  )}
                  {exs.map((ex) => (
                    <button
                      key={ex.id}
                      onClick={() => handleSelect(ex)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-accent/50 transition-colors text-left group"
                    >
                      <span className="text-lg shrink-0" aria-hidden>
                        {EQUIPMENT_ICONS[ex.equipment] ?? "📦"}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground leading-tight truncate">
                          {ex.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {ex.category.charAt(0) +
                            ex.category.slice(1).toLowerCase()}{" "}
                          · {ex.equipment.charAt(0) + ex.equipment.slice(1).toLowerCase()}
                        </p>
                      </div>
                      <Badge variant="secondary" className="shrink-0 text-[10px]">
                        {ex.muscleGroup.charAt(0) +
                          ex.muscleGroup.slice(1).toLowerCase()}
                      </Badge>
                      <Plus className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
