import { OutfitGrid } from '@/components/OutfitGrid';
import { CURRENT_USER_ID } from '@/mocks';
import { useStore } from '@/store/useStore';

export default function Desideri() {
  const posts = useStore(s => s.posts);
  const wishlist = useStore(s => s.wishlist);
  const salvati = posts.filter(p => wishlist.includes(p.id) && p.autoreId !== CURRENT_USER_ID);

  return (
    <OutfitGrid
      titolo="Lista desideri"
      sottotitolo={`${salvati.length} outfit salvati da altri utenti`}
      filtri={['Tutti', "Estate '26", 'Ufficio', 'Matrimonio', 'Weekend']}
      posts={salvati}
      mostraAutore
      vuoto="Salva gli outfit che ti piacciono col segnalibro 🔖"
    />
  );
}