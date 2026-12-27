import { useState } from "react";
import { View } from "react-native";
import { ArthanaCatMascot, type ArthanaCatMascotProps } from "./ArthanaCatMascot";

export function ArthanaMeasuredMascot(props: Omit<ArthanaCatMascotProps, "size">) {
  const [size, setSize] = useState(0);
  return (
    <View
      className="mx-3 min-h-0 flex-1 items-center justify-center"
      onLayout={({ nativeEvent: { layout } }) =>
        setSize(Math.floor(Math.min(layout.width, layout.height)))
      }
    >
      {size > 0 && <ArthanaCatMascot {...props} size={size} />}
    </View>
  );
}
