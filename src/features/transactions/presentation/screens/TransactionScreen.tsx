import { useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function TransactionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 14),
        }}
        className="flex-1"
      >
        <View className="h-10 w-10 items-center justify-center rounded-full border border-accent-foreground/20 bg-accent-foreground/15">
          <Text className="text-[15px] font-bold text-accent-foreground">Transaction Screen</Text>
        </View>
      </ScrollView>
    </View>
  );
}
