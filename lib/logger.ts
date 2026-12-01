type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const CURRENT_LOG_LEVEL: LogLevel = process.env.NODE_ENV === "production"
  ? "error"
  : "debug";

const logMessage = (level: LogLevel, message: string, ...args: unknown[]) => {
  if (LOG_LEVELS[level] < LOG_LEVELS[CURRENT_LOG_LEVEL]) {
    return;
  }

  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;

  switch (level) {
    case "error":
      console.error(prefix, message, ...args);
      break;
    case "warn":
      console.warn(prefix, message, ...args);
      break;
    case "info":
      console.info(prefix, message, ...args);
      break;
    default:
      console.log(prefix, message, ...args);
  }
};

export const logger = {
  debug: (message: string, ...args: unknown[]) => logMessage("debug", message, ...args),
  info: (message: string, ...args: unknown[]) => logMessage("info", message, ...args),
  warn: (message: string, ...args: unknown[]) => logMessage("warn", message, ...args),
  error: (message: string, ...args: unknown[]) => logMessage("error", message, ...args),
};

export default logger;
