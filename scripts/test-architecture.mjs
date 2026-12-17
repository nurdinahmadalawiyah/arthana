import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const src = join(root, "src");
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = join(dir, entry.name);
    return entry.isDirectory() ? files(file) : /\.tsx?$/.test(file) ? [file] : [];
  });
}

function targetPath(file, specifier) {
  if (specifier.startsWith(".")) return relative(src, resolve(dirname(file), specifier));
  if (specifier.startsWith("@/")) return specifier.slice(2);
  for (const alias of ["core", "features", "shared"]) {
    if (specifier.startsWith(`@${alias}/`)) return specifier.slice(1);
  }
  return null;
}

test("feature layers preserve the dependency rule", () => {
  const violations = [];
  for (const file of files(join(src, "features"))) {
    const sourcePath = relative(src, file);
    const layer = sourcePath.split("/")[2];
    const imports = ts.preProcessFile(readFileSync(file, "utf8"), true, true).importedFiles;
    for (const { fileName } of imports) {
      const target = targetPath(file, fileName);
      const targetLayer = target?.startsWith("features/") ? target.split("/")[2] : null;
      const isUi =
        targetLayer === "presentation" ||
        target?.startsWith("shared/components/") ||
        target?.startsWith("shared/hooks/");
      const domainSafe =
        targetLayer === "domain" ||
        target?.startsWith("core/utils/") ||
        target === "core/errors" ||
        target?.startsWith("core/errors/") ||
        target?.startsWith("shared/types/");
      const authDataSource = sourcePath.startsWith("features/auth/data/datasources/");
      if (
        (authDataSource && targetLayer === "domain") ||
        (layer === "domain" && !domainSafe) ||
        (layer === "data" && isUi) ||
        (layer === "presentation" && targetLayer === "data")
      ) {
        violations.push(`${sourcePath} -> ${fileName}`);
      }
    }
  }
  assert.deepEqual(violations, []);
});

test("auth repository implementations match the domain repository naming", () => {
  const auth = join(src, "features", "auth");
  const contracts = readdirSync(join(auth, "domain", "repositories"))
    .filter((name) => name.endsWith("-repository.ts"))
    .map((name) => name.replace(/\.ts$/, "-impl.ts"))
    .sort();
  const implementations = readdirSync(join(auth, "data", "repositories"))
    .filter((name) => name.endsWith(".ts"))
    .sort();
  assert.deepEqual(implementations, contracts);
});
