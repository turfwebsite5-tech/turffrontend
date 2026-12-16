import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Hero } from '../../components/hero/hero';
import {
  AdminDateDetailResponse,
  AdminDateHourSlot,
  AdminDateItem,
  BookingApiService,
  BookingRecord,
  GalleryCardModel,
  GallerySlide,
  InquiryRecord,
  MediaAsset,
  PricingCatalog,
  ScheduleConfig,
  SiteSlotItem,
} from '../../services/booking-api.service';

interface AdminCalendarCell {
  dayNumber: number | null;
  item: AdminDateItem | null;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, Hero],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin implements OnInit {
  private readonly api = inject(BookingApiService);

  readonly activeTab = signal<'calendar' | 'media'>('calendar');

  // Admin authentication gate state
  readonly authChecking = signal(true);
  readonly isAuthenticated = signal(false);
  readonly loginPassword = signal('');
  readonly showPassword = signal(false);
  readonly loginSubmitting = signal(false);
  readonly loginError = signal<string | null>(null);

  // Calendar, schedule, bookings & pricing state
  readonly currentMonth = signal(this.toYearMonth(new Date()));
  readonly days = signal<AdminDateItem[]>([]);
  readonly bookings = signal<BookingRecord[]>([]);
  readonly inquiries = signal<InquiryRecord[]>([]);
  readonly pricing = signal<PricingCatalog | null>(null);
  readonly schedule = signal<ScheduleConfig | null>(null);
  readonly selectedDay = signal<AdminDateItem | null>(null);
  readonly selectedDateDetail = signal<AdminDateDetailResponse | null>(null);
  readonly customOpenHour = signal<number | null>(null);
  readonly customCloseHour = signal<number | null>(null);
  readonly blockedHoursDraft = signal<number[]>([]);
  readonly blockReason = signal('');
  readonly proofModalUrl = signal<string | null>(null);

  readonly hourChoices = Array.from({ length: 25 }, (_, i) => ({
    value: i,
    label: this.formatHour(i),
  }));

  // Media, placements & gallery state
  readonly storageMode = signal<string>('local_media_fallback');
  readonly mediaAssets = signal<MediaAsset[]>([]);
  readonly uploading = signal(false);
  readonly isDragging = signal(false);
  readonly siteSlots = signal<SiteSlotItem[]>([]);
  readonly slotSelections = signal<Record<string, string>>({});
  readonly galleryCards = signal<GalleryCardModel[]>([]);

  // Gallery editor state
  readonly editingCard = signal<GalleryCardModel | null>(null);
  readonly newCardTitle = signal('');
  readonly newCardCategory = signal<'The Arena' | 'Tournaments' | 'Action' | 'Matchday'>('The Arena');
  readonly newCardCaption = signal('');
  readonly newCardFeatured = signal(false);
  readonly newCardAssetId = signal('');

  readonly statusMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  readonly galleryCategories: Array<'The Arena' | 'Tournaments' | 'Action' | 'Matchday'> = [
    'The Arena',
    'Tournaments',
    'Action',
    'Matchday',
  ];

  readonly monthLabel = computed(() => {
    const [year, month] = this.currentMonth().split('-').map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
  });

  readonly cells = computed<AdminCalendarCell[]>(() => {
    const list = this.days();
    const [year, month] = this.currentMonth().split('-').map(Number);
    const firstWeekday = new Date(year, month - 1, 1).getDay();

    const grid: AdminCalendarCell[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      grid.push({ dayNumber: null, item: null });
    }
    for (const item of list) {
      grid.push({ dayNumber: Number(item.date.split('-')[2]), item });
    }
    return grid;
  });

  ngOnInit(): void {
    const token = this.api.getAdminToken();
    if (!token) {
      this.authChecking.set(false);
      this.isAuthenticated.set(false);
      return;
    }

    this.api.adminVerifySession().subscribe({
      next: () => {
        this.isAuthenticated.set(true);
        this.authChecking.set(false);
        this.refreshAll();
      },
      error: () => {
        this.api.clearAdminToken();
        this.isAuthenticated.set(false);
        this.authChecking.set(false);
      },
    });
  }

  submitLogin(): void {
    const pwd = this.loginPassword();
    if (!pwd.trim()) {
      this.loginError.set('Enter the admin password.');
      return;
    }

    this.loginSubmitting.set(true);
    this.loginError.set(null);

    this.api.adminLogin(pwd).subscribe({
      next: (res) => {
        this.api.setAdminToken(res.access_token);
        this.loginSubmitting.set(false);
        this.loginPassword.set('');
        this.showPassword.set(false);
        this.isAuthenticated.set(true);
        this.refreshAll();
      },
      error: (err) => {
        this.loginSubmitting.set(false);
        this.loginError.set(
          err?.error?.detail ||
            (err?.status === 0
              ? 'Cannot reach FastAPI backend to verify password.'
              : 'Invalid admin password.')
        );
      },
    });
  }

  logout(): void {
    this.api.clearAdminToken();
    this.isAuthenticated.set(false);
    this.loginPassword.set('');
    this.statusMessage.set(null);
    this.errorMessage.set(null);
    this.days.set([]);
    this.bookings.set([]);
    this.inquiries.set([]);
    this.mediaAssets.set([]);
  }

  refreshAll(): void {
    if (!this.isAuthenticated()) return;
    this.loadDates(this.currentMonth());
    this.loadBookings();
    this.loadInquiries();
    this.loadPricing();
    this.loadSchedule();
    this.loadMediaStudio();
  }

  loadDates(month: string): void {
    this.api.adminGetDates(month).subscribe({
      next: (res) => {
        this.days.set(res.days);
        const cur = this.selectedDay();
        if (cur) {
          const updated = res.days.find((d) => d.date === cur.date) ?? null;
          this.selectedDay.set(updated);
        }
      },
      error: (err) => {
        if (err?.status === 401) {
          this.logout();
          return;
        }
        this.errorMessage.set('Cannot reach FastAPI /admin backend.');
      },
    });
  }

  loadBookings(): void {
    this.api.adminListBookings().subscribe({
      next: (items) => this.bookings.set(items),
      error: () => {},
    });
  }

  loadInquiries(): void {
    this.api.adminListInquiries().subscribe({
      next: (items) => this.inquiries.set(items),
      error: () => {},
    });
  }

  updateInquiryStatus(inquiry: InquiryRecord, status: 'new' | 'contacted' | 'resolved'): void {
    this.api.adminUpdateInquiryStatus(inquiry.id, status).subscribe({
      next: () => {
        this.statusMessage.set(`Inquiry ${inquiry.inquiry_reference} marked as ${status}.`);
        this.loadInquiries();
      },
      error: () => this.errorMessage.set('Failed to update inquiry status.'),
    });
  }

  deleteInquiry(inquiry: InquiryRecord): void {
    this.api.adminDeleteInquiry(inquiry.id).subscribe({
      next: () => {
        this.statusMessage.set(`Deleted inquiry ${inquiry.inquiry_reference}.`);
        this.loadInquiries();
      },
      error: () => this.errorMessage.set('Failed to delete inquiry.'),
    });
  }

  loadPricing(): void {
    this.api.getPricing().subscribe({
      next: (p) => this.pricing.set(p),
      error: () => {},
    });
  }

  loadSchedule(): void {
    this.api.adminGetSchedule().subscribe({
      next: (s) => this.schedule.set(s),
      error: () => {},
    });
  }

  saveSchedule(): void {
    const cur = this.schedule();
    if (!cur) return;
    this.errorMessage.set(null);
    this.api.adminUpdateSchedule(cur).subscribe({
      next: (saved) => {
        this.schedule.set(saved);
        this.statusMessage.set(
          `Saved operating schedule: ${this.formatHour(saved.open_hour)} – ${this.formatHour(saved.close_hour)} (${saved.buffer_hours} hr buffer).`
        );
        this.loadDates(this.currentMonth());
        const sel = this.selectedDay();
        if (sel) this.loadDateDetail(sel.date);
      },
      error: (err) =>
        this.errorMessage.set(err?.error?.detail || 'Failed to save schedule settings.'),
    });
  }

  loadMediaStudio(): void {
    this.api.adminListMedia().subscribe({
      next: (res) => {
        this.storageMode.set(res.storage_mode);
        this.mediaAssets.set(res.items);
        if (!this.newCardAssetId() && res.items.length > 0) {
          this.newCardAssetId.set(res.items[0].id);
        }
      },
      error: () => {},
    });

    this.api.getSiteMediaConfig().subscribe({
      next: (cfg) => {
        const list = Object.values(cfg.slots);
        this.siteSlots.set(list);
        const sel: Record<string, string> = {};
        for (const s of list) {
          sel[s.slot_key] = s.asset_id || '';
        }
        this.slotSelections.set(sel);
        this.galleryCards.set(cfg.gallery_cards);
      },
      error: () => {},
    });
  }

  shiftMonth(delta: number): void {
    const [year, month] = this.currentMonth().split('-').map(Number);
    const nextDate = new Date(year, month - 1 + delta, 1);
    const ym = this.toYearMonth(nextDate);
    this.currentMonth.set(ym);
    this.selectedDay.set(null);
    this.loadDates(ym);
  }

  inspectDay(item: AdminDateItem): void {
    this.selectedDay.set(item);
    this.blockReason.set(item.status === 'blocked' ? item.reason : '');
    this.statusMessage.set(null);
    this.loadDateDetail(item.date);
  }

  loadDateDetail(dateStr: string): void {
    this.api.adminGetDateDetail(dateStr).subscribe({
      next: (detail) => {
        this.selectedDateDetail.set(detail);
        this.customOpenHour.set(detail.custom_open_hour ?? null);
        this.customCloseHour.set(detail.custom_close_hour ?? null);
        this.blockedHoursDraft.set([...detail.blocked_hours]);
      },
      error: () => {},
    });
  }

  toggleHourBlock(slot: AdminDateHourSlot): void {
    if (slot.state === 'booked' || slot.state === 'buffer') return;
    this.blockedHoursDraft.update((prev) =>
      prev.includes(slot.hour) ? prev.filter((h) => h !== slot.hour) : [...prev, slot.hour].sort((a, b) => a - b)
    );
  }

  isHourDraftBlocked(hour: number): boolean {
    return this.blockedHoursDraft().includes(hour);
  }

  saveDateHours(): void {
    const day = this.selectedDay();
    if (!day) return;
    this.errorMessage.set(null);
    this.api
      .adminUpdateDateHours(day.date, {
        open_hour: this.customOpenHour(),
        close_hour: this.customCloseHour(),
        blocked_hours: this.blockedHoursDraft(),
      })
      .subscribe({
        next: (detail) => {
          this.selectedDateDetail.set(detail);
          this.statusMessage.set(`Updated hourly schedule & overrides for ${day.date}.`);
          this.loadDates(this.currentMonth());
        },
        error: (err) =>
          this.errorMessage.set(err?.error?.detail || 'Failed to update date hourly controls.'),
      });
  }

  toggleDateAvailability(item: AdminDateItem, makeAvailable: boolean): void {
    this.errorMessage.set(null);

    this.api
      .adminSetDates(
        [item.date],
        makeAvailable,
        makeAvailable ? '' : this.blockReason() || 'Blocked by Admin'
      )
      .subscribe({
        next: () => {
          this.statusMessage.set(
            `Updated ${item.date} to ${makeAvailable ? 'Available (Green)' : 'Unavailable (Red)'}.`
          );
          this.loadDates(this.currentMonth());
          this.loadDateDetail(item.date);
        },
        error: () => this.errorMessage.set('Failed to update date availability.'),
      });
  }

  formatHour(hour: number): string {
    const norm = ((hour % 24) + 24) % 24;
    const period = norm < 12 ? 'AM' : 'PM';
    const h12 = norm % 12 === 0 ? 12 : norm % 12;
    return `${h12}:00 ${period}`;
  }

  setBookingStatus(booking: BookingRecord, status: 'confirmed' | 'cancelled'): void {
    this.api.adminUpdateBookingStatus(booking.id, status).subscribe({
      next: () => {
        this.statusMessage.set(`Booking ${booking.booking_reference} marked as ${status}.`);
        this.loadBookings();
        this.loadDates(this.currentMonth());
        if (this.selectedDay()) this.loadDateDetail(this.selectedDay()!.date);
      },
      error: (err) => this.errorMessage.set(err?.error?.detail || 'Failed to update booking status.'),
    });
  }

  verifyBookingPayment(booking: BookingRecord, action: 'accept' | 'reject'): void {
    this.api.adminVerifyPayment(booking.id, action).subscribe({
      next: () => {
        this.statusMessage.set(
          action === 'accept'
            ? `Payment verified & booking ${booking.booking_reference} CONFIRMED.`
            : `Payment rejected & booking ${booking.booking_reference} cancelled (date reopened).`
        );
        this.loadBookings();
        this.loadDates(this.currentMonth());
        if (this.selectedDay()) this.loadDateDetail(this.selectedDay()!.date);
      },
      error: (err) => this.errorMessage.set(err?.error?.detail || 'Failed to verify payment.'),
    });
  }

  savePricing(): void {
    const current = this.pricing();
    if (!current) return;
    this.api.adminUpdatePricing(current).subscribe({
      next: (saved) => {
        this.pricing.set(saved);
        this.statusMessage.set('Authoritative pricing catalog saved to backend.');
      },
      error: () => this.errorMessage.set('Failed to save pricing configuration.'),
    });
  }

  // ---- Media Upload & R2 Placement Controls ----
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onFilesDropped(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
    const dropped = event.dataTransfer?.files;
    if (dropped && dropped.length > 0) {
      this.uploadFiles(Array.from(dropped));
    }
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const files = Array.from(input.files);
    input.value = '';
    this.uploadFiles(files);
  }

  private uploadFiles(files: File[]): void {
    this.uploading.set(true);
    this.errorMessage.set(null);
    this.statusMessage.set(null);

    this.api.adminUploadMedia(files).subscribe({
      next: (res) => {
        this.uploading.set(false);
        this.storageMode.set(res.storage_mode);
        this.statusMessage.set(
          `Uploaded & compressed ${res.uploaded_count} file(s) (${res.storage_mode === 'cloudflare_r2' ? 'Cloudflare R2' : 'Local Media Fallback'}).`
        );
        this.loadMediaStudio();
      },
      error: (err) => {
        this.uploading.set(false);
        const detail =
          err?.error?.detail ||
          (err?.status === 0
            ? 'Cannot reach FastAPI backend at http://127.0.0.1:8001.'
            : `Upload failed (HTTP ${err?.status || 'error'}).`);
        this.errorMessage.set(detail);
      },
    });
  }

  deleteAsset(asset: MediaAsset): void {
    this.api.adminDeleteMedia(asset.id).subscribe({
      next: () => {
        this.statusMessage.set(`Deleted "${asset.filename}" from media library.`);
        this.loadMediaStudio();
      },
      error: () => this.errorMessage.set('Could not delete media asset.'),
    });
  }

  setSlotAssetSelection(slotKey: string, assetId: string): void {
    this.slotSelections.update((prev) => ({ ...prev, [slotKey]: assetId }));
  }

  assignAssetToSlot(slotKey: string): void {
    const assetId = this.slotSelections()[slotKey];
    if (!assetId) {
      this.errorMessage.set('Select an uploaded image or video first.');
      return;
    }
    this.api.adminUpdateSlot(slotKey, { asset_id: assetId }).subscribe({
      next: (updated) => {
        this.statusMessage.set(`Assigned media to "${updated.label}" on Home page.`);
        this.loadMediaStudio();
      },
      error: () => this.errorMessage.set('Could not update slot placement.'),
    });
  }

  resetSlot(slotKey: string): void {
    this.api.adminResetSlot(slotKey).subscribe({
      next: (reset) => {
        this.statusMessage.set(`Reset "${reset.label}" to default image.`);
        this.loadMediaStudio();
      },
      error: () => this.errorMessage.set('Could not reset slot.'),
    });
  }

  // ---- Gallery Card & Multi-Slide Album Controls ----
  createGalleryCard(): void {
    const title = this.newCardTitle().trim();
    const assetId = this.newCardAssetId();
    const asset = this.mediaAssets().find((m) => m.id === assetId);

    if (!title || !asset) {
      this.errorMessage.set('Enter a card title and select a cover media item from your library.');
      return;
    }

    const slide: GallerySlide = {
      url: asset.url,
      media_type: asset.media_type,
      alt: asset.alt || title,
      caption: this.newCardCaption().trim() || title,
      asset_id: asset.id,
    };

    this.api
      .adminCreateGalleryCard({
        title,
        category: this.newCardCategory(),
        caption: this.newCardCaption().trim() || 'Event highlight at Unleash Syndicates.',
        cover_url: asset.url,
        cover_media_type: asset.media_type,
        alt: asset.alt || title,
        featured: this.newCardFeatured(),
        order: this.galleryCards().length + 1,
        slides: [slide],
      })
      .subscribe({
        next: (created) => {
          this.statusMessage.set(`Created gallery card "${created.title}".`);
          this.newCardTitle.set('');
          this.newCardCaption.set('');
          this.newCardFeatured.set(false);
          this.loadMediaStudio();
        },
        error: () => this.errorMessage.set('Failed to create gallery card.'),
      });
  }

  startEditCard(card: GalleryCardModel): void {
    this.editingCard.set({
      ...card,
      slides: card.slides.map((s) => ({ ...s })),
    });
  }

  cancelEditCard(): void {
    this.editingCard.set(null);
  }

  setEditingCover(assetId: string): void {
    const card = this.editingCard();
    const asset = this.mediaAssets().find((m) => m.id === assetId);
    if (!card || !asset) return;

    card.cover_url = asset.url;
    card.cover_media_type = asset.media_type;
    card.alt = asset.alt || card.title;
  }

  addSlideToEditingCard(assetId: string): void {
    const card = this.editingCard();
    const asset = this.mediaAssets().find((m) => m.id === assetId);
    if (!card || !asset) return;

    card.slides = [
      ...card.slides,
      {
        url: asset.url,
        media_type: asset.media_type,
        alt: asset.alt || card.title,
        caption: card.caption,
        asset_id: asset.id,
      },
    ];
  }

  removeSlideFromEditingCard(idx: number): void {
    const card = this.editingCard();
    if (!card || card.slides.length <= 1) return;
    card.slides = card.slides.filter((_, i) => i !== idx);
  }

  saveEditingCard(): void {
    const card = this.editingCard();
    if (!card) return;
    this.api
      .adminUpdateGalleryCard(card.id, {
        title: card.title,
        category: card.category,
        caption: card.caption,
        cover_url: card.cover_url,
        cover_media_type: card.cover_media_type,
        alt: card.alt,
        featured: card.featured,
        order: card.order,
        slides: card.slides,
      })
      .subscribe({
        next: (saved) => {
          this.statusMessage.set(`Saved gallery card "${saved.title}" (${saved.slides.length} slide(s)).`);
          this.editingCard.set(null);
          this.loadMediaStudio();
        },
        error: () => this.errorMessage.set('Failed to save gallery card.'),
      });
  }

  deleteGalleryCard(card: GalleryCardModel): void {
    this.api.adminDeleteGalleryCard(card.id).subscribe({
      next: () => {
        this.statusMessage.set(`Deleted gallery card "${card.title}".`);
        if (this.editingCard()?.id === card.id) {
          this.editingCard.set(null);
        }
        this.loadMediaStudio();
      },
      error: () => this.errorMessage.set('Failed to delete gallery card.'),
    });
  }

  formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  formatInr(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  }

  private toYearMonth(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }
}
