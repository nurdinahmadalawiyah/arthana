import type { LocalProfileEntity } from "../../domain/entities/local-profile-entity";

export interface LocalProfileModel {
  id: string;
  display_name: string | null;
  active_method_id: string | null;
  firebase_uid: string | null;
  onboarded: 0 | 1;
}

export function toLocalProfileEntity(model: LocalProfileModel): LocalProfileEntity {
  return {
    id: model.id,
    displayName: model.display_name,
    methodId: model.active_method_id,
    firebaseUid: model.firebase_uid,
    onboarded: model.onboarded === 1,
  };
}
