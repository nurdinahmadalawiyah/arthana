import type { ComponentProps, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ArthanaSearch } from "@/shared/components/ui";
import { CategoryPocketList } from "@/features/pockets/presentation/components/CategoryPocketList";

type PocketSearchButtonProps = Omit<ComponentProps<typeof CategoryPocketList>, "query"> & {
  status?: ReactNode;
};

export function PocketSearchButton({
  onPressPocket,
  status,
  ...listProps
}: PocketSearchButtonProps) {
  const { t } = useTranslation();
  return (
    <ArthanaSearch placeholder={t("search.pockets")}>
      {(query, close) => (
        <>
          {status}
          <CategoryPocketList
            {...listProps}
            query={query}
            onPressPocket={(pocket) => close(() => onPressPocket(pocket))}
          />
        </>
      )}
    </ArthanaSearch>
  );
}
