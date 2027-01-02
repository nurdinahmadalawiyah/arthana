import { useResolveClassNames, useUniwind } from "uniwind";
import { ArthanaIcon, ArthanaIconBox, type ArthanaIconBoxProps } from "@/shared/components/ui";
import type { PocketIconColor, PocketIconPreset } from "../../domain/pocket-config";
import { getSoftPocketIconBackground, isPocketIconHex } from "../../domain/pocket-icon-color";
import { PocketIconImage } from "./PocketIconImage";

const POCKET_COLOR_CLASSES: Record<PocketIconPreset, string> = {
  default: "text-foreground",
  orange: "bg-orange-500/15 text-orange-700 dark:text-orange-400",
  blue: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  green: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  purple: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  red: "bg-red-500/15 text-red-700 dark:text-red-400",
};

export function usePocketIconColors(color: PocketIconColor = "default") {
  const { theme } = useUniwind();
  const custom = isPocketIconHex(color);
  const style = useResolveClassNames(POCKET_COLOR_CLASSES[custom ? "default" : color]);
  const backgroundColor = custom
    ? getSoftPocketIconBackground(color, theme === "dark")
    : color === "default"
      ? undefined
      : style.backgroundColor;
  return {
    iconColor: custom ? color : color === "default" ? undefined : style.color,
    backgroundColor,
  };
}

export function PocketIconBox({
  color,
  name,
  size = 20,
  imageBase64,
  ...props
}: Pick<
  Extract<ArthanaIconBoxProps, { name: string }>,
  "name" | "tone" | "size" | "boxSize" | "className"
> & {
  color?: PocketIconColor;
  imageBase64?: string | null;
}) {
  const colors = usePocketIconColors(color);
  if (!imageBase64) return <ArthanaIconBox {...props} {...colors} name={name} size={size} />;

  return (
    <ArthanaIconBox
      {...props}
      className={`${props.className ?? ""} overflow-hidden`}
      backgroundColor="transparent"
    >
      <PocketIconImage
        base64={imageBase64}
        fallback={<ArthanaIcon name={name} size={size} color={colors.iconColor} />}
      />
    </ArthanaIconBox>
  );
}
