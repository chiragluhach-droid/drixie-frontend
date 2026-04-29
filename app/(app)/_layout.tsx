// app/(app)/_layout.tsx
// Authenticated app group - handles all authenticated screens
import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="screens/NewRequestScreen" />
      <Stack.Screen name="screens/Details" />
      <Stack.Screen name="requestForm/[category]" />
      <Stack.Screen name="screens/RequestSuccessScreen" />
      <Stack.Screen name="screens/track_req" />
      <Stack.Screen name="screens/HelpdeskContactScreen" />
      <Stack.Screen name="screens/NotificationScreen" />
      <Stack.Screen name="screens/PendingActionsScreen" />
      <Stack.Screen name="views/Community" />
    </Stack>
  );
}
