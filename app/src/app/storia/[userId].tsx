import { useEffect, useRef, useState } from 'react';
import {
  Animated, Image, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { tempoFa } from '@/utils/format';
import { ordineAutori, storieDi } from '@/utils/storie';

const DURATA = 5000;

export default function StoriaScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { width, height } = useWindowDimensions();

  const storie = useStore(s => s.storie);
  const viste = useStore(s => s.viste);
  const segnaVista = useStore(s => s.segnaVista);

  // Ordine "congelato" all'apertura: se cambia mentre guardi, gli indici non saltano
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

  const [progress] = useState(() => new Animated.Value(0));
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

  // segna come vista
  const storiaId = storia?.id;
  useEffect(() => {
    if (storiaId) segnaVista(storiaId);
  }, [storiaId, segnaVista]);

  // reset barra
  useEffect(() => {
    progress.setValue(0);
    valore.current = 0;
  }, [autoreIdx, i, giro, progress]);

  // animazione
  useEffect(() => {
    if (pausa || !storia) return;
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: DURATA * (1 - valore.current),
      useNativeDriver: false,
    });
    anim.start(({ finished }) => finished && avanti());
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoreIdx, i, giro, pausa]);

  // nessuna storia (es. link sbagliato)
  useEffect(() => {
    if (!storia) router.back();
  }, [storia]);
  if (!storia) return null;

  const autore = getUser(storia.autoreId);
  const mia = autore.id === CURRENT_USER_ID;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <Image source={{ uri: storia.foto }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <View style={styles.shadeTop} />
      <View style={styles.shadeBottom} />

      <Pressable
        style={StyleSheet.absoluteFill}
        delayLongPress={200}
        onLongPress={() => setPausa(true)}
        onPressOut={() => setPausa(false)}
        onPress={e => (e.nativeEvent.locationX < width / 3 ? indietro() : avanti())}
      />

      {storia.capi.filter(k => k.posizione).map(capo => (
        <View
          key={capo.id}
          pointerEvents="none"
          style={[styles.tag, { left: capo.posizione!.x * width, top: capo.posizione!.y * height }]}
        >
          <View style={styles.tagDot} />
          <Text style={styles.tagText}>{capo.nome} · {capo.marca}</Text>
        </View>
      ))}

      <SafeAreaView edges={['top']} style={styles.top} pointerEvents="box-none">
        <View style={styles.bars}>
          {lista.map((s, idx) => (
            <View key={s.id} style={styles.track}>
              <Animated.View
                style={[
                  styles.fill,
                  {
                    width:
                      idx < i ? '100%'
                      : idx > i ? '0%'
                      : progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                  },
                ]}
              />
            </View>
          ))}
        </View>

        <View style={styles.header}>
          <Image source={{ uri: autore.avatar }} style={styles.avatar} />
          <Text style={styles.user}>{mia ? 'La tua storia' : autore.username}</Text>
          <Text style={styles.time}>{tempoFa(storia.creataIl)}</Text>
          <View style={{ flex: 1 }} />
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="close" size={28} color="#fff" />
          </Pressable>
        </View>
      </SafeAreaView>

      {!mia && (
        <SafeAreaView edges={['bottom']} style={styles.bottom}>
          <View style={styles.reply}>
            <TextInput
              placeholder={`Rispondi a ${autore.username}…`}
              placeholderTextColor="rgba(255,255,255,0.85)"
              style={styles.input}
              onFocus={() => setPausa(true)}
              onBlur={() => setPausa(false)}
            />
            <Ionicons name="heart-outline" size={26} color="#fff" />
            <Ionicons name="paper-plane-outline" size={24} color="#fff" />
          </View>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  shadeTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 140, backgroundColor: 'rgba(0,0,0,0.25)' },
  shadeBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, backgroundColor: 'rgba(0,0,0,0.25)' },
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  bars: { flexDirection: 'row', gap: 4, paddingHorizontal: 10, paddingTop: 6 },
  track: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)', overflow: 'hidden' },
  fill: { height: 3, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 10 },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  user: { color: '#fff', fontWeight: '600', fontSize: 14 },
  time: { color: 'rgba(255,255,255,0.75)', fontSize: 13 },
  tag: {
    position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(18,18,18,0.72)', borderRadius: 999,
    paddingVertical: 5, paddingLeft: 8, paddingRight: 10,
  },
  tagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  tagText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  reply: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 12, paddingBottom: 8 },
  input: {
    flex: 1, color: '#fff', fontSize: 14,
    borderWidth: 1.2, borderColor: '#fff', borderRadius: 999,
    paddingHorizontal: 16, paddingVertical: 12,
  },
});