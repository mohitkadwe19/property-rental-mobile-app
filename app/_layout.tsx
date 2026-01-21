import { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuthStore } from "@/src/stores";

function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isInitialized, initializeAuth } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === "auth";

    if (!user && !inAuthGroup) {
      // User is not signed in and not on auth screen
      router.replace("/auth/login");
    } else if (user && inAuthGroup) {
      // User is signed in but on auth screen
      router.replace("/");
    }
  }, [user, segments, isInitialized, router]);

  if (!isInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AuthGate>
        <Stack screenOptions={{ headerShown: false, headerBackTitle: "back" }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="auth/login" />
          <Stack.Screen name="auth/register" />
          <Stack.Screen
            name="property/[id]"
            options={{ headerShown: true, title: "Property Details" }}
          />
          <Stack.Screen
            name="property/new"
            options={{ headerShown: true, title: "Add Property" }}
          />
          <Stack.Screen
            name="property/[id]/edit"
            options={{ headerShown: true, title: "Edit Property" }}
          />
          <Stack.Screen
            name="booking/[id]"
            options={{ headerShown: true, title: "Booking Details" }}
          />
          <Stack.Screen
            name="booking/new"
            options={{ headerShown: true, title: "Book Property" }}
          />
        </Stack>
      </AuthGate>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
