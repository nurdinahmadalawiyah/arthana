import { Redirect } from "expo-router";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";

export default function IndexRoute() {
  const { profile } = useSessionStore((state) => state.session);
  return (
    <Redirect
      href={profile ? (profile.onboarded ? "/(tabs)/dashboard" : "/quiz-intro") : "/welcome"}
    />
  );
}
