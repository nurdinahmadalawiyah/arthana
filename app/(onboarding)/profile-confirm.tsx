import { Redirect, useLocalSearchParams } from "expo-router";

export default function ProfileConfirmRoute() {
  const { persona } = useLocalSearchParams<{ persona?: string }>();
  return <Redirect href={{ pathname: "/reveal", params: persona ? { persona } : {} }} />;
}
