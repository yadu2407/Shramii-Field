import React, { useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { queueIncident } from '../domain/incidentService';
import type { IncidentSeverity } from '../types/models';
import { useTranslation } from 'react-i18next';
export function IncidentScreen() {
  const { t } = useTranslation(); const [category, setCategory] = useState('Safety'); const [description, setDescription] = useState(''); const [severity, setSeverity] = useState<IncidentSeverity>('medium'); const [photos, setPhotos] = useState<string[]>([]);
  const addPhoto = async () => { const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.5 }); if (!r.canceled && r.assets[0] && photos.length < 3) setPhotos((x) => [...x, r.assets[0].uri]); };
  return <View style={styles.container}><Text style={styles.title}>{t('incident')}</Text><TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder={t('category')} /><TextInput style={[styles.input, styles.multi]} value={description} onChangeText={setDescription} placeholder={t('description')} multiline /><Text>{t('severity')}: {severity}</Text><View style={styles.row}><Button title="Low" onPress={() => setSeverity('low')} /><Button title="Medium" onPress={() => setSeverity('medium')} /><Button title="High" onPress={() => setSeverity('high')} /><Button title="Critical" onPress={() => setSeverity('critical')} /></View><Button title={`Photos ${photos.length}/3`} onPress={() => void addPhoto()} /><Button title={t('submit')} onPress={() => { if (!description.trim()) { Alert.alert('Incident', 'Description is required.'); return; } void queueIncident(category, description, severity, photos).then(() => { Alert.alert('Incident', 'Saved offline and queued.'); setDescription(''); setPhotos([]); }).catch((error) => { const message = error instanceof Error ? error.message : 'Could not save incident.'; Alert.alert('Incident', message); }); }} /></View>;
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 24, gap: 12 }, title: { fontSize: 25, fontWeight: '800' }, input: { borderWidth: 1, borderColor: '#AAA', borderRadius: 8, padding: 12 }, multi: { minHeight: 130, textAlignVertical: 'top' }, row: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 } });
