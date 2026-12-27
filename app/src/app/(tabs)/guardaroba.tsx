import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID } from '@/mocks';
import { useStore } from '@/store/useStore';
import { OCCASIONI, Post } from '@/types';

const TILE_W = 112;
const TILE_H = 150;

function data(iso: string) {
  return new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
}

export default function Guardaroba() {
  const c = useTheme();
  const posts = useStore(s => s.posts);

  const miei = posts
    .filter(p => p.autoreId === CURRENT_USER_ID && p.nelGuardaroba !== false)
    .sort((a, b) => b.creatoIl.localeCompare(a.creatoIl));

  // capo più usato: conta per nome + marca
  const conteggio = new Map<string, number>();
  miei.forEach(p => p.capi.forEach(k => {
    const chiave = `${k.nome} · ${k.marca}`;
    conteggio.set(chiave, (conteggio.get(chiave) ?? 0) + 1);
  }));
  const piuUsato = [...conteggio.entries()].sort((a, b) => b[1] - a[1])[0];

  // scaffali: un gruppo per occasione + "Altro" per quelli senza
  const scaffali = [
    ...OCCASIONI.map(o => ({ titolo: o as string, posts: miei.filter(p => p.occasione === o) })),
    { titolo: 'Altro', posts: miei.filter(p => !p.occasione) },
  ].filter(s => s.posts.length > 0);

  const apri = (p: Post) => router.push({ pathname: '/post/[id]', params: { id: p.id } });

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: c.text }]}>Guardaroba</Text>
          <View style={{ flex: 1 }} />
          <Ionicons name="options-outline" size={23} color={c.text} />
        </View>
        <Text style={[styles.sub, { color: c.muted }]}>
          {miei.length} outfit{piuUsato && piuUsato[1] > 1 ? ` · più usato: ${piuUsato[0]}` : ''}
        </Text>

        {scaffali.length === 0 && (
          <View style={styles.vuoto}>
            <Text style={[styles.vuotoTitle, { color: c.text }]}>Il tuo armadio è vuoto</Text>
            <Text style={{ fontFamily: fonts.sans, color: c.muted, textAlign: 'center' }}>
              Tocca il + nella Home per pubblicare il tuo primo fit.
            </Text>
          </View>
        )}

        {/* Scaffali */}
        {scaffali.map(s => (
          <View key={s.titolo} style={{ marginBottom: 22 }}>
            <View style={styles.shelfHead}>
              <Text style={[styles.shelfTitle, { color: c.text }]}>{s.titolo}</Text>
              <Text style={{ fontFamily: fonts.sansMedium, color: c.muted, fontSize: 13 }}>{s.posts.length}</Text>
            </View>
            <FlatList
              horizontal
              data={s.posts}
              keyExtractor={p => p.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
              renderItem={({ item }) => (
                <Pressable onPress={() => apri(item)} style={{ width: TILE_W }}>
                  <Image source={{ uri: item.foto }} style={[styles.tile, { backgroundColor: c.chip }]} />
                  <Text numberOfLines={1} style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: c.text, marginTop: 6 }}>
                    {item.didascalia || 'Senza titolo'}
                  </Text>
                  <Text style={{ fontFamily: fonts.sans, fontSize: 11, color: c.muted }}>{data(item.creatoIl)}</Text>
                </Pressable>
              )}
            />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 20, paddingTop: 10 },
  title: { fontFamily: fonts.serif, fontSize: 40 },
  sub: { fontFamily: fonts.sans, fontSize: 13, paddingHorizontal: 20, marginTop: 2, marginBottom: 20 },
  shelfHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 20, marginBottom: 10 },
  shelfTitle: { fontFamily: fonts.sansSemi, fontSize: 15 },
  tile: { width: TILE_W, height: TILE_H, borderRadius: 16 },
  vuoto: { alignItems: 'center', paddingHorizontal: 40, marginTop: 60, gap: 6 },
  vuotoTitle: { fontFamily: fonts.serif, fontSize: 28 },
});