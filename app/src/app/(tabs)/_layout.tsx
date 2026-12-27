import { Tabs } from 'expo-router';
import { type ColorValue, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';

function Dot({ visible, color }: { visible: boolean; color: string }) {
  return (
    <View
      style={{
        width: 5, height: 5, borderRadius: 3, marginTop: 5,
        backgroundColor: visible ? color : 'transparent',
      }}
    />
  );
}

export default function TabsLayout() {
  const c = useTheme();

  const icon =
    (render: (color: string, focused: boolean) => React.ReactNode) =>
    function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
      return (
        <View style={{ alignItems: 'center', marginTop: 10 }}>
          {render(color as string, focused)}
          <Dot visible={focused} color={c.accent} />
        </View>
      );
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        sceneStyle: { backgroundColor: c.bg },
        tabBarActiveTintColor: c.text,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.line,
          borderTopWidth: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: icon((color, focused) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={23} color={color} />
          )),
        }}
      />
      <Tabs.Screen
        name="guardaroba"
        options={{
          tabBarIcon: icon(color => <MaterialCommunityIcons name="hanger" size={25} color={color} />),
        }}
      />
      <Tabs.Screen
        name="desideri"
        options={{
          tabBarIcon: icon((color, focused) => (
            <Ionicons name={focused ? 'bookmark' : 'bookmark-outline'} size={21} color={color} />
          )),
        }}
      />
      <Tabs.Screen
        name="profilo"
        options={{
          tabBarIcon: icon((color, focused) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={color} />
          )),
        }}
      />
    </Tabs>
  );
}