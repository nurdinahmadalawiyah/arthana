import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

let databaseDirectory;

export function setTestDatabaseDirectory(directory) {
  databaseDirectory = directory;
}

export function openTestDatabase(filename = ":memory:") {
  const connection = new DatabaseSync(filename, { enableForeignKeyConstraints: false });
  return {
    async execAsync(sql) {
      connection.exec(sql);
    },
    async getFirstAsync(sql, ...parameters) {
      const row = connection.prepare(sql).get(...parameters);
      return row ? { ...row } : null;
    },
    async getAllAsync(sql, ...parameters) {
      return connection
        .prepare(sql)
        .all(...parameters)
        .map((row) => ({ ...row }));
    },
    async runAsync(sql, ...parameters) {
      const { lastInsertRowid, changes } = connection.prepare(sql).run(...parameters);
      return { lastInsertRowId: Number(lastInsertRowid), changes: Number(changes) };
    },
    runSync(sql, ...parameters) {
      const { lastInsertRowid, changes } = connection.prepare(sql).run(...parameters);
      return { lastInsertRowId: Number(lastInsertRowid), changes: Number(changes) };
    },
    withTransactionSync(task) {
      connection.exec("BEGIN");
      try {
        task();
        connection.exec("COMMIT");
      } catch (error) {
        connection.exec("ROLLBACK");
        throw error;
      }
    },
    async closeAsync() {
      connection.close();
    },
  };
}

export async function openDatabaseAsync(name) {
  if (!databaseDirectory) throw new Error("Test database directory is required.");
  return openTestDatabase(join(databaseDirectory, name));
}
