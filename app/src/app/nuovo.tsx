import { useState } from 'react';
import {
  Alert, GestureResponderEvent, Image, KeyboardAvoidingView, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Switch, Text, TextInput, useWindowDimensions, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { CapoRow } from '@/components/CapoRow';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID } from '@/mocks';
import { useStore } from '@/store/useStore';
import { Capo } from '@/types';

type Tipo = 'post' | 'storia';
const PAD = 16;
const COLORI = ['#121212', '#FFFFFF', '#2F3A4A', '#5B7390', '#7D8B6A', '#D8CFC0', '#5A3E2E', '#B9A7D6', '#D99C86', '#7A1F2B'];

export default function NuovoFitCheck() {
  const c = useTheme();
  const params = useLocalSearchParams<{ tipo?: Tipo }>();
  const { width, height } = useWindowDimensions();

  const addPost = useStore(s => s.addPost);
  const addStoria = useStore(s => s.addStoria);

  const [tipo, setTipo] = useState<Tipo>(params.tipo === 'storia' ? 'storia' : 'post');
  const [foto, setFoto] = useState<string | null>(null);
  const [capi, setCapi] = useState<Capo[]>([]);
  const [daTaggare, setDaTaggare] = useState<string | null>(null);
  const [didascalia, setDidascalia] = useState('');
  const [nelGuardaroba, setNelGuardaroba] = useState(true);
  const [formAperto, setFormAperto] = useState(false);

  // Post: proporzione del PostCard (1.2) · Storia: proporzione dello schermo
  const fotoW = width - PAD * 2;
  const fotoH = tipo === 'post' ? fotoW * 1.2 : fotoW * (height / width);

  // --- Foto ---
  const scegliFoto = async (camera: boolean) => {
    const opts: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: tipo === 'post' ? [5, 6] : [9, 16],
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

  // --- Tag sulla foto ---
  const onTapFoto = (e: GestureResponderEvent) => {
    if (!daTaggare) return;
    const { locationX, locationY } = e.nativeEvent;
    setCapi(cs =>
      cs.map(k =>
        k.id === daTaggare ? { ...k, posizione: { x: locationX / fotoW, y: locationY / fotoH } } : k
      )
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

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: c.bg }}>
      {/* Nav */}
      <View style={styles.nav}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="close" size={26} color={c.text} />
        </Pressable>
        <Text style={[styles.navTitle, { color: c.text }]}>
          {tipo === 'post' ? 'Nuovo fit check' : 'Nuova storia'}
        </Text>
        <Pressable onPress={pubblica} hitSlop={10}>
          <Text style={{ color: foto ? c.accent : c.muted, fontWeight: '700', fontSize: 15 }}>Pubblica</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: PAD, paddingTop: 4, gap: 16, paddingBottom: 40 }}>
          {/* Post / Storia */}
          <View style={[styles.segment, { backgroundColor: c.chip }]}>
            {(['post', 'storia'] as const).map(t => {
              const on = tipo === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => setTipo(t)}
                  style={[styles.segBtn, on && { backgroundColor: c.surface }]}
                >
                  <Text style={{ color: on ? c.text : c.muted, fontWeight: on ? '700' : '500', fontSize: 13 }}>
                    {t === 'post' ? 'Post' : 'Storia'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Foto */}
          {!foto ? (
            <View style={[styles.empty, { width: fotoW, height: fotoH, borderColor: c.line, backgroundColor: c.surface }]}>
              <Ionicons name="shirt-outline" size={40} color={c.muted} />
              <Text style={{ color: c.muted, marginBottom: 8 }}>Aggiungi la foto del tuo outfit</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable onPress={() => scegliFoto(false)} style={[styles.pickBtn, { backgroundColor: c.text }]}>
                  <Ionicons name="images-outline" size={18} color={c.bg} />
                  <Text style={{ color: c.bg, fontWeight: '600' }}>Galleria</Text>
                </Pressable>
                <Pressable onPress={() => scegliFoto(true)} style={[styles.pickBtn, { backgroundColor: c.chip }]}>
                  <Ionicons name="camera-outline" size={18} color={c.text} />
                  <Text style={{ color: c.text, fontWeight: '600' }}>Fotocamera</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable onPress={onTapFoto} style={{ width: fotoW, height: fotoH }}>
              <Image source={{ uri: foto }} style={{ width: fotoW, height: fotoH, borderRadius: 16 }} />

              {capi.filter(k => k.posizione).map(k => (
                <View
                  key={k.id}
                  pointerEvents="none"
                  style={[styles.tag, { left: k.posizione!.x * fotoW, top: k.posizione!.y * fotoH }]}
                >
                  <View style={styles.tagDot} />
                  <Text style={styles.tagText}>{k.nome} · {k.marca}</Text>
                </View>
              ))}

              <Pressable onPress={() => scegliFoto(false)} style={styles.cambia}>
                <Text style={styles.cambiaText}>Cambia</Text>
              </Pressable>

              {(capoDaTaggare || capi.length === 0) && (
                <View pointerEvents="none" style={styles.hint}>
                  <Ionicons name={capoDaTaggare ? 'locate' : 'add'} size={14} color="#121212" />
                  <Text style={styles.hintText}>
                    {capoDaTaggare
                      ? `Tocca dove si trova: ${capoDaTaggare.nome}`
                      : 'Aggiungi un capo e taggalo sulla foto'}
                  </Text>
                </View>
              )}
            </Pressable>
          )}

          {/* Capi */}
          <View>
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: c.text }]}>Capi nell’outfit</Text>
              <Text style={{ color: c.muted, fontSize: 13 }}>{capi.length}</Text>
            </View>

            {capi.map(k => (
              <View key={k.id} style={styles.capoRow}>
                <View style={{ flex: 1 }}>
                  <CapoRow capo={k} />
                </View>
                {foto && (
                  <Pressable onPress={() => setDaTaggare(daTaggare === k.id ? null : k.id)} hitSlop={8}>
                    <Ionicons
                      name={k.posizione ? 'pricetag' : 'pricetag-outline'}
                      size={20}
                      color={daTaggare === k.id ? c.accent : c.text}
                    />
                  </Pressable>
                )}
                <Pressable onPress={() => rimuoviCapo(k.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={20} color={c.muted} />
                </Pressable>
              </View>
            ))}

            <Pressable onPress={() => setFormAperto(true)} style={[styles.addBtn, { borderColor: c.muted }]}>
              <Ionicons name="add" size={18} color={c.text} />
              <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>Aggiungi capo</Text>
            </Pressable>
          </View>

          {/* Solo per i post */}
          {tipo === 'post' && (
            <>
              <TextInput
                value={didascalia}
                onChangeText={setDidascalia}
                placeholder="Scrivi una didascalia…"
                placeholderTextColor={c.muted}
                multiline
                style={[styles.input, styles.caption, { color: c.text, backgroundColor: c.surface, borderColor: c.line }]}
              />

              <View style={styles.toggle}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>Salva nel mio guardaroba</Text>
                  <Text style={{ color: c.muted, fontSize: 12 }}>L’outfit compare nella scheda Guardaroba</Text>
                </View>
                <Switch
                  value={nelGuardaroba}
                  onValueChange={setNelGuardaroba}
                  trackColor={{ true: c.accent, false: c.line }}
                />
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <AddCapoModal visible={formAperto} onClose={() => setFormAperto(false)} onSave={aggiungiCapo} />
    </SafeAreaView>
  );
}

/* ---------- Form "Aggiungi capo" ---------- */

type ModalProps = { visible: boolean; onClose: () => void; onSave: (capo: Capo) => void };

function AddCapoModal({ visible, onClose, onSave }: ModalProps) {
  const c = useTheme();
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

  const inputStyle = [styles.input, { color: c.text, backgroundColor: c.bg, borderColor: c.line }];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: c.surface }]}>
          <View style={[styles.handle, { backgroundColor: c.line }]} />
          <Text style={[styles.sectionTitle, { color: c.text, textAlign: 'center' }]}>Aggiungi capo</Text>

          <TextInput value={nome} onChangeText={setNome} placeholder="Nome (es. Giacca oversize)" placeholderTextColor={c.muted} style={inputStyle} />
          <TextInput value={marca} onChangeText={setMarca} placeholder="Marca (es. Zara)" placeholderTextColor={c.muted} style={inputStyle} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput value={taglia} onChangeText={setTaglia} placeholder="Taglia" placeholderTextColor={c.muted} style={[inputStyle, { flex: 1 }]} />
            <TextInput value={prezzo} onChangeText={setPrezzo} placeholder="Prezzo €" placeholderTextColor={c.muted} keyboardType="decimal-pad" style={[inputStyle, { flex: 1 }]} />
          </View>

          <Text style={{ color: c.muted, fontSize: 13 }}>Colore</Text>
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
            <Text style={{ color: c.bg, fontWeight: '700', fontSize: 15 }}>Aggiungi</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10 },
  navTitle: { fontSize: 16, fontWeight: '600' },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 12, gap: 4 },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 9 },
  empty: { borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 6 },
  pickBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  tag: {
    position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(18,18,18,0.72)', borderRadius: 999,
    paddingVertical: 5, paddingLeft: 8, paddingRight: 10,
  },
  tagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  tagText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  cambia: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(18,18,18,0.6)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  cambiaText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  hint: {
    position: 'absolute', bottom: 12, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6,
  },
  hintText: { color: '#121212', fontSize: 12, fontWeight: '600' },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  capoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderWidth: 1.2, borderStyle: 'dashed', borderRadius: 12, paddingVertical: 11, marginTop: 6,
  },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  caption: { minHeight: 80, textAlignVertical: 'top' },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, paddingBottom: 34, gap: 10 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 4 },
  colori: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colore: { width: 32, height: 32, borderRadius: 16 },
  saveBtn: { alignItems: 'center', paddingVertical: 14, borderRadius: 12, marginTop: 6 },
});