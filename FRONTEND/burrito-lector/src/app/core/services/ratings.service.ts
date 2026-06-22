import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Rating, RatingAverage } from '../models/rating.model';

@Injectable({ providedIn: 'root' })
export class RatingsService {
  private readonly baseUrl = `${environment.apiUrl}/ratings`;

  constructor(private readonly http: HttpClient) {}

  /** Crea o actualiza (si ya existía) la calificación del usuario actual para un libro. */
  rate(bookId: number, score: number): Observable<Rating> {
    return this.http.post<Rating>(this.baseUrl, { bookId, score });
  }

  /** Mi calificación para un libro puntual. Devuelve null si todavía no lo he calificado (404). */
  getMyRating(bookId: number): Observable<Rating | null> {
    return this.http
      .get<Rating>(`${this.baseUrl}/books/${bookId}/me`)
      .pipe(catchError(() => of(null)));
  }

  getAverage(bookId: number): Observable<RatingAverage> {
    return this.http
      .get<RatingAverage>(`${this.baseUrl}/books/${bookId}/average`)
      .pipe(catchError(() => of({ average: null, count: 0 })));
  }
}
