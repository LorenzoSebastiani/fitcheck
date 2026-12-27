import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { fonts } from '@/constants/theme';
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

  const like = () => {
    Haptics.selectionAsync();
    toggleLikeCommento(commento.id);
  };

  return (
    <View style={styles.row}>
      <Image source={{ uri: autore.avatar }} style={[styles.avatar, { backgroundColor: c.chip }]} />

      <View style={{ flex: 1, gap: 3 }}>
        <View style={styles.head}>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: c.text }}>{autore.username}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: c.muted }}>{tempoFa(commento.creatoIl)}</Text>
        </View>
        <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: c.text }}>{commento.testo}</Text>
        <Pressable onPress={() => onRispondi(autore.username)} hitSlop={6}>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, color: c.muted }}>Rispondi</Text>
        </Pressable>
      </View>

      <Pressable onPress={like} style={styles.like} hitSlop={8}>
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={17} color={liked ? c.accent : c.muted} />
        {commento.likeIds.length > 0 && (
          <Text style={{ fontFamily: fonts.sansMedium, fontSize: 11, color: liked ? c.accent : c.muted }}>
            {commento.likeIds.length}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingVertical: 10 },
  avatar: { width: 36, height: 36, borderRadius: 12 },
  head: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  like: { alignItems: 'center', gap: 2, paddingTop: 2 },
});