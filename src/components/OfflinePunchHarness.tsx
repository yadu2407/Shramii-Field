import React from 'react';
import { Button, Text, View } from 'react-native';
import { outboxStore } from '../storage/outboxStore';

export function OfflinePunchHarness() {
  const [queued, setQueued] = React.useState(false);
  return <View><Text testID="status">{queued ? 'queued' : 'ready'}</Text><Button title="Punch" onPress={() => { outboxStore.put({ id:'integration-punch', type:'punch', entityId:'punch', payload:'{}', status:'queued', attempts:0, nextAttemptAt:Date.now(), createdAt:Date.now() }); setQueued(true); }} /></View>;
}
