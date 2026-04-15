import { Stack } from 'expo-router';
import { TodoProvider } from '@/context/_todo-context';

export default function RootLayout() {
  return (
    <TodoProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="categories" options={{ title: 'Tags', presentation: 'card' }} />
        <Stack.Screen name="search" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
        <Stack.Screen name="bin" options={{ presentation: 'modal' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
    </TodoProvider>
  );
}