import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BookWithRating } from '../../../core/models/book.model';
import { BooksService } from '../../../core/services/books.service';
import { CatalogService } from '../../../core/services/catalog.service';
import { RatingsService } from '../../../core/services/ratings.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule, FormsModule, EmptyStateComponent, StarRatingComponent],
  templateUrl: './gallery.component.html',
  styleUrl: './gallery.component.scss',
})
export class GalleryComponent implements OnInit {
  private readonly catalogService = inject(CatalogService);
  private readonly ratingsService = inject(RatingsService);
  private readonly booksService = inject(BooksService);
  private readonly toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly catalog = signal<BookWithRating[]>([]);
  protected readonly search = signal('');
  protected readonly selectedBook = signal<BookWithRating | null>(null);
  protected readonly ratingLoading = signal(false);
  protected pendingRating = 0;

  protected get filtered(): BookWithRating[] {
    const q = this.search().toLowerCase().trim();
    if (!q) return this.catalog();
    return this.catalog().filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.authors.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q),
    );
  }

  ngOnInit(): void {
    this.loadCatalog();
  }

  loadCatalog(): void {
    this.loading.set(true);
    this.catalogService.loadCatalog().subscribe({
      next: (books) => {
        this.catalog.set(books);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('No pudimos cargar los libros. Intenta recargar la página.');
        this.loading.set(false);
      },
    });
  }

  openBook(book: BookWithRating): void {
    this.pendingRating = book.myRating ?? 0;
    this.selectedBook.set(book);
  }

  closeBook(): void {
    this.selectedBook.set(null);
  }

  onRatingChange(score: number): void {
    const book = this.selectedBook();
    if (!book) return;

    this.ratingLoading.set(true);
    this.ratingsService.rate(book.id, score).subscribe({
      next: () => {
        // Actualizar catálogo local sin hacer refetch completo
        const updated = this.catalog().map((b) =>
          b.id === book.id ? { ...b, myRating: score } : b,
        );
        this.catalog.set(updated);
        this.selectedBook.set({ ...book, myRating: score });
        this.toast.success('¡Calificación guardada!');
        this.ratingLoading.set(false);
      },
      error: () => {
        this.toast.error('No pudimos guardar tu calificación.');
        this.ratingLoading.set(false);
      },
    });
  }

  resolveImage(book: BookWithRating): string | null {
    return this.booksService.resolveImageUrl(book);
  }

  ratingLabel(score: number | null): string {
    if (score === null) return 'Sin calificar';
    const labels: Record<number, string> = {
      1: 'No me gustó',
      2: 'Estuvo regular',
      3: 'Estuvo bien',
      4: 'Me gustó mucho',
      5: '¡Excelente!',
    };
    return labels[score] ?? '';
  }
}
