import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../../../src/lib/i18nStorageAdapter';
import { useMeshBridge } from '../../../src/ble/useMeshBridge';

export default function TaskDetailScreen() {
  const { t } = useTranslationNative(i18nStorageAdapter);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recentDispatches } = useMeshBridge();
  const [completed, setCompleted] = useState(false);

  const task = recentDispatches.find((d) => d.messageId === id);

  if (!task) {
    return (
      <View style={styles.container}>
        <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={16}>
          <Ionicons name="arrow-back" size={24} color={colors.ink} />
        </Pressable>
        <Text style={styles.notFoundText}>{t('tasksDetail.notFound')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={16}>
        <Ionicons name="arrow-back" size={24} color={colors.ink} />
      </Pressable>

      <Text style={styles.heading}>{t('tasksDetail.title')}</Text>

      <View style={styles.card}>
        <Text style={styles.row}>
          {t('tasksScreen.resourceType')}: {task.payload.resourceType ?? '—'}
        </Text>
        {task.payload.etaMinutes != null && (
          <Text style={styles.row}>
            {t('tasksScreen.eta')}: {t('tasksScreen.minutes', { count: String(task.payload.etaMinutes) })}
          </Text>
        )}
        {task.payload.dispatchId && (
          <Text style={styles.row}>
            {t('tasksDetail.dispatchId')}: {task.payload.dispatchId}
          </Text>
        )}
        {task.payload.message && (
          <Text style={styles.row}>
            {t('tasksDetail.message')}: {task.payload.message}
          </Text>
        )}
      </View>

      <Pressable
        style={[styles.completeButton, completed && styles.completeButtonDone]}
        onPress={() => setCompleted(true)}
        disabled={completed}
      >
        <Ionicons name={completed ? 'checkmark-done' : 'checkmark'} size={22} color={colors.paper} />
        <Text style={styles.completeText}>
          {completed ? t('tasksScreen.completed') : t('tasksScreen.markComplete')}
        </Text>
      </Pressable>

      <Text style={styles.noSyncNote}>{t('tasksScreen.noServerSync')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
    padding: spacing.lg,
    gap: spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  heading: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 24,
    color: colors.ink,
  },
  card: {
    backgroundColor: colors.paper,
    borderRadius: consumerRadius.lg,
    borderWidth: 1,
    borderColor: colors.clay,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 15,
    color: colors.ink,
  },
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 56,
    borderRadius: consumerRadius.md,
    backgroundColor: colors.sage,
  },
  completeButtonDone: {
    backgroundColor: colors.stone,
  },
  completeText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.paper,
  },
  noSyncNote: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: colors.stone,
    textAlign: 'center',
  },
  notFoundText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: colors.stone,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
