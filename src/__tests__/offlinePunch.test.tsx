import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { OfflinePunchHarness } from '../components/OfflinePunchHarness';
import { outboxStore } from '../storage/outboxStore';

beforeEach(() => outboxStore.clear());

test('RNTL offline punch flow writes durable queued intent', () => {
  const screen = render(<OfflinePunchHarness />);
  fireEvent.press(screen.getByText('Punch'));
  expect(screen.getByTestId('status').props.children).toBe('queued');
  expect(outboxStore.list()[0]?.status).toBe('queued');
});
