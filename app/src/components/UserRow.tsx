import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { User } from '@/types';

type Props = {
  user: User;
  bottone: string;
  bottonePieno?: boolean;       // nero (Segui) o grigio (Rimuovi / Segui già)
  onBottone: () => void;
  seguiAncheTu?: () => void;    // mostra "· Segui" accanto al nome
};

export function UserRow({ user, bottone, bottonePieno, onBottone, seguiAncheTu }: Props) {
  const c = useTheme();

  return (
    <View style={styles.row}>
      <Image source={{ uri: user.avatar }} style={styles.avatar} />

      <View style={{ flex: 1 }}>
        <View style={styles.nameRow}>
          <Text style={[styles.username, { color: c.text }]}>{user.username}</Text>
          {seguiAncheTu && (
            <Pressable onPress={seguiAncheTu} hitSlop={8}>
              <Text style={[styles.username, { color: c.accent }]}>· Segui</Text>
            </Pressable>
          )}
        </View>
        <Text style={{ color: c.muted, fontSize: 13 }}>{user.nome}</Text>
      </View>

      <Pressable
        onPress={onBottone}
        style={[styles.btn, { backgroundColor: bottonePieno ? c.text : c.chip }]}
      >
        <Text style={{ color: bottonePieno ? c.bg : c.text, fontWeight: '600', fontSize: 13 }}>
          {bottone}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  username: { fontSize: 14, fontWeight: '600' },
  btn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
});