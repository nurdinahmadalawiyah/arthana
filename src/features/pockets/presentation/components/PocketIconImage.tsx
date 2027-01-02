import { useState, type ReactNode } from "react";
import { Image } from "expo-image";
import { getPocketIconImageUri } from "../../domain/pocket-icon-image";

export function PocketIconImage({
  base64,
  size,
  fallback,
}: {
  base64: string;
  size?: number;
  fallback: ReactNode;
}) {
  const [failedImage, setFailedImage] = useState<string>();
  if (failedImage === base64) return fallback;

  const dimension = size ?? "100%";
  return (
    <Image
      source={{ uri: getPocketIconImageUri(base64) }}
      style={{
        width: dimension,
        height: dimension,
        borderRadius: size === undefined ? undefined : 4,
      }}
      contentFit="contain"
      cachePolicy="none"
      accessible={false}
      onError={() => setFailedImage(base64)}
    />
  );
}
