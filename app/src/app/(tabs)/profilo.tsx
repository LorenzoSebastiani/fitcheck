import { useState } from 'react';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { Tema, useStore } from '@/store/useStore';
import { numero } from '@/utils/format';

type Scheda = 'fit' | 'repost';
const GAP = 3;
const AVATAR = 88;
const NOMI_TEMA: Record<Tema, string> = { sistema: 'Sistema', chiaro: 'Chiaro', scuro: 'Scuro' };

export default function Profilo() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const size = (width - GAP * 4) / 3;
  const coverH = insets.top + 110;

  const me = getUser(CURRENT_USER_ID);
  const posts = useStore(s => s.posts);
  const wishlist = useStore(s => s.wishlist);
  const follower = useStore(s => s.follower);
  const seguiti = useStore(s => s.seguiti);
  const tema = useStore(s => s.tema);
  const setTema = useStore(s => s.setTema);
  const resetDemo = useStore(s => s.resetDemo);
  const [scheda, setScheda] = useState<Scheda>('fit');

  const miei = posts
    .filter(p => p.autoreId === me.id)
    .sort((a, b) => b.creatoIl.localeCompare(a.creatoIl));
  const repost = posts.filter(p => p.repostIds.includes(me.id));
  const dati = scheda === 'fit' ? miei : repost;

  const apriLista = (s: 'follower' | 'seguiti') =>
    router.push({ pathname: '/follower', params: { scheda: s } });

  const scegliTema = () =>
    Alert.alert('Tema', `Attuale: ${NOMI_TEMA[tema]}`, [
      ...(['sistema', 'chiaro', 'scuro'] as Tema[]).map(t => ({
        text: (t === tema ? '✓ ' : '') + NOMI_TEMA[t],
        onPress: () => setTema(t),
      })),
      { text: 'Annulla', style: 'cancel' as const },
    ]);

  const menu = () =>
    Alert.alert('Impostazioni', undefined, [
      { text: `Tema: ${NOMI_TEMA[tema]}`, onPress: scegliTema },
      {
        text: 'Ripristina dati demo',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Sei sicuro?', 'Post, like, commenti e follow tornano ai dati di prova.', [
            { text: 'Annulla', style: 'cancel' },
            { text: 'Ripristina', style: 'destructive', onPress: resetDemo },
          ]),
      },
      { text: 'Chiudi', style: 'cancel' },
    ]);

  const stats = [
    { n: miei.length, label: 'fit', onPress: undefined },
    { n: follower.length, label: 'follower', onPress: () => apriLista('follower') },
    { n: seguiti.length, label: 'seguiti', onPress: () => apriLista('seguiti') },
  ];

  const Header = (
    <View>
      <LinearGradient
        colors={[c.accent, c.accent2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ height: coverH, paddingTop: insets.top }}
      >
        <View style={styles.coverBar}>
          <Text style={styles.handle}>@{me.username}</Text>
          <View style={{ flex: 1 }} />
          <Pressable hitSlop={10} style={styles.coverBtn}>
            <Ionicons name="share-outline" size={20} color="#fff" />
          </Pressable>
          <Pressable hitSlop={10} onPress={menu} style={styles.coverBtn}>
            <Ionicons name="menu" size={22} color="#fff" />
          </Pressable>
        </View>
      </LinearGradient>

      <View style={[styles.avatarWrap, { borderColor: c.bg, backgroundColor: c.bg }]}>
        <Image source={{ uri: me.avatar }} style={styles.avatar} />
      </View>

      <View style={styles.id}>
        <Text style={[styles.nome, { color: c.text }]}>{me.nome}</Text>
        {me.bio && <Text style={[styles.bio, { color: c.muted }]}>{me.bio}</Text>}
      </View>

      <View style={styles.stats}>
        {stats.map(s => (
          <Pressable key={s.label} onPress={s.onPress} hitSlop={6} style={styles.stat}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 15, color: c.text }}>{numero(s.n)}</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: c.muted }}> {s.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.buttons}>
        <Pressable style={[styles.btnMain, { backgroundColor: c.text }]}>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: c.bg }}>Modifica profilo</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/desideri')}
          style={[styles.btnSec, { borderColor: c.line, backgroundColor: c.surface }]}
        >
          <Ionicons name="bookmark" size={14} color={c.accent} />
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: c.text }}>{wishlist.length}</Text>
        </Pressable>
      </View>

      <View style={styles.tabs}>
        {([['fit', 'Fit', miei.length], ['repost', 'Repost', repost.length]] as const).map(([k, label, n]) => {
          const on = scheda === k;
          return (
            <Pressable key={k} onPress={() => setScheda(k)} style={styles.tab}>
              <Text style={{ fontFamily: on ? fonts.sansSemi : fonts.sansMedium, fontSize: 14, color: on ? c.text : c.muted }}>
                {label} <Text style={{ color: c.muted }}>{n}</Text>
              </Text>
              <View style={[styles.underline, { backgroundColor: on ? c.accent : 'transparent' }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        key={scheda}
        data={dati}
        keyExtractor={p => p.id}
        numColumns={3}
        columnWrapperStyle={{ gap: GAP, paddingHorizontal: GAP }}
        contentContainerStyle={{ gap: GAP, paddingBottom: 30 }}
        ListHeaderComponent={Header}
        ListEmptyComponent={
          <Text style={{ fontFamily: fonts.sans, color: c.muted, textAlign: 'center', marginTop: 40 }}>
            {scheda === 'fit' ? 'Nessun fit ancora' : 'Non hai ancora repostato nulla'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push({ pathname: '/post/[id]', params: { id: item.id } })}>
            <Image
              source={{ uri: item.foto }}
              style={{ width: size, height: size * 1.33, borderRadius: 8, backgroundColor: c.chip }}
            />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  coverBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 8 },
  handle: { fontFamily: fonts.sansSemi, fontSize: 14, color: '#fff' },
  coverBtn: {
    width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  avatarWrap: {
    width: AVATAR + 8, height: AVATAR + 8, borderRadius: (AVATAR + 8) / 2, borderWidth: 4,
    marginTop: -(AVATAR / 2), marginLeft: 16, overflow: 'hidden',
  },
  avatar: { width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2 },
  id: { paddingHorizontal: 20, marginTop: 6 },
  nome: { fontFamily: fonts.serif, fontSize: 34 },
  bio: { fontFamily: fonts.sans, fontSize: 14, marginTop: 1 },
  stats: { flexDirection: 'row', gap: 18, paddingHorizontal: 20, paddingVertical: 14 },
  stat: { flexDirection: 'row', alignItems: 'baseline' },
  buttons: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 14 },
  btnMain: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 999 },
  btnSec: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 18, borderRadius: 999, borderWidth: 1,
  },
  tabs: { flexDirection: 'row', gap: 24, paddingHorizontal: 20, marginBottom: 10 },
  tab: { alignItems: 'center', paddingVertical: 6 },
  underline: { height: 2, width: 18, borderRadius: 1, marginTop: 6 },
});