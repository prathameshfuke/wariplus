import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useFonts } from 'expo-font';
import { Manrope_400Regular, Manrope_500Medium, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { colors } from '@wariplus/design-tokens';
import { getToken } from '../src/lib/authStore';

// Root Expo Router layout.
//
// Loads the product/display webfonts referenced by @wariplus/design-tokens'
// `typography.ts` font stacks, checks for a stored session token on boot,
// and redirects to /login when there is none (else proceeds to the tab
// group). Renders the route tree via <Stack>.
//
// Font-name note for screens: `nativeFontFamily` in @wariplus/design-tokens
// gives generic family names ("Manrope", "DM Serif Display"), but
// @expo-google-fonts ships each weight as its own loaded font key (e.g.
// "Manrope_400Regular"). Screens should reference the specific loaded key
// in `fontFamily`, not the generic token name.

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore — splash screen may already be hidden in some dev environments.
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_700Bold,
    DMSerifDisplay_400Regular,
  });
  const [authChecked, setAuthChecked] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = await getToken();
      if (!cancelled) {
        setHasSession(Boolean(token));
        setAuthChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authChecked) return;
    let cancelled = false;
    (async () => {
      // Re-read the token on every navigation rather than trusting the
      // boot-time `hasSession` snapshot — login.tsx sets the token via
      // setSession() and then replaces the route, but that doesn't flow
      // back into this component's state, so a stale `false` here would
      // immediately bounce a freshly-logged-in user back to /login.
      const token = await getToken();
      if (cancelled) return;
      const has = Boolean(token);
      setHasSession(has);
      const onLoginScreen = segments[0] === 'login';
      if (!has && !onLoginScreen) {
        router.replace('/login');
      } else if (has && onLoginScreen) {
        router.replace('/(tabs)/home');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authChecked, segments, router]);

  if ((!fontsLoaded && !fontError) || !authChecked) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.ember} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="emergency" options={{ presentation: 'fullScreenModal' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
  },
});
