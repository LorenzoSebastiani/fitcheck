import { useState } from 'react';
import {
  Alert, GestureResponderEvent, Image, KeyboardAvoidingView, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Switch, Text, TextInput, useWindowDimensions, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID } from '@/mocks';
import { useStore } from '@/store/useStore';
import { Capo, Occasione, OCCASIONI } from '@/types';

type Tipo = 'post' | 'storia';
const PAD = 16;
const COLORI = ['#121212', '#FFFFFF', '#2F3A4A', '#5B7390', '#7D8B6A', '#D8CFC0', '#5A3E2E', '#B9A7D6', '#D99C86', '#7A1F2B'];

export default function NuovoFit() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tipo?: Tipo }>();
  const { width, height } = useWindowDimensions();

  const addPost = useStore(s => s.addPost);
  const addStoria = useStore(s => s.addStoria);

  const [tipo, setTipo] = useState<Tipo>(params.tipo === 'storia' ? 'storia' : 'post');
  const [foto, setFoto] = useState<string | null>(null);
  const [capi, setCapi] = useState<Capo[]>([]);
  const [daTaggare, setDaTaggare] = useState<string | null>(null);
  const [didascalia, setDidascalia] = useState('');
  const [occasione, setOccasione] = useState<Occasione | undefined>();
  const [nelGuardaroba, setNelGuardaroba] = useState(true);
  const [formAperto, setFormAperto] = useState(false);

  // Post: stessa proporzione del dettaglio (1.25) · Storia: proporzione dello schermo
  const fotoW = width - PAD * 2;
  const fotoH = tipo === 'post' ? fotoW * 1.25 : fotoW * (height / width);

  // --- Foto ---
  const scegliFoto = async (camera: boolean) => {
    const opts: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: tipo === 'post' ? [4, 5] : [9, 16],
      quality: 0.8,
    };
    try {
      if (camera) {
        const { granted } = await ImagePicker.requestCameraPermissionsAsync();
        if (!granted) return Alert.alert('Permesso negato', "Consenti l'accesso alla fotocamera dalle impostazioni.");
      }
      const res = camera
        ? await ImagePicker.launchCameraAsync(opts)
        : await ImagePicker.launchImageLibraryAsync(opts);
      if (!res.canceled) setFoto(res.assets[0].uri);
    } catch {
      Alert.alert('Fotocamera non disponibile', 'Sul simulatore usa la galleria.');
    }
  };

  // --- Tag ---
  const onTapFoto = (e: GestureResponderEvent) => {
    if (!daTaggare) return;
    const { locationX, locationY } = e.nativeEvent;
    setCapi(cs =>
      cs.map(k => (k.id === daTaggare ? { ...k, posizione: { x: locationX / fotoW, y: locationY / fotoH } } : k))
    );
    setDaTaggare(null);
  };

  // --- Capi ---
  const aggiungiCapo = (capo: Capo) => {
    setCapi(cs => [...cs, capo]);
    setFormAperto(false);
    if (foto) setDaTaggare(capo.id);
  };
  const rimuoviCapo = (id: string) => {
    setCapi(cs => cs.filter(k => k.id !== id));
    if (daTaggare === id) setDaTaggare(null);
  };

  // --- Pubblica ---
  const pubblica = () => {
    if (!foto) return Alert.alert('Manca la foto', 'Scegli una foto del tuo outfit.');
    const ora = new Date().toISOString();
    if (tipo === 'storia') {
      addStoria({ id: `s${Date.now()}`, autoreId: CURRENT_USER_ID, foto, capi, creataIl: ora });
    } else {
      addPost({
        id: `p${Date.now()}`,
        autoreId: CURRENT_USER_ID,
        foto,
        didascalia: didascalia.trim(),
        occasione,
        capi,
        likeIds: [],
        repostIds: [],
        creatoIl: ora,
        nelGuardaroba,
      });
    }
    router.back();
  };

  const capoDaTaggare = capi.find(k => k.id === daTaggare);
  const totale = capi.reduce((t, k) => t + (k.prezzo ?? 0), 0);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top }}>
      {/* Header */}
      <View style={styles.nav}>
        <Pressable onPress={() => router.back()} style={[styles.circle, { backgroundColor: c.surface, borderColor: c.line }]}>
          <Ionicons name="close" size={20} color={c.text} />
        </Pressable>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 16, color: c.text }}>
          {tipo === 'post' ? 'Nuovo fit' : 'Fit di oggi'}
        </Text>
        <Pressable onPress={pubblica} style={[styles.glow, { shadowColor: c.accent, opacity: foto ? 1 : 0.45 }]}>
          <LinearGradient colors={[c.accent, c.accent2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.pubblica}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: '#fff' }}>Pubblica</Text>
          </LinearGradient>
        </Pressable>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: PAD, paddingTop: 4, gap: 18, paddingBottom: insets.bottom + 30 }}>
          {/* Post / Fit di oggi */}
          <View style={[styles.segment, { backgroundColor: c.surface, borderColor: c.line }]}>
            {(['post', 'storia'] as const).map(t => {
              const on = tipo === t;
              return (
                <Pressable key={t} onPress={() => setTipo(t)} style={[styles.segBtn, on && { backgroundColor: c.text }]}>
                  <Text style={{ fontFamily: on ? fonts.sansSemi : fonts.sansMedium, fontSize: 13, color: on ? c.bg : c.muted }}>
                    {t === 'post' ? 'Post' : 'Fit di oggi'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Foto */}
          {!foto ? (
            <View style={[styles.empty, { width: fotoW, height: fotoH, borderColor: c.accent, backgroundColor: c.surface }]}>
              <Ionicons name="shirt-outline" size={40} color={c.accent} />
              <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: c.text }}>Il tuo fit di oggi</Text>
              <Text style={{ fontFamily: fonts.sans, color: c.muted, marginBottom: 10 }}>Scegli o scatta una foto</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable onPress={() => scegliFoto(false)} style={[styles.pickBtn, { backgroundColor: c.text }]}>
                  <Ionicons name="images-outline" size={17} color={c.bg} />
                  <Text style={{ fontFamily: fonts.sansSemi, color: c.bg }}>Galleria</Text>
                </Pressable>
                <Pressable onPress={() => scegliFoto(true)} style={[styles.pickBtn, { backgroundColor: c.chip }]}>
                  <Ionicons name="camera-outline" size={17} color={c.text} />
                  <Text style={{ fontFamily: fonts.sansSemi, color: c.text }}>Fotocamera</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable onPress={onTapFoto} style={{ width: fotoW, height: fotoH }}>
              <Image source={{ uri: foto }} style={{ width: fotoW, height: fotoH, borderRadius: 24 }} />

              {capi.map((k, i) =>
                k.posizione ? (
                  <View
                    key={k.id}
                    pointerEvents="none"
                    style={[styles.hotspot, { left: k.posizione.x * fotoW, top: k.posizione.y * fotoH }]}
                  >
                    <Text style={styles.hotspotText}>{i + 1}</Text>
                  </View>
                ) : null
              )}

              <Pressable onPress={() => scegliFoto(false)} style={styles.cambia}>
                <Ionicons name="image-outline" size={14} color="#fff" />
                <Text style={styles.cambiaText}>Cambia</Text>
              </Pressable>

              {(capoDaTaggare || capi.length === 0) && (
                <View pointerEvents="none" style={styles.hint}>
                  <Ionicons name={capoDaTaggare ? 'locate' : 'add'} size={14} color="#0E0E0E" />
                  <Text style={styles.hintText}>
                    {capoDaTaggare
                      ? `Tocca dove si trova: ${capoDaTaggare.nome}`
                      : 'Aggiungi un pezzo e taggalo sulla foto'}
                  </Text>
                </View>
              )}
            </Pressable>
          )}

          {/* I pezzi */}
          <View>
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: c.text }]}>I pezzi</Text>
              <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: c.muted }}>
                {capi.length}{totale > 0 ? ` · €${totale}` : ''}
              </Text>
            </View>

            {capi.map((k, i) => (
              <View key={k.id} style={[styles.pezzo, { borderTopColor: c.line }]}>
                <Text style={[styles.num, { color: c.muted }]}>{String(i + 1).padStart(2, '0')}</Text>
                <View style={[styles.swatch, { backgroundColor: k.colore, borderColor: c.line }]} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.sansSemi, fontSize: 15, color: c.text }}>{k.nome}</Text>
                  <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: c.muted }}>
                    {[k.marca, k.taglia].filter(Boolean).join(' · ')}{k.prezzo != null ? ` · €${k.prezzo}` : ''}
                  </Text>
                </View>
                {foto && (
                  <Pressable onPress={() => setDaTaggare(daTaggare === k.id ? null : k.id)} hitSlop={8}>
                    <Ionicons
                      name={k.posizione ? 'pricetag' : 'pricetag-outline'}
                      size={19}
                      color={daTaggare === k.id ? c.accent : c.text}
                    />
                  </Pressable>
                )}
                <Pressable onPress={() => rimuoviCapo(k.id)} hitSlop={8} style={[styles.x, { backgroundColor: c.surface }]}>
                  <Ionicons name="close" size={15} color={c.muted} />
                </Pressable>
              </View>
            ))}

            <Pressable onPress={() => setFormAperto(true)} style={[styles.addBtn, { borderColor: c.accent }]}>
              <Ionicons name="add" size={18} color={c.accent} />
              <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: c.accent }}>Aggiungi pezzo</Text>
            </Pressable>
          </View>

          {tipo === 'post' && (
            <>
              {/* Occasione */}
              <View>
                <Text style={[styles.label, { color: c.text }]}>Occasione</Text>
                <View style={styles.chips}>
                  {OCCASIONI.map(o => {
                    const on = occasione === o;
                    return (
                      <Pressable
                        key={o}
                        onPress={() => setOccasione(on ? undefined : o)}
                        style={[
                          styles.chip,
                          on ? { backgroundColor: c.accent, borderColor: c.accent } : { backgroundColor: c.surface, borderColor: c.line },
                        ]}
                      >
                        <Text style={{ fontFamily: on ? fonts.sansSemi : fonts.sansMedium, fontSize: 13, color: on ? '#fff' : c.text }}>
                          {o}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Didascalia */}
              <TextInput
                value={didascalia}
                onChangeText={setDidascalia}
                placeholder="Racconta il tuo fit…"
                placeholderTextColor={c.muted}
                multiline
                style={[styles.caption, { color: c.text, backgroundColor: c.surface }]}
              />

              {/* Guardaroba */}
              <View style={styles.toggle}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.sansSemi, fontSize: 15, color: c.text }}>Salva nel guardaroba</Text>
                  <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: c.muted }}>
                    {occasione ? `Finisce nello scaffale "${occasione}"` : 'Resta tra i tuoi outfit'}
                  </Text>
                </View>
                <Switch value={nelGuardaroba} onValueChange={setNelGuardaroba} trackColor={{ true: c.accent, false: c.line }} />
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <AddCapoModal visible={formAperto} onClose={() => setFormAperto(false)} onSave={aggiungiCapo} />
    </View>
  );
}

/* ---------- Form "Aggiungi pezzo" ---------- */

type ModalProps = { visible: boolean; onClose: () => void; onSave: (capo: Capo) => void };

function AddCapoModal({ visible, onClose, onSave }: ModalProps) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [nome, setNome] = useState('');
  const [marca, setMarca] = useState('');
  const [taglia, setTaglia] = useState('');
  const [prezzo, setPrezzo] = useState('');
  const [colore, setColore] = useState(COLORI[2]);

  const reset = () => { setNome(''); setMarca(''); setTaglia(''); setPrezzo(''); setColore(COLORI[2]); };

  const salva = () => {
    if (!nome.trim() || !marca.trim()) return Alert.alert('Campi mancanti', 'Inserisci almeno nome e marca.');
    const p = parseFloat(prezzo.replace(',', '.'));
    onSave({
      id: `c${Date.now()}`,
      nome: nome.trim(),
      marca: marca.trim(),
      taglia: taglia.trim() || undefined,
      prezzo: isNaN(p) ? undefined : p,
      colore,
    });
    reset();
  };

  const input = [styles.input, { color: c.text, backgroundColor: c.bg, borderColor: c.line }];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: c.surface, paddingBottom: insets.bottom + 16 }]}>
          <View style={[styles.handle, { backgroundColor: c.line }]} />
          <Text style={[styles.sectionTitle, { color: c.text, marginBottom: 4 }]}>Nuovo pezzo</Text>

          <TextInput value={nome} onChangeText={setNome} placeholder="Nome (es. Giacca oversize)" placeholderTextColor={c.muted} style={input} />
          <TextInput value={marca} onChangeText={setMarca} placeholder="Marca (es. Zara)" placeholderTextColor={c.muted} style={input} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput value={taglia} onChangeText={setTaglia} placeholder="Taglia" placeholderTextColor={c.muted} style={[input, { flex: 1 }]} />
            <TextInput value={prezzo} onChangeText={setPrezzo} placeholder="Prezzo €" placeholderTextColor={c.muted} keyboardType="decimal-pad" style={[input, { flex: 1 }]} />
          </View>

          <Text style={{ fontFamily: fonts.sansMedium, color: c.muted, fontSize: 13 }}>Colore</Text>
          <View style={styles.colori}>
            {COLORI.map(col => (
              <Pressable
                key={col}
                onPress={() => setColore(col)}
                style={[
                  styles.colore,
                  { backgroundColor: col, borderColor: colore === col ? c.accent : c.line, borderWidth: colore === col ? 3 : 1 },
                ]}
              />
            ))}
          </View>

          <Pressable onPress={salva} style={[styles.saveBtn, { backgroundColor: c.text }]}>
            <Text style={{ fontFamily: fonts.sansSemi, color: c.bg, fontSize: 15 }}>Aggiungi</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  circle: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  glow: { shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6, borderRadius: 999 },
  pubblica: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999 },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 999, borderWidth: 1, gap: 4 },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 999 },
  empty: { borderRadius: 24, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 4 },
  pickBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 999 },
  hotspot: {
    position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  hotspotText: { fontFamily: fonts.sansSemi, fontSize: 12, color: '#0E0E0E' },
  cambia: {
    position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(14,14,14,0.55)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6,
  },
  cambiaText: { fontFamily: fonts.sansSemi, color: '#fff', fontSize: 12 },
  hint: {
    position: 'absolute', bottom: 14, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7,
  },
  hintText: { fontFamily: fonts.sansSemi, color: '#0E0E0E', fontSize: 12 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 },
  sectionTitle: { fontFamily: fonts.serifItalic, fontSize: 30 },
  pezzo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth },
  num: { fontFamily: fonts.serif, fontSize: 24, width: 30 },
  swatch: { width: 14, height: 14, borderRadius: 7, borderWidth: StyleSheet.hairlineWidth },
  x: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderWidth: 1.3, borderStyle: 'dashed', borderRadius: 999, paddingVertical: 13, marginTop: 8,
  },
  label: { fontFamily: fonts.sansSemi, fontSize: 15, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  caption: { fontFamily: fonts.serifItalic, fontSize: 20, minHeight: 100, borderRadius: 22, padding: 18, textAlignVertical: 'top' },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { fontFamily: fonts.sans, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 18, gap: 10 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 6 },
  colori: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colore: { width: 32, height: 32, borderRadius: 16 },
  saveBtn: { alignItems: 'center', paddingVertical: 14, borderRadius: 999, marginTop: 6 },
});