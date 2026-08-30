import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../../src/lib/i18nStorageAdapter';
import { getNickname, setNickname, getZoneCode, setZoneCode, ZONE_CODES, type ZoneCode } from '../../src/lib/profileStore';
import { getPhone, clearSession } from '../../src/lib/authStore';
import { setDemoMode } from '../../src/lib/demoMode';
import { router } from 'expo-router';

export default function ProfileScreen() {
  const { t, locale, setLocale } = useTranslationNative(i18nStorageAdapter);
  const [nickname, setNicknameState] = useState('');
  const [zoneCode, setZoneCodeState] = useState<ZoneCode | null>(null);
  const [phone, setPhone] = useState<string | null>(null);

  useEffect(() => {
    getNickname().then((v) => v && setNicknameState(v));
    getZoneCode().then(setZoneCodeState);
    getPhone().then(setPhone);
  }, []);

  const handleNicknameBlur = () => {
    if (nickname.trim()) void setNickname(nickname.trim());
  };

  const handleSelectZone = (code: ZoneCode) => {
    setZoneCodeState(code);
    void setZoneCode(code);
  };

  const handleLogout = async () => {
    await clearSession();
    await setDemoMode(false);
    router.replace('/login');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>{t('mobile.profile')}</Text>

      <Text style={styles.label}>{t('profileScreen.nicknameLabel')}</Text>
      <TextInput
        style={styles.input}
        value={nickname}
        onChangeText={setNicknameState}
        onBlur={handleNicknameBlur}
        placeholder={t('profileScreen.nicknamePlaceholder')}
        placeholderTextColor={colors.stone}
        maxLength={30}
      />

      <Text style={styles.label}>{t('profileScreen.zoneLabel')}</Text>
      <View style={styles.zoneGrid}>
        {ZONE_CODES.map((code) => {
          const active = zoneCode === code;
          return (
            <Pressable
              key={code}
              style={[styles.zoneButton, active && styles.zoneButtonActive]}
              onPress={() => handleSelectZone(code)}
            >
              <Text style={[styles.zoneButtonText, active && styles.zoneButtonTextActive]}>{code}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>{t('profileScreen.phoneLabel')}</Text>
      <View style={styles.readonlyRow}>
        <Ionicons name="call" size={18} color={colors.charcoal} />
        <Text style={styles.readonlyText}>{phone ?? '—'}</Text>
      </View>

      <Text style={styles.label}>{t('profileScreen.languageLabel')}</Text>
      <View style={styles.languageRow}>
        <Pressable
          style={[styles.langButton, locale === 'en' && styles.langButtonActive]}
          onPress={() => setLocale('en')}
        >
          <Text style={[styles.langText, locale === 'en' && styles.langTextActive]}>
            {t('profileScreen.english')}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.langButton, locale === 'mr' && styles.langButtonActive]}
          onPress={() => setLocale('mr')}
        >
          <Text style={[styles.langText, locale === 'mr' && styles.langTextActive]}>
            {t('profileScreen.marathi')}
          </Text>
        </Pressable>
      </View>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out" size={20} color={colors.rust} />
        <Text style={styles.logoutText}>{t('profileScreen.logout')}</Text>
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
  label: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: colors.charcoal,
    marginTop: spacing.md,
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
  zoneGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  zoneButton: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: consumerRadius.md,
    borderWidth: 1,
    borderColor: colors.clay,
    backgroundColor: colors.paper,
  },
  zoneButtonActive: {
    backgroundColor: colors.ember,
    borderColor: colors.ember,
  },
  zoneButtonText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: colors.ink,
  },
  zoneButtonTextActive: {
    color: colors.paper,
  },
  readonlyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
  },
  readonlyText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: colors.ink,
  },
  languageRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  langButton: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: consumerRadius.md,
    borderWidth: 1,
    borderColor: colors.clay,
    backgroundColor: colors.paper,
  },
  langButtonActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  langText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: colors.ink,
  },
  langTextActive: {
    color: colors.paper,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 56,
    marginTop: spacing.xl,
    borderRadius: consumerRadius.md,
    borderWidth: 1,
    borderColor: colors.rust,
  },
  logoutText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: colors.rust,
  },
});
