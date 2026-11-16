import "../global.css";

import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ProvisioningProvider, useProvisioning } from "@/lib/provisioning";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";

if (!publishableKey) {
  throw new Error(
    "Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Add your key to .env.\nRun: 1) clerk auth login  2) clerk link  3) clerk env pull — then restart the dev server."
  );
}

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 300, fade: true });

function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();
  const { isPending } = useProvisioning();

  useEffect(() => {
    if (isLoaded) {
      SplashScreen.hideAsync();
    }
  }, [isLoaded]);

  // Keep the native splash visible until Clerk knows the auth state
  if (!isLoaded) {
    return null;
  }

  // A signed-in user whose local profile is still being created stays on the
  // auth screens, so a failed attempt can show its error instead of dropping
  // them into the app without a profile.
  const showTabs = !!isSignedIn && !isPending;
  const showAuth = !isSignedIn || isPending;

  return (
    <View style={{ flex: 1, backgroundColor: "#111413" }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#111413" }, // matches splash bg
          animation: "fade"
        }}
      >
        <Stack.Protected guard={showTabs}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Protected guard={showAuth}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return null; // native splash stays
  }

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <SafeAreaProvider style={{ flex: 1, backgroundColor: "#111413" }}>
        <ProvisioningProvider>
          <RootNavigator />
        </ProvisioningProvider>
      </SafeAreaProvider>
    </ClerkProvider>
  );
}
