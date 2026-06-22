import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { Book, BookWithRating } from '../models/book.model';
import { BooksService } from './books.service';
import { RatingsService } from './ratings.service';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  constructor(
    private readonly booksService: BooksService,
    private readonly ratingsService: RatingsService,
  ) {}

  /**
   * Trae el catálogo completo y, para cada libro, su rating promedio y el rating
   * del usuario actual. La API no tiene un endpoint en lote para esto, así que
   * se piden en paralelo (funciona bien para catálogos chicos/medianos).
   */
  loadCatalog(): Observable<BookWithRating[]> {
    return this.booksService.getAll().pipe(
      switchMap((books) => {
        if (books.length === 0) return of([] as BookWithRating[]);
        const enriched$ = books.map((book) => this.attachRatingInfo(book));
        return forkJoin(enriched$);
      }),
    );
  }

  attachRatingInfo(book: Book): Observable<BookWithRating> {
    return forkJoin({
      average: this.ratingsService.getAverage(book.id),
      mine: this.ratingsService.getMyRating(book.id),
    }).pipe(
      map(({ average, mine }) => ({
        ...book,
        averageRating: average.average,
        ratingCount: average.count,
        myRating: mine?.score ?? null,
      })),
    );
  }
}
