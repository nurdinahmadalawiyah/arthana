import type { LocalProfileEntity } from "../../domain/entities/local-profile-entity";

export interface LocalProfileModel {
  id: string;
  display_name: string | null;
  use_google_greeting_name: 0 | 1;
  active_method_id: string | null;
  firebase_uid: string | null;
  onboarded: 0 | 1;
}

export function toLocalProfileEntity(model: LocalProfileModel): LocalProfileEntity {
  return {
    id: model.id,
    displayName: model.display_name,
    useGoogleGreetingName: model.use_google_greeting_name === 1,
    methodId: model.active_method_id,
    firebaseUid: model.firebase_uid,
    onboarded: model.onboarded === 1,
  };
}
