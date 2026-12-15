import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TurfDataService } from '../../services/turf-data.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  readonly data = inject(TurfDataService);
  readonly isScrolled = signal(false);
  readonly mobileMenuOpen = signal(false);

  readonly navLinks = [
    { label: 'Home', path: '/', exact: true },
    { label: 'Facilities', path: '/facilities', exact: false },
    { label: 'About Us', path: '/about', exact: false },
    { label: 'Contact Us', path: '/contact', exact: false },
  ];

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled.set(window.scrollY > 24);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.mobileMenuOpen.set(false);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
