import React, { useEffect } from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../navigation/types';
import { useRosterStore } from '../state/rosterStore';
import { useAuthStore } from '../state/authStore';
import { PendingBanner } from '../components/PendingBanner';
import { RosterRowCard } from '../components/RosterRowCard';
import { syncEngine } from '../sync/syncEngine';

export function HomeScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Home'>) {
  const { t } = useTranslation();

  const rows = useRosterStore((s) => s.rows);
  const updatedAt = useRosterStore((s) => s.updatedAt);
  const hydrate = useRosterStore((s) => s.hydrate);
  const revalidate = useRosterStore((s) => s.revalidate);

  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    void hydrate().then(() => {
      void revalidate().catch(() => undefined);
    });

    void syncEngine.run();
  }, [hydrate, revalidate]);

  const ago = updatedAt
    ? `${Math.max(
        0,
        Math.round((Date.now() - updatedAt) / 60000),
      )}m ago`
    : 'never';

  const Header = () => (
    <View>
      <PendingBanner />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t('home')}</Text>

        <ActionButton
          title="SYNC"
          onPress={() => void syncEngine.run()}
          variant="primary"
        />
      </View>

      <Text style={styles.updated}>
        {t('updated', { time: ago })}
      </Text>

      {/* Main actions */}
      <View style={styles.actions}>
        <ActionButton
          title={t('incident')}
          onPress={() => navigation.navigate('Incident')}
          variant="primary"
        />

        <ActionButton
          title={t('scan')}
          onPress={() => navigation.navigate('Checkpoint')}
          variant="primary"
        />

        <ActionButton
          title={t('debug')}
          onPress={() => navigation.navigate('Debug')}
        />

        <ActionButton
          title={t('settings')}
          onPress={() => navigation.navigate('Settings')}
        />

        <ActionButton
          title="LOGOUT"
          onPress={() => void logout()}
        />
      </View>

      <Text style={styles.sectionTitle}>Duty roster</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.root}>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RosterRowCard row={item} />}

        ListHeaderComponent={Header}

        contentContainerStyle={styles.listContent}

        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}

        removeClippedSubviews={true}

        showsVerticalScrollIndicator={true}
      />
    </SafeAreaView>
  );
}

type ActionButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'default';
};

function ActionButton({
  title,
  onPress,
  variant = 'default',
}: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.primaryButton,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          variant === 'primary' && styles.primaryButtonText,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },

  listContent: {
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 6,
  },

  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#111827',
  },

  updated: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    fontSize: 16,
    color: '#6B7280',
  },

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    gap: 8,
    marginBottom: 12,
  },

  button: {
    backgroundColor: '#E5E7EB',
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',

    elevation: 2,
  },

  primaryButton: {
    backgroundColor: '#2196F3',
  },

  buttonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },

  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },

  primaryButtonText: {
    color: '#FFFFFF',
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 10,
  },
});