import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { numero } from '@/utils/format';

type Scheda = 'post' | 'repost';
const GAP = 2;

export default function Profilo() {
  const c = useTheme();
  const { width } = useWindowDimensions();
  const size = (width - GAP * 2) / 3;

  const me = getUser(CURRENT_USER_ID);
  const posts = useStore(s => s.posts);
  const wishlist = useStore(s => s.wishlist);
  const follower = useStore(s => s.follower);
  const seguiti = useStore(s => s.seguiti);
  const [scheda, setScheda] = useState<Scheda>('post');

  const miei = posts.filter(p => p.autoreId === me.id);
  const repost = posts.filter(p => p.repostIds.includes(me.id));
  const dati = scheda === 'post' ? miei : repost;

  const apriLista = (s: 'follower' | 'seguiti') =>
    router.push({ pathname: '/follower', params: { scheda: s } });

  const stats = [
    { n: miei.length, label: 'post', onPress: undefined },
    { n: follower.length, label: 'follower', onPress: () => apriLista('follower') },
    { n: seguiti.length, label: 'seguiti', onPress: () => apriLista('seguiti') },
  ];

  const Header = (
    <View>
      {/* Top bar */}
      <View style={styles.top}>
        <Text style={[styles.username, { color: c.text }]}>{me.username}</Text>
        <Ionicons name="chevron-down" size={18} color={c.text} />
        <View style={{ flex: 1 }} />
        <Ionicons name="add-circle-outline" size={26} color={c.text} />
        <Ionicons name="menu" size={26} color={c.text} />
      </View>

      {/* Avatar + statistiche */}
      <View style={styles.info}>
        <View style={[styles.ring, { borderColor: c.line }]}>
          <Image source={{ uri: me.avatar }} style={styles.avatar} />
        </View>
        <View style={styles.stats}>
          {stats.map(s => (
            <Pressable key={s.label} onPress={s.onPress} style={{ alignItems: 'center' }}>
              <Text style={[styles.statN, { color: c.text }]}>{numero(s.n)}</Text>
              <Text style={{ color: c.muted, fontSize: 13 }}>{s.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Bio */}
      <View style={styles.bio}>
        <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>{me.nome}</Text>
        {me.bio && <Text style={{ color: c.text, fontSize: 14 }}>{me.bio}</Text>}
        <Text style={{ color: c.muted, fontSize: 13 }}>
          Guardaroba: {miei.length} outfit · Lista desideri: {wishlist.length}
        </Text>
      </View>

      {/* Pulsanti */}
      <View style={styles.buttons}>
        {['Modifica profilo', 'Condividi profilo'].map(l => (
          <Pressable key={l} style={[styles.btn, { backgroundColor: c.chip }]}>
            <Text style={{ color: c.text, fontWeight: '600', fontSize: 13 }}>{l}</Text>
          </Pressable>
        ))}
      </View>

      {/* Schede Post / Repost */}
      <View style={styles.tabs}>
        {([['post', 'grid-outline'], ['repost', 'repeat']] as const).map(([k, icon]) => {
          const on = scheda === k;
          return (
            <Pressable
              key={k}
              onPress={() => setScheda(k)}
              style={[styles.tab, { borderBottomColor: on ? c.text : c.line, borderBottomWidth: on ? 2 : 1 }]}
            >
              <Ionicons name={icon} size={22} color={on ? c.text : c.muted} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        key={scheda}
        data={dati}
        keyExtractor={p => p.id}
        numColumns={3}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={{ gap: GAP, paddingBottom: 24 }}
        ListHeaderComponent={Header}
        ListEmptyComponent={
          <Text style={{ color: c.muted, textAlign: 'center', marginTop: 40 }}>
            {scheda === 'post' ? 'Nessun post ancora' : 'Non hai ancora repostato nulla'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push({ pathname: '/post/[id]', params: { id: item.id } })}>
            <Image source={{ uri: item.foto }} style={{ width: size, height: (size * 4) / 3 }} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 },
  username: { fontSize: 20, fontWeight: '800' },
  info: { flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 16, paddingBottom: 12 },
  ring: { width: 90, height: 90, borderRadius: 45, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  stats: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingRight: 8 },
  statN: { fontSize: 18, fontWeight: '800' },
  bio: { paddingHorizontal: 16, paddingBottom: 14, gap: 3 },
  buttons: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 14 },
  btn: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 10 },
  tabs: { flexDirection: 'row', marginBottom: 2 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12 },
});