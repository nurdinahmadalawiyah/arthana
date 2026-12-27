import type { ComponentProps } from "react";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaChoiceCarousel } from "@/shared/components/ui";
import type { PocketEntity } from "../../domain/entities/pocket-entity";
import { getPocketIcon } from "../../domain/pocket-config";
import { PocketIconBox } from "./PocketIconBox";

type PocketOption = Pick<PocketEntity, "id" | "name" | "iconName" | "iconColor">;
export function PocketChoiceCarousel({
  entries,
  prefix,
  ...props
}: Omit<ComponentProps<typeof ArthanaChoiceCarousel>, "options"> & {
  entries: readonly { pocket: PocketOption; balance: number | null | undefined }[];
  prefix: string;
}) {
  return (
    <ArthanaChoiceCarousel
      {...props}
      options={entries.map(({ pocket, balance }) => ({
        value: pocket.id,
        label: pocket.name,
        detail: balance == null ? undefined : formatRupiahDisplay(balance, prefix),
        icon: (
          <PocketIconBox
            name={getPocketIcon(pocket.id, pocket.iconName)}
            color={pocket.iconColor}
            size={17}
            className="h-8 w-8 rounded-full bg-overlay"
          />
        ),
      }))}
    />
  );
}
