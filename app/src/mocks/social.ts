import { Commento, Storia } from '@/types';

const min = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

export const commenti: Commento[] = [
  { id: 'k1', postId: 'p1', autoreId: 'u2', testo: 'Questa giacca è perfetta con i 501 🔥', likeIds: ['u1'], creatoIl: min(60) },
  { id: 'k2', postId: 'p1', autoreId: 'u3', testo: 'Dove hai preso le sneakers? Le cerco da mesi', likeIds: [], creatoIl: min(58) },
  { id: 'k3', postId: 'p1', autoreId: 'u4', testo: 'Colori top, già salvato nella mia lista desideri', likeIds: [], creatoIl: min(40) },
  { id: 'k4', postId: 'p1', autoreId: 'u5', testo: 'Fit check 10/10 👏', likeIds: [], creatoIl: min(12) },
  { id: 'k5', postId: 'p3', autoreId: 'u1', testo: 'Il lino ti sta benissimo', likeIds: ['u0'], creatoIl: min(300) },
];

export const storie: Storia[] = [
  { id: 's1', autoreId: 'u1', foto: 'https://picsum.photos/seed/story1/600/1000', creataIl: min(180),
    capi: [{ id: 'c20', nome: 'Top', marca: '& Other Stories', colore: '#E9C9B8', posizione: { x: 0.5, y: 0.45 } }] },
  { id: 's2', autoreId: 'u2', foto: 'https://picsum.photos/seed/story2/600/1000', creataIl: min(90), capi: [] },
  { id: 's3', autoreId: 'u3', foto: 'https://picsum.photos/seed/story3/600/1000', creataIl: min(30), capi: [] },
];