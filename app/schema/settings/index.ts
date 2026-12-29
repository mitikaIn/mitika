import { type App, newApp } from "./app";
import { type Home, newHome } from "./home";

export interface Settings {
  app: App;
  home: Home;
}

export function newSettings(): Settings {
  return { app: newApp(), home: newHome() };
}

export * from "./app";
export * from "./home";
