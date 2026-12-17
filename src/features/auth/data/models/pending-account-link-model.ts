import type { PendingAccountLinkEntity } from "../../domain/entities/pending-account-link-entity";

export interface PendingAccountLinkModel {
  user_id: string;
  firebase_uid: string;
}

export function toPendingAccountLinkEntity(
  model: PendingAccountLinkModel
): PendingAccountLinkEntity {
  return { userId: model.user_id, uid: model.firebase_uid };
}
