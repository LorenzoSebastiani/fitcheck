import { useRef, useState } from 'react';
import {
  Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput,
  useWindowDimensions, View, type ScrollViewInstance, type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CommentRow } from '@/components/CommentRow';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';
import { numero, tempoFa } from '@/utils/format';

export default function DettaglioPost() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const fotoH = width * 1.25;

  const { id } = useLocalSearchParams<{ id: string }>();
  const post = useStore(s => s.posts.find(p => p.id === id));
  const tutti = useStore(s => s.commenti);
  const addCommento = useStore(s => s.addCommento);
  const toggleLike = useStore(s => s.toggleLike);
  const toggleRepost = useStore(s => s.toggleRepost);
  const toggleWishlist = useStore(s => s.toggleWishlist);
  const saved = useStore(s => (post ? s.wishlist.includes(post.id) : false));

  const [testo, setTesto] = useState('');
  const inputRef = useRef<TextInputInstance>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);

  if (!post) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.sans, color: c.muted }}>Post non trovato</Text>
      </View>
    );
  }

  const autore = getUser(post.autoreId);
  const mio = post.autoreId === CURRENT_USER_ID;
  const liked = post.likeIds.includes(CURRENT_USER_ID);
  const reposted = post.repostIds.includes(CURRENT_USER_ID);
  const totale = post.capi.reduce((t, k) => t + (k.prezzo ?? 0), 0);
  const commenti = tutti
    .filter(k => k.postId === post.id)
    .sort((a, b) => a.creatoIl.localeCompare(b.creatoIl));

  const invia = () => {
    const t = testo.trim();
    if (!t) return;
    addCommento(post.id, t);
    setTesto('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const rispondi = (username: string) => {
    setTesto(`@${username} `);
    inputRef.current?.focus();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        {/* Foto grande */}
        <View style={{ width, height: fotoH }}>
          <Image source={{ uri: post.foto }} style={[styles.foto, { width, height: fotoH, backgroundColor: c.chip }]} />

          {/* Hotspot numerati (stesso numero della lista) */}
          {post.capi.map((k, i) =>
            k.posizione ? (
              <View
                key={k.id}
                style={[styles.hotspot, { left: k.posizione.x * width, top: k.posizione.y * fotoH }]}
              >
                <Text style={styles.hotspotText}>{i + 1}</Text>
              </View>
            ) : null
          )}

          {/* Pulsanti sopra la foto */}
          <View style={[styles.topBar, { top: insets.top + 6 }]}>
            <Pressable onPress={() => router.back()} style={styles.circle}>
              <Ionicons name="chevron-back" size={22} color="#0E0E0E" />
            </Pressable>
            <Pressable style={styles.circle}>
              <Ionicons name="ellipsis-horizontal" size={20} color="#0E0E0E" />
            </Pressable>
          </View>

          {/* Autore */}
          <View style={styles.autore}>
            <Image source={{ uri: autore.avatar }} style={styles.av} />
            <Text style={styles.autoreNome}>{autore.username}</Text>
            <Text style={styles.autoreMeta}>
              {post.luogo ? `${post.luogo} · ` : ''}{tempoFa(post.creatoIl)}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* Didascalia */}
          {!!post.didascalia && (
            <Text style={[styles.didascalia, { color: c.text }]}>“{post.didascalia}”</Text>
          )}

          {/* Like / commenti / repost */}
          <View style={styles.meta}>
            <Pressable onPress={() => toggleLike(post.id)} style={styles.metaItem}>
              <Ionicons name={liked ? 'heart' : 'heart-outline'} size={20} color={liked ? c.accent : c.text} />
              <Text style={[styles.metaText, { color: c.text }]}>{numero(post.likeIds.length)}</Text>
            </Pressable>
            <Pressable onPress={() => inputRef.current?.focus()} style={styles.metaItem}>
              <Ionicons name="chatbubble-outline" size={18} color={c.text} />
              <Text style={[styles.metaText, { color: c.text }]}>{numero(commenti.length)}</Text>
            </Pressable>
            <Pressable onPress={() => toggleRepost(post.id)} disabled={mio} style={styles.metaItem}>
              <Ionicons name="repeat" size={20} color={reposted ? c.accent : c.text} />
              <Text style={[styles.metaText, { color: c.text }]}>{numero(post.repostIds.length)}</Text>
            </Pressable>
            {post.occasione && (
              <View style={[styles.occasione, { backgroundColor: c.chip }]}>
                <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: c.text }}>{post.occasione}</Text>
              </View>
            )}
          </View>

          {/* L'outfit */}
          {post.capi.length > 0 && (
            <>
              <View style={styles.sectionHead}>
                <Text style={[styles.sectionTitle, { color: c.text }]}>L’outfit</Text>
                <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: c.muted }}>
                  {post.capi.length} {post.capi.length === 1 ? 'pezzo' : 'pezzi'}
                </Text>
              </View>

              {post.capi.map((k, i) => (
                <View key={k.id} style={[styles.pezzo, { borderTopColor: c.line }]}>
                  <Text style={[styles.num, { color: c.muted }]}>{String(i + 1).padStart(2, '0')}</Text>
                  <View style={[styles.swatch, { backgroundColor: k.colore, borderColor: c.line }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.sansSemi, fontSize: 15, color: c.text }}>{k.nome}</Text>
                    <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: c.muted }}>
                      {[k.marca, k.taglia].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  {k.prezzo != null && (
                    <Text style={{ fontFamily: fonts.sansMedium, fontSize: 15, color: c.text }}>€{k.prezzo}</Text>
                  )}
                  <View style={[styles.arrow, { backgroundColor: c.surface }]}>
                    <Ionicons name="arrow-up-outline" size={14} color={c.text} style={{ transform: [{ rotate: '45deg' }] }} />
                  </View>
                </View>
              ))}

              {totale > 0 && (
                <View style={[styles.totale, { backgroundColor: c.surface }]}>
                  <Text style={{ fontFamily: fonts.sansMedium, fontSize: 14, color: c.muted }}>Totale outfit</Text>
                  <Text style={[styles.totaleN, { color: c.text }]}>€{totale}</Text>
                </View>
              )}
            </>
          )}

          {/* Commenti */}
          <View style={[styles.sectionHead, { marginTop: 18 }]}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>Commenti</Text>
            <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: c.muted }}>{commenti.length}</Text>
          </View>
          {commenti.length === 0 && (
            <Text style={{ fontFamily: fonts.sans, color: c.muted, paddingVertical: 8 }}>
              Nessun commento, scrivi il primo!
            </Text>
          )}
          {commenti.map(k => <CommentRow key={k.id} commento={k} onRispondi={rispondi} />)}
        </View>
      </ScrollView>

      {/* Barra in basso */}
      <View style={[styles.bar, { paddingBottom: insets.bottom + 8, backgroundColor: c.bg, borderTopColor: c.line }]}>
        <View style={[styles.input, { backgroundColor: c.surface, borderColor: c.line }]}>
          <TextInput
            ref={inputRef}
            value={testo}
            onChangeText={setTesto}
            placeholder="Scrivi un commento…"
            placeholderTextColor={c.muted}
            style={{ flex: 1, fontFamily: fonts.sans, fontSize: 14, color: c.text, maxHeight: 90 }}
            multiline
          />
          <Pressable
            onPress={invia}
            disabled={!testo.trim()}
            style={[styles.send, { backgroundColor: testo.trim() ? c.text : c.line }]}
          >
            <Ionicons name="arrow-forward" size={16} color={c.bg} />
          </Pressable>
        </View>

        {!mio && (
          <Pressable onPress={() => toggleWishlist(post.id)} style={[styles.glow, { shadowColor: c.accent }]}>
            <LinearGradient
              colors={saved ? [c.text, c.text] : [c.accent, c.accent2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.desideri}
            >
              <Ionicons name={saved ? 'checkmark' : 'add'} size={18} color={saved ? c.bg : '#fff'} />
              <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: saved ? c.bg : '#fff' }}>
                {saved ? 'Salvato' : 'Desideri'}
              </Text>
            </LinearGradient>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  foto: { borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  hotspot: {
    position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  hotspotText: { fontFamily: fonts.sansSemi, fontSize: 12, color: '#0E0E0E' },
  topBar: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  circle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  autore: {
    position: 'absolute', left: 16, bottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, padding: 4, paddingRight: 12,
  },
  av: { width: 28, height: 28, borderRadius: 14 },
  autoreNome: { fontFamily: fonts.sansSemi, fontSize: 13, color: '#0E0E0E' },
  autoreMeta: { fontFamily: fonts.sans, fontSize: 12, color: '#8F8489' },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  didascalia: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 33 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontFamily: fonts.sansMedium, fontSize: 13 },
  occasione: { marginLeft: 'auto', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 26, marginBottom: 6 },
  sectionTitle: { fontFamily: fonts.serifItalic, fontSize: 30 },
  pezzo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderTopWidth: StyleSheet.hairlineWidth },
  num: { fontFamily: fonts.serif, fontSize: 26, width: 32 },
  swatch: { width: 14, height: 14, borderRadius: 7, borderWidth: StyleSheet.hairlineWidth },
  arrow: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  totale: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline',
    paddingHorizontal: 16, paddingVertical: 12, borderRadius: 18, marginTop: 8,
  },
  totaleN: { fontFamily: fonts.serif, fontSize: 30 },
  bar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1, borderRadius: 26, paddingLeft: 16, paddingRight: 6, paddingVertical: 6, minHeight: 50,
  },
  send: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  glow: { shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6, borderRadius: 999 },
  desideri: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 18, height: 50, borderRadius: 999 },
});