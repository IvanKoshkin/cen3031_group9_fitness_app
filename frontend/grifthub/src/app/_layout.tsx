import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { colors } from "@/constants/theme";
import { AuthProvider } from "@/lib/auth";

// The root layout wraps EVERY screen in the app.
// A <Stack> means screens slide on top of each other, and the back button
// takes you to the previous one.
//
// Files in src/app become screens automatically:
//   src/app/index.tsx          -> "/"              (welcome)
//   src/app/how-it-works.tsx   -> "/how-it-works"
//   src/app/sign-up.tsx        -> "/sign-up"
//   src/app/login.tsx          -> "/login"
//   src/app/history.tsx        -> "/history"        (your saved workouts)
//   src/app/(tabs)/...         -> the main app with a bottom tab bar
//                                  (the "(tabs)" folder name doesn't appear in the URL)
//
// <AuthProvider> keeps track of who's logged in, for every screen (see src/lib/auth.tsx).

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false, // our screens draw their own titles
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {/* Once you're in the main app, swiping back shouldn't return to sign-up. */}
        <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
      </Stack>
    </AuthProvider>
  );
}
