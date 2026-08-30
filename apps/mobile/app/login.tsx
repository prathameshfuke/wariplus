import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../src/lib/i18nStorageAdapter';
import { apiPost } from '../src/lib/apiClient';
import { setSession, type AuthRole } from '../src/lib/authStore';

interface DevLoginResponse {
  token: string;
  user: { id: string; name: string; role: string };
}

export default function LoginScreen() {
  const { t } = useTranslationNative(i18nStorageAdapter);
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<AuthRole>('LEADER');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!phone.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const data = await apiPost<DevLoginResponse>('/api/v1/auth/dev-login', { phone: phone.trim(), role });
      await setSession(data.token, phone.trim(), role);
      router.replace('/(tabs)/home');
    } catch {
      setError(t('auth.loginFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Ionicons name="shield-checkmark" size={56} color={colors.ember} />
      <Text style={styles.title}>{t('auth.title')}</Text>

      <Text style={styles.label}>{t('auth.phoneLabel')}</Text>
      <TextInput
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
        placeholder={t('auth.phonePlaceholder')}
        placeholderTextColor={colors.stone}
        keyboardType="phone-pad"
        maxLength={15}
      />

      <Text style={styles.label}>{t('auth.roleLabel')}</Text>
      <View style={styles.roleRow}>
        <Pressable
          onPress={() => setRole('LEADER')}
          style={[styles.roleButton, role === 'LEADER' && styles.roleButtonActive]}
        >
          <Ionicons
            name="star"
            size={20}
            color={role === 'LEADER' ? colors.paper : colors.ink}
          />
          <Text style={[styles.roleText, role === 'LEADER' && styles.roleTextActive]}>
            {t('auth.leader')}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setRole('VOLUNTEER')}
          style={[styles.roleButton, role === 'VOLUNTEER' && styles.roleButtonActive]}
        >
          <Ionicons
            name="people"
            size={20}
            color={role === 'VOLUNTEER' ? colors.paper : colors.ink}
          />
          <Text style={[styles.roleText, role === 'VOLUNTEER' && styles.roleTextActive]}>
            {t('auth.volunteer')}
          </Text>
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="warning" size={18} color={colors.rust} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <Pressable
        style={[styles.submitButton, (!phone.trim() || submitting) && styles.submitButtonDisabled]}
        onPress={handleLogin}
        disabled={!phone.trim() || submitting}
      >
        {submitting ? (
          <ActivityIndicator color={colors.paper} />
        ) : (
          <>
            <Ionicons name="log-in" size={22} color={colors.paper} />
            <Text style={styles.submitText}>{t('auth.login')}</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: 'stretch',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 28,
    color: colors.ink,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  label: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: colors.charcoal,
    marginTop: spacing.sm,
  },
  input: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.clay,
    borderRadius: consumerRadius.md,
    paddingHorizontal: spacing.md,
    minHeight: 56,
  },
  roleRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 56,
    borderRadius: consumerRadius.md,
    borderWidth: 1,
    borderColor: colors.clay,
    backgroundColor: colors.paper,
  },
  roleButtonActive: {
    backgroundColor: colors.ember,
    borderColor: colors.ember,
  },
  roleText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: colors.ink,
  },
  roleTextActive: {
    color: colors.paper,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  errorText: {
    fontFamily: 'Manrope_400Regular',
    color: colors.rust,
    fontSize: 13,
    flexShrink: 1,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 56,
    borderRadius: consumerRadius.md,
    backgroundColor: colors.ember,
    marginTop: spacing.lg,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.paper,
  },
});
