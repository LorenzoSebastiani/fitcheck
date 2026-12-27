import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { Post } from '@/types';
import { numero, tempoFa } from '@/utils/format';

type Props = { post: Post; inDettaglio?: boolean };

export function PostCard({ post, inDettaglio }: Props) {
  const c = useTheme();
  const { width } = useWindowDimensions();
  const fotoH = width * 1.2;

  const autore = getUser(post.autoreId);
  const mio = post.autoreId === CURRENT_USER_ID;

  const toggleLike = useStore(s => s.toggleLike);
  const toggleRepost = useStore(s => s.toggleRepost);
  const toggleWishlist = useStore(s => s.toggleWishlist);
  const saved = useStore(s => s.wishlist.includes(post.id));
  const commenti = useStore(s => s.commenti.filter(k => k.postId === post.id).length);

  const liked = post.likeIds.includes(CURRENT_USER_ID);
  const reposted = post.repostIds.includes(CURRENT_USER_ID);
  const likes = post.likeIds.length;
  const reposts = post.repostIds.length;

  const [tagVisibili, setTagVisibili] = useState(true);

  const apriDettaglio = () => {
    if (!inDettaglio) router.push({ pathname: '/post/[id]', params: { id: post.id } });
  };

  return (
    <View style={{ backgroundColor: c.bg }}>
      {/* Header */}
      <View style={styles.header}>
        <Image source={{ uri: autore.avatar }} style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.user, { color: c.text }]}>{autore.username}</Text>
          <Text style={[styles.meta, { color: c.muted }]}>
            {post.luogo ? `${post.luogo} · ` : ''}{tempoFa(post.creatoIl)}
          </Text>
        </View>
        <Ionicons name="ellipsis-horizontal" size={22} color={c.text} />
      </View>

      {/* Foto + tag capi */}
      <Pressable onPress={() => setTagVisibili(v => !v)}>
        <Image source={{ uri: post.foto }} style={{ width, height: fotoH }} />
        {tagVisibili &&
          post.capi
            .filter(capo => capo.posizione)
            .map(capo => (
              <View
                key={capo.id}
                style={[
                  styles.tag,
                  { left: capo.posizione!.x * width, top: capo.posizione!.y * fotoH },
                ]}
              >
                <View style={styles.tagDot} />
                <Text style={styles.tagText}>{capo.nome} · {capo.marca}</Text>
              </View>
            ))}
      </Pressable>

      {/* Azioni */}
      <View style={styles.actions}>
        <Pressable style={styles.action} onPress={() => toggleLike(post.id)}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={25} color={liked ? c.accent : c.text} />
          <Text style={[styles.count, { color: c.text }]}>{numero(likes)}</Text>
        </Pressable>

        <Pressable style={styles.action} onPress={apriDettaglio}>
          <Ionicons name="chatbubble-outline" size={23} color={c.text} />
          <Text style={[styles.count, { color: c.text }]}>{numero(commenti)}</Text>
        </Pressable>

        <Pressable style={styles.action} disabled={mio} onPress={() => toggleRepost(post.id)}>
          <Ionicons name="repeat" size={25} color={reposted ? c.accent : c.text} />
          <Text style={[styles.count, { color: c.text }]}>{numero(reposts)}</Text>
        </Pressable>

        <View style={{ flex: 1 }} />

        {!mio && (
          <Pressable onPress={() => toggleWishlist(post.id)}>
            <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={23} color={c.text} />
          </Pressable>
        )}
      </View>

      {/* Didascalia e link */}
      <View style={styles.caption}>
        {!!post.didascalia && (
          <Text style={{ color: c.text, fontSize: 14, lineHeight: 19 }}>
            <Text style={{ fontWeight: '700' }}>{autore.username}</Text>  {post.didascalia}
          </Text>
        )}

        {!inDettaglio && (
          <>
            {post.capi.length > 0 && (
              <Pressable style={styles.link} onPress={apriDettaglio}>
                <Ionicons name="pricetag-outline" size={15} color={c.accent} />
                <Text style={{ color: c.accent, fontWeight: '600', fontSize: 13 }}>
                  Vedi {post.capi.length === 1 ? 'il capo' : `i ${post.capi.length} capi`} dell’outfit
                </Text>
              </Pressable>
            )}

            {commenti > 0 && (
              <Pressable onPress={apriDettaglio}>
                <Text style={{ color: c.muted, fontSize: 13 }}>
                  Vedi {commenti === 1 ? 'il commento' : `tutti i ${commenti} commenti`}
                </Text>
              </Pressable>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  user: { fontSize: 14, fontWeight: '600' },
  meta: { fontSize: 12 },
  tag: {
    position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(18,18,18,0.72)', borderRadius: 999,
    paddingVertical: 5, paddingLeft: 8, paddingRight: 10,
  },
  tagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  tagText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 6 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  count: { fontSize: 13, fontWeight: '600' },
  caption: { paddingHorizontal: 16, paddingBottom: 18, gap: 6 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});