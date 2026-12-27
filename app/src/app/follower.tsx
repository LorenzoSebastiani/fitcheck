import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { UserRow } from '@/components/UserRow';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { numero } from '@/utils/format';

type Scheda = 'follower' | 'seguiti';

export default function FollowerScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ scheda?: Scheda }>();

  const me = getUser(CURRENT_USER_ID);
  const follower = useStore(s => s.follower);
  const seguiti = useStore(s => s.seguiti);
  const toggleSegui = useStore(s => s.toggleSegui);
  const rimuoviFollower = useStore(s => s.rimuoviFollower);

  const [scheda, setScheda] = useState<Scheda>(params.scheda ?? 'follower');
  const [cerca, setCerca] = useState('');
  // la lista "Seguiti" resta fissa finché sei qui: se smetti di seguire qualcuno puoi rimediare
  const [seguitiIniziali] = useState(seguiti);

  const ids = scheda === 'follower' ? follower : [...new Set([...seguitiIniziali, ...seguiti])];
  const q = cerca.trim().toLowerCase();
  const utenti = ids
    .map(getUser)
    .filter(u => !q || u.username.toLowerCase().includes(q) || u.nome.toLowerCase().includes(q));

  const BtnSegui = ({ userId }: { userId: string }) => (
    <Pressable onPress={() => toggleSegui(userId)} style={[styles.glow, { shadowColor: c.accent }]}>
      <LinearGradient colors={[c.accent, c.accent2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: '#fff' }}>Segui</Text>
      </LinearGradient>
    </Pressable>
  );

  const BtnOutline = ({ label, onPress }: { label: string; onPress: () => void }) => (
    <Pressable onPress={onPress} style={[styles.btn, styles.outline, { borderColor: c.line, backgroundColor: c.surface }]}>
      <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: c.text }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top }}>
      {/* Nav */}
      <View style={styles.nav}>
        <Pressable onPress={() => router.back()} style={[styles.circle, { backgroundColor: c.surface, borderColor: c.line }]}>
          <Ionicons name="chevron-back" size={20} color={c.text} />
        </Pressable>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 16, color: c.text }}>{me.username}</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Selettore */}
      <View style={[styles.segment, { backgroundColor: c.surface, borderColor: c.line }]}>
        {([
          ['follower', 'Follower', follower.length],
          ['seguiti', 'Seguiti', seguiti.length],
        ] as const).map(([k, label, n]) => {
          const on = scheda === k;
          return (
            <Pressable key={k} onPress={() => setScheda(k)} style={[styles.segBtn, on && { backgroundColor: c.text }]}>
              <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: on ? c.bg : c.muted }}>
                {label} <Text style={{ fontFamily: fonts.sans }}>{numero(n)}</Text>
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Ricerca */}
      <View style={[styles.search, { backgroundColor: c.surface }]}>
        <Ionicons name="search" size={18} color={c.muted} />
        <TextInput
          value={cerca}
          onChangeText={setCerca}
          placeholder="Cerca"
          placeholderTextColor={c.muted}
          style={{ flex: 1, fontFamily: fonts.sans, color: c.text, fontSize: 14 }}
          autoCapitalize="none"
        />
      </View>

      {/* Lista */}
      <FlatList
        data={utenti}
        keyExtractor={u => u.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={
          <Text style={{ fontFamily: fonts.sans, color: c.muted, textAlign: 'center', marginTop: 40 }}>
            {q ? 'Nessun risultato' : scheda === 'follower' ? 'Nessun follower' : 'Non segui nessuno'}
          </Text>
        }
        renderItem={({ item }) => {
          const loSeguo = seguiti.includes(item.id);

          if (scheda === 'seguiti') {
            return (
              <UserRow
                user={item}
                right={loSeguo ? <BtnOutline label="Seguito" onPress={() => toggleSegui(item.id)} /> : <BtnSegui userId={item.id} />}
              />
            );
          }

          // scheda follower: "Segui" se non lo segui, altrimenti "Rimuovi"
          return (
            <UserRow
              user={item}
              right={
                loSeguo ? (
                  <BtnOutline label="Rimuovi" onPress={() => rimuoviFollower(item.id)} />
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <BtnSegui userId={item.id} />
                    <Pressable onPress={() => rimuoviFollower(item.id)} hitSlop={8}>
                      <Ionicons name="close" size={18} color={c.muted} />
                    </Pressable>
                  </View>
                )
              }
            />
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  circle: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', marginHorizontal: 16, padding: 4, borderRadius: 999, borderWidth: 1, gap: 4 },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 999 },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 12, marginBottom: 8,
    paddingHorizontal: 16, paddingVertical: 12, borderRadius: 999,
  },
  btn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, alignItems: 'center' },
  outline: { borderWidth: 1 },
  glow: { shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4, borderRadius: 999 },
});