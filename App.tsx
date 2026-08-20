import React, { useEffect } from 'react';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useAuthStore } from './src/state/authStore';
import { hydrateLocale } from './src/i18n';
import { syncEngine } from './src/sync/syncEngine';
import NetInfo from '@react-native-community/netinfo';

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate);
  useEffect(() => { void hydrate(); void hydrateLocale(); const unsub = NetInfo.addEventListener((state) => { if (state.isConnected) void syncEngine.run(); }); return () => unsub(); }, [hydrate]);
  return <ErrorBoundary><AppNavigator /></ErrorBoundary>;
}
