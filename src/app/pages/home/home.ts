import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Hero, HeroAction } from '../../components/hero/hero';
import { Gallery } from '../../components/gallery/gallery';
import { TurfDataService } from '../../services/turf-data.service';
import {
  BookingApiService,
  GalleryCardModel,
  SiteSlotItem,
} from '../../services/booking-api.service';
import { ScrollRevealDirective } from '../../services/scroll-reveal.directive';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    LucideDynamicIcon,
    Hero,
    Gallery,
    ScrollRevealDirective,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  readonly data = inject(TurfDataService);
  private readonly api = inject(BookingApiService);

  readonly slots = signal<Record<string, SiteSlotItem>>({});
  readonly galleryCards = signal<GalleryCardModel[]>(
    this.data.galleryItems.map((item, idx) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      caption: item.caption,
      cover_url: item.image,
      cover_media_type: 'image',
      alt: item.alt,
      featured: Boolean(item.featured),
      order: idx + 1,
      slides: [
        {
          url: item.image,
          media_type: 'image',
          alt: item.alt,
          caption: item.caption,
        },
      ],
    }))
  );

  readonly heroSlot = computed<SiteSlotItem | undefined>(() => this.slots()['home_hero']);
  readonly aboutSlot = computed<SiteSlotItem | undefined>(() => this.slots()['home_about_intro']);
  readonly whySlot = computed<SiteSlotItem | undefined>(() => this.slots()['home_why_choose_us']);
  readonly ctaSlot = computed<SiteSlotItem | undefined>(() => this.slots()['home_final_cta']);

  readonly primaryHeroAction: HeroAction = {
    label: 'BOOK YOUR EVENT',
    routerLink: '/book-event',
    icon: 'arrow-right',
  };

  readonly secondaryHeroAction: HeroAction = {
    label: 'Explore The Arena',
    href: '#about-intro',
    icon: 'arrow-up-right',
  };

  ngOnInit(): void {
    this.api.getSiteMediaConfig().subscribe({
      next: (cfg) => {
        if (cfg.slots) {
          this.slots.set(cfg.slots);
        }
        if (cfg.gallery_cards && cfg.gallery_cards.length > 0) {
          this.galleryCards.set(cfg.gallery_cards);
        }
      },
      error: () => {
        // Keep local defaults seamlessly if API is offline
      },
    });
  }
}
