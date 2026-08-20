import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { setLocale } from '../i18n';
import { useTranslation } from 'react-i18next';
export function SettingsScreen() { const { t } = useTranslation(); return <View style={styles.root}><Text style={styles.title}>{t('settings')}</Text><Text>Language</Text><Button title={t('english')} onPress={() => void setLocale('en')} /><Button title={t('hindi')} onPress={() => void setLocale('hi')} /></View>; }
const styles = StyleSheet.create({ root: { flex: 1, padding: 24, gap: 12 }, title: { fontSize: 25, fontWeight: '800' } });
