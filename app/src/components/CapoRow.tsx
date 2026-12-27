import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Capo } from '@/types';

export function CapoRow({ capo }: { capo: Capo }) {
  const c = useTheme();
  const dettaglio = [capo.marca, capo.taglia && `Taglia ${capo.taglia}`].filter(Boolean).join(' · ');

  return (
    <View style={styles.row}>
      <View style={[styles.swatch, { backgroundColor: capo.colore, borderColor: c.line }]} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.nome, { color: c.text }]}>{capo.nome}</Text>
        <Text style={{ color: c.muted, fontSize: 12 }}>{dettaglio}</Text>
      </View>
      {capo.prezzo != null && (
        <Text style={[styles.prezzo, { color: c.text }]}>€{capo.prezzo}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  swatch: { width: 44, height: 44, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  nome: { fontSize: 14, fontWeight: '600' },
  prezzo: { fontSize: 13, fontWeight: '600' },
});