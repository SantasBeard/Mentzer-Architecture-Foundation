"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Dot,
} from "recharts";
import type { ExerciseDataPoint } from "@/types/intelligence";

// ─── Custom tooltip ───────────────────────────────────────────────────────────

interface TooltipPayload {
  value: number;
  name: string;
  color: string;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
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
            {Number(p.value).toFixed(1)} kg
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── PR dot ───────────────────────────────────────────────────────────────────

function PRDot(props: {
  cx?: number;
  cy?: number;
  payload?: ExerciseDataPoint;
}) {
  const { cx, cy, payload } = props;
  if (!payload?.isPR || cx === undefined || cy === undefined) return null;
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={6}
        fill="#f59e0b"
        stroke="#1a1a1a"
        strokeWidth={2}
      />
      <text
        x={cx}
        y={cy - 12}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        fill="#f59e0b"
      >
        PR
      </text>
    </g>
  );
}

// ─── Weight Progression Chart ─────────────────────────────────────────────────

interface WeightChartProps {
  data: ExerciseDataPoint[];
  height?: number;
  allTimePR?: number | null;
  showGrid?: boolean;
  mini?: boolean;
}

export default function WeightChart({
  data,
  height = 280,
  allTimePR,
  showGrid = true,
  mini = false,
}: WeightChartProps) {
  const hasRirAdj = data.some((d) => d.rirAdjustedE1rm !== null);
  const values = data
    .map((d) => d.rirAdjustedE1rm ?? d.e1rm)
    .filter((v): v is number => v !== null);
  const minY = values.length > 0 ? Math.floor(Math.min(...values) * 0.9) : 0;
  const maxY =
    values.length > 0 ? Math.ceil(Math.max(...values) * 1.05) : 100;

  if (mini) {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
          <Line
            type="monotone"
            dataKey="rirAdjustedE1rm"
            stroke="#f97316"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart
        data={data}
        margin={{ top: 16, right: 16, left: 0, bottom: 4 }}
      >
        {showGrid && (
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.04)"
            vertical={false}
          />
        )}
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          domain={[minY, maxY]}
          tick={{ fontSize: 11, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
          width={44}
          tickFormatter={(v) => `${v}`}
        />
        <Tooltip content={<CustomTooltip />} />
        {allTimePR && (
          <ReferenceLine
            y={allTimePR}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            strokeWidth={1.5}
            label={{
              value: `PR ${allTimePR.toFixed(1)} kg`,
              position: "insideTopRight",
              fontSize: 10,
              fill: "#f59e0b",
            }}
          />
        )}
        {/* Raw e1RM (lighter) */}
        {data.some((d) => d.e1rm !== null) && (
          <Line
            type="monotone"
            dataKey="e1rm"
            name="Epley e1RM"
            stroke="#f97316"
            strokeWidth={1.5}
            strokeOpacity={0.3}
            dot={false}
            connectNulls
          />
        )}
        {/* RIR-adjusted (primary) */}
        {hasRirAdj && (
          <Line
            type="monotone"
            dataKey="rirAdjustedE1rm"
            name="RIR-adj. e1RM"
            stroke="#f97316"
            strokeWidth={2.5}
            dot={(props) => <PRDot {...props} />}
            activeDot={{ r: 5, fill: "#f97316", stroke: "#1a1a1a", strokeWidth: 2 }}
            connectNulls
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
