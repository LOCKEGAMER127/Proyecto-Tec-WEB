import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Book } from '../../../core/models/book.model';
import { BooksService } from '../../../core/services/books.service';
import { ConfirmDialogService } from '../../../shared/components/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-books-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, EmptyStateComponent],
  templateUrl: './books-list.component.html',
  styleUrl: './books-list.component.scss',
})
export class BooksListComponent implements OnInit {
  private readonly booksService = inject(BooksService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly loading = signal(true);
  protected readonly books = signal<Book[]>([]);
  protected readonly search = signal('');
  protected readonly deletingId = signal<number | null>(null);

  protected get filtered(): Book[] {
    const q = this.search().toLowerCase().trim();
    if (!q) return this.books();
    return this.books().filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.authors.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q),
    );
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.booksService.getAll().subscribe({
      next: (books) => {
        this.books.set(books);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('No pudimos cargar los libros.');
        this.loading.set(false);
      },
    });
  }

  editBook(book: Book): void {
    this.router.navigate(['/admin/libros', book.id, 'editar']);
  }

  async deleteBook(book: Book): Promise<void> {
    const confirmed = await this.confirmDialog.confirm(
      `¿Eliminar "${book.title}"? Esta acción no se puede deshacer.`,
      { title: 'Eliminar libro', confirmLabel: 'Sí, eliminar', danger: true },
    );

    if (!confirmed) return;

    this.deletingId.set(book.id);
    this.booksService.remove(book.id).subscribe({
      next: () => {
        this.books.update((list) => list.filter((b) => b.id !== book.id));
        this.toast.success(`"${book.title}" eliminado correctamente.`);
        this.deletingId.set(null);
      },
      error: () => {
        this.toast.error('No pudimos eliminar el libro.');
        this.deletingId.set(null);
      },
    });
  }

  resolveImage(book: Book): string | null {
    return this.booksService.resolveImageUrl(book);
  }
}
