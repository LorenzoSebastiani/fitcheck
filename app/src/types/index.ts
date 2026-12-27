export type Occasione = 'Lavoro' | 'Serata' | 'Weekend' | 'Casual' | 'Evento';
export const OCCASIONI: Occasione[] = ['Lavoro', 'Serata', 'Weekend', 'Casual', 'Evento'];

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
  posizione?: { x: number; y: number };
}

export interface Post {
  id: string;
  autoreId: string;
  foto: string;
  didascalia: string;
  luogo?: string;
  occasione?: Occasione;
  capi: Capo[];
  likeIds: string[];
  repostIds: string[];
  creatoIl: string;
  nelGuardaroba?: boolean;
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