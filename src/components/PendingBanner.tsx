import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSyncSnapshot } from '../sync/useSyncSnapshot';
import { useTranslation } from 'react-i18next';

export function PendingBanner() {
  const items = useSyncSnapshot(); const { t } = useTranslation();
  const pending = items.filter((x) => x.status !== 'dead-letter' && x.status !== 'rejected').length;
  if (!pending) return null;
  return <View style={styles.banner}><Text style={styles.text}>N {t('pending')}</Text></View>;
}
const styles = StyleSheet.create({ banner: { padding: 10, backgroundColor: '#FFF4CC', borderBottomWidth: 1, borderBottomColor: '#E6C45A' }, text: { fontWeight: '700' } });
