import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../../../src/lib/i18nStorageAdapter';
import { useMeshBridge } from '../../../src/ble/useMeshBridge';

/**
 * Task list is driven entirely by mesh-relayed DISPATCH messages
 * (`useMeshBridge().recentDispatches`). No `Task`-backed API route exists in
 * services/api/src/routes (only Prisma's `Task` model + the dashboard's
 * volunteer-roster concept) — building one is out of this workstream's
 * scope, so "mark complete" below is a local-only UI state, not a server
 * write. Noted for the API team as a follow-up if server-tracked task
 * completion is wanted.
 */
export default function TasksScreen() {
  const { t } = useTranslationNative(i18nStorageAdapter);
  const { recentDispatches } = useMeshBridge();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t('tasksScreen.title')}</Text>
      <FlatList
        data={recentDispatches}
        keyExtractor={(item) => item.messageId}
        contentContainerStyle={recentDispatches.length === 0 && styles.emptyContainer}
        ListEmptyComponent={<Text style={styles.emptyText}>{t('tasksScreen.empty')}</Text>}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push({ pathname: '/(tabs)/tasks/[id]', params: { id: item.messageId } })}
          >
            <Ionicons name="cube" size={22} color={colors.blueGray} />
            <View style={styles.cardTextGroup}>
              <Text style={styles.resourceText}>
                {t('tasksScreen.resourceType')}: {item.payload.resourceType ?? '—'}
              </Text>
              {item.payload.etaMinutes != null && (
                <Text style={styles.etaText}>
                  {t('tasksScreen.eta')}: {t('tasksScreen.minutes', { count: String(item.payload.etaMinutes) })}
                </Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.stone} />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
    padding: spacing.lg,
  },
  heading: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 26,
    color: colors.ink,
    marginBottom: spacing.md,
  },
  emptyContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: 'Manrope_400Regular',
    color: colors.stone,
    fontSize: 15,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 64,
    backgroundColor: colors.paper,
    borderRadius: consumerRadius.lg,
    borderWidth: 1,
    borderColor: colors.clay,
    padding: spacing.md,
  },
  cardTextGroup: {
    flex: 1,
  },
  resourceText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: colors.ink,
  },
  etaText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: colors.charcoal,
  },
});
