import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { ordineAutori, storieDi } from '@/utils/storie';

export function StoriesBar() {
  const c = useTheme();
  const storie = useStore(s => s.storie);
  const viste = useStore(s => s.viste);
  const me = getUser(CURRENT_USER_ID);

  const ordine = ordineAutori(storie, viste, me.id);
  const altri = ordine.filter(id => id !== me.id);
  const hoStorie = ordine.includes(me.id);

  const tutteViste = (uid: string) => storieDi(storie, uid).every(s => viste.includes(s.id));

  const apri = (userId: string) =>
    router.push({ pathname: '/storia/[userId]', params: { userId } });

  const colore = (uid: string, haStoria: boolean) =>
    !haStoria ? c.line : tutteViste(uid) ? c.muted : c.accent;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
      {/* La tua storia */}
      <Pressable
        style={styles.item}
        onPress={() =>
          hoStorie ? apri(me.id) : router.push({ pathname: '/nuovo', params: { tipo: 'storia' } })
        }
      >
        <View style={[styles.ring, { borderColor: colore(me.id, hoStorie) }]}>
          <Image source={{ uri: me.avatar }} style={styles.avatar} />
          {!hoStorie && (
            <View style={[styles.plus, { backgroundColor: c.accent, borderColor: c.bg }]}>
              <Ionicons name="add" size={14} color="#fff" />
            </View>
          )}
        </View>
        <Text numberOfLines={1} style={[styles.name, { color: c.text }]}>La tua storia</Text>
      </Pressable>

      {/* Gli altri */}
      {altri.map(uid => {
        const u = getUser(uid);
        return (
          <Pressable key={uid} style={styles.item} onPress={() => apri(uid)}>
            <View style={[styles.ring, { borderColor: colore(uid, true) }]}>
              <Image source={{ uri: u.avatar }} style={styles.avatar} />
            </View>
            <Text
              numberOfLines={1}
              style={[styles.name, { color: tutteViste(uid) ? c.muted : c.text }]}
            >
              {u.username}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 12, paddingBottom: 12, gap: 10 },
  item: { width: 72, alignItems: 'center', gap: 6 },
  ring: {
    width: 68, height: 68, borderRadius: 34, borderWidth: 2.5,
    alignItems: 'center', justifyContent: 'center',
  },
  avatar: { width: 58, height: 58, borderRadius: 29 },
  plus: {
    position: 'absolute', right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
  name: { fontSize: 11, fontWeight: '500' },
});