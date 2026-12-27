import { Storia } from '@/types';

/** Autori con storie: prima io (se ne ho), poi chi ha storie non viste, poi quelli già visti. */
export function ordineAutori(storie: Storia[], viste: string[], meId: string): string[] {
  const autori = [...new Set(storie.map(s => s.autoreId))];
  const tutteViste = (uid: string) =>
    storie.filter(s => s.autoreId === uid).every(s => viste.includes(s.id));

  const altri = autori.filter(id => id !== meId);
  const nonViste = altri.filter(id => !tutteViste(id));
  const giaViste = altri.filter(id => tutteViste(id));

  return [...(autori.includes(meId) ? [meId] : []), ...nonViste, ...giaViste];
}

export function storieDi(storie: Storia[], userId: string) {
  return storie
    .filter(s => s.autoreId === userId)
    .sort((a, b) => a.creataIl.localeCompare(b.creataIl)); // dalla più vecchia
}