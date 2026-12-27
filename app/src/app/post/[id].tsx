import { useRef, useState } from 'react';
import {
  Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type ScrollViewInstance, type TextInputInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CapoRow } from '@/components/CapoRow';
import { CommentRow } from '@/components/CommentRow';
import { PostCard } from '@/components/PostCard';
import { useTheme } from '@/hooks/useTheme';
import { CURRENT_USER_ID, getUser } from '@/mocks';
import { useStore } from '@/store/useStore';

export default function DettaglioPost() {
  const c = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = useStore(s => s.posts.find(p => p.id === id));
  const tutti = useStore(s => s.commenti);
  const addCommento = useStore(s => s.addCommento);

  const [testo, setTesto] = useState('');
  const inputRef = useRef<TextInputInstance>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);

  if (!post) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: c.muted }}>Post non trovato</Text>
      </SafeAreaView>
    );
  }

  const commenti = tutti
    .filter(k => k.postId === post.id)
    .sort((a, b) => a.creatoIl.localeCompare(b.creatoIl));
  const me = getUser(CURRENT_USER_ID);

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
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: c.bg }}>
      {/* Barra di navigazione */}
      <View style={styles.nav}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={c.text} />
        </Pressable>
        <Text style={[styles.navTitle, { color: c.text }]}>Fit check</Text>
        <Ionicons name="ellipsis-horizontal" size={22} color={c.text} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 50 : 0}
      >
        <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
          <PostCard post={post} inDettaglio />

          {/* Dettagli outfit */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: c.text }]}>Dettagli outfit</Text>
              <Text style={{ color: c.muted, fontSize: 13 }}>{post.capi.length} capi</Text>
            </View>
            {post.capi.map(capo => <CapoRow key={capo.id} capo={capo} />)}
          </View>

          {/* Commenti */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: c.text, marginBottom: 2 }]}>
              Commenti{commenti.length > 0 ? ` (${commenti.length})` : ''}
            </Text>
            {commenti.length === 0 && (
              <Text style={{ color: c.muted, paddingVertical: 10 }}>Nessun commento, scrivi il primo!</Text>
            )}
            {commenti.map(k => <CommentRow key={k.id} commento={k} onRispondi={rispondi} />)}
          </View>
        </ScrollView>

        {/* Campo commento */}
        <View style={[styles.inputBar, { borderTopColor: c.line, backgroundColor: c.bg }]}>
          <Image source={{ uri: me.avatar }} style={styles.myAvatar} />
          <TextInput
            ref={inputRef}
            value={testo}
            onChangeText={setTesto}
            placeholder="Aggiungi un commento…"
            placeholderTextColor={c.muted}
            style={[styles.input, { color: c.text, backgroundColor: c.surface, borderColor: c.line }]}
            multiline
          />
          <Pressable onPress={invia} disabled={!testo.trim()} hitSlop={8}>
            <Text style={{ color: testo.trim() ? c.accent : c.muted, fontWeight: '700', fontSize: 14 }}>
              Pubblica
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  navTitle: { fontSize: 16, fontWeight: '600' },
  section: { paddingHorizontal: 16, paddingTop: 8 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sectionTitle: { fontSize: 17, fontWeight: '800' },
  inputBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth,
  },
  myAvatar: { width: 32, height: 32, borderRadius: 16 },
  input: {
    flex: 1, borderWidth: 1, borderRadius: 20, maxHeight: 100,
    paddingHorizontal: 14, paddingTop: 9, paddingBottom: 9, fontSize: 14,
  },
});