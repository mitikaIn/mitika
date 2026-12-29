import { type Database } from "./database";
import { Sqlite } from "./sqlite";

let database: Database;

export function useDatabase(): Database {
  if (database) return database;

  database = new Sqlite();

  return database;
}

export { type Database };
