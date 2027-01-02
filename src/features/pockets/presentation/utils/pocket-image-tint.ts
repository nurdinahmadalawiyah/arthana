import { Image } from "expo-image";
import { Platform } from "react-native";
import type { PocketIconHex } from "../../domain/pocket-config";
import { getPocketIconImageUri } from "../../domain/pocket-icon-image";

const COLOR_SAMPLE_SIZE = 32;
const BASE64_DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function rgbToHex(red: number, green: number, blue: number): PocketIconHex {
  const channels = [red, green, blue].map((value) =>
    Math.round(Math.max(0, Math.min(value, 1)) * 255)
      .toString(16)
      .padStart(2, "0")
  );
  return `#${channels.join("").toUpperCase()}`;
}

function readBase64Triplet(hash: string, offset: number): number | undefined {
  const group = hash.slice(offset, offset + 4);
  if (group.length !== 4) return undefined;

  const digits = Array.from(group, (character) => BASE64_DIGITS.indexOf(character));
  if (digits.some((digit) => digit < 0)) return undefined;

  const [a, b, c, d] = digits;
  const first = (a << 2) | (b >> 4);
  const second = ((b & 15) << 4) | (c >> 2);
  const third = ((c & 3) << 6) | d;
  return first | (second << 8) | (third << 16);
}

export function getThumbhashTint(hash: string): PocketIconHex | undefined {
  if (hash.length < 8 || hash.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(hash)) {
    return undefined;
  }
  const header = readBase64Triplet(hash, 0);
  if (header === undefined) return undefined;

  // ThumbHash stores the average color in the first three bytes and optional opacity in byte six.
  if (header & (1 << 23)) {
    const alphaHeader = readBase64Triplet(hash, 4);
    if (alphaHeader === undefined || ((alphaHeader >> 16) & 15) === 0) return undefined;
  }

  const lightness = (header & 63) / 63;
  const yellowBlue = ((header >> 6) & 63) / 31.5 - 1;
  const redGreen = ((header >> 12) & 63) / 31.5 - 1;
  const blue = lightness - (2 * yellowBlue) / 3;
  const red = (3 * lightness - blue + redGreen) / 2;
  return rgbToHex(red, red - redGreen, blue);
}

async function sampleWebImageTint(uri: string): Promise<PocketIconHex | undefined> {
  const image = document.createElement("img");
  image.src = uri;
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = COLOR_SAMPLE_SIZE;
  canvas.height = COLOR_SAMPLE_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return undefined;

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let red = 0;
  let green = 0;
  let blue = 0;
  let totalAlpha = 0;
  for (let index = 0; index < data.length; index += 4) {
    const alpha = data[index + 3];
    red += data[index] * alpha;
    green += data[index + 1] * alpha;
    blue += data[index + 2] * alpha;
    totalAlpha += alpha;
  }

  if (totalAlpha === 0) return undefined;
  const scale = totalAlpha * 255;
  return rgbToHex(red / scale, green / scale, blue / scale);
}

export async function readPocketImageTint(base64: string): Promise<PocketIconHex | undefined> {
  const uri = getPocketIconImageUri(base64);
  if (Platform.OS === "web") return sampleWebImageTint(uri);

  const image = await Image.loadAsync(uri, {
    maxWidth: COLOR_SAMPLE_SIZE,
    maxHeight: COLOR_SAMPLE_SIZE,
  });
  try {
    return getThumbhashTint(await Image.generateThumbhashAsync(image));
  } finally {
    image.release();
  }
}
