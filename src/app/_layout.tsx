import "../../global.css";

import { useEffect } from "react";
import { Stack } from "expo-router";
import { DefaultTheme, ThemeProvider } from "expo-router/react-navigation";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { AppStoreBanner } from "@/components/AppStoreBanner";
import { InstallAppBanner } from "@/components/InstallAppBanner";
import { ForceUpdateScreen } from "@/components/ForceUpdateScreen";
import { OfflineBanner } from "@/components/OfflineBanner";
import { useForceUpdate } from "@/hooks/useForceUpdate";
import { AuthProvider, useAuth } from "@/features/auth/AuthProvider";
import { PointsBanner } from "@/features/rewards/components/PointsBanner";
import { colors } from "@/theme/colors";

// Keep the splash up until Firebase restores the saved login, so signed-in
// customers don't see the sign-in screen flash on launch.
SplashScreen.preventAutoHideAsync();

// Light only. Header + screen background match bg-white and the brand red.
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.brand,
    background: colors.white,
    card: colors.white,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <StatusBar style="dark" />
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { user, member, loading } = useAuth();
  const { updateRequired, updateUrl } = useForceUpdate(!!user);

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;

  if (updateRequired) {
    return (
      <View style={{ flex: 1 }}>
        <ForceUpdateScreen updateUrl={updateUrl} />
        <OfflineBanner />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Web only: iPhone/iPad → App Store app; Android → install the web app */}
      <AppStoreBanner />
      <InstallAppBanner />

      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: "minimal",
          headerShadowVisible: false,
        }}
      >
        {/* Signed out: only the sign-in flow is reachable */}
        <Stack.Protected guard={!user}>
          <Stack.Screen
            name="sign-in"
            options={{ headerShown: false, animation: "fade" }}
          />
          <Stack.Screen
            name="sign-up"
            options={{ headerShown: false, animation: "fade" }}
          />
        </Stack.Protected>

        {/* Signed in but no member doc (interrupted sign-up): finish the profile */}
        <Stack.Protected guard={!!user && !member}>
          <Stack.Screen
            name="complete-profile"
            options={{ headerShown: false, animation: "fade" }}
          />
        </Stack.Protected>

        {/* Signed in with a member doc: the main app */}
        <Stack.Protected guard={!!user && !!member}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>

      {/* "+42 points earned" on top of every screen while signed in */}
      {user && member && <PointsBanner uid={user.uid} />}

      <OfflineBanner />
    </View>
  );
}
