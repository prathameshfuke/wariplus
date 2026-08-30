import { View, Pressable, Text, StyleSheet, Platform } from 'react-native';
import { Tabs, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../../src/lib/i18nStorageAdapter';

// Bottom tab shell for the Dindi-leader app, plus a persistent Emergency
// floating action button layered on top.
//
// Emergency is deliberately NOT a tab. Per the PRD sitemap and the master
// plan, it must be reachable from every tab as one large, always-visible
// ember-orange primary action (design.md's "one primary action per major
// area" rule) — not buried a level down in a 6th tab item. Do not add
// app/(tabs)/emergency.tsx; the real screen lives at app/emergency.tsx,
// outside this tab group, opened as a full-screen modal (see app/_layout.tsx).
export default function TabLayout() {
  const { t } = useTranslationNative(i18nStorageAdapter);

  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.ember,
          tabBarInactiveTintColor: colors.stone,
          tabBarStyle: { backgroundColor: colors.paper, borderTopColor: colors.clay },
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: t('mobile.home'),
            tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="flag"
          options={{
            title: t('mobile.flag'),
            tabBarIcon: ({ color, size }) => <Ionicons name="flag" color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="tasks"
          options={{
            title: t('mobile.tasks'),
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="checkbox" color={color} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="lost-found"
          options={{
            title: t('mobile.lostFound'),
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="search" color={color} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: t('mobile.profile'),
            tabBarIcon: ({ color, size }) => <Ionicons name="person" color={color} size={size} />,
          }}
        />
      </Tabs>

      <Pressable
        style={styles.fab}
        onPress={() => router.push('/emergency')}
        accessibilityLabel={t('mobile.emergency')}
      >
        <Ionicons name="alert-circle" size={26} color={colors.paper} />
        <Text style={styles.fabLabel}>{t('mobile.emergency')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: Platform.select({ ios: 96, android: 76, default: 76 }),
    minHeight: 56,
    paddingHorizontal: spacing.md,
    borderRadius: consumerRadius.lg,
    backgroundColor: colors.ember,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    shadowColor: '#251C16',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  fabLabel: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: colors.paper,
  },
});
