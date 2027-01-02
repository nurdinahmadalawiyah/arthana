import type { TransactionRecord } from "@/features/transactions/domain/transactionConfig";
import type { PocketIcon, PocketIconColor, PocketType } from "../pocket-config";

export interface PocketEntity {
  id: string;
  name: string;
  fundingSource?: string | null;
  type?: PocketType | null;
  balance?: number | null;
  reservedSavings?: number;
  iconName?: PocketIcon | null;
  iconColor?: PocketIconColor;
  iconImageBase64?: string | null;
  categoryIds?: readonly string[];
  spent: number;
  allocated: number;
}

export interface PocketDetailData {
  pocket: PocketEntity;
  categoryIds: readonly string[];
  transactions: readonly TransactionRecord[];
}

export type PocketDetailEdits = Partial<
  Pick<PocketEntity, "name" | "type" | "iconName" | "iconColor" | "iconImageBase64" | "balance"> & {
    categoryIds: readonly string[];
  }
>;
