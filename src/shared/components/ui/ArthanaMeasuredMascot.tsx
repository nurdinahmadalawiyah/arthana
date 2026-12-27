import { useState } from "react";
import { View } from "react-native";
import { ArthanaCatMascot, type ArthanaCatMascotProps } from "./ArthanaCatMascot";

export function ArthanaMeasuredMascot({
  containerClassName = "mx-3 min-h-0 flex-1 items-center justify-center",
  absolute = false,
  ...props
}: Omit<ArthanaCatMascotProps, "size"> & { containerClassName?: string; absolute?: boolean }) {
  const [size, setSize] = useState(0);
  return (
    <View
      className={containerClassName}
      onLayout={({ nativeEvent: { layout } }) =>
        setSize(Math.floor(Math.min(layout.width, layout.height)))
      }
    >
      {size > 0 &&
        (absolute ? (
          <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
            <ArthanaCatMascot {...props} size={size} />
          </View>
        ) : (
          <ArthanaCatMascot {...props} size={size} />
        ))}
    </View>
  );
}
