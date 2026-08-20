import { useEffect, useState } from 'react';
import type { OutboxItem } from '../types/models';
import { syncEngine } from './syncEngine';

export function useSyncSnapshot(): OutboxItem[] {
  const [items, setItems] = useState<OutboxItem[]>(() => {
    return syncEngine.snapshot();
  });

  useEffect(() => {
    const unsubscribe = syncEngine.subscribe(() => {
      setItems(syncEngine.snapshot());
    });

    // Get the latest value after subscribing.
    setItems(syncEngine.snapshot());

    return unsubscribe;
  }, []);

  return items;
}