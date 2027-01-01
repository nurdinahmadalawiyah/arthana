import type { ComponentProps, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ArthanaSearch } from "@/shared/components/ui";
import { CategoryPocketList } from "./CategoryPocketList";

type PocketSearchButtonProps = Pick<
  ComponentProps<typeof CategoryPocketList>,
  "pockets" | "onPressPocket" | "emptyLabel"
> & {
  showLabel?: boolean;
  status?: ReactNode;
};

export function PocketSearchButton({
  onPressPocket,
  showLabel = false,
  status,
  ...listProps
}: PocketSearchButtonProps) {
  const { t } = useTranslation();
  return (
    <ArthanaSearch
      placeholder={t("search.pockets")}
      triggerLabel={showLabel ? t("search.pockets_label") : undefined}
      animateTrigger={showLabel}
    >
      {(query, close) => (
        <>
          {status}
          <CategoryPocketList
            {...listProps}
            layout="mini"
            query={query}
            onPressPocket={(pocket) => close(() => onPressPocket(pocket))}
          />
        </>
      )}
    </ArthanaSearch>
  );
}
