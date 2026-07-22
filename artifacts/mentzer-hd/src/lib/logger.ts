/**
 * Structured Logger
 * ─────────────────
 * Lightweight structured logging that writes JSON lines in production
 * and human-readable output in development. No external dependencies.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  ts: string;
  level: LogLevel;
  ctx: string;
  msg: string;
  data?: Record<string, unknown>;
  err?: { message: string; stack?: string };
}

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const MIN_LEVEL: LogLevel =
  process.env.NODE_ENV === "production" ? "info" : "debug";

function write(entry: LogEntry) {
  if (LEVEL_RANK[entry.level] < LEVEL_RANK[MIN_LEVEL]) return;

  if (process.env.NODE_ENV === "production") {
    // JSON-lines for log aggregators (Datadog, Logtail, etc.)
    const line =
      process.env.NODE_ENV === "production"
        ? JSON.stringify(entry)
        : formatDev(entry);
    if (entry.level === "error") {
      console.error(line);
    } else if (entry.level === "warn") {
      console.warn(line);
    } else {
      console.log(line);
    }
  } else {
    console.log(formatDev(entry));
  }
}

function formatDev(e: LogEntry): string {
  const COLOR: Record<LogLevel, string> = {
    debug: "\x1b[36m",
    info: "\x1b[32m",
    warn: "\x1b[33m",
    error: "\x1b[31m",
  };
  const RESET = "\x1b[0m";
  const color = COLOR[e.level];
  const tag = `${color}[${e.level.toUpperCase().padEnd(5)}]${RESET}`;
  const ctx = `\x1b[90m[${e.ctx}]${RESET}`;
  let out = `${tag} ${ctx} ${e.msg}`;
  if (e.data) out += `\n${JSON.stringify(e.data, null, 2)}`;
  if (e.err) out += `\n  Error: ${e.err.message}`;
  return out;
}

type LogData = Record<string, unknown> | Error;

function normalise(data?: LogData) {
  if (!data) return {};
  if (data instanceof Error) {
    return { err: { message: data.message, stack: data.stack } };
  }
  return { data };
}

export function createLogger(context: string) {
  const base = (level: LogLevel, msg: string, data?: LogData) => {
    const { err, data: d } = normalise(data) as {
      err?: LogEntry["err"];
      data?: LogEntry["data"];
    };
    write({
      ts: new Date().toISOString(),
      level,
      ctx: context,
      msg,
      ...(d ? { data: d } : {}),
      ...(err ? { err } : {}),
    });
  };

  return {
    debug: (msg: string, data?: LogData) => base("debug", msg, data),
    info: (msg: string, data?: LogData) => base("info", msg, data),
    warn: (msg: string, data?: LogData) => base("warn", msg, data),
    error: (msg: string, data?: LogData) => base("error", msg, data),
  };
}

/** Default application-level logger */
export const logger = createLogger("app");
