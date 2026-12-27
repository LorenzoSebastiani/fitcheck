import { useEffect, useRef, useState } from 'react';
import {
  Animated, Image, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '@/constants/theme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { tempoFa } from '@/utils/format';
import { ordineAutori, storieDi } from '@/utils/storie';

const DURATA = 5000;
const ACC = colors.light.accent;
const ACC2 = colors.light.accent2;

export default function FitDiOggi() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const storie = useStore(s => s.storie);
  const viste = useStore(s => s.viste);
  const segnaVista = useStore(s => s.segnaVista);

  const [autori] = useState(() => ordineAutori(storie, viste, CURRENT_USER_ID));
  const primaNonVista = (uid: string) => {
    const k = storieDi(storie, uid).findIndex(s => !viste.includes(s.id));
    return k < 0 ? 0 : k;
  };

  const [autoreIdx, setAutoreIdx] = useState(() => Math.max(0, autori.indexOf(userId)));
  const [i, setI] = useState(() => primaNonVista(userId));
  const [pausa, setPausa] = useState(false);
  const [giro, setGiro] = useState(0);

  const lista = storieDi(storie, autori[autoreIdx]);
  const storia = lista[i];

  const progress = useRef(new Animated.Value(0)).current;
  const valore = useRef(0);
  useEffect(() => {
    const id = progress.addListener(({ value }) => (valore.current = value));
    return () => progress.removeListener(id);
  }, [progress]);

  const avanti = () => {
    if (i < lista.length - 1) setI(i + 1);
    else if (autoreIdx < autori.length - 1) {
      const next = autoreIdx + 1;
      setAutoreIdx(next);
      setI(primaNonVista(autori[next]));
    } else router.back();
  };
  const indietro = () => {
    if (i > 0) setI(i - 1);
    else if (autoreIdx > 0) { setAutoreIdx(autoreIdx - 1); setI(0); }
    else setGiro(g => g + 1);
  };

  useEffect(() => { if (storia) segnaVista(storia.id); }, [storia?.id]);
  useEffect(() => { progress.setValue(0); valore.current = 0; }, [autoreIdx, i, giro, progress]);
  useEffect(() => {
    if (pausa || !storia) return;
    const anim = Animated.timing(progress, { toValue: 1, duration: DURATA * (1 - valore.current), useNativeDriver: false });
    anim.start(({ finished }) => finished && avanti());
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoreIdx, i, giro, pausa]);
  useEffect(() => { if (!storia) router.back(); }, [storia]);
  if (!storia) return null;

  const autore = getUser(storia.autoreId);
  const mia = autore.id === CURRENT_USER_ID;
  const totale = storia.capi.reduce((t, k) => t + (k.prezzo ?? 0), 0);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Image source={{ uri: storia.foto }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(0,0,0,0.5)', 'transparent', 'transparent', 'rgba(0,0,0,0.65)']}
        locations={[0, 0.22, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* zona di tocco */}
      <Pressable
        style={StyleSheet.absoluteFill}
        delayLongPress={200}
        onLongPress={() => setPausa(true)}
        onPressOut={() => setPausa(false)}
        onPress={e => (e.nativeEvent.locationX < width / 3 ? indietro() : avanti())}
      />

      {/* numeri sui capi */}
      {storia.capi.map((k, n) =>
        k.posizione ? (
          <View key={k.id} pointerEvents="none" style={[styles.hotspot, { left: k.posizione.x * width, top: k.posizione.y * height }]}>
            <Text style={styles.hotspotText}>{n + 1}</Text>
          </View>
        ) : null
      )}

      {/* barre + header */}
      <View style={[styles.top, { paddingTop: insets.top + 6 }]} pointerEvents="box-none">
        <View style={styles.bars}>
          {lista.map((s, idx) => (
            <View key={s.id} style={styles.track}>
              <Animated.View
                style={[
                  styles.fill,
                  {
                    width: idx < i ? '100%' : idx > i ? '0%'
                      : progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                  },
                ]}
              />
            </View>
          ))}
        </View>
        <View style={styles.header}>
          <Image source={{ uri: autore.avatar }} style={[styles.avatar, { borderColor: ACC }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.user}>{mia ? 'Il tuo fit' : autore.username}</Text>
            <Text style={styles.time}>Fit di oggi · {tempoFa(storia.creataIl)}</Text>
          </View>
          <Pressable onPress={() => router.back()} hitSlop={12} style={styles.close}>
            <Ionicons name="close" size={22} color="#fff" />
          </Pressable>
        </View>
      </View>

      {/* in basso: pezzi + risposta */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 10 }]} pointerEvents="box-none">
        {storia.capi.length > 0 && (
          <View style={styles.card} pointerEvents="none">
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>Nel fit</Text>
              {totale > 0 && <Text style={styles.cardTot}>Totale €{totale}</Text>}
            </View>
            {storia.capi.slice(0, 3).map((k, n) => (
              <View key={k.id} style={styles.cardRow}>
                <View style={styles.cardNum}><Text style={styles.cardNumText}>{n + 1}</Text></View>
                <Text style={styles.cardText} numberOfLines={1}>{k.nome} · {k.marca}</Text>
                {k.prezzo != null && <Text style={styles.cardText}>€{k.prezzo}</Text>}
              </View>
            ))}
          </View>
        )}

        {!mia && (
          <View style={styles.reply}>
            <TextInput
              placeholder={`Rispondi a ${autore.username}…`}
              placeholderTextColor="rgba(255,255,255,0.8)"
              style={styles.input}
              onFocus={() => setPausa(true)}
              onBlur={() => setPausa(false)}
            />
            <Pressable style={styles.heart}>
              <Ionicons name="heart-outline" size={24} color="#fff" />
            </Pressable>
            <LinearGradient colors={[ACC, ACC2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.send}>
              <Ionicons name="paper-plane" size={20} color="#fff" />
            </LinearGradient>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  hotspot: {
    position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
  },
  hotspotText: { fontFamily: fonts.sansSemi, fontSize: 12, color: '#0E0E0E' },
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  bars: { flexDirection: 'row', gap: 4, paddingHorizontal: 12 },
  track: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  fill: { height: 3, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 12 },
  avatar: { width: 36, height: 36, borderRadius: 18, borderWidth: 2 },
  user: { fontFamily: fonts.sansSemi, color: '#fff', fontSize: 14 },
  time: { fontFamily: fonts.sans, color: 'rgba(255,255,255,0.75)', fontSize: 12 },
  close: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, gap: 12 },
  card: { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 22, padding: 14, gap: 9 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between' },
  cardTitle: { fontFamily: fonts.sansSemi, color: '#fff', fontSize: 13 },
  cardTot: { fontFamily: fonts.sansMedium, color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardNum: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  cardNumText: { fontFamily: fonts.sansSemi, fontSize: 11, color: '#0E0E0E' },
  cardText: { fontFamily: fonts.sansMedium, color: '#fff', fontSize: 14, flexShrink: 1 },
  reply: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    flex: 1, fontFamily: fonts.sans, color: '#fff', fontSize: 14, height: 50,
    borderWidth: 1.2, borderColor: 'rgba(255,255,255,0.7)', borderRadius: 25, paddingHorizontal: 18,
  },
  heart: { width: 50, height: 50, borderRadius: 25, borderWidth: 1.2, borderColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' },
  send: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
});