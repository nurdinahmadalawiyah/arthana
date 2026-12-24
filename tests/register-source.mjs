import { statSync } from "node:fs";
import { registerHooks } from "node:module";

const sourceRoot = new URL("../src/", import.meta.url);
const testsRoot = new URL("./", import.meta.url);

// Metro resolves these TypeScript imports in the app. The Node test runner needs the same paths.
registerHooks({
  resolve(specifier, context, nextResolve) {
    const parent = context.parentURL;
    if (!parent?.startsWith(sourceRoot.href) && !parent?.startsWith(testsRoot.href)) {
      return nextResolve(specifier, context);
    }

    let target;
    if (specifier.startsWith("@/")) {
      target = new URL(specifier.slice(2), sourceRoot);
    } else if (specifier.startsWith("@core/")) {
      target = new URL(specifier.slice(1), sourceRoot);
    } else if (specifier.startsWith("./") || specifier.startsWith("../")) {
      target = new URL(specifier, parent);
    }

    if (target) {
      for (const suffix of [".ts", "/index.ts"]) {
        const candidate = new URL(`${target.href}${suffix}`);
        if (statSync(candidate, { throwIfNoEntry: false })?.isFile()) {
          return nextResolve(candidate.href, context);
        }
      }
    }
    return nextResolve(specifier, context);
  },
});
