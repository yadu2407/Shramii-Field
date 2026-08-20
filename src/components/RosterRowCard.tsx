import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { RosterRow } from '../types/models';
export function RosterRowCard({ row }: { row: RosterRow }) {
  return <View style={styles.card}><Text style={styles.site}>{row.site.name}</Text><Text>{row.date} · {row.shiftStart}–{row.shiftEnd}</Text><Text>Supervisor: {row.supervisor}</Text><Text>Geofence: {row.site.radiusMeters} m</Text></View>;
}
const styles = StyleSheet.create({ card: { padding: 14, marginHorizontal: 12, marginVertical: 5, borderRadius: 10, backgroundColor: '#F4F7FA' }, site: { fontSize: 16, fontWeight: '700' } });
