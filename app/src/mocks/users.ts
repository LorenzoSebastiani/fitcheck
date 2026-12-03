import { User } from '@/types';

const avatar = (n: number) => `https://i.pravatar.cc/150?img=${n}`;

export const CURRENT_USER_ID = 'u0';

export const users: User[] = [
  { id: 'u0', username: 'lorenzo.fits', nome: 'Lorenzo', avatar: avatar(12),
    bio: 'Napoli · streetwear & vintage 🧥',
    followerIds: ['u1', 'u2', 'u3', 'u4', 'u5'], seguitiIds: ['u1', 'u3', 'u5'] },
  { id: 'u1', username: 'giulia.fit', nome: 'Giulia Esposito', avatar: avatar(5),
    followerIds: ['u0', 'u2'], seguitiIds: ['u0'] },
  { id: 'u2', username: 'marco_dr', nome: 'Marco De Rosa', avatar: avatar(14),
    followerIds: ['u1'], seguitiIds: ['u0', 'u1'] },
  { id: 'u3', username: 'sofi.style', nome: 'Sofia Russo', avatar: avatar(9),
    followerIds: ['u0'], seguitiIds: ['u0'] },
  { id: 'u4', username: 'ale.vintage', nome: 'Alessandro Greco', avatar: avatar(33),
    followerIds: [], seguitiIds: ['u0'] },
  { id: 'u5', username: 'nina.k', nome: 'Nina Kovač', avatar: avatar(25),
    followerIds: ['u0'], seguitiIds: ['u0'] },
];