import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Book } from '../../../core/models/book.model';
import { BooksService } from '../../../core/services/books.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { extractErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './book-form.component.html',
  styleUrl: './book-form.component.scss',
})
export class BookFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly booksService = inject(BooksService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  protected readonly loading = signal(false);
  protected readonly loadingBook = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly existingBook = signal<Book | null>(null);
  protected readonly selectedImage = signal<File | null>(null);
  protected readonly previewUrl = signal<string | null>(null);

  protected readonly isEdit = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    authors: ['', [Validators.required]],
    editorial: ['', [Validators.required]],
    genre: ['', [Validators.required]],
    synopsis: ['', [Validators.required, Validators.minLength(10)]],
  });

  get f() {
    return this.form.controls;
  }

  get pageTitle(): string {
    return this.isEdit() ? 'Editar libro' : 'Agregar libro';
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit.set(true);
      this.loadBook(Number(idParam));
    }
  }

  private loadBook(id: number): void {
    this.loadingBook.set(true);
    this.booksService.getOne(id).subscribe({
      next: (book) => {
        this.existingBook.set(book);
        this.form.patchValue({
          title: book.title,
          authors: book.authors,
          editorial: book.editorial,
          genre: book.genre,
          synopsis: book.synopsis,
        });
        if (book.imageUrl) {
          this.previewUrl.set(this.booksService.resolveImageUrl(book));
        }
        this.loadingBook.set(false);
      },
      error: () => {
        this.toast.error('No pudimos cargar el libro para editar.');
        this.loadingBook.set(false);
        this.router.navigate(['/admin/libros']);
      },
    });
  }

  onImageChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.selectedImage.set(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => this.previewUrl.set(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      this.previewUrl.set(null);
    }
  }

  clearImage(): void {
    this.selectedImage.set(null);
    this.previewUrl.set(this.existingBook() ? this.booksService.resolveImageUrl(this.existingBook()!) : null);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.loading.set(true);

    const value = this.form.getRawValue();
    const image = this.selectedImage();

    const req$ = this.isEdit()
      ? this.booksService.update(this.existingBook()!.id, value, image)
      : this.booksService.create(value, image);

    req$.pipe(finalize(() => this.loading.set(false))).subscribe({
      next: () => {
        this.toast.success(this.isEdit() ? 'Libro actualizado.' : 'Libro agregado correctamente.');
        this.router.navigate(['/admin/libros']);
      },
      error: (err) =>
        this.errorMessage.set(extractErrorMessage(err, 'Ocurrió un error. Intenta de nuevo.')),
    });
  }
}
