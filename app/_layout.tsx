import { FinanceProvider } from "@/contexts/finance";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

export default function RootLayout() {
  return (
    <FinanceProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="screens" />
      </Stack>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
    </FinanceProvider>
  );
}
