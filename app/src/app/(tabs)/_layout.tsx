import { router, Tabs } from 'expo-router';
import { View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';

export default function TabsLayout() {
  const c = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: c.bg },
        tabBarActiveTintColor: c.text,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.line },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="guardaroba"
        options={{
          title: 'Guardaroba',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="hanger" size={26} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="crea"
        listeners={{
          tabPress: e => {
            e.preventDefault();        // non cambiare scheda
            router.push('/nuovo');     // apri la schermata di creazione
          },
        }}
        options={{
          title: '',
          tabBarLabel: () => null,
          tabBarIcon: () => (
            <View
              style={{
                width: 48, height: 40, borderRadius: 14, backgroundColor: c.text,
                alignItems: 'center', justifyContent: 'center', marginTop: 12,
              }}
            >
              <Ionicons name="add" size={26} color={c.bg} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="desideri"
        options={{
          title: 'Desideri',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'bookmark' : 'bookmark-outline'} size={22} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="profilo"
        options={{
          title: 'Profilo',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={23} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}