import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

interface State { hasError: boolean }
export class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(): State { return { hasError: true }; }
  componentDidCatch(error: Error) { console.error('Shramii crash boundary', error); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return <View style={styles.container}><Text style={styles.title}>Something went wrong</Text><Text>Local data is preserved. Restart the screen safely.</Text><Button title="Try again" onPress={() => this.setState({ hasError: false })} /></View>;
  }
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 24, justifyContent: 'center', gap: 12 }, title: { fontSize: 22, fontWeight: '700' } });
