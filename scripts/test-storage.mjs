import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { openTestDatabase, setTestDatabaseDirectory } from "./test-support/sqlite.mjs";

const sourceRoot = new URL("../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "expo-sqlite") {
      return {
        url: new URL("./test-support/sqlite.mjs", import.meta.url).href,
        shortCircuit: true,
      };
    }
    if (specifier === "@core/logger/logger" || specifier === "@/core/logger/logger") {
      return {
        url: "data:text/javascript,export const log={info(){},error(){}}",
        shortCircuit: true,
      };
    }

    const aliases = { "@/": "", "@core/": "core/" };
    const alias = Object.keys(aliases).find((prefix) => specifier.startsWith(prefix));
    const base = alias
      ? new URL(aliases[alias] + specifier.slice(alias.length), sourceRoot)
      : context.parentURL?.startsWith(sourceRoot.href) && specifier.startsWith(".")
        ? new URL(specifier, context.parentURL)
        : null;
    if (base) {
      const path = fileURLToPath(base);
      for (const candidate of [`${path}.ts`, join(path, "index.ts"), path]) {
        if (existsSync(candidate)) return nextResolve(pathToFileURL(candidate).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const { migrateDatabase, DATABASE_SCHEMA_VERSION } =
  await import("../src/core/storage/migrations/index.ts");
const { getDatabase, withProfileTransaction } = await import("../src/core/storage/database.ts");
const {
  listAllCategoryPockets,
  listCategoryPockets,
  getCategoryPocket,
  createCategoryPocket,
  updateCategoryPocket,
} = await import("../src/features/dashboard/data/repositories/sqlite-pocket-repository.ts");
const { listCustomExpenseSubcategories, createCustomExpenseSubcategory } =
  await import("../src/features/transactions/data/repositories/sqlite-expense-subcategory-repository.ts");

const { DatabaseException } = await import("../src/core/errors/index.ts");
const { localProfileRepositoryImpl } =
  await import("../src/features/auth/data/repositories/local-profile-repository-impl.ts");
const {
  resumeGuest,
  getGuestProfile,
  clearLocalSession,
  getActiveProfile,
  getLinkedProfile,
  linkGoogleProfile,
  resumeGoogleProfile,
  getPendingLink,
} = localProfileRepositoryImpl;
const {
  budgetUseCases: { saveInitialSetup, loadBudgetAllocations },
} = await import("../src/core/di/finance.ts");
const { openFinanceState } =
  await import("../src/features/dashboard/data/repositories/sqlite-finance-repository.ts");
const { emptyFinanceState } =
  await import("../src/features/dashboard/domain/entities/finance-state.ts");

const LEGACY_SCHEMA = `
  CREATE TABLE category_pockets (
    id INTEGER PRIMARY KEY,
    category_id TEXT NOT NULL,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    funding_source TEXT,
    pocket_type TEXT,
    balance INTEGER CHECK (balance >= 0),
    icon_name TEXT
  );
  CREATE TABLE pocket_categories (
    pocket_id INTEGER NOT NULL REFERENCES category_pockets(id) ON DELETE CASCADE,
    category_id TEXT NOT NULL,
    PRIMARY KEY (pocket_id, category_id)
  );
  CREATE TABLE expense_subcategories (
    id INTEGER PRIMARY KEY,
    category_id TEXT NOT NULL,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    name_key TEXT NOT NULL,
    UNIQUE (category_id, name_key)
  );
  INSERT INTO category_pockets VALUES
    (7, 'essential-needs', 'Mig Pocket', 'Salary', 'bank', 123456, 'bank'),
    (8, 'saving-investing', 'Old Cash', NULL, NULL, NULL, NULL);
  INSERT INTO pocket_categories VALUES (7, 'lifestyle-wants'), (7, 'old-category');
  INSERT INTO expense_subcategories VALUES (12, 'essential-needs', 'Parkir', 'parkir');
`;

async function version(database) {
  return (await database.getFirstAsync("PRAGMA user_version")).user_version;
}

async function useMemoryDatabase(task) {
  const database = openTestDatabase();
  try {
    await database.execAsync("PRAGMA foreign_keys = ON");
    await task(database);
  } finally {
    await database.closeAsync();
  }
}

test("fresh install creates one UUID guest, categories and a versioned schema", async () => {
  await useMemoryDatabase(async (database) => {
    await migrateDatabase(database);
    const user = await database.getFirstAsync("SELECT * FROM users");
    assert.match(user.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    assert.equal(await database.getFirstAsync("SELECT user_id FROM local_session"), null);
    assert.equal(
      (await database.getFirstAsync("SELECT count(*) AS n FROM budget_categories")).n,
      3
    );
    assert.equal((await database.getFirstAsync("SELECT count(*) AS n FROM account_links")).n, 0);
    assert.equal(await version(database), DATABASE_SCHEMA_VERSION);
    await migrateDatabase(database);
    assert.equal((await database.getFirstAsync("SELECT count(*) AS n FROM users")).n, 1);
    assert.equal((await database.getFirstAsync("SELECT id FROM users")).id, user.id);
  });
});

test("legacy migration retains IDs, balances, optional fields and explicit memberships", async () => {
  await useMemoryDatabase(async (database) => {
    await database.execAsync(LEGACY_SCHEMA);
    await migrateDatabase(database);
    const owner = (await database.getFirstAsync("SELECT id FROM users")).id;
    const pockets = await database.getAllAsync("SELECT * FROM pockets ORDER BY id");
    assert.deepEqual(
      pockets.map((row) => [
        row.id,
        row.user_id,
        row.name,
        row.kind,
        row.funding_source,
        row.opening_balance_rp,
        row.icon_name,
      ]),
      [
        [7, owner, "Mig Pocket", "bank", "Salary", 123456, "bank"],
        [8, owner, "Old Cash", null, null, null, null],
      ]
    );
    const memberships = await database.getAllAsync(`
      SELECT pocket_id, category_key FROM pocket_categories AS membership
      JOIN budget_categories AS category ON category.user_id = membership.user_id AND category.id = membership.category_id
      ORDER BY pocket_id, category_key
    `);
    assert.deepEqual(
      memberships.map((row) => [row.pocket_id, row.category_key]),
      [
        [7, "lifestyle-wants"],
        [7, "old-category"],
        [8, "saving-investing"],
      ]
    );
    const subcategory = await database.getFirstAsync("SELECT * FROM expense_subcategories");
    assert.equal(subcategory.id, 12);
    assert.equal(subcategory.user_id, owner);
    assert.equal(subcategory.name, "Parkir");
    assert.equal(subcategory.name_key, "parkir");
    assert.deepEqual(await database.getAllAsync("PRAGMA foreign_key_check"), []);
    assert.equal(
      (
        await database.getFirstAsync(
          "SELECT count(*) AS n FROM sqlite_master WHERE name = 'category_pockets' OR name LIKE 'legacy_%'"
        )
      ).n,
      0
    );
    await database.runAsync("DELETE FROM pocket_categories WHERE pocket_id = ?", 8);
    await migrateDatabase(database);
    assert.equal(
      (await database.getFirstAsync("SELECT count(*) AS n FROM pocket_categories")).n,
      2
    );
    assert.equal((await database.getFirstAsync("SELECT id FROM users")).id, owner);
  });
});

test("older schema without optional fields or membership table migrates", async () => {
  await useMemoryDatabase(async (database) => {
    await database.execAsync(`
      CREATE TABLE category_pockets (id INTEGER PRIMARY KEY, category_id TEXT NOT NULL, name TEXT NOT NULL);
      INSERT INTO category_pockets VALUES (1, 'essential-needs', 'Old');
    `);
    await migrateDatabase(database);
    const pocket = await database.getFirstAsync("SELECT * FROM pockets");
    assert.equal(pocket.id, 1);
    assert.equal(pocket.opening_balance_rp, null);
    assert.equal(
      (await database.getFirstAsync("SELECT pocket_id FROM pocket_categories")).pocket_id,
      1
    );
  });
});

test("orphaned legacy rows fail migration and roll back the original schema and version", async () => {
  await useMemoryDatabase(async (database) => {
    await database.execAsync(LEGACY_SCHEMA);
    await database.execAsync("PRAGMA foreign_keys = OFF");
    await database.runAsync("INSERT INTO pocket_categories VALUES (?, ?)", 99, "essential-needs");
    await database.execAsync("PRAGMA foreign_keys = ON");
    await assert.rejects(migrateDatabase(database), /FOREIGN KEY/);
    assert.equal(await version(database), 0);
    assert.equal((await database.getFirstAsync("SELECT count(*) AS n FROM category_pockets")).n, 2);
    assert.equal(
      (await database.getFirstAsync("SELECT count(*) AS n FROM pocket_categories")).n,
      3
    );
    assert.equal(
      (await database.getFirstAsync("SELECT count(*) AS n FROM sqlite_master WHERE name = 'users'"))
        .n,
      0
    );
  });
});

test("newer schema is rejected and left unchanged", async () => {
  await useMemoryDatabase(async (database) => {
    await database.execAsync("PRAGMA user_version = 99");
    await assert.rejects(migrateDatabase(database), /Unsupported database schema version/);
    assert.equal(await version(database), 99);
  });
});

const directory = await mkdtemp(join(tmpdir(), "arthana-storage-test-"));
setTestDatabaseDirectory(directory);
after(async () => {
  await (await getDatabase()).closeAsync();
  await rm(directory, { recursive: true, force: true });
});

test("repositories isolate two profiles, including lookup and update by ID, and enforce foreign keys", async () => {
  const database = await getDatabase();
  const a = (await resumeGuest("Guest")).id;
  const b = "11111111-1111-4111-8111-111111111111";
  const draft = {
    name: "Owned pocket",
    type: "bank",
    balance: 10000,
    categoryIds: ["essential-needs", "lifestyle-wants"],
    iconName: "bank",
    iconColor: "orange",
  };
  const aPocket = await createCategoryPocket(draft);
  const aSubcategory = await createCustomExpenseSubcategory("essential-needs", "Parkir");
  assert.ok(aSubcategory);
  assert.equal(await createCustomExpenseSubcategory("essential-needs", " PARKIR "), null);
  assert.equal((await listAllCategoryPockets())[0].iconColor, "orange");
  assert.deepEqual(
    new Set((await listCategoryPockets("essential-needs"))[0].categoryIds),
    new Set(draft.categoryIds)
  );

  await database.runAsync("INSERT INTO users (id) VALUES (?)", b);
  await database.runAsync(
    `INSERT INTO budget_categories (id, user_id, category_key, name, kind)
     SELECT ? || ':' || category_key, ?, category_key, name, kind
     FROM budget_categories WHERE user_id = ?`,
    b,
    b,
    a
  );
  await database.runAsync("UPDATE local_session SET user_id = ? WHERE id = 1", b);

  assert.deepEqual(await listAllCategoryPockets(), []);
  assert.deepEqual(await listCategoryPockets("essential-needs"), []);
  assert.deepEqual(await listCustomExpenseSubcategories(), []);
  assert.equal(await getCategoryPocket(aPocket), null);
  await assert.rejects(
    updateCategoryPocket(aPocket, { name: "Cross-profile edit" }),
    /unavailable/
  );

  const bPocket = await createCategoryPocket(draft);
  assert.notEqual(aPocket, bPocket);
  assert.ok(await createCustomExpenseSubcategory("essential-needs", "Parkir"));
  assert.equal((await listCustomExpenseSubcategories()).length, 1);
  assert.equal((await listAllCategoryPockets()).length, 1);
  await assert.rejects(
    createCategoryPocket({ ...draft, categoryIds: [`${a}:essential-needs`] }),
    /unavailable/
  );
  await assert.rejects(
    updateCategoryPocket(bPocket, { name: "Should roll back", categoryIds: ["missing"] }),
    /unavailable/
  );
  assert.equal((await getCategoryPocket(bPocket)).name, draft.name);

  await assert.rejects(
    withProfileTransaction(async ({ database: writer, userId }) => {
      assert.equal((await writer.getFirstAsync("PRAGMA foreign_keys")).foreign_keys, 1);
      await writer.runAsync(
        "INSERT INTO pocket_categories (user_id, pocket_id, category_id) VALUES (?, ?, ?)",
        userId,
        aPocket.slice(7),
        `${b}:essential-needs`
      );
    }),
    /FOREIGN KEY/
  );
  await assert.rejects(
    withProfileTransaction(async ({ database: writer, userId }) => {
      await writer.runAsync(
        "INSERT INTO expense_subcategories (user_id, category_id, name, name_key) VALUES (?, ?, ?, ?)",
        userId,
        `${a}:essential-needs`,
        "Invalid",
        "invalid"
      );
    }),
    /FOREIGN KEY/
  );

  await updateCategoryPocket(bPocket, {
    name: "B updated",
    balance: 50,
    categoryIds: ["lifestyle-wants"],
    iconColor: "blue",
  });
  assert.equal((await getCategoryPocket(bPocket)).name, "B updated");
  assert.equal((await getCategoryPocket(bPocket)).balance, 50);
  assert.equal((await listCategoryPockets("essential-needs")).length, 0);
  assert.equal((await listCategoryPockets("lifestyle-wants")).length, 1);
  await database.runAsync("UPDATE local_session SET user_id = ? WHERE id = 1", a);
  assert.equal((await getCategoryPocket(aPocket)).name, draft.name);
  assert.deepEqual(await listCustomExpenseSubcategories(), [aSubcategory]);
  assert.equal(await getCategoryPocket(bPocket), null);
  await database.runAsync(
    "INSERT INTO account_links (user_id, firebase_uid) VALUES (?, ?)",
    a,
    "firebase-a"
  );
  await assert.rejects(
    database.runAsync(
      "INSERT INTO account_links (user_id, firebase_uid) VALUES (?, ?)",
      b,
      "firebase-a"
    ),
    /UNIQUE/
  );
  await assert.rejects(
    database.runAsync(
      "INSERT INTO account_links (user_id, firebase_uid) VALUES (?, ?)",
      a,
      "firebase-b"
    ),
    /UNIQUE/
  );
  assert.deepEqual(await database.getAllAsync("PRAGMA foreign_key_check"), []);
});

test("overlapping writes produce separate pockets and one normalized subcategory", async () => {
  const categoryIds = ["essential-needs"];
  const pocketNames = ["Owner's cash", "Second pocket"];
  const ids = await Promise.all(
    pocketNames.map((name) =>
      createCategoryPocket({ name, type: "cash", balance: 1000, categoryIds, iconName: "cash" })
    )
  );
  assert.equal(new Set(ids).size, 2);
  assert.equal((await getCategoryPocket(ids[0])).name, pocketNames[0]);
  assert.equal((await getCategoryPocket(ids[1])).name, pocketNames[1]);
  const results = await Promise.all([
    createCustomExpenseSubcategory("essential-needs", "Concurrent expense"),
    createCustomExpenseSubcategory("essential-needs", "CONCURRENT EXPENSE"),
  ]);
  assert.equal(results.filter(Boolean).length, 1);
});

test("guest session survives reopen; onboarding saves one period, adjusted limits and cash", async () => {
  await clearLocalSession();
  const guest = await resumeGuest("Nurdin");
  assert.equal(guest.firebaseUid, null);
  assert.equal(guest.displayName, "Nurdin");
  const originalId = guest.id;
  await clearLocalSession();
  assert.equal(await getActiveProfile(), null);
  assert.equal((await getGuestProfile()).displayName, "Nurdin");
  assert.equal(await getActiveProfile(), null);
  const resumed = await resumeGuest("Nurdin Alawiyah");
  assert.equal(resumed.id, originalId);
  assert.equal(resumed.displayName, "Nurdin Alawiyah");
  await assert.rejects(saveInitialSetup("rule_50_30_20", 100, [60, 20, 10], 10), /Invalid budget/);
  assert.equal((await getActiveProfile()).onboarded, false);
  await saveInitialSetup("rule_50_30_20", 100000, [50000, 30000, 20000], 75000);
  await saveInitialSetup("rule_50_30_20", 100000, [50000, 30000, 20000], 75000);
  assert.equal((await getActiveProfile()).onboarded, true);
  assert.deepEqual(await loadBudgetAllocations(), {
    "essential-needs": 50000,
    "lifestyle-wants": 30000,
    "saving-investing": 20000,
  });
  const cash = (await listAllCategoryPockets()).filter((pocket) => pocket.type === "cash");
  assert.equal(cash.length, 1);
  assert.equal(cash[0].balance, 75000);
  await saveInitialSetup("fire_mode", 100000, [70000, 20000, 10000], 75000);
  assert.deepEqual(await loadBudgetAllocations(), {
    "essential-needs": 20000,
    "lifestyle-wants": 10000,
    "saving-investing": 70000,
  });
  await saveInitialSetup("sinking_fund", 100000, [40000, 35000, 25000], 75000);
  assert.deepEqual(await loadBudgetAllocations(), {
    "essential-needs": 40000,
    "lifestyle-wants": 25000,
    "saving-investing": 35000,
  });
  await saveInitialSetup("rule_50_30_20", 100000, [50000, 30000, 20000], 75000);
});

test("financial snapshots and account links remain isolated across logout and a second login", async () => {
  const guest = await getActiveProfile();
  const finance = await openFinanceState(guest.id);
  const snapshot = {
    ...emptyFinanceState(),
    transactions: [
      {
        id: "recorded-1",
        type: "income",
        amount: 1000,
        title: "Guest income",
        pocketId: (await listAllCategoryPockets())[0].id,
        date: "2026-12-17",
      },
    ],
    goals: [
      { id: "goal-1", name: "Guest goal", targetAmount: 10000, icon: "wallet", contributions: [] },
    ],
    transactionSequence: 2,
    goalSequence: 2,
  };
  finance.save(snapshot);
  assert.deepEqual((await openFinanceState(guest.id)).state, snapshot);
  const database = await getDatabase();
  await database.execAsync(`
    CREATE TRIGGER test_profile_write_failure BEFORE UPDATE OF active_method_id ON users
    BEGIN SELECT RAISE(ABORT, 'Simulated SQLite write failure'); END;
  `);
  try {
    await assert.rejects(
      localProfileRepositoryImpl.setActiveMethod(guest.methodId),
      (error) =>
        error instanceof DatabaseException &&
        error.code === "profile-database-failed" &&
        error.cause instanceof Error
    );
  } finally {
    await database.execAsync("DROP TRIGGER test_profile_write_failure");
  }
  await database.execAsync(`
    CREATE TRIGGER test_link_write_failure BEFORE UPDATE OF display_name ON users
    BEGIN SELECT RAISE(ABORT, 'Simulated SQLite link failure'); END;
  `);
  try {
    await assert.rejects(linkGoogleProfile("firebase-new", "Guest linked", guest.id), {
      kind: "database",
      code: "profile-database-failed",
    });
    assert.equal(await getLinkedProfile("firebase-new"), null);
    assert.equal((await getActiveProfile()).firebaseUid, null);
  } finally {
    await database.execAsync("DROP TRIGGER test_link_write_failure");
  }
  const linked = await linkGoogleProfile("firebase-new", "Guest linked", guest.id);
  assert.deepEqual(await getLinkedProfile("firebase-new"), linked);
  await assert.rejects(linkGoogleProfile("firebase-new", "Duplicate"), {
    name: "ConflictException",
    code: "account-mapping-conflict",
  });
  await assert.rejects(linkGoogleProfile("firebase-other", "Overwrite", guest.id), {
    name: "ConflictException",
    code: "profile-already-linked",
  });
  assert.equal(linked.id, guest.id);
  assert.equal(linked.onboarded, true);
  assert.equal(await getPendingLink("firebase-new"), null);
  assert.deepEqual((await openFinanceState(guest.id)).state, snapshot);
  await clearLocalSession();
  const other = await resumeGuest("Other guest");
  assert.notEqual(other.id, guest.id);
  assert.equal(other.displayName, "Other guest");
  assert.equal((await getLinkedProfile("firebase-new")).displayName, "Guest linked");
  assert.deepEqual((await openFinanceState(other.id)).state, emptyFinanceState());
  assert.throws(() => finance.save(snapshot), /Profile changed/);
  await assert.rejects(resumeGoogleProfile("firebase-other", other.id, "Conflict"), {
    name: "ConflictException",
    code: "profile-ownership-conflict",
  });
  await assert.rejects(resumeGoogleProfile("firebase-new", other.id, "Conflict"), {
    name: "ConflictException",
    code: "account-mapping-conflict",
  });
  await clearLocalSession();
  const direct = await linkGoogleProfile("firebase-direct", "Direct Google");
  assert.notEqual(direct.id, guest.id);
  assert.notEqual(direct.id, other.id);
  assert.equal(direct.onboarded, false);
  await clearLocalSession();
  const again = await resumeGoogleProfile("firebase-new", guest.id, "Guest linked");
  assert.equal(again.id, guest.id);
  assert.deepEqual((await openFinanceState(guest.id)).state, snapshot);
});

test("legacy pending links remain recoverable exclusively by their original UID", async () => {
  await clearLocalSession();
  const guest = await resumeGuest("Guest");
  const database = await getDatabase();
  await database.runAsync(
    "INSERT INTO pending_account_links (user_id,firebase_uid) VALUES (?,?)",
    guest.id,
    "firebase-legacy"
  );
  await assert.rejects(linkGoogleProfile("firebase-other", "Other", guest.id), {
    name: "ConflictException",
    code: "profile-link-pending",
  });
  await assert.rejects(resumeGoogleProfile("firebase-other", guest.id, "Other"), {
    name: "ConflictException",
    code: "profile-ownership-conflict",
  });
  const candidate = await getGuestProfile();
  assert.notEqual(candidate?.id, guest.id);
  const other = await resumeGuest("Guest");
  assert.notEqual(other.id, guest.id);
  assert.equal((await getPendingLink("firebase-legacy")).userId, guest.id);
  const recovered = await resumeGoogleProfile("firebase-legacy", guest.id, "Legacy recovered");
  assert.equal(recovered.id, guest.id);
  assert.equal(recovered.firebaseUid, "firebase-legacy");
  assert.equal(await getPendingLink("firebase-legacy"), null);
});

test("finance use cases can record, reverse and validate transactions and goals without UI or SQLite", async () => {
  const { createFinanceActions } =
    await import("../src/features/dashboard/domain/usecases/finance-actions.ts");
  const cash = { id: "cash-test", name: "Cash", balance: 100000, spent: 0, allocated: 0 };
  const bank = { id: "bank-test", name: "Bank", balance: 0, spent: 0, allocated: 0 };
  let workspace = {
    ...emptyFinanceState(),
    pockets: { [cash.id]: cash, [bank.id]: bank },
    categoryAllocations: {},
  };
  const operations = createFinanceActions(
    (update) => {
      const patch = update(workspace);
      if (patch === workspace) return false;
      workspace = { ...workspace, ...patch };
      return true;
    },
    () => ({})
  );
  const draft = { title: "Move money", amount: 20000, date: "2026-12-17", timeLabel: "09:00" };
  assert.equal(operations.recordTransfer({ ...draft, amount: 200000 }, cash, bank), false);
  assert.equal(operations.recordTransfer(draft, cash, bank), true);
  assert.equal(workspace.edits[cash.id].balance, 80000);
  assert.equal(workspace.edits[bank.id].balance, 20000);
  assert.equal(operations.deleteTransaction(workspace.transactions[0].id), true);
  assert.equal(workspace.edits[cash.id].balance, 100000);
  assert.equal(workspace.edits[bank.id].balance, 0);
  assert.equal(
    operations.createGoal({
      name: "Test goal",
      icon: "goalsOutline",
      targetAmount: 50000,
      deadline: null,
    }),
    true
  );
  const id = workspace.goals[0].id;
  assert.equal(operations.recordContribution(id, { amount: 10000, date: draft.date }, cash), true);
  assert.equal(workspace.goals[0].contributions[0].amount, 10000);
  assert.equal(operations.removeGoal(id), true);
  assert.equal(workspace.goals.length, 0);
});
