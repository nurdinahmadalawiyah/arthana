import { useCallback } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import {
  Toast,
  useToast,
  type ToastComponentProps,
  type ToastPlacement,
  type ToastVariant,
} from "heroui-native/toast";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon } from "../icons/ArthanaIcon";

interface ArthanaToastContent {
  title: string;
  description?: string;
  variant?: ToastVariant;
  placement?: ToastPlacement;
}

export interface ArthanaToastProps extends ArthanaToastContent, ToastComponentProps {}

export interface ArthanaToastOptions extends ArthanaToastContent {
  id?: string;
  duration?: number | "persistent";
}

const TOAST_APPEARANCE = {
  default: { icon: "bell", color: "foreground" },
  accent: { icon: "bell", color: "accent" },
  success: { icon: "checkCircle", color: "success" },
  warning: { icon: "alertCircle", color: "warning" },
  danger: { icon: "alertCircle", color: "danger" },
} as const;

export function ArthanaToast({
  title,
  description,
  variant = "default",
  placement = "top",
  ...props
}: ArthanaToastProps) {
  const { t } = useTranslation();
  const appearance = TOAST_APPEARANCE[variant];
  const color = useThemeColor(appearance.color);

  return (
    <Toast
      {...props}
      variant={variant}
      placement={placement}
      className="flex-row items-center gap-3"
    >
      <ArthanaIcon name={appearance.icon} size={24} color={color} />
      <View className="min-w-0 flex-1 gap-1">
        <Toast.Title className="font-semibold">{title}</Toast.Title>
        {description && <Toast.Description>{description}</Toast.Description>}
      </View>
      <Toast.Close accessibilityLabel={t("toast.dismiss")} aria-label={t("toast.dismiss")} />
    </Toast>
  );
}

export function useArthanaToast() {
  const { toast } = useToast();
  const show = useCallback(
    ({ id, duration, ...content }: ArthanaToastOptions) =>
      toast.show({
        id,
        duration: duration ?? (content.variant === "danger" ? 5000 : 4000),
        component: (props) => <ArthanaToast {...props} {...content} />,
      }),
    [toast]
  );

  return { show, hide: toast.hide };
}
