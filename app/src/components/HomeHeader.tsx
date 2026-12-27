import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';

export function HomeHeader() {
  const c = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.logo, { color: c.text }]}>
        fitcheck<Text style={{ color: c.accent }}>.</Text>
      </Text>
      <View style={styles.icons}>
        <Ionicons name="search-outline" size={24} color={c.text} />
        <Ionicons name="notifications-outline" size={24} color={c.text} />
        <Ionicons name="paper-plane-outline" size={22} color={c.text} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 4, paddingBottom: 10,
  },
  logo: { fontSize: 26, fontWeight: '800', letterSpacing: -1 },
  icons: { flexDirection: 'row', gap: 18 },
});