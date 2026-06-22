import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { guestGuard } from './core/guards/guest.guard';
import { readerGuard } from './core/guards/reader.guard';
import { rootRedirectGuard } from './core/guards/root-redirect.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'app',
    canActivate: [readerGuard],
    loadComponent: () =>
      import('./features/reader/reader-shell/reader-shell.component').then((m) => m.ReaderShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'galeria' },
      {
        path: 'galeria',
        loadComponent: () => import('./features/reader/gallery/gallery.component').then((m) => m.GalleryComponent),
      },
      {
        path: 'afinidad',
        loadComponent: () =>
          import('./features/reader/affinity/affinity.component').then((m) => m.AffinityComponent),
      },
    ],
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-shell/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'libros',
        loadComponent: () =>
          import('./features/admin/books-list/books-list.component').then((m) => m.BooksListComponent),
      },
      {
        path: 'libros/agregar',
        loadComponent: () =>
          import('./features/admin/book-form/book-form.component').then((m) => m.BookFormComponent),
      },
      {
        path: 'libros/:id/editar',
        loadComponent: () =>
          import('./features/admin/book-form/book-form.component').then((m) => m.BookFormComponent),
      },
    ],
  },
  { path: '', pathMatch: 'full', canActivate: [rootRedirectGuard], children: [] },
  { path: '**', canActivate: [rootRedirectGuard], children: [] },
];
