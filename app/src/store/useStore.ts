import { create } from 'zustand';
import {
  commenti as mockCommenti, CURRENT_USER_ID, getUser, posts as mockPosts,
  storie as mockStorie, wishlistIds as mockWishlist,
} from '@/mocks';
import { Commento, Post, Storia } from '@/types';

type State = {
  posts: Post[];
  commenti: Commento[];
  storie: Storia[];
  viste: string[];
  wishlist: string[];
  follower: string[];
  seguiti: string[];

  addPost: (post: Post) => void;
  addCommento: (postId: string, testo: string) => void;
  toggleLikeCommento: (commentoId: string) => void;
  addStoria: (storia: Storia) => void;
  segnaVista: (storiaId: string) => void;
  toggleLike: (postId: string) => void;
  toggleRepost: (postId: string) => void;
  toggleWishlist: (postId: string) => void;
  toggleSegui: (userId: string) => void;
  rimuoviFollower: (userId: string) => void;
};

const toggle = (arr: string[], id: string) =>
  arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id];

const me = getUser(CURRENT_USER_ID);

export const useStore = create<State>(set => ({
  posts: mockPosts,
  commenti: mockCommenti,
  storie: mockStorie,
  viste: [],
  wishlist: mockWishlist,
  follower: me.followerIds,
  seguiti: me.seguitiIds,

  addPost: post => set(s => ({ posts: [post, ...s.posts] })),

  addCommento: (postId, testo) =>
    set(s => ({
      commenti: [
        ...s.commenti,
        {
          id: `k${Date.now()}`,
          postId,
          autoreId: CURRENT_USER_ID,
          testo,
          likeIds: [],
          creatoIl: new Date().toISOString(),
        },
      ],
    })),

  toggleLikeCommento: commentoId =>
    set(s => ({
      commenti: s.commenti.map(k =>
        k.id === commentoId ? { ...k, likeIds: toggle(k.likeIds, CURRENT_USER_ID) } : k
      ),
    })),

  addStoria: storia => set(s => ({ storie: [...s.storie, storia] })),

  segnaVista: storiaId =>
    set(s => (s.viste.includes(storiaId) ? s : { viste: [...s.viste, storiaId] })),

  toggleLike: postId =>
    set(s => ({
      posts: s.posts.map(p =>
        p.id === postId ? { ...p, likeIds: toggle(p.likeIds, CURRENT_USER_ID) } : p
      ),
    })),

  toggleRepost: postId =>
    set(s => ({
      posts: s.posts.map(p =>
        p.id === postId ? { ...p, repostIds: toggle(p.repostIds, CURRENT_USER_ID) } : p
      ),
    })),

  toggleWishlist: postId => set(s => ({ wishlist: toggle(s.wishlist, postId) })),
  toggleSegui: userId => set(s => ({ seguiti: toggle(s.seguiti, userId) })),
  rimuoviFollower: userId => set(s => ({ follower: s.follower.filter(id => id !== userId) })),
}));