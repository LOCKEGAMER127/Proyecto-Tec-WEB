import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Book, BookFormValue } from '../models/book.model';

@Injectable({ providedIn: 'root' })
export class BooksService {
  private readonly baseUrl = `${environment.apiUrl}/books`;

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<Book[]> {
    return this.http
      .get<ApiResponse<Book[]>>(this.baseUrl)
      .pipe(map((res) => res.data));
  }

  getOne(id: number): Observable<Book> {
    return this.http
      .get<ApiResponse<Book>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.data));
  }

  create(value: BookFormValue, image: File | null): Observable<Book> {
    return this.http
      .post<ApiResponse<Book>>(this.baseUrl, this.toFormData(value, image))
      .pipe(map((res) => res.data));
  }

  update(id: number, value: BookFormValue, image: File | null): Observable<Book> {
    return this.http
      .patch<ApiResponse<Book>>(`${this.baseUrl}/${id}`, this.toFormData(value, image))
      .pipe(map((res) => res.data));
  }

  remove(id: number): Observable<Book> {
    return this.http
      .delete<ApiResponse<Book>>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => res.data));
  }

  /** Resolves a book's cover to an absolute URL (API serves /uploads/books/... as a relative path). */
  resolveImageUrl(book: Pick<Book, 'imageUrl'>): string | null {
    if (!book.imageUrl) return null;
    if (book.imageUrl.startsWith('http')) return book.imageUrl;
    return `${environment.apiUrl}${book.imageUrl}`;
  }

  private toFormData(value: BookFormValue, image: File | null): FormData {
    const formData = new FormData();
    formData.append('title', value.title);
    formData.append('authors', value.authors);
    formData.append('editorial', value.editorial);
    formData.append('genre', value.genre);
    formData.append('synopsis', value.synopsis);
    if (image) {
      formData.append('image', image, image.name);
    }
    return formData;
  }
}
