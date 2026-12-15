import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';

export interface DurationTier {
  hours: 6 | 8 | 10 | 12;
  label: string;
  base_price: number;
}

export interface IncludedItem {
  name: string;
  included: boolean;
}

export interface AddOnItem {
  id: string;
  name: string;
  unit_label: string;
  pricing_type: 'quantity' | 'toggle';
  max_quantity: number;
  prices: Record<string, number>;
}

export interface PricingCatalog {
  currency: string;
  gst_rate: number;
  total_courts: number;
  durations: DurationTier[];
  included_items: IncludedItem[];
  add_ons: AddOnItem[];
}

export interface ScheduleConfig {
  open_hour: number;
  close_hour: number;
  buffer_hours: number;
  slot_step_hours: number;
}

export interface TimeSlotOption {
  start_hour: number;
  end_hour: number;
  duration_hours: number;
  label: string;
  available: boolean;
  reason: string;
}

export interface DateSlotAvailabilityResponse {
  date: string;
  available: boolean;
  open_hour: number;
  close_hour: number;
  buffer_hours: number;
  blocked_hours: number[];
  durations_available: number[];
  slots: TimeSlotOption[];
}

export interface AvailabilityDay {
  date: string;
  status: 'available' | 'unavailable';
  color: 'green' | 'red';
  selectable: boolean;
  partial?: boolean;
  booked_count?: number;
  summary?: string;
}

export interface AvailabilityResponse {
  month: string;
  days: AvailabilityDay[];
}

export interface SelectedAddOnInput {
  id: string;
  quantity: number;
}

export interface BookingCreateRequest {
  event_date: string;
  duration_hours: 6 | 8 | 10 | 12;
  start_hour: number;
  add_ons: SelectedAddOnInput[];
  with_gst: boolean;
  organizer_name: string;
  company_name: string;
  phone: string;
  email: string;
  event_title: string;
  notes: string;
}

export interface PricedAddOnLine {
  id: string;
  name: string;
  unit_label: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface PriceBreakdown {
  base_package_price: number;
  add_ons_total: number;
  subtotal: number;
  with_gst: boolean;
  gst_rate: number;
  gst_amount: number;
  grand_total: number;
}

export interface BookingRecord {
  id: string;
  booking_reference: string;
  event_date: string;
  duration_hours: number;
  start_hour?: number | null;
  end_hour?: number | null;
  time_slot_label?: string;
  organizer_name: string;
  company_name: string;
  phone: string;
  email: string;
  event_title: string;
  notes: string;
  add_ons: PricedAddOnLine[];
  pricing: PriceBreakdown;
  status: 'confirmed' | 'pending' | 'cancelled';
  payment_status: 'awaiting_payment' | 'submitted' | 'verified' | 'rejected';
  utr_number: string;
  payment_proof_url: string;
  payment_submitted_at: string;
  created_at: string;
}

export interface AdminDateBookingSummary {
  id: string;
  booking_reference: string;
  company_name: string;
  duration_hours: number;
  start_hour?: number | null;
  end_hour?: number | null;
  time_slot_label: string;
  status: string;
}

export interface AdminDateHourSlot {
  hour: number;
  label: string;
  state: 'open' | 'blocked' | 'booked' | 'buffer';
  detail: string;
}

export interface AdminDateItem {
  date: string;
  status: 'available' | 'blocked' | 'booked';
  color: 'green' | 'red';
  reason: string;
  booking_reference?: string | null;
  company_name?: string | null;
  booked_count?: number;
  bookings?: AdminDateBookingSummary[];
  open_hour?: number | null;
  close_hour?: number | null;
  blocked_hours?: number[];
}

export interface AdminDateDetailResponse {
  date: string;
  status: 'available' | 'blocked' | 'booked';
  color: 'green' | 'red';
  reason: string;
  open_hour: number;
  close_hour: number;
  custom_open_hour?: number | null;
  custom_close_hour?: number | null;
  buffer_hours: number;
  blocked_hours: number[];
  bookings: AdminDateBookingSummary[];
  hours: AdminDateHourSlot[];
}

export interface AdminDateMonthResponse {
  month: string;
  days: AdminDateItem[];
}

// -------- Media, Placements & Gallery --------
export interface MediaAsset {
  id: string;
  object_key: string;
  url: string;
  filename: string;
  media_type: 'image' | 'video';
  mime_type: string;
  original_size: number;
  compressed_size: number;
  width?: number | null;
  height?: number | null;
  storage_provider: string;
  alt: string;
  created_at: string;
}

export interface SiteSlotItem {
  slot_key: string;
  label: string;
  description: string;
  url: string;
  media_type: 'image' | 'video';
  alt: string;
  asset_id?: string | null;
}

export interface GallerySlide {
  url: string;
  media_type: 'image' | 'video';
  alt: string;
  caption: string;
  asset_id?: string | null;
}

export interface GalleryCardModel {
  id: string;
  title: string;
  category: 'The Arena' | 'Tournaments' | 'Action' | 'Matchday';
  caption: string;
  cover_url: string;
  cover_media_type: 'image' | 'video';
  alt: string;
  featured: boolean;
  order: number;
  slides: GallerySlide[];
}

export interface SiteMediaConfigResponse {
  slots: Record<string, SiteSlotItem>;
  gallery_cards: GalleryCardModel[];
}

export interface InquiryCreateRequest {
  full_name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

export interface InquiryRecord {
  id: string;
  inquiry_reference: string;
  full_name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'contacted' | 'resolved';
  created_at: string;
}

@Injectable({
  providedIn: 'root',
})
export class BookingApiService {
  private readonly http = inject(HttpClient);
  readonly apiBaseUrl = environment.apiBaseUrl;
  readonly uploadBaseUrl = environment.uploadBaseUrl;

  getPricing(): Observable<PricingCatalog> {
    return this.http.get<PricingCatalog>(`${this.apiBaseUrl}/api/pricing`);
  }

  getAvailability(month: string): Observable<AvailabilityResponse> {
    const params = new HttpParams().set('month', month);
    return this.http.get<AvailabilityResponse>(`${this.apiBaseUrl}/api/availability`, { params });
  }

  getDateSlotAvailability(dateStr: string): Observable<DateSlotAvailabilityResponse> {
    return this.http.get<DateSlotAvailabilityResponse>(
      `${this.apiBaseUrl}/api/availability/${dateStr}`
    );
  }

  getSchedule(): Observable<ScheduleConfig> {
    return this.http.get<ScheduleConfig>(`${this.apiBaseUrl}/api/schedule`);
  }

  createBooking(payload: BookingCreateRequest): Observable<BookingRecord> {
    return this.http.post<BookingRecord>(`${this.apiBaseUrl}/api/bookings`, payload);
  }

  submitPaymentProof(
    bookingId: string,
    utrNumber: string,
    screenshot?: File | null
  ): Observable<BookingRecord> {
    const form = new FormData();
    form.append('utr_number', utrNumber);
    if (screenshot) {
      form.append('screenshot', screenshot, screenshot.name);
    }
    return this.http.post<BookingRecord>(
      `${this.apiBaseUrl}/api/bookings/${bookingId}/payment-proof`,
      form
    );
  }

  resolveMediaUrl(url: string): string {
    if (!url) return url;
    const marker = '/api/media/file/';
    const idx = url.indexOf(marker);
    if (
      idx !== -1 &&
      (url.startsWith('/') ||
        url.startsWith('http://localhost:') ||
        url.startsWith('http://127.0.0.1:') ||
        url.includes('.up.railway.app/api/media/file/'))
    ) {
      return `${this.apiBaseUrl}${url.slice(idx)}`;
    }
    return url;
  }

  getSiteMediaConfig(): Observable<SiteMediaConfigResponse> {
    return this.http.get<SiteMediaConfigResponse>(`${this.apiBaseUrl}/api/media/site-config`).pipe(
      map((cfg) => ({
        slots: Object.fromEntries(
          Object.entries(cfg.slots).map(([k, slot]) => [
            k,
            { ...slot, url: this.resolveMediaUrl(slot.url) },
          ])
        ),
        gallery_cards: cfg.gallery_cards.map((card) => ({
          ...card,
          cover_url: this.resolveMediaUrl(card.cover_url),
          slides: (card.slides || []).map((s) => ({
            ...s,
            url: this.resolveMediaUrl(s.url),
          })),
        })),
      }))
    );
  }

  submitInquiry(payload: InquiryCreateRequest): Observable<InquiryRecord> {
    return this.http.post<InquiryRecord>(`${this.apiBaseUrl}/api/inquiries`, payload);
  }

  // ---- Admin Auth ----
  getAdminToken(): string | null {
    return typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem('unleash_admin_token')
      : null;
  }

  setAdminToken(token: string): void {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('unleash_admin_token', token);
    }
  }

  clearAdminToken(): void {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('unleash_admin_token');
    }
  }

  adminLogin(
    password: string
  ): Observable<{ access_token: string; token_type: string; expires_in: number }> {
    return this.http.post<{ access_token: string; token_type: string; expires_in: number }>(
      `${this.apiBaseUrl}/admin/auth/login`,
      { password }
    );
  }

  adminVerifySession(): Observable<{ authenticated: boolean }> {
    return this.http.get<{ authenticated: boolean }>(`${this.apiBaseUrl}/admin/auth/verify`);
  }

  // ---- Admin Dates, Schedule & Bookings ----
  adminGetSchedule(): Observable<ScheduleConfig> {
    return this.http.get<ScheduleConfig>(`${this.apiBaseUrl}/admin/schedule`);
  }

  adminUpdateSchedule(config: ScheduleConfig): Observable<ScheduleConfig> {
    return this.http.put<ScheduleConfig>(`${this.apiBaseUrl}/admin/schedule`, config);
  }

  adminGetDates(month: string): Observable<AdminDateMonthResponse> {
    const params = new HttpParams().set('month', month);
    return this.http.get<AdminDateMonthResponse>(`${this.apiBaseUrl}/admin/dates`, { params });
  }

  adminGetDateDetail(dateStr: string): Observable<AdminDateDetailResponse> {
    return this.http.get<AdminDateDetailResponse>(`${this.apiBaseUrl}/admin/dates/${dateStr}`);
  }

  adminUpdateDateHours(
    dateStr: string,
    payload: { open_hour: number | null; close_hour: number | null; blocked_hours: number[] }
  ): Observable<AdminDateDetailResponse> {
    return this.http.put<AdminDateDetailResponse>(
      `${this.apiBaseUrl}/admin/dates/${dateStr}/hours`,
      payload
    );
  }

  adminSetDates(
    dates: string[],
    available: boolean,
    reason = ''
  ): Observable<{ updated: number; available: boolean; color: string; dates: string[] }> {
    return this.http.post<{ updated: number; available: boolean; color: string; dates: string[] }>(
      `${this.apiBaseUrl}/admin/dates`,
      { dates, available, reason }
    );
  }

  adminClearDateOverride(dateStr: string): Observable<{ date: string; cleared: boolean }> {
    return this.http.delete<{ date: string; cleared: boolean }>(
      `${this.apiBaseUrl}/admin/dates/${dateStr}`
    );
  }

  adminListBookings(): Observable<BookingRecord[]> {
    return this.http.get<BookingRecord[]>(`${this.apiBaseUrl}/admin/bookings`).pipe(
      map((items) =>
        items.map((b) => ({
          ...b,
          payment_proof_url: b.payment_proof_url ? this.resolveMediaUrl(b.payment_proof_url) : '',
        }))
      )
    );
  }

  adminUpdateBookingStatus(
    bookingId: string,
    status: 'confirmed' | 'pending' | 'cancelled'
  ): Observable<BookingRecord> {
    return this.http.patch<BookingRecord>(`${this.apiBaseUrl}/admin/bookings/${bookingId}`, {
      status,
    });
  }

  adminVerifyPayment(
    bookingId: string,
    action: 'accept' | 'reject'
  ): Observable<BookingRecord> {
    return this.http.patch<BookingRecord>(
      `${this.apiBaseUrl}/admin/bookings/${bookingId}/verify-payment`,
      { action }
    );
  }

  adminUpdatePricing(catalog: PricingCatalog): Observable<PricingCatalog> {
    return this.http.put<PricingCatalog>(`${this.apiBaseUrl}/admin/pricing`, catalog);
  }

  // ---- Admin Media, Slots & Gallery ----
  adminListMedia(): Observable<{ storage_mode: string; items: MediaAsset[] }> {
    return this.http
      .get<{ storage_mode: string; items: MediaAsset[] }>(`${this.apiBaseUrl}/admin/media`)
      .pipe(
        map((res) => ({
          ...res,
          items: res.items.map((item) => ({
            ...item,
            url: this.resolveMediaUrl(item.url),
          })),
        }))
      );
  }

  adminUploadMedia(
    files: File[]
  ): Observable<{ storage_mode: string; uploaded_count: number; items: MediaAsset[] }> {
    const form = new FormData();
    for (const file of files) {
      form.append('files', file, file.name);
    }
    return this.http.post<{ storage_mode: string; uploaded_count: number; items: MediaAsset[] }>(
      `${this.uploadBaseUrl}/admin/media/upload`,
      form
    );
  }

  adminDeleteMedia(assetId: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(
      `${this.apiBaseUrl}/admin/media/${assetId}`
    );
  }

  adminUpdateSlot(
    slotKey: string,
    payload: { asset_id?: string; url?: string; media_type?: 'image' | 'video'; alt?: string }
  ): Observable<SiteSlotItem> {
    return this.http.put<SiteSlotItem>(`${this.apiBaseUrl}/admin/slots/${slotKey}`, payload);
  }

  adminResetSlot(slotKey: string): Observable<SiteSlotItem> {
    return this.http.post<SiteSlotItem>(`${this.apiBaseUrl}/admin/slots/${slotKey}/reset`, {});
  }

  adminListGallery(): Observable<GalleryCardModel[]> {
    return this.http.get<GalleryCardModel[]>(`${this.apiBaseUrl}/admin/gallery`);
  }

  adminCreateGalleryCard(
    payload: Omit<GalleryCardModel, 'id'>
  ): Observable<GalleryCardModel> {
    return this.http.post<GalleryCardModel>(`${this.apiBaseUrl}/admin/gallery`, payload);
  }

  adminUpdateGalleryCard(
    cardId: string,
    payload: Omit<GalleryCardModel, 'id'>
  ): Observable<GalleryCardModel> {
    return this.http.put<GalleryCardModel>(`${this.apiBaseUrl}/admin/gallery/${cardId}`, payload);
  }

  adminDeleteGalleryCard(cardId: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(
      `${this.apiBaseUrl}/admin/gallery/${cardId}`
    );
  }

  // ---- Admin Contact / Event Inquiries ----
  adminListInquiries(): Observable<InquiryRecord[]> {
    return this.http.get<InquiryRecord[]>(`${this.apiBaseUrl}/admin/inquiries`);
  }

  adminUpdateInquiryStatus(
    inquiryId: string,
    status: 'new' | 'contacted' | 'resolved'
  ): Observable<InquiryRecord> {
    return this.http.patch<InquiryRecord>(`${this.apiBaseUrl}/admin/inquiries/${inquiryId}`, {
      status,
    });
  }

  adminDeleteInquiry(inquiryId: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(
      `${this.apiBaseUrl}/admin/inquiries/${inquiryId}`
    );
  }
}
