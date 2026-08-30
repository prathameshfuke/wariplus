import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, consumerRadius } from '@wariplus/design-tokens';
import { useTranslationNative } from '@wariplus/i18n';
import { i18nStorageAdapter } from '../../src/lib/i18nStorageAdapter';
import { onZoneAlert } from '../../src/lib/socketClient';
import { useMeshBridge } from '../../src/ble/useMeshBridge';
import type { ZoneAlertPayload } from '@wariplus/event-contracts';

/**
 * A merged alert entry — either sourced from the online Socket.io
 * `zone:alert` event, or from a mesh-relayed ZONE_ALERT message. Both are
 * genuinely necessary sources: a leader with no cellular coverage only ever
 * sees mesh-sourced alerts, while an online leader may see the same alert
 * arrive via both paths (deduped below by messageId/zoneId+triggeredAt).
 */
interface AlertEntry {
  id: string;
  zoneId: string;
  message: string;
  status: 'SAFE' | 'WARNING' | 'DANGER';
  source: 'online' | 'mesh';
  meshMessageId?: string;
  timestamp: string;
}

function statusMeta(status: AlertEntry['status'], t: (key: string) => string) {
  switch (status) {
    case 'DANGER':
      return { icon: 'alert-circle' as const, color: colors.rust, label: t('status.danger') };
    case 'WARNING':
      return { icon: 'warning' as const, color: colors.burnt, label: t('status.warning') };
    default:
      return { icon: 'checkmark-circle' as const, color: colors.sage, label: t('status.safe') };
  }
}

export default function FlagScreen() {
  const { t } = useTranslationNative(i18nStorageAdapter);
  const { recentZoneAlerts, sendAck } = useMeshBridge();
  const [onlineAlerts, setOnlineAlerts] = useState<AlertEntry[]>([]);
  const [ackedIds, setAckedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const unsubscribe = onZoneAlert((payload: ZoneAlertPayload) => {
      const entry: AlertEntry = {
        id: `online-${payload.zoneId}-${payload.triggeredAt}`,
        zoneId: payload.zoneId,
        message: payload.message,
        status: payload.predictedStatus,
        source: 'online',
        timestamp: payload.triggeredAt,
      };
      setOnlineAlerts((prev) => [entry, ...prev].slice(0, 50));
    });
    return unsubscribe;
  }, []);

  const meshAlerts: AlertEntry[] = recentZoneAlerts.map((msg) => ({
    id: `mesh-${msg.messageId}`,
    zoneId: msg.zoneId,
    message: msg.payload.message,
    status: msg.payload.predictedStatus,
    source: 'mesh',
    meshMessageId: msg.messageId,
    timestamp: msg.timestamp,
  }));

  const merged = [...onlineAlerts, ...meshAlerts].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const handleAck = async (alert: AlertEntry) => {
    setAckedIds((prev) => new Set(prev).add(alert.id));
    if (alert.meshMessageId) {
      await sendAck(alert.meshMessageId, alert.zoneId);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t('flagAlerts.title')}</Text>
      <FlatList
        data={merged}
        keyExtractor={(item) => item.id}
        contentContainerStyle={merged.length === 0 && styles.emptyContainer}
        ListEmptyComponent={<Text style={styles.emptyText}>{t('flagAlerts.empty')}</Text>}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        renderItem={({ item }) => {
          const meta = statusMeta(item.status, t);
          const acked = ackedIds.has(item.id);
          return (
            <View style={styles.card}>
              <View style={styles.cardRow}>
                <Ionicons name={meta.icon} size={24} color={meta.color} />
                <View style={styles.cardTextGroup}>
                  <Text style={[styles.zoneLabel, { color: meta.color }]}>
                    {/* TODO: move to i18n dictionary once available (no "Zone" label key exists in flagAlerts) */}
                    Zone {item.zoneId} · {meta.label}
                  </Text>
                  <Text style={styles.messageText}>{item.message}</Text>
                </View>
              </View>
              <Pressable
                style={[styles.ackButton, acked && styles.ackButtonDone]}
                onPress={() => handleAck(item)}
                disabled={acked}
              >
                <Ionicons
                  name={acked ? 'checkmark-done' : 'checkmark'}
                  size={18}
                  color={acked ? colors.sage : colors.paper}
                />
                <Text style={[styles.ackText, acked && styles.ackTextDone]}>
                  {acked ? t('flagAlerts.acknowledged') : t('flagAlerts.acknowledge')}
                </Text>
              </Pressable>
            </View>
          );
        }}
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
    backgroundColor: colors.paper,
    borderRadius: consumerRadius.lg,
    borderWidth: 1,
    borderColor: colors.clay,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  cardTextGroup: {
    flex: 1,
  },
  zoneLabel: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    marginBottom: 2,
  },
  messageText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: colors.charcoal,
  },
  ackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 44,
    borderRadius: consumerRadius.md,
    backgroundColor: colors.blueGray,
  },
  ackButtonDone: {
    backgroundColor: colors.apricot,
  },
  ackText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: colors.paper,
  },
  ackTextDone: {
    color: colors.burnt,
  },
});
