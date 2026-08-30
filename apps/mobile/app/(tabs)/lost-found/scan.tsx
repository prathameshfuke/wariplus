import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../../../src/lib/i18nStorageAdapter';

/**
 * Stub placeholder only — deliberately not building camera/QR/BLE-tag scan
 * functionality here, per the plan's explicit scope-creep guard (LOST_PERSON/
 * FOUND_PERSON BLE types and BLE-tag matching are out of this task's scope).
 */
export default function LostFoundScanScreen() {
  const { t } = useTranslationNative(i18nStorageAdapter);

  return (
    <View style={styles.container}>
      <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={16}>
        <Ionicons name="arrow-back" size={24} color={colors.ink} />
      </Pressable>
      <Ionicons name="qr-code-outline" size={72} color={colors.stone} />
      <Text style={styles.text}>{t('lostFoundScreen.scanComingSoon')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
    gap: spacing.md,
    padding: spacing.lg,
  },
  backButton: {
    position: 'absolute',
    top: spacing.lg,
    left: spacing.lg,
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  text: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 16,
    color: colors.stone,
  },
});
