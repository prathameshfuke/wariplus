import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, ScrollView, TextInput } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../src/lib/i18nStorageAdapter';
import { useMeshBridge } from '../src/ble/useMeshBridge';
import { getZoneCode } from '../src/lib/profileStore';
import { resolveZoneId } from '../src/lib/zoneLookup';

/**
 * Incident types mirror the `IncidentType` Prisma enum (see
 * packages/shared-types — re-exported there as a type only, no runtime
 * values, so the literal list is kept here). Severity defaults to HIGH for
 * every emergency report — a non-technical field user should never be asked
 * to triage severity themselves; the control room does that.
 */
const INCIDENT_TYPES = [
  { value: 'MEDICAL', icon: 'medkit', labelKey: 'emergency.medical' },
  { value: 'STAMPEDE', icon: 'body', labelKey: 'emergency.stampede' },
  { value: 'FIRE', icon: 'flame', labelKey: 'emergency.fire' },
  { value: 'MISSING_PERSON', icon: 'person-remove', labelKey: 'emergency.missingPerson' },
  { value: 'ALTERCATION', icon: 'warning', labelKey: 'emergency.altercation' },
  { value: 'OTHER', icon: 'ellipsis-horizontal-circle', labelKey: 'emergency.other' },
] as const;

type IncidentTypeValue = (typeof INCIDENT_TYPES)[number]['value'];

const HOLD_DURATION_MS = 2500;

export default function EmergencyScreen() {
  const { t } = useTranslationNative(i18nStorageAdapter);
  const { sendEmergency } = useMeshBridge();
  const [selectedType, setSelectedType] = useState<IncidentTypeValue | null>(null);
  const [description, setDescription] = useState('');
  const [zoneId, setZoneId] = useState<string | null>(null);
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'sent' | 'queued' | 'failed'>('idle');

  const progress = useRef(new Animated.Value(0)).current;
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    getZoneCode()
      .then(resolveZoneId)
      .then(setZoneId);
  }, []);

  const resetProgress = () => {
    progress.stopAnimation();
    progress.setValue(0);
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const handlePressIn = () => {
    if (!selectedType || !zoneId || sendState === 'sending') return;
    Animated.timing(progress, {
      toValue: 1,
      duration: HOLD_DURATION_MS,
      useNativeDriver: false,
    }).start();
    holdTimer.current = setTimeout(() => {
      void handleConfirmed();
    }, HOLD_DURATION_MS);
  };

  const handlePressOut = () => {
    if (sendState === 'sending') return;
    resetProgress();
  };

  const handleConfirmed = async () => {
    if (!selectedType || !zoneId) return;
    setSendState('sending');
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const result = await sendEmergency({
      zoneId,
      type: selectedType,
      severity: 'HIGH',
      description: description.trim() || undefined,
    });
    setSendState(result.status);
  };

  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  if (sendState === 'sent' || sendState === 'queued' || sendState === 'failed') {
    const meta =
      sendState === 'sent'
        ? { icon: 'checkmark-circle' as const, color: colors.sage, textKey: 'emergency.sent' }
        : sendState === 'queued'
          ? { icon: 'cloud-upload' as const, color: colors.burnt, textKey: 'emergency.queued' }
          : { icon: 'close-circle' as const, color: colors.rust, textKey: 'emergency.failed' };
    return (
      <View style={styles.resultContainer}>
        <Ionicons name={meta.icon} size={72} color={meta.color} />
        <Text style={[styles.resultText, { color: meta.color }]}>{t(meta.textKey)}</Text>
        <Pressable style={styles.doneButton} onPress={() => router.back()}>
          <Text style={styles.doneButtonText}>{t('common.confirm')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable style={styles.closeButton} onPress={() => router.back()} hitSlop={16}>
        <Ionicons name="close" size={28} color={colors.charcoal} />
      </Pressable>

      <Text style={styles.title}>{t('mobile.emergency')}</Text>
      <Text style={styles.subtitle}>{t('emergency.selectType')}</Text>

      <View style={styles.typeGrid}>
        {INCIDENT_TYPES.map((item) => {
          const active = selectedType === item.value;
          return (
            <Pressable
              key={item.value}
              style={[styles.typeButton, active && styles.typeButtonActive]}
              onPress={() => setSelectedType(item.value)}
            >
              <Ionicons name={item.icon as any} size={28} color={active ? colors.paper : colors.ink} />
              <Text style={[styles.typeLabel, active && styles.typeLabelActive]}>{t(item.labelKey)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>{t('emergency.descriptionLabel')}</Text>
      <TextInput
        style={styles.descriptionInput}
        value={description}
        onChangeText={setDescription}
        placeholder={t('emergency.descriptionPlaceholder')}
        placeholderTextColor={colors.stone}
        multiline
        maxLength={200}
      />

      <Text style={styles.instructions}>{t('emergency.holdInstructions')}</Text>

      <Pressable
        style={[styles.holdButton, (!selectedType || !zoneId) && styles.holdButtonDisabled]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={!selectedType || !zoneId || sendState === 'sending'}
      >
        <Animated.View style={[styles.holdFill, { width: barWidth }]} />
        <Ionicons name="alert-circle" size={28} color={colors.paper} style={styles.holdIcon} />
        <Text style={styles.holdButtonText}>{t('emergency.holdToConfirm')}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.cream,
    padding: spacing.lg,
    gap: spacing.md,
  },
  closeButton: {
    alignSelf: 'flex-end',
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 28,
    color: colors.rust,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: colors.charcoal,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  typeButton: {
    width: '30%',
    minHeight: 88,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.clay,
    borderRadius: consumerRadius.lg,
    padding: spacing.sm,
  },
  typeButtonActive: {
    backgroundColor: colors.rust,
    borderColor: colors.rust,
  },
  typeLabel: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: colors.ink,
    textAlign: 'center',
  },
  typeLabelActive: {
    color: colors.paper,
  },
  label: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: colors.charcoal,
    marginTop: spacing.sm,
  },
  descriptionInput: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.clay,
    borderRadius: consumerRadius.md,
    padding: spacing.md,
    minHeight: 72,
    textAlignVertical: 'top',
  },
  instructions: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: colors.stone,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  holdButton: {
    marginTop: spacing.sm,
    minHeight: 72,
    borderRadius: consumerRadius.lg,
    backgroundColor: colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  holdButtonDisabled: {
    opacity: 0.4,
  },
  holdFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.rust,
  },
  holdIcon: {
    zIndex: 1,
  },
  holdButtonText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: colors.paper,
    zIndex: 1,
  },
  resultContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
    gap: spacing.md,
    padding: spacing.lg,
  },
  resultText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    textAlign: 'center',
  },
  doneButton: {
    minHeight: 56,
    paddingHorizontal: spacing.xl,
    borderRadius: consumerRadius.md,
    backgroundColor: colors.ember,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  doneButtonText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.paper,
  },
});
