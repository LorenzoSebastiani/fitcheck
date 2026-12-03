import { Post } from '@/types';

const foto = (seed: string) => `https://picsum.photos/seed/${seed}/600/800`;
const ore = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

export const posts: Post[] = [
  {
    id: 'p1', autoreId: 'u1', foto: foto('fit1'), luogo: 'Napoli', creatoIl: ore(2),
    didascalia: 'Fit check di oggi ☕ giacca oversize + 501, sempre una garanzia',
    likeIds: ['u0', 'u2', 'u3'], repostIds: ['u2'],
    capi: [
      { id: 'c1', nome: 'Giacca oversize', marca: 'Zara', taglia: 'M', prezzo: 59, colore: '#2F3A4A', posizione: { x: 0.1, y: 0.3 } },
      { id: 'c2', nome: 'T-shirt basic', marca: 'Uniqlo', taglia: 'M', prezzo: 15, colore: '#EDE7DC' },
      { id: 'c3', nome: 'Jeans straight 501', marca: "Levi's", taglia: 'W32 L32', prezzo: 110, colore: '#5B7390', posizione: { x: 0.55, y: 0.63 } },
      { id: 'c4', nome: 'Sneakers 550', marca: 'New Balance', taglia: '43', prezzo: 140, colore: '#D8CFC0', posizione: { x: 0.3, y: 0.9 } },
    ],
  },
  {
    id: 'p2', autoreId: 'u2', foto: foto('fit2'), luogo: 'Milano', creatoIl: ore(5),
    didascalia: 'Total black per la serata 🖤',
    likeIds: ['u1'], repostIds: [],
    capi: [
      { id: 'c5', nome: 'Blazer', marca: 'COS', taglia: '48', prezzo: 150, colore: '#1A1A1A', posizione: { x: 0.2, y: 0.35 } },
      { id: 'c6', nome: 'Pantalone sartoriale', marca: 'Massimo Dutti', taglia: '46', prezzo: 79, colore: '#222222', posizione: { x: 0.5, y: 0.7 } },
    ],
  },
  {
    id: 'p3', autoreId: 'u0', foto: foto('fit3'), luogo: 'Napoli', creatoIl: ore(26),
    didascalia: 'Lino e mocassini, estate in anticipo',
    likeIds: ['u1', 'u3', 'u5'], repostIds: ['u3'],
    capi: [
      { id: 'c7', nome: 'Camicia in lino', marca: 'COS', taglia: 'M', prezzo: 69, colore: '#EDE3D1', posizione: { x: 0.1, y: 0.25 } },
      { id: 'c8', nome: 'Pantalone ampio', marca: 'Mango', taglia: '42', prezzo: 45, colore: '#7D8B6A', posizione: { x: 0.55, y: 0.6 } },
      { id: 'c9', nome: 'Mocassini', marca: 'Bershka', taglia: '43', prezzo: 39, colore: '#5A3E2E' },
    ],
  },
  {
    id: 'p4', autoreId: 'u0', foto: foto('fit4'), luogo: 'Napoli', creatoIl: ore(72),
    didascalia: 'Felpa vintage trovata al mercatino',
    likeIds: ['u5'], repostIds: [],
    capi: [
      { id: 'c10', nome: 'Felpa college', marca: 'Vintage', taglia: 'L', prezzo: 20, colore: '#7A1F2B', posizione: { x: 0.3, y: 0.35 } },
    ],
  },
  {
    id: 'p5', autoreId: 'u3', foto: foto('fit5'), luogo: 'Roma', creatoIl: ore(8),
    didascalia: 'Lilla ovunque 💜',
    likeIds: ['u0', 'u1', 'u4'], repostIds: ['u0'],
    capi: [
      { id: 'c11', nome: 'Maglione cropped', marca: '& Other Stories', taglia: 'S', prezzo: 65, colore: '#B9A7D6', posizione: { x: 0.25, y: 0.3 } },
      { id: 'c12', nome: 'Gonna midi', marca: 'Zara', taglia: 'S', prezzo: 36, colore: '#E9E2D6', posizione: { x: 0.45, y: 0.65 } },
    ],
  },
  {
    id: 'p6', autoreId: 'u4', foto: foto('fit6'), luogo: 'Torino', creatoIl: ore(30),
    didascalia: 'Giacca di pelle anni 80 🏍️',
    likeIds: ['u0'], repostIds: [],
    capi: [
      { id: 'c13', nome: 'Giacca in pelle', marca: 'Vintage', taglia: 'M', prezzo: 90, colore: '#3B2A22', posizione: { x: 0.2, y: 0.35 } },
    ],
  },
];