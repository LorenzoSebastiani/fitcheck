import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { Commento } from '@/types';
import { tempoFa } from '@/utils/format';

type Props = { commento: Commento; onRispondi: (username: string) => void };

export function CommentRow({ commento, onRispondi }: Props) {
  const c = useTheme();
  const toggleLikeCommento = useStore(s => s.toggleLikeCommento);
  const autore = getUser(commento.autoreId);
  const liked = commento.likeIds.includes(CURRENT_USER_ID);

  return (
    <View style={styles.row}>
      <Image source={{ uri: autore.avatar }} style={styles.avatar} />

      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ color: c.text, fontSize: 13 }}>
          <Text style={{ fontWeight: '700' }}>{autore.username}</Text>
          <Text style={{ color: c.muted }}>  {tempoFa(commento.creatoIl)}</Text>
        </Text>
        <Text style={{ color: c.text, fontSize: 14, lineHeight: 19 }}>{commento.testo}</Text>
        <Pressable onPress={() => onRispondi(autore.username)} hitSlop={6}>
          <Text style={{ color: c.muted, fontSize: 12, fontWeight: '600' }}>Rispondi</Text>
        </Pressable>
      </View>

      <Pressable onPress={() => toggleLikeCommento(commento.id)} style={styles.like} hitSlop={8}>
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={16} color={liked ? c.accent : c.muted} />
        {commento.likeIds.length > 0 && (
          <Text style={{ color: c.muted, fontSize: 11 }}>{commento.likeIds.length}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingVertical: 10 },
  avatar: { width: 34, height: 34, borderRadius: 17 },
  like: { alignItems: 'center', gap: 2, paddingTop: 2 },
});