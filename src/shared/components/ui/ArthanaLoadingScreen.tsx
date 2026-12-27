import { useTranslation } from "react-i18next";
import { ArthanaLoadingContent } from "./ArthanaLoadingContent";

export interface ArthanaLoadingScreenProps {
  accessibilityLabel?: string;
}

export function ArthanaLoadingScreen({ accessibilityLabel }: ArthanaLoadingScreenProps) {
  const { t } = useTranslation();
  return (
    <ArthanaLoadingContent
      variant="screen"
      message={t("loading.message")}
      accessibilityLabel={accessibilityLabel ?? t("loading.a11y")}
    />
  );
}
