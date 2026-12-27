import { OutfitGrid } from '@/components/OutfitGrid';
import { CURRENT_USER_ID } from '@/mocks';
import { useStore } from '@/store/useStore';

export default function Guardaroba() {
  const posts = useStore(s => s.posts);
  const miei = posts.filter(p => p.autoreId === CURRENT_USER_ID && p.nelGuardaroba !== false);

  return (
    <OutfitGrid
      titolo="Guardaroba"
      sottotitolo={`${miei.length} outfit · creati da te`}
      filtri={['Tutti', 'Estate', 'Lavoro', 'Serata', 'Casual']}
      posts={miei}
      vuoto="Non hai ancora creato outfit. Tocca + per il tuo primo fit check."
    />
  );
}