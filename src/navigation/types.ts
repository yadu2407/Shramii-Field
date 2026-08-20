export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Punch: { rosterId: string; kind: 'in' | 'out' };
  Incident: undefined;
  Debug: undefined;
  Settings: undefined;
  Checkpoint: undefined;
};
