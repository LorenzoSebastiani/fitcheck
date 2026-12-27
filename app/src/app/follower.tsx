import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { UserRow } from '@/components/UserRow';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { numero } from '@/utils/format';

type Scheda = 'follower' | 'seguiti';

export default function FollowerScreen() {
  const c = useTheme();
  const params = useLocalSearchParams<{ scheda?: Scheda }>();
  const [scheda, setScheda] = useState<Scheda>(params.scheda ?? 'follower');
  const [cerca, setCerca] = useState('');

  const me = getUser(CURRENT_USER_ID);
  const follower = useStore(s => s.follower);
  const seguiti = useStore(s => s.seguiti);
  const toggleSegui = useStore(s => s.toggleSegui);
  const rimuoviFollower = useStore(s => s.rimuoviFollower);

  const ids = scheda === 'follower' ? follower : seguiti;
  const q = cerca.trim().toLowerCase();
  const utenti = ids
    .map(getUser)
    .filter(u => !q || u.username.toLowerCase().includes(q) || u.nome.toLowerCase().includes(q));

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      {/* Barra di navigazione */}
      <View style={styles.nav}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={c.text} />
        </Pressable>
        <Text style={[styles.navTitle, { color: c.text }]}>{me.username}</Text>
        <View style={{ width: 26 }} />
      </View>

      {/* Schede */}
      <View style={styles.tabs}>
        {([
          ['follower', `${numero(follower.length)} follower`],
          ['seguiti', `${numero(seguiti.length)} seguiti`],
        ] as const).map(([k, label]) => {
          const on = scheda === k;
          return (
            <Pressable
              key={k}
              onPress={() => setScheda(k)}
              style={[styles.tab, { borderBottomColor: on ? c.text : c.line, borderBottomWidth: on ? 2 : 1 }]}
            >
              <Text style={{ color: on ? c.text : c.muted, fontWeight: on ? '700' : '500', fontSize: 14 }}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Ricerca */}
      <View style={[styles.search, { backgroundColor: c.chip }]}>
        <Ionicons name="search" size={18} color={c.muted} />
        <TextInput
          value={cerca}
          onChangeText={setCerca}
          placeholder="Cerca"
          placeholderTextColor={c.muted}
          style={{ flex: 1, color: c.text, fontSize: 14 }}
          autoCapitalize="none"
        />
      </View>

      {/* Lista */}
      <FlatList
        data={utenti}
        keyExtractor={u => u.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={{ color: c.muted, textAlign: 'center', marginTop: 40 }}>
            {q ? 'Nessun risultato' : scheda === 'follower' ? 'Nessun follower' : 'Non segui nessuno'}
          </Text>
        }
        renderItem={({ item }) =>
          scheda === 'follower' ? (
            <UserRow
              user={item}
              bottone="Rimuovi"
              onBottone={() => rimuoviFollower(item.id)}
              seguiAncheTu={!seguiti.includes(item.id) ? () => toggleSegui(item.id) : undefined}
            />
          ) : (
            <UserRow
              user={item}
              bottone="Segui già"
              onBottone={() => toggleSegui(item.id)}
            />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  navTitle: { fontSize: 16, fontWeight: '600' },
  tabs: { flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 12, marginBottom: 6,
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12,
  },
});