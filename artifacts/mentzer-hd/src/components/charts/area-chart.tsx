"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { RecoveryDataPoint } from "@/types/intelligence";

// ─── Tooltip ──────────────────────────────────────────────────────────────────

function RecoveryTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div
            className="h-2 w-2 rounded-full"
            style={{ background: p.color }}
          />
          <span className="text-xs text-muted-foreground">{p.name}:</span>
          <span className="text-xs font-semibold text-foreground">
            {Math.round(p.value)}%
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Recovery / Readiness dual area chart ────────────────────────────────────

interface RecoveryAreaChartProps {
  data: RecoveryDataPoint[];
  height?: number;
  showReadiness?: boolean;
  showRecovery?: boolean;
  showFatigue?: boolean;
}

export default function RecoveryAreaChart({
  data,
  height = 240,
  showReadiness = true,
  showRecovery = true,
  showFatigue = false,
}: RecoveryAreaChartProps) {
  const id = "recovery-area";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart
        data={data}
        margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
      >
        <defs>
          <linearGradient id={`${id}-readiness`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`${id}-recovery`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`${id}-fatigue`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
          </linearGradient>
        </defs>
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
          interval={Math.floor(data.length / 6)}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
          width={36}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip content={<RecoveryTooltip />} />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, color: "#6b7280", paddingTop: 8 }}
        />
        {showRecovery && (
          <Area
            type="monotone"
            dataKey="recoveryScore"
            name="Recovery"
            stroke="#10b981"
            strokeWidth={2}
            fill={`url(#${id}-recovery)`}
            dot={false}
            activeDot={{ r: 4, fill: "#10b981", stroke: "#1a1a1a", strokeWidth: 2 }}
          />
        )}
        {showReadiness && (
          <Area
            type="monotone"
            dataKey="readinessScore"
            name="Readiness"
            stroke="#f59e0b"
            strokeWidth={2}
            fill={`url(#${id}-readiness)`}
            dot={false}
            activeDot={{ r: 4, fill: "#f59e0b", stroke: "#1a1a1a", strokeWidth: 2 }}
          />
        )}
        {showFatigue && (
          <Area
            type="monotone"
            dataKey="fatigueScore"
            name="Fatigue"
            stroke="#f43f5e"
            strokeWidth={2}
            fill={`url(#${id}-fatigue)`}
            dot={false}
            activeDot={{ r: 4, fill: "#f43f5e", stroke: "#1a1a1a", strokeWidth: 2 }}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}
