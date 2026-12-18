import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useArthanaToast } from "@/shared/components/ui";
import { useFinanceStore } from "../store/finance-store";

export function FinanceSaveErrorToast() {
  const { t } = useTranslation();
  const { show } = useArthanaToast();
  const failure = useFinanceStore((state) => state.saveFailure);

  useEffect(() => {
    if (!failure || useFinanceStore.getState().saveFailure !== failure) return;
    useFinanceStore.setState({ saveFailure: null });
    show({ variant: "danger", title: t("login.finance_save_error") });
  }, [failure, show, t]);

  return null;
}
