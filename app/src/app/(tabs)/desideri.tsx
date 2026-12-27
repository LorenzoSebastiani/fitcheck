import { useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { OCCASIONI, Post } from '@/types';

const totaleDi = (p: Post) => p.capi.reduce((t, k) => t + (k.prezzo ?? 0), 0);

export default function Desideri() {
  const c = useTheme();
  const posts = useStore(s => s.posts);
  const wishlist = useStore(s => s.wishlist);
  const toggleWishlist = useStore(s => s.toggleWishlist);
  const [filtro, setFiltro] = useState<string>('Tutti');

  const salvati = posts.filter(p => wishlist.includes(p.id) && p.autoreId !== CURRENT_USER_ID);
  const valore = salvati.reduce((t, p) => t + totaleDi(p), 0);

  // filtri: "Tutti" + solo le occasioni presenti nella lista
  const filtri = ['Tutti', ...OCCASIONI.filter(o => salvati.some(p => p.occasione === o))];
  const visibili = filtro === 'Tutti' ? salvati : salvati.filter(p => p.occasione === filtro);

  const apri = (p: Post) => router.push({ pathname: '/post/[id]', params: { id: p.id } });

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        data={visibili}
        keyExtractor={p => p.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30, gap: 10 }}
        ListHeaderComponent={
          <View style={{ marginHorizontal: -16 }}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.title, { color: c.text }]}>Desideri</Text>
              <Text style={[styles.count, { color: c.muted }]}>{salvati.length}</Text>
              <View style={{ flex: 1 }} />
              <Ionicons name="search-outline" size={23} color={c.text} />
            </View>
            <Text style={[styles.sub, { color: c.muted }]}>
              Valore della lista: <Text style={{ color: c.text, fontFamily: fonts.sansSemi }}>€{valore}</Text>
            </Text>

            {/* Filtri */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {filtri.map(f => {
                const on = f === filtro;
                const n = f === 'Tutti' ? salvati.length : salvati.filter(p => p.occasione === f).length;
                return (
                  <Pressable
                    key={f}
                    onPress={() => setFiltro(f)}
                    style={[styles.chip, { backgroundColor: on ? c.text : c.surface }]}
                  >
                    <Text style={{ fontFamily: on ? fonts.sansSemi : fonts.sansMedium, fontSize: 13, color: on ? c.bg : c.text }}>
                      {f} <Text style={{ color: on ? c.bg : c.muted }}>{n}</Text>
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.vuoto}>
            <Text style={[styles.vuotoTitle, { color: c.text }]}>Ancora niente qui</Text>
            <Text style={{ fontFamily: fonts.sans, color: c.muted, textAlign: 'center' }}>
              Nella Home fai swipe a destra sugli outfit che vuoi rifare.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const autore = getUser(item.autoreId);
          const marche = [...new Set(item.capi.map(k => k.marca))];
          const marcheTxt = marche.slice(0, 2).join(', ') + (marche.length > 2 ? ` +${marche.length - 2}` : '');
          const tot = totaleDi(item);

          return (
            <Pressable onPress={() => apri(item)} style={[styles.row, { backgroundColor: c.surface }]}>
              <Image source={{ uri: item.foto }} style={[styles.img, { backgroundColor: c.chip }]} />

              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: c.text }}>@{autore.username}</Text>
                <Text numberOfLines={1} style={{ fontFamily: fonts.sans, fontSize: 12, color: c.muted, marginTop: 1 }}>
                  {item.capi.length} {item.capi.length === 1 ? 'pezzo' : 'pezzi'} · {marcheTxt}
                </Text>
                {tot > 0 && <Text style={[styles.prezzo, { color: c.text }]}>€{tot}</Text>}
              </View>

              <View style={styles.right}>
                <Pressable onPress={() => toggleWishlist(item.id)} hitSlop={10}>
                  <Ionicons name="bookmark" size={20} color={c.accent} />
                </Pressable>
                <Pressable
                  onPress={() => apri(item)}
                  style={[styles.rifallo, { backgroundColor: c.accent, shadowColor: c.accent }]}
                >
                  <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, color: '#fff' }}>Rifallo</Text>
                </Pressable>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 10 },
  title: { fontFamily: fonts.serif, fontSize: 40 },
  count: { fontFamily: fonts.sansSemi, fontSize: 13, marginTop: 8, marginLeft: 4 },
  sub: { fontFamily: fonts.sans, fontSize: 13, paddingHorizontal: 20, marginBottom: 14 },
  chips: { paddingHorizontal: 16, paddingBottom: 16, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 20 },
  img: { width: 64, height: 84, borderRadius: 14 },
  prezzo: { fontFamily: fonts.serif, fontSize: 24, marginTop: 2 },
  right: { alignItems: 'flex-end', justifyContent: 'space-between', alignSelf: 'stretch', paddingVertical: 4, paddingRight: 4 },
  rifallo: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999,
    shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  vuoto: { alignItems: 'center', paddingHorizontal: 40, marginTop: 60, gap: 6 },
  vuotoTitle: { fontFamily: fonts.serif, fontSize: 28 },
});