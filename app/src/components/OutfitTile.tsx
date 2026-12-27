import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { getUser } from '@/mocks';
import { Post } from '@/types';
import { numero } from '@/utils/format';

type Props = { post: Post; size: number; mostraAutore?: boolean };

export function OutfitTile({ post, size, mostraAutore }: Props) {
  const autore = getUser(post.autoreId);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/post/[id]', params: { id: post.id } })}
      style={{ width: size, height: (size * 4) / 3 }}
    >
      <Image source={{ uri: post.foto }} style={styles.img} />

      <View style={[styles.pill, styles.like]}>
        <Text style={styles.likeText}>♥ {numero(post.likeIds.length)}</Text>
      </View>

      {mostraAutore && (
        <View style={styles.autore}>
          <Image source={{ uri: autore.avatar }} style={styles.av} />
          <Text style={styles.autoreText}>@{autore.username}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  img: { ...StyleSheet.absoluteFill, borderRadius: 14 },
  pill: { position: 'absolute', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
  like: { top: 8, left: 8, backgroundColor: 'rgba(18,18,18,0.55)' },
  likeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  autore: {
    position: 'absolute', left: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, padding: 4, paddingRight: 10,
  },
  av: { width: 20, height: 20, borderRadius: 10 },
  autoreText: { fontSize: 11, fontWeight: '600', color: '#121212' },
});