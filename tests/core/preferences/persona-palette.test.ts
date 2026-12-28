import assert from "node:assert/strict";
import { test } from "node:test";
import { PERSONA_PALETTES } from "@/core/theme/persona-palettes";
import { resolveProfilePersona } from "@/shared/types/budgeting-persona";

test("default persona is green and all personas preserve their primary colors with white labels", () => {
  assert.equal(resolveProfilePersona(null), "kakeibo");
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(PERSONA_PALETTES).map(([name, palette]) => [name, palette.primary])
    ),
    {
      rule_50_30_20: "#3B82F6",
      kakeibo: "#17C964",
      zero_based: "#F5A524",
      sinking_fund: "#6366F1",
      fire_mode: "#EF4444",
    }
  );
  for (const [name, palette] of Object.entries(PERSONA_PALETTES)) {
    assert.equal(palette.onPrimary, "#FFFFFF", name);
  }
});
