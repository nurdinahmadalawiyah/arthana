import { useTranslation } from "react-i18next";
import { ArthanaSearch } from "@/shared/components/ui";
import type { TransactionListItem } from "../../domain/transactionConfig";
import { TransactionFilterBar, type TransactionFilterBarProps } from "./TransactionFilterBar";
import { TransactionHistoryList } from "./TransactionHistoryList";

interface TransactionSearchButtonProps extends Pick<
  TransactionFilterBarProps,
  "selectedFilter" | "onSelectFilter"
> {
  transactions: readonly TransactionListItem[];
  searchPocketNames?: boolean;
}

export function TransactionSearchButton({
  transactions,
  selectedFilter,
  onSelectFilter,
  searchPocketNames = false,
}: TransactionSearchButtonProps) {
  const { t } = useTranslation();
  return (
    <ArthanaSearch
      placeholder={t(searchPocketNames ? "search.transactions" : "search.pocket_transactions")}
    >
      {(query) => (
        <>
          <TransactionFilterBar
            selectedFilter={selectedFilter}
            onSelectFilter={onSelectFilter}
            className="w-full grow-0"
            contentContainerClassName="items-center gap-2"
          />
          <TransactionHistoryList
            transactions={transactions}
            filter={selectedFilter}
            query={query}
            searchPocketNames={searchPocketNames}
            className="w-full gap-4"
            emptyState={
              selectedFilter === "all"
                ? undefined
                : { title: t("search.no_transactions"), subtitle: t("search.try_again") }
            }
          />
        </>
      )}
    </ArthanaSearch>
  );
}
