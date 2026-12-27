import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Direzione, SwipeCard, SwipeCardHandle } from '@/components/SwipeCard';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { ordineAutori, storieDi } from '@/utils/storie';

type Feed = 'perte' | 'seguiti';

export default function Home() {
  const c = useTheme();
  const { width } = useWindowDimensions();
  const cardW = width - 44;
  const cardH = cardW * 1.3;

  const posts = useStore(s => s.posts);
  const seguiti = useStore(s => s.seguiti);
  const wishlist = useStore(s => s.wishlist);
  const storie = useStore(s => s.storie);
  const viste = useStore(s => s.viste);
  const toggleWishlist = useStore(s => s.toggleWishlist);
  const toggleRepost = useStore(s => s.toggleRepost);

  const [feed, setFeed] = useState<Feed>('perte');
  const [indice, setIndice] = useState(0);
  const cardRef = useRef<SwipeCardHandle>(null);

  // ---- Fit di oggi ----
  const ordine = ordineAutori(storie, viste, CURRENT_USER_ID);
  const conNuovi = ordine.filter(
    uid => uid !== CURRENT_USER_ID && storieDi(storie, uid).some(s => !viste.includes(s.id))
  );
  const apriFit = () => {
    const primo = conNuovi[0] ?? ordine[0];
    if (primo) router.push({ pathname: '/storia/[userId]', params: { userId: primo } });
    else router.push({ pathname: '/nuovo', params: { tipo: 'storia' } });
  };

  // ---- Mazzo ----
  const mazzo = [...posts]
    .filter(p => p.autoreId !== CURRENT_USER_ID)
    .filter(p => feed === 'perte' || seguiti.includes(p.autoreId))
    .sort((a, b) => b.creatoIl.localeCompare(a.creatoIl));

  const corrente = mazzo[indice];
  const prossimi = mazzo.slice(indice + 1, indice + 3);

  const cambiaFeed = (f: Feed) => { setFeed(f); setIndice(0); };

  const onSwiped = (dir: Direzione) => {
    if (dir === 'right' && corrente && !wishlist.includes(corrente.id)) toggleWishlist(corrente.id);
    setIndice(i => i + 1);
  };

  const reposted = corrente?.repostIds.includes(CURRENT_USER_ID);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.logo, { color: c.text }]}>fitcheck</Text>
        <View style={{ flex: 1 }} />

        {/* Fit di oggi */}
        <Pressable onPress={apriFit} style={[styles.fitBtn, { borderColor: conNuovi.length ? c.accent : c.line, backgroundColor: c.surface }]}>
          {conNuovi.length > 0 ? (
            <View style={{ flexDirection: 'row' }}>
              {conNuovi.slice(0, 3).map((uid, i) => (
                <Image
                  key={uid}
                  source={{ uri: getUser(uid).avatar }}
                  style={[styles.fitAv, { marginLeft: i === 0 ? 0 : -9, borderColor: c.surface }]}
                />
              ))}
            </View>
          ) : (
            <Ionicons name="sparkles-outline" size={18} color={c.muted} />
          )}
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, color: conNuovi.length ? c.text : c.muted }}>
            Oggi
          </Text>
        </Pressable>

        <Pressable onPress={() => router.push('/nuovo')} style={[styles.plus, { backgroundColor: c.accent }]}>
          <Ionicons name="add" size={22} color="#fff" />
        </Pressable>
      </View>

      {/* Per te / Seguiti */}
      <View style={styles.tabs}>
        {([['perte', 'Per te'], ['seguiti', 'Seguiti']] as const).map(([k, label]) => {
          const on = feed === k;
          return (
            <Pressable
              key={k}
              onPress={() => cambiaFeed(k)}
              style={[styles.pill, on ? { backgroundColor: c.text } : { borderColor: c.line, borderWidth: 1 }]}
            >
              <Text style={{ fontFamily: on ? fonts.sansSemi : fonts.sansMedium, fontSize: 13, color: on ? c.bg : c.muted }}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Mazzo */}
      <View style={[styles.deck, { height: cardH + 20 }]}>
        {corrente ? (
          <>
            {prossimi.map((p, i) => (
              <View
                key={p.id}
                style={[
                  styles.back,
                  {
                    width: cardW, height: cardH, backgroundColor: i === 0 ? c.chip : c.line,
                    transform: [{ rotate: i === 0 ? '-3deg' : '4deg' }, { scale: 1 - (i + 1) * 0.03 }],
                    zIndex: -i - 1,
                  },
                ]}
              />
            )).reverse()}

            <SwipeCard
              key={corrente.id}
              ref={cardRef}
              post={corrente}
              width={cardW}
              height={cardH}
              accent={c.accent}
              onSwiped={onSwiped}
              onPress={() => router.push({ pathname: '/post/[id]', params: { id: corrente.id } })}
            />
          </>
        ) : (
          <View style={styles.fine}>
            <Text style={[styles.fineTitle, { color: c.text }]}>Hai visto tutto</Text>
            <Text style={{ fontFamily: fonts.sans, color: c.muted, marginBottom: 16, textAlign: 'center' }}>
              {feed === 'seguiti' ? 'Nessun nuovo fit da chi segui.' : 'Torna più tardi per nuovi fit.'}
            </Text>
            <Pressable onPress={() => setIndice(0)} style={[styles.pill, { backgroundColor: c.text }]}>
              <Text style={{ fontFamily: fonts.sansSemi, color: c.bg }}>Ricomincia</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Pulsanti */}
      {corrente && (
        <View style={styles.actions}>
          <Pressable
            onPress={() => cardRef.current?.swipe('left')}
            style={[styles.btn, { width: 52, height: 52, backgroundColor: c.surface, borderColor: c.line }]}
          >
            <Ionicons name="close" size={24} color={c.text} />
          </Pressable>
          <Pressable
            onPress={() => toggleRepost(corrente.id)}
            style={[styles.btn, { width: 44, height: 44, backgroundColor: c.surface, borderColor: c.line }]}
          >
            <Ionicons name="repeat" size={20} color={reposted ? c.accent : c.text} />
          </Pressable>
          <Pressable
            onPress={() => cardRef.current?.swipe('right')}
            style={[styles.btn, styles.glow, { width: 64, height: 64, backgroundColor: c.accent, borderWidth: 0, shadowColor: c.accent }]}
          >
            <Ionicons name="heart" size={28} color="#fff" />
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingTop: 6, paddingBottom: 10 },
  logo: { fontFamily: fonts.serifItalic, fontSize: 32 },
  fitBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, height: 36,
    paddingLeft: 4, paddingRight: 12, borderRadius: 18, borderWidth: 1.5,
  },
  fitAv: { width: 26, height: 26, borderRadius: 13, borderWidth: 2 },
  plus: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingBottom: 14 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, alignItems: 'center' },
  deck: { alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', borderRadius: 26 },
  fine: { alignItems: 'center', paddingHorizontal: 40 },
  fineTitle: { fontFamily: fonts.serif, fontSize: 32, marginBottom: 6 },
  actions: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20, marginTop: 22 },
  btn: { borderRadius: 999, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  glow: { shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
});