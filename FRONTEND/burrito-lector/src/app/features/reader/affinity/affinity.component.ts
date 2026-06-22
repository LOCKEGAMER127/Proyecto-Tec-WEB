import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { AffinityMatch } from '../../../core/models/affinity.model';
import { BookWithRating } from '../../../core/models/book.model';
import { AffinityService } from '../../../core/services/affinity.service';
import { BooksService } from '../../../core/services/books.service';
import { CatalogService } from '../../../core/services/catalog.service';
import { RatingsService } from '../../../core/services/ratings.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-affinity',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent, StarRatingComponent],
  templateUrl: './affinity.component.html',
  styleUrl: './affinity.component.scss',
})
export class AffinityComponent implements OnInit {
  private readonly catalogService = inject(CatalogService);
  private readonly affinityService = inject(AffinityService);
  private readonly booksService = inject(BooksService);
  private readonly ratingsService = inject(RatingsService);
  private readonly toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly catalog = signal<BookWithRating[]>([]);
  protected readonly matches = signal<AffinityMatch[]>([]);
  protected readonly hasRatedAny = signal(false);
  protected readonly selectedBook = signal<(AffinityMatch & { myRating: number | null }) | null>(null);
  protected readonly ratingLoading = signal(false);

  ngOnInit(): void {
    this.catalogService.loadCatalog().subscribe({
      next: (books) => {
        this.catalog.set(books);
        this.hasRatedAny.set(this.affinityService.hasRatedAnyBook(books));
        this.matches.set(this.affinityService.computeMatches(books));
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('No pudimos calcular tus afinidades.');
        this.loading.set(false);
      },
    });
  }

  openBook(match: AffinityMatch): void {
    const full = this.catalog().find((b) => b.id === match.book.id);
    this.selectedBook.set({ ...match, myRating: full?.myRating ?? null });
  }

  closeBook(): void {
    this.selectedBook.set(null);
  }

  onRatingChange(score: number): void {
    const sel = this.selectedBook();
    if (!sel) return;
    this.ratingLoading.set(true);
    this.ratingsService.rate(sel.book.id, score).subscribe({
      next: () => {
        const updatedCatalog = this.catalog().map((b) =>
          b.id === sel.book.id ? { ...b, myRating: score } : b,
        );
        this.catalog.set(updatedCatalog);
        this.matches.set(this.affinityService.computeMatches(updatedCatalog));
        this.selectedBook.set({ ...sel, myRating: score });
        this.toast.success('¡Calificación guardada!');
        this.ratingLoading.set(false);
      },
      error: () => {
        this.toast.error('No pudimos guardar tu calificación.');
        this.ratingLoading.set(false);
      },
    });
  }

  resolveImage(book: { imageUrl?: string | null }): string | null {
    return this.booksService.resolveImageUrl(book);
  }

  reasonIcon(type: string): string {
    const map: Record<string, string> = {
      genero: 'fa-tag',
      autor: 'fa-feather-pointed',
      sinopsis: 'fa-align-left',
    };
    return map[type] ?? 'fa-circle';
  }
}
