import { Injectable } from '@angular/core';
import { AffinityMatch, AffinityReason } from '../models/affinity.model';
import { BookWithRating } from '../models/book.model';

const STOPWORDS = new Set([
  'a', 'al', 'algo', 'algunas', 'algunos', 'ante', 'antes', 'como', 'con', 'contra',
  'cual', 'cuando', 'de', 'del', 'desde', 'donde', 'durante', 'e', 'el', 'ella',
  'ellas', 'ellos', 'en', 'entre', 'era', 'erais', 'eran', 'eres', 'es', 'esa',
  'esas', 'ese', 'eso', 'esos', 'esta', 'estas', 'este', 'esto', 'estos', 'fue',
  'fueron', 'ha', 'hace', 'hacia', 'han', 'hasta', 'hay', 'la', 'las', 'le', 'les',
  'lo', 'los', 'mas', 'más', 'mi', 'mis', 'mucho', 'muy', 'no', 'nos', 'nosotros',
  'o', 'os', 'otra', 'otro', 'para', 'pero', 'poco', 'por', 'porque', 'que', 'quien',
  'se', 'ser', 'si', 'sin', 'sobre', 'su', 'sus', 'también', 'tanto', 'te', 'tiene',
  'todo', 'todos', 'tu', 'tus', 'un', 'una', 'uno', 'unos', 'y', 'ya', 'yo',
]);

const LIKED_THRESHOLD = 4;
const MAX_RESULTS = 12;

@Injectable({ providedIn: 'root' })
export class AffinityService {
  /**
   * A partir del catálogo ya calificado por el usuario, recomienda libros que
   * NO ha calificado todavía, en base a género/autor/sinopsis parecidos a los
   * libros que sí le gustaron (rating >= 4).
   */
  computeMatches(catalog: BookWithRating[]): AffinityMatch[] {
    const likedBooks = catalog.filter((b) => (b.myRating ?? 0) >= LIKED_THRESHOLD);
    if (likedBooks.length === 0) return [];

    const ratedIds = new Set(catalog.filter((b) => b.myRating !== null).map((b) => b.id));
    const candidates = catalog.filter((b) => !ratedIds.has(b.id));

    const likedAuthorsByBook = likedBooks.map((b) => this.splitAuthors(b.authors));
    const likedTokensByBook = likedBooks.map((b) => this.tokenize(b.synopsis));

    const matches: AffinityMatch[] = [];

    for (const candidate of candidates) {
      let score = 0;
      const reasonMap = new Map<AffinityReason, string>();
      const candidateAuthors = this.splitAuthors(candidate.authors);
      const candidateTokens = this.tokenize(candidate.synopsis);

      likedBooks.forEach((liked, i) => {
        if (candidate.genre.trim().toLowerCase() === liked.genre.trim().toLowerCase()) {
          score += 3;
          reasonMap.set('genero', `Mismo género que "${liked.title}": ${candidate.genre}`);
        }

        const sharedAuthors = candidateAuthors.filter((a) => likedAuthorsByBook[i].includes(a));
        if (sharedAuthors.length > 0) {
          score += 2 * sharedAuthors.length;
          reasonMap.set('autor', `Autor en común con "${liked.title}": ${sharedAuthors.join(', ')}`);
        }

        const sharedTokens = [...candidateTokens].filter((t) => likedTokensByBook[i].has(t));
        if (sharedTokens.length >= 2) {
          score += Math.min(sharedTokens.length, 4);
          reasonMap.set('sinopsis', `Temática parecida a "${liked.title}"`);
        }
      });

      if (score > 0) {
        matches.push({
          book: candidate,
          score,
          reasons: [...reasonMap.entries()].map(([type, label]) => ({ type, label })),
        });
      }
    }

    return matches.sort((a, b) => b.score - a.score).slice(0, MAX_RESULTS);
  }

  hasRatedAnyBook(catalog: BookWithRating[]): boolean {
    return catalog.some((b) => b.myRating !== null);
  }

  private splitAuthors(authors: string): string[] {
    return authors
      .split(/,|&|\by\b|\band\b/gi)
      .map((a) => a.trim().toLowerCase())
      .filter(Boolean);
  }

  private tokenize(text: string): Set<string> {
    const words = text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // quita acentos para comparar mejor
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOPWORDS.has(w));
    return new Set(words);
  }
}
