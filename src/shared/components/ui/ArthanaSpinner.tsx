import type { ComponentProps } from "react";
import { Spinner } from "heroui-native/spinner";
import { useTranslation } from "react-i18next";

export type ArthanaSpinnerProps = ComponentProps<typeof Spinner>;

export function ArthanaSpinner({ size = "md", accessibilityLabel, ...props }: ArthanaSpinnerProps) {
  const { t } = useTranslation();
  return (
    <Spinner
      size={size}
      accessibilityLabel={
        accessibilityLabel ?? (props["aria-hidden"] ? undefined : t("loading.a11y"))
      }
      {...props}
    />
  );
}
