export interface User {
    id: string;
    username: string;
    nome: string;
    avatar: string;
    bio?: string;
    followerIds?: string[];
    seguitiIds?: string[];
}

export interface Capo {
  id: string;
  nome: string;        // "Giacca oversize"
  marca: string;       // "Zara"
  taglia?: string;
  prezzo?: number;
  colore: string;      // per lo swatch
  posizione?: { x: number; y: number }; // tag sulla foto (0–1)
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
  creatoIl: string;    // ISO date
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