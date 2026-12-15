import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
    title: 'Unleash Syndicates — Badminton Tournament & Event Arena',
  },
  {
    path: 'book-event',
    loadComponent: () => import('./pages/book-event/book-event').then((m) => m.BookEvent),
    title: 'Book Your Event — Unleash Syndicates',
  },
  {
    path: 'facilities',
    loadComponent: () => import('./pages/facilities/facilities').then((m) => m.Facilities),
    title: 'Facilities — Unleash Syndicates',
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about').then((m) => m.About),
    title: 'About Us — Unleash Syndicates',
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact),
    title: 'Contact Us — Unleash Syndicates',
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin),
    title: 'Admin Console — Unleash Syndicates',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
