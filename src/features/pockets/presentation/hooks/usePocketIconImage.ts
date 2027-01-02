import { useEffect, useRef, useState } from "react";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { launchImageLibraryAsync } from "expo-image-picker";
import { ValidationException } from "@/core/errors";
import { logException } from "@/core/logger/logger";
import {
  isPocketIconImageBase64,
  POCKET_ICON_IMAGE_MAX_EDGE,
} from "../../domain/pocket-icon-image";

async function pickPocketIconImage(): Promise<string | null> {
  const result = await launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
  });
  if (result.canceled) return null;

  const asset = result.assets[0];
  if (!asset?.uri) throw new ValidationException("invalid-pocket-icon-image");

  const context = ImageManipulator.manipulate(asset.uri, {
    maxWidth: POCKET_ICON_IMAGE_MAX_EDGE,
    maxHeight: POCKET_ICON_IMAGE_MAX_EDGE,
  });
  try {
    const image = await context.renderAsync();
    try {
      const { base64 } = await image.saveAsync({ format: SaveFormat.PNG, base64: true });
      if (!isPocketIconImageBase64(base64)) {
        throw new ValidationException("invalid-pocket-icon-image");
      }
      return base64;
    } finally {
      image.release();
    }
  } finally {
    context.release();
  }
}

export function usePocketIconImage(initialImage: string | null | undefined) {
  const [imageBase64, setImageBase64] = useState(initialImage ?? null);
  const [isPicking, setIsPicking] = useState(false);
  const [hasError, setHasError] = useState(false);
  const pending = useRef<symbol | null>(null);

  useEffect(() => {
    return () => {
      pending.current = null;
    };
  }, []);

  const reset = () => {
    pending.current = null;
    setImageBase64(initialImage ?? null);
    setIsPicking(false);
    setHasError(false);
  };

  const pick = async () => {
    if (pending.current) return;
    const request = Symbol();
    pending.current = request;
    setIsPicking(true);
    setHasError(false);
    try {
      const image = await pickPocketIconImage();
      if (pending.current === request && image !== null) setImageBase64(image);
    } catch (error) {
      if (pending.current === request) {
        logException("[Pockets] pick icon image", error);
        setHasError(true);
      }
    } finally {
      if (pending.current === request) {
        pending.current = null;
        setIsPicking(false);
      }
    }
  };

  return { imageBase64, isPicking, hasError, pick, reset };
}
