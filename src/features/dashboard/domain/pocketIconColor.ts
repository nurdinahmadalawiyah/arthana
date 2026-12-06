import type { PocketIconColor, PocketIconHex, PocketIconPreset } from "./categoryPocket";

export function isPocketIconHex(color: PocketIconColor): color is PocketIconHex {
  return color.startsWith("#");
}

export function normalizePocketIconHex(input: string): PocketIconHex | null {
  const digits = input.trim().replace(/^#/, "").toUpperCase();
  if (/^[0-9A-F]{6}$/.test(digits)) return `#${digits}`;
  if (/^[0-9A-F]{3}$/.test(digits)) {
    return `#${Array.from(digits, (digit) => digit.repeat(2)).join("")}`;
  }
  return null;
}

function hexToRgb(hex: PocketIconHex) {
  const rgb = Number.parseInt(hex.slice(1), 16);
  return [(rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255] as const;
}

export function getPocketIconHue(hex: PocketIconHex): number {
  const [red, green, blue] = hexToRgb(hex);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const chroma = max - min;
  if (chroma === 0) return 0;

  let hue: number;
  if (max === red) hue = (green - blue) / chroma;
  else if (max === green) hue = (blue - red) / chroma + 2;
  else hue = (red - green) / chroma + 4;

  return (hue * 60 + 360) % 360;
}

export function getMatchingPocketIconPreset(hex: PocketIconHex): PocketIconPreset {
  const hue = getPocketIconHue(hex);
  if (hue < 15 || hue >= 315) return "red";
  if (hue < 65) return "orange";
  if (hue < 170) return "green";
  if (hue < 237) return "blue";
  return "purple";
}

export function pocketIconHueToHex(hue: number): PocketIconHex {
  const digits = [0, 8, 4].map((offset) => {
    const position = (offset + hue / 30) % 12;
    const channel = (1 - Math.max(-1, Math.min(position - 3, 9 - position, 1))) / 2;
    return Math.round(channel * 255)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${digits.join("").toUpperCase()}`;
}

function relativeLuminance(rgb: readonly number[]): number {
  const [red, green, blue] = rgb.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function getSoftPocketIconBackground(hex: PocketIconHex, isDark: boolean): PocketIconHex {
  const icon = hexToRgb(hex);
  const iconLuminance = relativeLuminance(icon);
  const tintSurface = (dark: boolean) => {
    const surface = hexToRgb(dark ? "#18181B" : "#FFFFFF");
    return surface.map((channel, index) => Math.round((channel * 0.85 + icon[index] * 0.15) * 255));
  };
  const preferred = tintSurface(isDark);
  const backgroundLuminance = relativeLuminance(preferred.map((channel) => channel / 255));
  const contrast =
    (Math.max(iconLuminance, backgroundLuminance) + 0.05) /
    (Math.min(iconLuminance, backgroundLuminance) + 0.05);
  const background = contrast >= 3 ? preferred : tintSurface(!isDark);
  return `#${background
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}
