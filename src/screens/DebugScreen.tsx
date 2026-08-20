import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { outboxStore } from '../storage/outboxStore';
export function DebugScreen() { const items = outboxStore.list(); return <View style={styles.root}><Text style={styles.title}>Outbox ({items.length})</Text><FlatList data={items} keyExtractor={(x) => x.id} renderItem={({ item }) => <View style={styles.row}><Text style={styles.bold}>{item.type} · {item.status}</Text><Text>Attempts: {item.attempts} · Next: {item.nextAttemptAt === Number.MAX_SAFE_INTEGER ? 'parked' : new Date(item.nextAttemptAt).toLocaleTimeString()}</Text><Text numberOfLines={2}>Error: {item.lastError ?? '—'}</Text></View>} /></View>; }
const styles = StyleSheet.create({ root: { flex: 1 }, title: { padding: 14, fontSize: 22, fontWeight: '800' }, row: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#DDD' }, bold: { fontWeight: '700' } });
