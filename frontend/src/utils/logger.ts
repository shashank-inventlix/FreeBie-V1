type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const CURRENT_LEVEL: LogLevel = __DEV__ ? "debug" : "warn";

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[CURRENT_LEVEL];
}

function formatMessage(level: LogLevel, message: string): string {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
}

export const logger = {
  debug(message: string, data?: unknown): void {
    if (shouldLog("debug")) {
      data !== undefined ? console.log(formatMessage("debug", message), data) : console.log(formatMessage("debug", message));
    }
  },

  info(message: string, data?: unknown): void {
    if (shouldLog("info")) {
      data !== undefined ? console.info(formatMessage("info", message), data) : console.info(formatMessage("info", message));
    }
  },

  warn(message: string, data?: unknown): void {
    if (shouldLog("warn")) {
      data !== undefined ? console.warn(formatMessage("warn", message), data) : console.warn(formatMessage("warn", message));
    }
  },

  error(message: string, data?: unknown): void {
    if (shouldLog("error")) {
      data !== undefined ? console.error(formatMessage("error", message), data) : console.error(formatMessage("error", message));
      // Future: Sentry.captureException integration point
    }
  },
};

export default logger;
