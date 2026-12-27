import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { Linter } from "eslint";

const require = createRequire(import.meta.url);
const rule = require("../../../scripts/architecture-rule.cjs");
const linter = new Linter();
const config = [
  {
    files: ["**/*.js"],
    plugins: { arthana: { rules: { architecture: rule } } },
    rules: { "arthana/architecture": "error" as const },
  },
];
const verify = (source: string, filename: string) =>
  linter
    .verify(source, config, { filename })
    .filter((item) => item.ruleId === "arthana/architecture");

test("ESLint prevents absolute and relative domain boundary violations", () => {
  assert.equal(
    verify('import x from "@/features/quiz/data/x";', "src/features/quiz/domain/example.js").length,
    1
  );
  assert.equal(
    verify('export {x} from "../presentation/x";', "src/features/quiz/domain/example.js").length,
    1
  );
  assert.equal(
    verify('import x from "expo-sqlite";', "src/features/quiz/domain/example.js").length,
    1
  );
  assert.equal(
    verify('import x from "@core/utils/date";', "src/features/quiz/domain/example.js").length,
    0
  );
});
test("ESLint checks dynamic imports, require and shared UI in domain", () => {
  for (const statement of [
    'import("@/features/quiz/presentation/x");',
    'require("../data/x");',
    'import x from "@/shared/components/ui";',
    'import x from "@/shared/hooks/useResponsive";',
  ]) {
    assert.equal(verify(statement, "src/features/quiz/domain/example.js").length, 1);
  }
});
test("ESLint prevents datasource, presentation and shared dependency leaks", () => {
  assert.equal(
    verify('import x from "../../domain/x";', "src/features/quiz/data/datasources/example.js")
      .length,
    1
  );
  assert.equal(
    verify('import x from "../data/x";', "src/features/quiz/presentation/example.js").length,
    1
  );
  assert.equal(
    verify('import x from "@features/quiz/domain/x";', "src/shared/example.js").length,
    1
  );
  assert.equal(
    verify('import x from "@/core/di/quiz";', "src/features/quiz/presentation/example.js").length,
    0
  );
});
