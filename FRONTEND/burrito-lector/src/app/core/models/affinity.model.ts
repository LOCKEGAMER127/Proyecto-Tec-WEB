import { Book } from './book.model';

export type AffinityReason = 'genero' | 'autor' | 'sinopsis';

export interface AffinityMatch {
  book: Book;
  score: number;
  reasons: { type: AffinityReason; label: string }[];
}
