import { useTranslation } from "react-i18next";
import { ArthanaSearch } from "@/shared/components/ui";
import { TransactionFilterBar, type TransactionFilterBarProps } from "./TransactionFilterBar";
import { TransactionHistoryList } from "./TransactionHistoryList";

export function TransactionSearchButton({
  pocketId,
  ...props
}: Omit<TransactionFilterBarProps, "query"> & { pocketId?: string }) {
  const { t } = useTranslation();
  return (
    <ArthanaSearch
      placeholder={t(props.includePockets ? "search.transactions" : "search.pocket_transactions")}
    >
      {(query) => (
        <>
          <TransactionFilterBar {...props} query={query} />
          <TransactionHistoryList
            transactions={props.transactions}
            filter={props.selectedFilter}
            query={query}
            searchPocketNames={props.includePockets}
            pocketId={pocketId}
            className="w-full gap-4"
          />
        </>
      )}
    </ArthanaSearch>
  );
}
