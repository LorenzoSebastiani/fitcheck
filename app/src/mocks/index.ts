import { users, CURRENT_USER_ID } from './users';
import { posts } from './posts';
import { commenti, storie } from './social';

export { users, posts, commenti, storie, CURRENT_USER_ID };

// Lista desideri dell'utente loggato: solo post di ALTRI utenti
export const wishlistIds: string[] = ['p1', 'p5', 'p6'];

export const getUser = (id: string) => users.find(u => u.id === id)!;

export const getFeed = () =>
  [...posts].sort((a, b) => b.creatoIl.localeCompare(a.creatoIl));

export const getGuardaroba = (userId = CURRENT_USER_ID) =>
  posts.filter(p => p.autoreId === userId);

export const getWishlist = () =>
  posts.filter(p => wishlistIds.includes(p.id) && p.autoreId !== CURRENT_USER_ID);

export const getCommenti = (postId: string) =>
  commenti.filter(c => c.postId === postId);

export const getRepost = (userId = CURRENT_USER_ID) =>
  posts.filter(p => p.repostIds.includes(userId));