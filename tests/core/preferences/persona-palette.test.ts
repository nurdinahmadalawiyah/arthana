import assert from "node:assert/strict";
import { test } from "node:test";
import { PERSONA_PALETTES } from "@/core/theme/persona-palettes";
import { resolveProfilePersona } from "@/shared/types/budgeting-persona";

function luminance(hex: string) {
  const values = hex
    .slice(1)
    .match(/../g)!
    .map((component) => {
      const value = Number.parseInt(component, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}

test("default persona is green and each accent label has at least 4.5:1 contrast", () => {
  assert.equal(resolveProfilePersona(null), "kakeibo");
  assert.equal(PERSONA_PALETTES.kakeibo.primary, "#17C964");
  for (const [name, palette] of Object.entries(PERSONA_PALETTES)) {
    const colors = [luminance(palette.primary), luminance(palette.onPrimary)];
    const ratio = (Math.max(...colors) + 0.05) / (Math.min(...colors) + 0.05);
    assert.ok(ratio >= 4.5, `${name}: ${ratio.toFixed(2)}:1`);
  }
});
