import React, { useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../state/authStore';
export function LoginScreen() {
  const { t } = useTranslation(); const [phone, setPhone] = useState('9876543210'); const [otp, setOtp] = useState(''); const [sent, setSent] = useState(false);
  const sendOtp = useAuthStore((s) => s.sendOtp); const verify = useAuthStore((s) => s.verify);
  return <View style={styles.container}><Text style={styles.title}>Shramii Field</Text><TextInput style={styles.input} keyboardType="phone-pad" value={phone} onChangeText={setPhone} placeholder={t('phone')} /><Button title={t('sendOtp')} onPress={async () => { try { await sendOtp(phone); setSent(true); } catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'Failed'); } }} />{sent && <><TextInput style={styles.input} keyboardType="number-pad" value={otp} onChangeText={setOtp} placeholder={t('otp')} /><Button title={t('verify')} onPress={async () => { try { await verify(otp); } catch (e) { Alert.alert('Login', e instanceof Error ? e.message : t('invalidOtp')); } }} /></>}</View>;
}
const styles = StyleSheet.create({ container: { flex: 1, justifyContent: 'center', padding: 24, gap: 14 }, title: { fontSize: 30, fontWeight: '800', marginBottom: 12 }, input: { borderWidth: 1, borderColor: '#AAA', borderRadius: 8, padding: 12, fontSize: 17 } });
