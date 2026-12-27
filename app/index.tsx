import { Redirect } from "expo-router";
import { useSessionStore } from "@/features/auth/presentation/session-api";

export default function IndexRoute() {
  const { profile } = useSessionStore((state) => state.local);
  return (
    <Redirect
      href={profile ? (profile.onboarded ? "/(tabs)/dashboard" : "/quiz-intro") : "/welcome"}
    />
  );
}
