import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Post } from '@/types';
import { OutfitTile } from './OutfitTile';

type Props = {
  titolo: string;
  sottotitolo: string;
  filtri: string[];
  posts: Post[];
  mostraAutore?: boolean;
  vuoto: string;
};

const PAD = 16, GAP = 16;

export function OutfitGrid({ titolo, sottotitolo, filtri, posts, mostraAutore, vuoto }: Props) {
  const c = useTheme();
  const { width } = useWindowDimensions();
  const size = (width - PAD * 2 - GAP) / 2;
  const [filtro, setFiltro] = useState(filtri[0]);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        data={posts}
        keyExtractor={p => p.id}
        numColumns={2}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={{ paddingHorizontal: PAD, gap: GAP, paddingBottom: 24 }}
        ListHeaderComponent={
          <View style={{ marginHorizontal: -PAD }}>
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: c.text }]}>{titolo}</Text>
                <Text style={{ color: c.muted, fontSize: 13 }}>{sottotitolo}</Text>
              </View>
              <Ionicons name="search-outline" size={24} color={c.text} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {filtri.map(f => {
                const on = f === filtro;
                return (
                  <Pressable
                    key={f}
                    onPress={() => setFiltro(f)}
                    style={[styles.chip, on
                      ? { backgroundColor: c.text, borderColor: c.text }
                      : { backgroundColor: c.surface, borderColor: c.line }]}
                  >
                    <Text style={{ color: on ? c.bg : c.text, fontSize: 13, fontWeight: on ? '700' : '500' }}>{f}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={<Text style={{ color: c.muted, textAlign: 'center', marginTop: 40 }}>{vuoto}</Text>}
        renderItem={({ item }) => <OutfitTile post={item} size={size} mostraAutore={mostraAutore} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16, paddingTop: 6, paddingBottom: 14 },
  title: { fontSize: 28, fontWeight: '800' },
  chips: { paddingHorizontal: 16, paddingBottom: 14, gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
});