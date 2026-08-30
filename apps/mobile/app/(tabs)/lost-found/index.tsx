import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../../../src/lib/i18nStorageAdapter';
import { useMeshBridge } from '../../../src/ble/useMeshBridge';
import { apiPost } from '../../../src/lib/apiClient';
import { getToken } from '../../../src/lib/authStore';
import { getZoneCode } from '../../../src/lib/profileStore';
import { resolveZoneId } from '../../../src/lib/zoneLookup';

/**
 * Explicitly online-only per the plan's confirmed BLE scope cut —
 * LOST_PERSON/FOUND_PERSON are not among the 5 in-scope mesh message types.
 * Submit is disabled while offline rather than silently failing (see
 * AGENTS.md's "never leave the user wondering whether a report reached the
 * server" rule).
 */
export default function LostFoundScreen() {
  const { t } = useTranslationNative(i18nStorageAdapter);
  const { connectionState } = useMeshBridge();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [description, setDescription] = useState('');
  const [state, setState] = useState<'idle' | 'submitting' | 'submitted' | 'failed'>('idle');

  const isOnline = connectionState === 'online';

  const handleSubmit = async () => {
    if (!description.trim() || !isOnline) return;
    setState('submitting');
    try {
      const token = await getToken();
      const zoneId = await getZoneCode().then(resolveZoneId);
      await apiPost(
        '/api/v1/lost-found',
        {
          name: name.trim() || undefined,
          age: age.trim() ? Number(age.trim()) : undefined,
          description: description.trim(),
          zoneId: zoneId ?? undefined,
        },
        token ?? undefined
      );
      setState('submitted');
      setName('');
      setAge('');
      setDescription('');
    } catch {
      setState('failed');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>{t('lostFoundScreen.title')}</Text>

      {!isOnline && (
        <View style={styles.offlineNotice}>
          <Ionicons name="cloud-offline" size={20} color={colors.rust} />
          <Text style={styles.offlineText}>{t('lostFoundScreen.requiresInternet')}</Text>
        </View>
      )}

      <Text style={styles.label}>{t('lostFoundScreen.nameLabel')}</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholderTextColor={colors.stone}
      />

      <Text style={styles.label}>{t('lostFoundScreen.ageLabel')}</Text>
      <TextInput
        style={styles.input}
        value={age}
        onChangeText={setAge}
        keyboardType="number-pad"
        placeholderTextColor={colors.stone}
      />

      <Text style={styles.label}>{t('lostFoundScreen.descriptionLabel')}</Text>
      <TextInput
        style={[styles.input, styles.descriptionInput]}
        value={description}
        onChangeText={setDescription}
        placeholder={t('lostFoundScreen.descriptionPlaceholder')}
        placeholderTextColor={colors.stone}
        multiline
      />

      {state === 'submitted' && (
        <Text style={styles.successText}>{t('lostFoundScreen.submitted')}</Text>
      )}
      {state === 'failed' && <Text style={styles.errorText}>{t('lostFoundScreen.submitFailed')}</Text>}

      <Pressable
        style={[styles.submitButton, (!isOnline || !description.trim()) && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={!isOnline || !description.trim() || state === 'submitting'}
      >
        <Ionicons name="send" size={20} color={colors.paper} />
        <Text style={styles.submitText}>{t('lostFoundScreen.submit')}</Text>
      </Pressable>

      <Pressable style={styles.scanLink} onPress={() => router.push('/(tabs)/lost-found/scan')}>
        <Ionicons name="qr-code" size={18} color={colors.blueGray} />
        <Text style={styles.scanLinkText}>{t('lostFoundScreen.scanComingSoon')}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.cream,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  heading: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 26,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.apricot,
    borderRadius: consumerRadius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  offlineText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: colors.burnt,
    flex: 1,
  },
  label: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: colors.charcoal,
    marginTop: spacing.sm,
  },
  input: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.clay,
    borderRadius: consumerRadius.md,
    paddingHorizontal: spacing.md,
    minHeight: 56,
  },
  descriptionInput: {
    minHeight: 88,
    textAlignVertical: 'top',
    paddingTop: spacing.sm,
  },
  successText: {
    fontFamily: 'Manrope_500Medium',
    color: colors.sage,
    fontSize: 14,
    marginTop: spacing.sm,
  },
  errorText: {
    fontFamily: 'Manrope_500Medium',
    color: colors.rust,
    fontSize: 14,
    marginTop: spacing.sm,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 56,
    borderRadius: consumerRadius.md,
    backgroundColor: colors.ember,
    marginTop: spacing.md,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.paper,
  },
  scanLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 44,
    marginTop: spacing.sm,
  },
  scanLinkText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: colors.blueGray,
  },
});
