import React, { useMemo, useState } from 'react';
import { Alert, Button, StyleSheet, Text, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useRosterStore } from '../state/rosterStore';
import { outboxStore } from '../storage/outboxStore';
import { createPunch } from '../domain/punchService';
import { useTranslation } from 'react-i18next';

export function PunchScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Punch'>) {
  const { t } = useTranslation(); const row = useRosterStore((s) => s.rows.find((x) => x.id === route.params.rosterId)); const [busy, setBusy] = useState(false);
  const existingIn = useMemo(() => outboxStore.listPunches().find((p) => p.rosterId === route.params.rosterId && p.kind === 'in' && p.status !== 'rejected' && p.status !== 'dead-letter'), [route.params.rosterId]);
  if (!row) return <View style={styles.container}><Text>Roster item not found.</Text></View>;
  const punch = async () => {
    if (route.params.kind === 'out' && !existingIn) { Alert.alert('Punch out', 'Punch-in is required first.'); return; }
    setBusy(true);
    try {
      const supported = await LocalAuthentication.hasHardwareAsync();
      if (supported) { const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Confirm punch' }); if (!result.success) throw new Error('Biometric verification cancelled.'); }
      const result = await createPunch(route.params.kind, row, existingIn ? { id: `ob_${existingIn.id}` } : undefined);
      Alert.alert(route.params.kind === 'in' ? t('punchIn') : t('punchOut'), result.mock ? t('mock') : t('offlineConfirmed'), [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) { const msg = e instanceof Error ? e.message : 'Punch failed'; Alert.alert('Punch', msg === 'accuracy' ? t('accuracy') : msg === 'outside-geofence' ? t('outside') : msg); } finally { setBusy(false); }
  };
  return <View style={styles.container}><Text style={styles.title}>{route.params.kind === 'in' ? t('punchIn') : t('punchOut')}</Text><Text>{row.site.name}</Text><Text>{row.shiftStart}–{row.shiftEnd}</Text><Button title={busy ? 'Working…' : t('selfie')} disabled={busy} onPress={() => void punch()} /></View>;
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 24, gap: 14 }, title: { fontSize: 26, fontWeight: '800' } });
