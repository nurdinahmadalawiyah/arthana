import type { SQLiteDatabase } from "expo-sqlite";

export async function migrateFinanceLedger(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    ALTER TABLE users ADD COLUMN transaction_sequence INTEGER NOT NULL DEFAULT 1 CHECK (transaction_sequence > 0);
    ALTER TABLE users ADD COLUMN goal_sequence INTEGER NOT NULL DEFAULT 1 CHECK (goal_sequence > 0);
    ALTER TABLE pockets ADD COLUMN balance_rp INTEGER;
    ALTER TABLE pockets ADD COLUMN reserved_savings_rp INTEGER NOT NULL DEFAULT 0 CHECK (reserved_savings_rp >= 0);
    UPDATE pockets SET balance_rp=opening_balance_rp;

    CREATE TABLE transactions (
      user_id TEXT NOT NULL REFERENCES users(id),
      id TEXT NOT NULL,
      position INTEGER NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('income','expense','transfer')),
      title TEXT NOT NULL,
      note TEXT,
      amount_rp INTEGER NOT NULL CHECK (amount_rp > 0),
      pocket_id INTEGER NOT NULL,
      pocket_label TEXT NOT NULL,
      destination_pocket_id INTEGER,
      destination_pocket_label TEXT,
      category_key TEXT,
      subcategory_key TEXT,
      occurred_on TEXT NOT NULL,
      time_label TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      is_impulsive INTEGER NOT NULL CHECK (is_impulsive IN (0,1)),
      PRIMARY KEY (user_id,id),
      FOREIGN KEY (user_id,pocket_id) REFERENCES pockets(user_id,id),
      FOREIGN KEY (user_id,destination_pocket_id) REFERENCES pockets(user_id,id),
      FOREIGN KEY (user_id,category_key) REFERENCES budget_categories(user_id,category_key),
      CHECK ((type='transfer' AND destination_pocket_id IS NOT NULL AND destination_pocket_label IS NOT NULL AND pocket_id<>destination_pocket_id) OR
             (type<>'transfer' AND destination_pocket_id IS NULL AND destination_pocket_label IS NULL))
    );
    CREATE INDEX transactions_owner_date ON transactions(user_id,occurred_on);
    CREATE TABLE transaction_adjustments (
      user_id TEXT NOT NULL,
      transaction_id TEXT NOT NULL,
      pocket_id INTEGER NOT NULL,
      balance_delta_rp INTEGER NOT NULL,
      savings_delta_rp INTEGER NOT NULL,
      balance_was_unknown INTEGER NOT NULL CHECK (balance_was_unknown IN (0,1)),
      PRIMARY KEY (user_id,transaction_id,pocket_id),
      FOREIGN KEY (user_id,transaction_id) REFERENCES transactions(user_id,id) ON DELETE CASCADE,
      FOREIGN KEY (user_id,pocket_id) REFERENCES pockets(user_id,id)
    );
    CREATE TABLE goals (
      user_id TEXT NOT NULL REFERENCES users(id),
      id TEXT NOT NULL,
      position INTEGER NOT NULL,
      name TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      target_rp INTEGER NOT NULL CHECK (target_rp > 0),
      deadline TEXT,
      PRIMARY KEY (user_id,id)
    );
    CREATE TABLE goal_contributions (
      user_id TEXT NOT NULL,
      goal_id TEXT NOT NULL,
      id TEXT NOT NULL,
      position INTEGER NOT NULL,
      amount_rp INTEGER NOT NULL CHECK (amount_rp > 0),
      occurred_on TEXT NOT NULL,
      pocket_id INTEGER,
      pocket_label TEXT,
      time_label TEXT,
      note TEXT,
      PRIMARY KEY (user_id,goal_id,id),
      FOREIGN KEY (user_id,goal_id) REFERENCES goals(user_id,id) ON DELETE CASCADE,
      FOREIGN KEY (user_id,pocket_id) REFERENCES pockets(user_id,id),
      CHECK ((pocket_id IS NULL) = (pocket_label IS NULL))
    );
    CREATE TABLE goal_fund_movements (
      user_id TEXT NOT NULL,
      goal_id TEXT NOT NULL,
      id TEXT NOT NULL,
      position INTEGER NOT NULL,
      amount_rp INTEGER NOT NULL CHECK (amount_rp > 0),
      occurred_on TEXT NOT NULL,
      from_pocket_id INTEGER NOT NULL,
      to_pocket_id INTEGER,
      PRIMARY KEY (user_id,goal_id,id),
      FOREIGN KEY (user_id,goal_id) REFERENCES goals(user_id,id) ON DELETE CASCADE,
      FOREIGN KEY (user_id,from_pocket_id) REFERENCES pockets(user_id,id),
      FOREIGN KEY (user_id,to_pocket_id) REFERENCES pockets(user_id,id)
    );
  `);

  // Reject malformed snapshots rather than silently dropping data.
  const invalid = await database.getFirstAsync(`
    SELECT 1 FROM profile_finance
    WHERE coalesce(json_type(payload,'$.transactions'),'')<>'array'
       OR coalesce(json_type(payload,'$.goals'),'')<>'array'
       OR coalesce(json_type(payload,'$.edits'),'')<>'object'
       OR coalesce(json_type(payload,'$.transactionAdjustments'),'')<>'object'
  `);
  if (invalid) throw new Error("Invalid legacy finance snapshot.");

  await database.execAsync(`
    CREATE TEMP TABLE finance_pocket_edits AS
      SELECT f.user_id,p.id AS pocket_id,e.value AS patch
      FROM profile_finance f, json_each(f.payload,'$.edits') e
      LEFT JOIN pockets p ON p.user_id=f.user_id AND 'custom-'||p.id=e.key;
  `);
  if (await database.getFirstAsync("SELECT 1 FROM finance_pocket_edits WHERE pocket_id IS NULL"))
    throw new Error("Legacy finance snapshot references a missing pocket.");

  await database.execAsync(`
    UPDATE pockets AS p SET
      name=CASE WHEN json_type(e.patch,'$.name') IS NOT NULL THEN json_extract(e.patch,'$.name') ELSE p.name END,
      kind=CASE WHEN json_type(e.patch,'$.type') IS NOT NULL THEN json_extract(e.patch,'$.type') ELSE p.kind END,
      balance_rp=CASE WHEN json_type(e.patch,'$.balance') IS NOT NULL THEN json_extract(e.patch,'$.balance') ELSE p.balance_rp END,
      reserved_savings_rp=coalesce(json_extract(e.patch,'$.reservedSavings'),p.reserved_savings_rp),
      icon_name=CASE WHEN json_type(e.patch,'$.iconName') IS NOT NULL THEN json_extract(e.patch,'$.iconName') ELSE p.icon_name END,
      icon_color=CASE WHEN json_type(e.patch,'$.iconColor') IS NOT NULL THEN json_extract(e.patch,'$.iconColor') ELSE p.icon_color END
      FROM finance_pocket_edits e WHERE p.user_id=e.user_id AND p.id=e.pocket_id;

    DELETE FROM pocket_categories WHERE EXISTS (
      SELECT 1 FROM finance_pocket_edits e WHERE e.user_id=pocket_categories.user_id
        AND e.pocket_id=pocket_categories.pocket_id AND json_type(e.patch,'$.categoryIds')='array'
    );
    INSERT INTO pocket_categories(user_id,pocket_id,category_id)
      SELECT e.user_id,e.pocket_id,(SELECT id FROM budget_categories c WHERE c.user_id=e.user_id AND c.category_key=k.value)
      FROM finance_pocket_edits e,json_each(e.patch,'$.categoryIds') k;
    DROP TABLE finance_pocket_edits;

    UPDATE users SET
      transaction_sequence=coalesce((SELECT json_extract(payload,'$.transactionSequence') FROM profile_finance WHERE user_id=users.id),1),
      goal_sequence=coalesce((SELECT json_extract(payload,'$.goalSequence') FROM profile_finance WHERE user_id=users.id),1);

    INSERT INTO transactions
      SELECT f.user_id,t.value->>'$.id',t.key,t.value->>'$.type',t.value->>'$.title',t.value->>'$.note',
        t.value->>'$.amount', (SELECT id FROM pockets WHERE user_id=f.user_id AND 'custom-'||id=t.value->>'$.pocketId'),
        t.value->>'$.pocketLabel',CASE WHEN t.value->>'$.destinationPocketId' IS NULL THEN NULL ELSE
          coalesce((SELECT id FROM pockets WHERE user_id=f.user_id AND 'custom-'||id=t.value->>'$.destinationPocketId'),-1) END,
        t.value->>'$.destinationPocketLabel',t.value->>'$.categoryId',t.value->>'$.subcategoryId',
        t.value->>'$.date',t.value->>'$.timeLabel',t.value->>'$.iconName',coalesce(t.value->>'$.isImpulsive',0)
      FROM profile_finance f,json_each(f.payload,'$.transactions') t;

    INSERT INTO transaction_adjustments
      SELECT f.user_id,t.key,(SELECT id FROM pockets WHERE user_id=f.user_id AND 'custom-'||id=p.key),
        p.value->>'$.balance',p.value->>'$.savings',coalesce(p.value->>'$.balanceWasUnknown',0)
      FROM profile_finance f,json_each(f.payload,'$.transactionAdjustments') t,json_each(t.value) p;

    INSERT INTO goals
      SELECT f.user_id,g.value->>'$.id',g.key,g.value->>'$.name',g.value->>'$.icon',g.value->>'$.targetAmount',g.value->>'$.deadline'
      FROM profile_finance f,json_each(f.payload,'$.goals') g;

    INSERT INTO goal_contributions
      SELECT f.user_id,g.value->>'$.id',c.value->>'$.id',c.key,c.value->>'$.amount',c.value->>'$.date',
        CASE WHEN c.value->>'$.pocket.id' IS NULL THEN NULL ELSE
          coalesce((SELECT id FROM pockets WHERE user_id=f.user_id AND 'custom-'||id=c.value->>'$.pocket.id'),-1) END,
        c.value->>'$.pocket.name',c.value->>'$.timeLabel',c.value->>'$.note'
      FROM profile_finance f,json_each(f.payload,'$.goals') g,json_each(g.value,'$.contributions') c;

    INSERT INTO goal_fund_movements
      SELECT f.user_id,g.value->>'$.id',m.value->>'$.id',m.key,m.value->>'$.amount',m.value->>'$.date',
        (SELECT id FROM pockets WHERE user_id=f.user_id AND 'custom-'||id=m.value->>'$.fromPocketId'),
        CASE WHEN m.value->>'$.toPocketId' IS NULL THEN NULL ELSE
          coalesce((SELECT id FROM pockets WHERE user_id=f.user_id AND 'custom-'||id=m.value->>'$.toPocketId'),-1) END
      FROM profile_finance f,json_each(f.payload,'$.goals') g,json_each(g.value,'$.movements') m;
  `);

  const counts = await database.getFirstAsync<{ valid: number }>(`
    SELECT (SELECT count(*) FROM transactions)=(SELECT count(*) FROM profile_finance f,json_each(f.payload,'$.transactions'))
      AND (SELECT count(*) FROM goals)=(SELECT count(*) FROM profile_finance f,json_each(f.payload,'$.goals'))
      AND (SELECT count(*) FROM transaction_adjustments)=(SELECT count(*) FROM profile_finance f,json_each(f.payload,'$.transactionAdjustments') t,json_each(t.value))
      AND (SELECT count(*) FROM goal_contributions)=(SELECT count(*) FROM profile_finance f,json_each(f.payload,'$.goals') g,json_each(g.value,'$.contributions'))
      AND (SELECT count(*) FROM goal_fund_movements)=(SELECT count(*) FROM profile_finance f,json_each(f.payload,'$.goals') g,json_each(g.value,'$.movements')) AS valid
  `);
  if (counts?.valid !== 1) throw new Error("Finance migration did not preserve all records.");
  await database.execAsync("DROP TABLE profile_finance");
}
