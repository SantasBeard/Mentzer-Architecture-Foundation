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
import type { VolumeDataPoint, ExerciseDataPoint } from "@/types/intelligence";

// ─── Custom tooltip ───────────────────────────────────────────────────────────

function VolumeTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; payload: VolumeDataPoint | ExerciseDataPoint }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  const isVolumePoint = "sessions" in d.payload;

  const formatVolume = (v: number) =>
    v >= 1000 ? `${(v / 1000).toFixed(1)}t` : `${Math.round(v)} kg`;

  return (
    <div className="rounded-lg border border-border bg-card/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="text-xs font-semibold text-foreground">
        {formatVolume(d.value)}
      </p>
      {isVolumePoint && (d.payload as VolumeDataPoint).sessions > 0 && (
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {(d.payload as VolumeDataPoint).sessions} session
          {(d.payload as VolumeDataPoint).sessions !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}

// ─── Volume bar chart (weekly / monthly) ─────────────────────────────────────

interface VolumeBarChartProps {
  data: VolumeDataPoint[];
  height?: number;
  color?: string;
}

export default function VolumeBarChart({
  data,
  height = 240,
  color = "#f97316",
}: VolumeBarChartProps) {
  const maxVol = Math.max(...data.map((d) => d.volume), 1);

  const formatVolume = (v: number) =>
    v >= 1000 ? `${(v / 1000).toFixed(0)}t` : `${Math.round(v)}`;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
        barSize={20}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.04)"
          vertical={false}
        />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
          width={40}
          tickFormatter={formatVolume}
        />
        <Tooltip content={<VolumeTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
        <Bar dataKey="volume" radius={[3, 3, 0, 0]}>
          {data.map((entry, i) => (
            <Cell
              key={i}
              fill={color}
              fillOpacity={entry.volume === 0 ? 0.15 : 0.2 + (entry.volume / maxVol) * 0.8}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Exercise volume chart (per session) ──────────────────────────────────────

interface ExerciseVolumeChartProps {
  data: ExerciseDataPoint[];
  height?: number;
}

export function ExerciseVolumeChart({
  data,
  height = 200,
}: ExerciseVolumeChartProps) {
  const formatVolume = (v: number) =>
    v >= 1000 ? `${(v / 1000).toFixed(1)}t` : `${Math.round(v)}`;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
        barSize={18}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.04)"
          vertical={false}
        />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
          width={40}
          tickFormatter={formatVolume}
        />
        <Tooltip content={<VolumeTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
        <Bar dataKey="volumeLoad" name="Volume" fill="#f97316" fillOpacity={0.7} radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
