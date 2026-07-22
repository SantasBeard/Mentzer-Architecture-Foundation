"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const THEMES = [
  {
    value: "light",
    label: "Light",
    icon: Sun,
    desc: "Clean light interface for daytime use.",
    preview: {
      bg: "#ffffff",
      text: "#0a0a0f",
      card: "#f4f4f5",
      accent: "#f97316",
    },
  },
  {
    value: "dark",
    label: "Dark",
    icon: Moon,
    desc: "Easy on the eyes in low light.",
    preview: {
      bg: "#0a0a0f",
      text: "#f4f4f5",
      card: "#18181f",
      accent: "#f97316",
    },
  },
  {
    value: "system",
    label: "System",
    icon: Monitor,
    desc: "Matches your OS preference automatically.",
    preview: {
      bg: "#18181f",
      text: "#f4f4f5",
      card: "#27272a",
      accent: "#f97316",
    },
  },
] as const;

export function AppearanceSettings() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return (
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="h-32 animate-pulse rounded-lg bg-muted/40" />
      </section>
    );
  }

  return (
    <section
      id="appearance"
      className="rounded-xl border border-border bg-card p-6"
      aria-labelledby="appearance-heading"
    >
      <h3
        id="appearance-heading"
        className="mb-1 font-semibold text-foreground"
      >
        Appearance
      </h3>
      <p className="mb-6 text-sm text-muted-foreground">
        Choose your preferred colour theme.
      </p>

      <div
        className="grid grid-cols-3 gap-3"
        role="radiogroup"
        aria-label="Theme selection"
      >
        {THEMES.map(({ value, label, icon: Icon, desc, preview }) => {
          const isActive = theme === value;
          return (
            <button
              key={value}
              role="radio"
              aria-checked={isActive}
              aria-label={`${label} theme — ${desc}`}
              onClick={() => setTheme(value)}
              className={cn(
                "relative flex flex-col rounded-xl border-2 p-3 text-left transition-all hover:border-primary/40",
                isActive
                  ? "border-primary bg-primary/5"
                  : "border-border bg-muted/20",
              )}
            >
              {/* Mini preview */}
              <div
                className="mb-3 h-16 overflow-hidden rounded-lg"
                style={{ background: preview.bg }}
              >
                <div className="m-2 space-y-1.5">
                  <div
                    className="h-2 w-16 rounded-full"
                    style={{ background: preview.text, opacity: 0.6 }}
                  />
                  <div
                    className="h-8 rounded-md"
                    style={{ background: preview.card }}
                  >
                    <div
                      className="m-1.5 h-1.5 w-8 rounded-full"
                      style={{ background: preview.accent }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold text-foreground">
                  {label}
                </span>
                {isActive && (
                  <Check className="ml-auto h-3.5 w-3.5 text-primary" />
                )}
              </div>
              <p className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                {desc}
              </p>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Currently using:{" "}
        <span className="font-medium text-foreground capitalize">
          {resolvedTheme}
        </span>{" "}
        mode
      </p>
    </section>
  );
}
