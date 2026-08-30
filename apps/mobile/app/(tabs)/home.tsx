import { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../../src/lib/i18nStorageAdapter';
import { useMeshBridge, type ConnectionState } from '../../src/ble/useMeshBridge';
import { getZoneCode, type ZoneCode } from '../../src/lib/profileStore';
import { BrandMark } from '../../src/components/BrandMark';

function connectivityMeta(state: ConnectionState, t: (key: string) => string) {
  switch (state) {
    case 'online':
      return { icon: 'checkmark-circle' as const, color: colors.sage, label: t('connectivity.online') };
    case 'mesh-only':
      return { icon: 'bluetooth' as const, color: colors.blueGray, label: t('connectivity.meshOnly') };
    case 'offline':
    default:
      return { icon: 'warning' as const, color: colors.rust, label: t('connectivity.offline') };
  }
}

export default function HomeScreen() {
  const { t } = useTranslationNative(i18nStorageAdapter);
  const { isRunning, peers, connectionState, startMesh, stopMesh } = useMeshBridge();
  const [zoneCode, setZoneCode] = useState<ZoneCode | null>(null);
  const [toggling, setToggling] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getZoneCode().then(setZoneCode);
    }, [])
  );

  const connectivity = connectivityMeta(connectionState, t);

  const handleToggleMesh = async () => {
    setToggling(true);
    try {
      if (isRunning) {
        await stopMesh();
      } else {
        await startMesh();
      }
    } finally {
      setToggling(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <BrandMark size={40} />
      </View>

      <Text style={styles.heading}>{t('mobile.home')}</Text>

      <View style={styles.card}>
        <View style={styles.cardRow}>
          <Ionicons name="location" size={22} color={colors.ember} />
          <Text style={styles.cardLabel}>{t('home.yourZone')}</Text>
        </View>
        {zoneCode ? (
          <Text style={styles.zoneValue}>{zoneCode}</Text>
        ) : (
          <Pressable style={styles.linkButton} onPress={() => router.push('/(tabs)/profile')}>
            <Text style={styles.linkText}>{t('home.setZone')}</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardRow}>
          <Ionicons name={connectivity.icon} size={22} color={connectivity.color} />
          <Text style={[styles.cardLabel, { color: connectivity.color }]}>{connectivity.label}</Text>
        </View>
        {isRunning && (
          <Text style={styles.peerText}>{t('home.peersConnected', { count: String(peers.length) })}</Text>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardRow}>
          <Ionicons
            name={isRunning ? 'radio' : 'radio-outline'}
            size={22}
            color={isRunning ? colors.sage : colors.stone}
          />
          <Text style={styles.cardLabel}>{t('home.meshStatus')}</Text>
          <Text style={[styles.statusPill, isRunning ? styles.statusPillOn : styles.statusPillOff]}>
            {isRunning ? t('home.meshRunning') : t('home.meshStopped')}
          </Text>
        </View>
        <Pressable
          style={[styles.toggleButton, isRunning ? styles.toggleButtonStop : styles.toggleButtonStart]}
          onPress={handleToggleMesh}
          disabled={toggling}
        >
          {toggling ? (
            <ActivityIndicator color={colors.paper} />
          ) : (
            <>
              <Ionicons name={isRunning ? 'stop-circle' : 'play-circle'} size={22} color={colors.paper} />
              <Text style={styles.toggleText}>{isRunning ? t('home.stopMesh') : t('home.startMesh')}</Text>
            </>
          )}
        </Pressable>
      </View>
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
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  heading: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 26,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.paper,
    borderRadius: consumerRadius.lg,
    borderWidth: 1,
    borderColor: colors.clay,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardLabel: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: colors.ink,
    flex: 1,
  },
  zoneValue: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: colors.ember,
  },
  linkButton: {
    minHeight: 44,
    justifyContent: 'center',
  },
  linkText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: colors.blueGray,
    textDecorationLine: 'underline',
  },
  peerText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: colors.charcoal,
  },
  statusPill: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: consumerRadius.sm,
    overflow: 'hidden',
  },
  statusPillOn: {
    backgroundColor: colors.apricot,
    color: colors.burnt,
  },
  statusPillOff: {
    backgroundColor: colors.clay,
    color: colors.charcoal,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 56,
    borderRadius: consumerRadius.md,
  },
  toggleButtonStart: {
    backgroundColor: colors.sage,
  },
  toggleButtonStop: {
    backgroundColor: colors.rust,
  },
  toggleText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.paper,
  },
});
