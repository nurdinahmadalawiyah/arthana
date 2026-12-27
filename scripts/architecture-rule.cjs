const path = require("node:path");

module.exports = {
  meta: { type: "problem", schema: [], messages: { boundary: "{{reason}}: {{target}}" } },
  create(context) {
    const root = path.join(context.cwd, "src");
    const source = path.relative(root, context.filename).split(path.sep);
    const feature = source[0] === "features";
    const layer = source[2];
    function check(node) {
      const target = node.source?.value ?? node.arguments?.[0]?.value;
      if (typeof target !== "string") return;
      let resolved;
      if (target.startsWith("@/")) resolved = path.join(root, target.slice(2));
      else if (/^@(core|features|shared)\//.test(target))
        resolved = path.join(root, target.slice(1));
      else if (target.startsWith("."))
        resolved = path.resolve(path.dirname(context.filename), target);
      const parts = resolved ? path.relative(root, resolved).split(path.sep) : [];
      const targetFeature = parts[0] === "features";
      const targetLayer = targetFeature ? parts[2] : undefined;
      const di = parts[0] === "core" && parts[1] === "di";
      let reason;
      if (
        feature &&
        layer === "domain" &&
        (di ||
          (parts[0] === "core" && ["storage", "logger", "i18n", "theme"].includes(parts[1])) ||
          ["data", "presentation"].includes(targetLayer) ||
          (parts[0] === "shared" && ["components", "hooks"].includes(parts[1])) ||
          (!resolved &&
            /^(react($|-)|expo($|-)|heroui-native|uniwind|zustand|@react-native)/.test(target)))
      )
        reason = "Domain must not depend on infrastructure or presentation";
      else if (
        feature &&
        layer === "data" &&
        (di ||
          targetLayer === "presentation" ||
          (source[3] === "datasources" && targetLayer === "domain"))
      )
        reason = "Data must not depend on presentation or DI";
      else if (feature && layer === "presentation" && targetLayer === "data")
        reason = "Presentation must use domain contracts and composition root";
      else if (
        (source[0] === "shared" || (source[0] === "core" && source[1] !== "di")) &&
        targetFeature
      )
        reason = "Shared infrastructure must not depend on features";
      if (reason) context.report({ node, messageId: "boundary", data: { reason, target } });
    }
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
      CallExpression(node) {
        if (node.callee.type === "Identifier" && node.callee.name === "require") check(node);
      },
    };
  },
};
