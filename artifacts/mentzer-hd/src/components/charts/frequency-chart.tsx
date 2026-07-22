"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { ExerciseFrequencyPoint } from "@/types/intelligence";

const MUSCLE_COLORS: Record<string, string> = {
  CHEST: "#f97316",
  BACK: "#3b82f6",
  SHOULDERS: "#8b5cf6",
  TRICEPS: "#ec4899",
  BICEPS: "#06b6d4",
  LEGS: "#10b981",
  GLUTES: "#f59e0b",
  CALVES: "#84cc16",
  CORE: "#ef4444",
  FOREARMS: "#6366f1",
};

function FreqTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; payload: ExerciseFrequencyPoint }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="rounded-lg border border-border bg-card/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="mb-1 text-xs font-semibold text-foreground">
        {p.payload.exerciseName}
      </p>
      <p className="text-[11px] text-muted-foreground">
        {p.value} session{p.value !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

interface FrequencyChartProps {
  data: ExerciseFrequencyPoint[];
  height?: number;
}

export default function FrequencyChart({
  data,
  height = 240,
}: FrequencyChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
        barSize={14}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.04)"
          horizontal={false}
        />
        <XAxis
          type="number"
          tick={{ fontSize: 11, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="label"
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          axisLine={false}
          tickLine={false}
          width={80}
        />
        <Tooltip content={<FreqTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
        <Bar dataKey="sessions" radius={[0, 3, 3, 0]}>
          {data.map((entry, i) => (
            <Cell
              key={i}
              fill={MUSCLE_COLORS[entry.muscleGroup] ?? "#f97316"}
              fillOpacity={0.75}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
