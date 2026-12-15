import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  computed,
  input,
  signal,
} from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { GalleryCardModel, GallerySlide } from '../../services/booking-api.service';

type GalleryFilter = 'All' | 'The Arena' | 'Tournaments' | 'Action' | 'Matchday';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss',
})
export class Gallery implements OnInit, OnDestroy {
  readonly items = input.required<GalleryCardModel[]>();
  readonly activeFilter = signal<GalleryFilter>('All');
  readonly selectedCard = signal<GalleryCardModel | null>(null);
  readonly slideIndex = signal<number>(0);
  readonly cardTick = signal<number>(0);
  readonly hoveredCardId = signal<string | null>(null);

  private cardTimer: ReturnType<typeof setInterval> | null = null;
  private lightboxTimer: ReturnType<typeof setInterval> | null = null;

  readonly filters: GalleryFilter[] = [
    'All',
    'The Arena',
    'Tournaments',
    'Action',
    'Matchday',
  ];

  readonly filteredItems = computed(() => {
    const filter = this.activeFilter();
    const list = this.items();
    return filter === 'All' ? list : list.filter((item) => item.category === filter);
  });

  readonly activeSlides = computed<GallerySlide[]>(() => {
    const card = this.selectedCard();
    if (!card) return [];
    if (card.slides && card.slides.length > 0) {
      return card.slides;
    }
    return [
      {
        url: card.cover_url,
        media_type: card.cover_media_type || 'image',
        alt: card.alt || card.title,
        caption: card.caption,
      },
    ];
  });

  readonly currentSlide = computed<GallerySlide | null>(() => {
    const slides = this.activeSlides();
    if (!slides.length) return null;
    const idx = Math.max(0, Math.min(slides.length - 1, this.slideIndex()));
    return slides[idx];
  });

  readonly canNavigate = computed(
    () => this.activeSlides().length > 1 || this.filteredItems().length > 1
  );

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.cardTimer = setInterval(() => {
        if (!this.selectedCard()) {
          this.cardTick.update((t) => t + 1);
        }
      }, 3000);
    }
  }

  ngOnDestroy(): void {
    if (this.cardTimer) {
      clearInterval(this.cardTimer);
      this.cardTimer = null;
    }
    this.stopLightboxTimer();
  }

  /**
   * Returns only image slides for the card grid auto-rotator so heavy videos
   * are never cycled inline in the grid (videos remain accessible inside the lightbox).
   */
  getCardImageSlides(card: GalleryCardModel): GallerySlide[] {
    const imageSlides = (card.slides ?? []).filter((s) => s.media_type !== 'video' && !!s.url);
    if (imageSlides.length > 0) {
      return imageSlides;
    }
    if (card.cover_media_type !== 'video' && card.cover_url) {
      return [
        {
          url: card.cover_url,
          media_type: 'image',
          alt: card.alt || card.title,
          caption: card.caption,
        },
      ];
    }
    return [];
  }

  getCardImageIndex(card: GalleryCardModel): number {
    const images = this.getCardImageSlides(card);
    if (images.length <= 1 || this.hoveredCardId() === card.id) {
      return 0;
    }
    return this.cardTick() % images.length;
  }

  setFilter(filter: GalleryFilter): void {
    this.activeFilter.set(filter);
  }

  openLightbox(item: GalleryCardModel): void {
    this.selectedCard.set(item);
    const cardImages = this.getCardImageSlides(item);
    const activeImg = cardImages[this.getCardImageIndex(item)];
    const allSlides = item.slides ?? [];
    const matchedIdx = activeImg
      ? allSlides.findIndex((s) => s.url === activeImg.url)
      : 0;
    this.slideIndex.set(matchedIdx >= 0 ? matchedIdx : 0);
    this.startLightboxTimer();
  }

  closeLightbox(): void {
    this.stopLightboxTimer();
    this.selectedCard.set(null);
    this.slideIndex.set(0);
  }

  onStageClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeLightbox();
    }
  }

  nextSlide(event?: Event): void {
    event?.stopPropagation();
    const slides = this.activeSlides();
    if (slides.length > 1) {
      this.slideIndex.update((i) => (i + 1) % slides.length);
    } else {
      this.stepGalleryCard(1);
    }
    this.startLightboxTimer();
  }

  prevSlide(event?: Event): void {
    event?.stopPropagation();
    const slides = this.activeSlides();
    if (slides.length > 1) {
      this.slideIndex.update((i) => (i - 1 + slides.length) % slides.length);
    } else {
      this.stepGalleryCard(-1);
    }
    this.startLightboxTimer();
  }

  goToSlide(idx: number, event?: Event): void {
    event?.stopPropagation();
    this.slideIndex.set(idx);
    this.startLightboxTimer();
  }

  private stepGalleryCard(delta: number): void {
    const cards = this.filteredItems();
    const current = this.selectedCard();
    if (!current || cards.length <= 1) return;
    const idx = cards.findIndex((c) => c.id === current.id);
    if (idx === -1) return;
    const nextIdx = (idx + delta + cards.length) % cards.length;
    this.selectedCard.set(cards[nextIdx]);
    this.slideIndex.set(0);
  }

  private startLightboxTimer(): void {
    this.stopLightboxTimer();
    if (typeof window === 'undefined') return;
    this.lightboxTimer = setInterval(() => {
      const card = this.selectedCard();
      if (!card) return;
      const slide = this.currentSlide();
      if (slide?.media_type === 'video') return;
      if (this.activeSlides().length > 1) {
        this.slideIndex.update((i) => (i + 1) % this.activeSlides().length);
      } else if (this.filteredItems().length > 1) {
        this.stepGalleryCard(1);
      }
    }, 3000);
  }

  private stopLightboxTimer(): void {
    if (this.lightboxTimer) {
      clearInterval(this.lightboxTimer);
      this.lightboxTimer = null;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeLightbox();
  }

  @HostListener('document:keydown.arrowRight')
  onArrowRight(): void {
    if (this.selectedCard()) {
      this.nextSlide();
    }
  }

  @HostListener('document:keydown.arrowLeft')
  onArrowLeft(): void {
    if (this.selectedCard()) {
      this.prevSlide();
    }
  }
}
