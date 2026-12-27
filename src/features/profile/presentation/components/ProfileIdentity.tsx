import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { ArthanaListRow, type ArthanaListRowProps } from "@/shared/components/ui/ArthanaListRow";
import { ArthanaAvatar } from "@/shared/components/ui/ArthanaAvatar";

type ProfileIdentityProps = Omit<ArthanaListRowProps, "children"> & {
  photoUrl: string | null;
  fallback: ReactNode;
  avatarClassName?: string;
  children?: ReactNode;
  title?: string;
  subtitle?: string;
  detail?: string | null;
  truncateTitle?: boolean;
  trailing?: ReactNode;
};
export function ProfileIdentity({
  photoUrl,
  fallback,
  avatarClassName,
  children,
  title,
  subtitle,
  detail,
  truncateTitle,
  trailing,
  className,
  ...props
}: ProfileIdentityProps) {
  return (
    <ArthanaListRow feedback="none" {...props} className={`px-0 py-0 ${className ?? ""}`}>
      <ArthanaAvatar photoUrl={photoUrl} className={avatarClassName}>
        {fallback}
      </ArthanaAvatar>
      {children ?? (
        <View className="flex-1 gap-0.5">
          <Text
            numberOfLines={truncateTitle ? 1 : undefined}
            className="text-[17px] font-bold text-foreground"
          >
            {title}
          </Text>
          <Text className="text-[13px] leading-4 text-muted">{subtitle}</Text>
          {detail && <Text className="text-[13px] leading-4 text-muted">{detail}</Text>}
        </View>
      )}
      {trailing}
    </ArthanaListRow>
  );
}
