import { View, type ViewProps } from "react-native";
import { twMerge } from "tailwind-merge";

export function ArthanaSplitLayout({
  className,
  variant = "summary",
  ...props
}: ViewProps & {
  variant?: "summary" | "setup" | "responsive";
}) {
  return (
    <View
      {...props}
      className={twMerge(
        variant === "summary"
          ? "flex-1 flex-row items-stretch gap-6 pt-2"
          : variant === "setup"
            ? "w-full max-w-260 flex-1 flex-row items-center justify-between gap-14 self-center py-6"
            : "w-full tablet:flex-row tablet:items-center tablet:gap-14",
        className
      )}
    />
  );
}
function Primary({ className, summary = false, ...props }: ViewProps & { summary?: boolean }) {
  return <View {...props} className={twMerge(summary && "w-[38%] gap-6", className)} />;
}
function Secondary({ className, ...props }: ViewProps) {
  return <View {...props} className={className} />;
}
ArthanaSplitLayout.Primary = Primary;
ArthanaSplitLayout.Secondary = Secondary;
