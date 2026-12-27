export interface User {
  id: string;
  username: string;
  nome: string;
  avatar: string;
  bio?: string;
  followerIds: string[];
  seguitiIds: string[];
}

export interface Capo {
  id: string;
  nome: string;
  marca: string;
  taglia?: string;
  prezzo?: number;
  colore: string;
  posizione?: { x: number; y: number }; // 0–1 rispetto alla foto
}

export interface Post {
  id: string;
  autoreId: string;
  foto: string;
  didascalia: string;
  luogo?: string;
  capi: Capo[];
  likeIds: string[];
  repostIds: string[];
  creatoIl: string;
  nelGuardaroba?: boolean; // default true
}

export interface Commento {
  id: string;
  postId: string;
  autoreId: string;
  testo: string;
  likeIds: string[];
  creatoIl: string;
}

export interface Storia {
  id: string;
  autoreId: string;
  foto: string;
  capi: Capo[];
  creataIl: string;
}