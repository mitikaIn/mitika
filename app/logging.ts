import { ref } from "vue";

export enum Level {
  Debug = "debug",
  Info = "info",
  Warn = "warn",
  Error = "error",
}

export interface Log {
  level: Level;
  date: Date;
  component: string;
  message: string;
}

export type Handler = (level: Level, component: string, message: string) => void;

export type LogFn = (message: string) => void;

export interface Logger {
  f: (texts: TemplateStringsArray, ...args: any[]) => string;
  debug: LogFn;
  info: LogFn;
  warn: LogFn;
  error: LogFn;
}

let handler: Handler = defaultHandler;

export const logs = ref<Log[]>([]);

function defaultHandler(level: Level, component: string, message: string) {
  const text = `${component}: ${message}`;

  switch (level) {
    case Level.Debug:
      console.debug(text);
      break;
    case Level.Info:
      console.info(text);
      break;
    case Level.Warn:
      console.warn(text);
      break;
    case Level.Error:
      console.error(text);
      break;
    default:
      throw new Error(`unknown level ${level}`);
  }

  const date = new Date();
  logs.value.push({ level, date, component, message });

  const MAXIMUM_LOGS = 1024;
  if (logs.value.length > MAXIMUM_LOGS) logs.value.shift();
}

export function setHandler(newHandler: Handler) {
  handler = newHandler;
}

export function inject(level: Level, component: string, message: string) {
  handler(level, component, message);
}

function str(_key: string, value: any): any {
  if (value instanceof Set) return Array.from(value);
  return value;
}

function f(texts: TemplateStringsArray, ...args: any[]): string {
  const splits = [];

  for (let i = 0; i < args.length; i++) {
    splits.push(texts[i]);
    const arg = args[i];
    const formatted = JSON.stringify(arg, str, 2);
    splits.push(formatted);
  }
  splits.push(texts[texts.length - 1]);

  return splits.join("");
}

export function useLogger(component: string): Logger {
  return {
    f,
    debug: (message: string) => handler(Level.Debug, component, message),
    info: (message: string) => handler(Level.Info, component, message),
    warn: (message: string) => handler(Level.Warn, component, message),
    error: (message: string) => handler(Level.Error, component, message),
  };
}
