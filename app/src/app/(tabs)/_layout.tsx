import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="guardaroba" options={{ title: 'Guardaroba' }} />
      <Tabs.Screen name="crea" options={{ title: 'Crea' }} />
      <Tabs.Screen name="desideri" options={{ title: 'Desideri' }} />
      <Tabs.Screen name="profilo" options={{ title: 'Profilo' }} />
    </Tabs>
  );
}