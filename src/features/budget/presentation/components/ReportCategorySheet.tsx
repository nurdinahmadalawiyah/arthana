import { useRef, useState, type ComponentRef } from "react";
import { ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { formatCalendarDate } from "@/core/utils/date";
import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import {
  DEFAULT_TRANSACTION_FILTERS,
  type ExpenseCategory,
} from "@/features/transactions/domain/transactionConfig";
import { TransactionHistoryList } from "@/features/transactions/presentation/components/TransactionHistoryList";
import type { TransactionListItem } from "@/features/transactions/presentation/models/transaction-list-model";
import { ArthanaBottomSheet, ArthanaSheetBody } from "@/shared/components/ui";

export function ReportCategorySheet({
  categoryId,
  month,
  transactions,
  onDismissed,
}: {
  categoryId: ExpenseCategory;
  month: string;
  transactions: readonly TransactionListItem[];
  onDismissed: () => void;
}) {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(true);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const afterDismiss = useRef<(() => void) | null>(null);

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      scrollableRef={scrollRef}
      title={t(BUDGET_CATEGORY_CATALOG[categoryId].titleKey)}
      description={formatCalendarDate(month, i18n.resolvedLanguage ?? "id", true)}
      onDismissed={() => {
        const open = afterDismiss.current;
        afterDismiss.current = null;
        onDismissed();
        open?.();
      }}
    >
      <ArthanaSheetBody ref={scrollRef}>
        <TransactionHistoryList
          transactions={transactions}
          filter={{
            ...DEFAULT_TRANSACTION_FILTERS,
            type: "expense",
            period: { kind: "month", month },
            categoryIds: [categoryId],
          }}
          beforeOpenTransaction={(open) => {
            if (afterDismiss.current) return;
            afterDismiss.current = open;
            setIsOpen(false);
          }}
          className="w-full gap-4"
          emptyState={{
            variant: "inline",
            title: t("financial_report.no_category_transactions"),
          }}
        />
      </ArthanaSheetBody>
    </ArthanaBottomSheet>
  );
}
