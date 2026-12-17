import type { GoogleIdentityEntity } from "../../domain/entities/google-identity-entity";

export interface GoogleIdentityModel {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoUrl: string | null;
}

interface FirebaseUserPayload {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL?: string | null;
  providerData: readonly { providerId: string; photoURL?: string | null }[];
}

function toHttpsPhotoUrl(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const url = value.trim();
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname && !parsed.username && !parsed.password
      ? url
      : null;
  } catch {
    return null;
  }
}

export function toGoogleIdentityModel(
  user: FirebaseUserPayload | null
): GoogleIdentityModel | null {
  const provider = user?.providerData.find(({ providerId }) => providerId === "google.com");
  if (!user || !provider) return null;
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoUrl: toHttpsPhotoUrl(provider.photoURL) ?? toHttpsPhotoUrl(user.photoURL),
  };
}

export function toGoogleIdentityEntity(model: GoogleIdentityModel): GoogleIdentityEntity {
  return {
    uid: model.uid,
    displayName: model.displayName,
    email: model.email,
    photoUrl: model.photoUrl,
  };
}
