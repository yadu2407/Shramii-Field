import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { LoginScreen } from '../screens/LoginScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { PunchScreen } from '../screens/PunchScreen';
import { IncidentScreen } from '../screens/IncidentScreen';
import { DebugScreen } from '../screens/DebugScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { CheckpointScreen } from '../screens/CheckpointScreen';
import { useAuthStore } from '../state/authStore';

const Stack = createNativeStackNavigator<RootStackParamList>();
export function AppNavigator() {
  const authenticated = useAuthStore((s) => s.authenticated);
  return <NavigationContainer><Stack.Navigator screenOptions={{ headerBackTitle: 'Back' }}>{authenticated ? <><Stack.Screen name="Home" component={HomeScreen} /><Stack.Screen name="Punch" component={PunchScreen} /><Stack.Screen name="Incident" component={IncidentScreen} /><Stack.Screen name="Debug" component={DebugScreen} /><Stack.Screen name="Settings" component={SettingsScreen} /><Stack.Screen name="Checkpoint" component={CheckpointScreen} /></> : <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />}</Stack.Navigator></NavigationContainer>;
}
