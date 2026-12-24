import { useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { twMerge } from "tailwind-merge";

export interface ArthanaAvatarProps {
  photoUrl: string | null;
  className?: string;
  children: ReactNode;
}

function AvatarContent({ photoUrl, children }: Omit<ArthanaAvatarProps, "className">) {
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">("loading");

  return (
    <>
      {status !== "loaded" && children}
      {photoUrl && status !== "failed" && (
        <Image
          source={{ uri: photoUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory"
          recyclingKey={photoUrl}
          onDisplay={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
          accessible={false}
        />
      )}
    </>
  );
}

export function ArthanaAvatar({ photoUrl, className, children }: ArthanaAvatarProps) {
  return (
    <View
      className={twMerge(
        "relative size-14 items-center justify-center overflow-hidden rounded-full border border-accent/30 bg-accent-soft",
        className
      )}
    >
      <AvatarContent key={photoUrl ?? "fallback"} photoUrl={photoUrl}>
        {children}
      </AvatarContent>
    </View>
  );
}
