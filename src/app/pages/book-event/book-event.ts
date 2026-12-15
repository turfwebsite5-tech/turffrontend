import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Hero } from '../../components/hero/hero';
import {
  AddOnItem,
  AvailabilityDay,
  BookingApiService,
  BookingRecord,
  DateSlotAvailabilityResponse,
  DurationTier,
  PricingCatalog,
  TimeSlotOption,
} from '../../services/booking-api.service';

interface CalendarCell {
  dayNumber: number | null;
  info: AvailabilityDay | null;
}

@Component({
  selector: 'app-book-event',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideDynamicIcon, Hero],
  templateUrl: './book-event.html',
  styleUrl: './book-event.scss',
})
export class BookEvent implements OnInit {
  private readonly api = inject(BookingApiService);
  private readonly fb = inject(FormBuilder);

  readonly upiId = '9600186382@ybl';
  readonly payeeName = 'MOHAMMED OMAR YASEEN';

  readonly pricing = signal<PricingCatalog | null>(null);
  readonly pricingLoading = signal(true);
  readonly apiError = signal<string | null>(null);

  readonly currentMonth = signal(this.toYearMonth(new Date()));
  readonly calendarDays = signal<AvailabilityDay[]>([]);
  readonly calendarLoading = signal(true);

  readonly selectedDate = signal<string | null>(null);
  readonly dateSlots = signal<DateSlotAvailabilityResponse | null>(null);
  readonly slotsLoading = signal(false);
  readonly selectedDuration = signal<6 | 8 | 10 | 12>(6);
  readonly selectedStartHour = signal<number | null>(null);
  readonly addOnQuantities = signal<Record<string, number>>({});

  readonly submitting = signal(false);
  readonly submitError = signal<string | null>(null);

  // Payment workflow state
  readonly awaitingPaymentBooking = signal<BookingRecord | null>(null);
  readonly confirmedBooking = signal<BookingRecord | null>(null);
  readonly utrNumber = signal('');
  readonly screenshotFile = signal<File | null>(null);
  readonly proofSubmitting = signal(false);
  readonly proofError = signal<string | null>(null);
  readonly copiedUpi = signal(false);

  readonly weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  readonly bookingForm = this.fb.nonNullable.group({
    organizer_name: ['', [Validators.required, Validators.minLength(2)]],
    company_name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d\s()-]{7,18}$/)]],
    email: ['', [Validators.required, Validators.email]],
    event_title: [''],
    notes: [''],
  });

  readonly monthLabel = computed(() => {
    const [year, month] = this.currentMonth().split('-').map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
  });

  readonly calendarCells = computed<CalendarCell[]>(() => {
    const days = this.calendarDays();
    const [year, month] = this.currentMonth().split('-').map(Number);
    const firstWeekday = new Date(year, month - 1, 1).getDay();

    const cells: CalendarCell[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ dayNumber: null, info: null });
    }
    for (const day of days) {
      const dayNumber = Number(day.date.split('-')[2]);
      cells.push({ dayNumber, info: day });
    }
    return cells;
  });

  readonly activeTier = computed<DurationTier | null>(() => {
    const catalog = this.pricing();
    if (!catalog) return null;
    return catalog.durations.find((d) => d.hours === this.selectedDuration()) ?? catalog.durations[0];
  });

  readonly selectedAddOnLines = computed(() => {
    const catalog = this.pricing();
    if (!catalog) return [];
    const qtyMap = this.addOnQuantities();
    const durKey = String(this.selectedDuration());

    return catalog.add_ons
      .filter((item) => (qtyMap[item.id] ?? 0) > 0)
      .map((item) => {
        const quantity = qtyMap[item.id];
        const unitPrice = item.prices[durKey] ?? 0;
        return {
          item,
          quantity,
          unitPrice,
          lineTotal: unitPrice * quantity,
        };
      });
  });

  readonly basePrice = computed(() => this.activeTier()?.base_price ?? 0);

  readonly addOnsTotal = computed(() =>
    this.selectedAddOnLines().reduce((sum, line) => sum + line.lineTotal, 0)
  );

  readonly subtotal = computed(() => this.basePrice() + this.addOnsTotal());

  readonly gstAmount = computed(() => {
    const rate = this.pricing()?.gst_rate ?? 0.18;
    return Math.round(this.subtotal() * rate);
  });

  readonly grandTotal = computed(() => this.subtotal() + this.gstAmount());

  readonly availableStartSlots = computed<TimeSlotOption[]>(() => {
    const detail = this.dateSlots();
    if (!detail) return [];
    const dur = this.selectedDuration();
    return detail.slots.filter((s) => s.duration_hours === dur && s.available);
  });

  readonly selectedSlotLabel = computed<string | null>(() => {
    const start = this.selectedStartHour();
    if (start === null) return null;
    return this.availableStartSlots().find((s) => s.start_hour === start)?.label ?? null;
  });

  readonly upiDeepLink = computed(() => {
    const booking = this.awaitingPaymentBooking();
    if (!booking) return '';
    const params = new URLSearchParams({
      pa: this.upiId,
      pn: this.payeeName,
      am: String(booking.pricing.grand_total),
      cu: 'INR',
      tn: booking.booking_reference,
    });
    return `upi://pay?${params.toString()}`;
  });

  ngOnInit(): void {
    this.loadPricing();
    this.loadAvailability(this.currentMonth());
  }

  loadPricing(): void {
    this.pricingLoading.set(true);
    this.apiError.set(null);
    this.api.getPricing().subscribe({
      next: (catalog) => {
        this.pricing.set(catalog);
        this.pricingLoading.set(false);
      },
      error: () => {
        this.pricingLoading.set(false);
        this.apiError.set(
          `Unable to connect to the booking backend (${this.api.apiBaseUrl || 'same-origin'}). Ensure the FastAPI server is running.`
        );
      },
    });
  }

  loadAvailability(month: string): void {
    this.calendarLoading.set(true);
    this.api.getAvailability(month).subscribe({
      next: (res) => {
        this.calendarDays.set(res.days);
        this.calendarLoading.set(false);
      },
      error: () => {
        this.calendarLoading.set(false);
      },
    });
  }

  shiftMonth(delta: number): void {
    const [year, month] = this.currentMonth().split('-').map(Number);
    const nextDate = new Date(year, month - 1 + delta, 1);
    const nextYm = this.toYearMonth(nextDate);
    this.currentMonth.set(nextYm);
    this.loadAvailability(nextYm);
  }

  selectDate(day: AvailabilityDay | null): void {
    if (!day || !day.selectable) return;
    this.selectedDate.set(day.date);
    this.selectedStartHour.set(null);
    this.submitError.set(null);
    this.loadDateSlots(day.date);
  }

  loadDateSlots(dateStr: string): void {
    this.slotsLoading.set(true);
    this.dateSlots.set(null);
    this.api.getDateSlotAvailability(dateStr).subscribe({
      next: (res) => {
        this.slotsLoading.set(false);
        this.dateSlots.set(res);
        if (
          res.durations_available.length > 0 &&
          !res.durations_available.includes(this.selectedDuration())
        ) {
          this.selectedDuration.set(res.durations_available[0] as 6 | 8 | 10 | 12);
        }
        const matching = res.slots.filter(
          (s) => s.duration_hours === this.selectedDuration() && s.available
        );
        this.selectedStartHour.set(matching.length > 0 ? matching[0].start_hour : null);
      },
      error: () => {
        this.slotsLoading.set(false);
      },
    });
  }

  isDurationFit(hours: number): boolean {
    const detail = this.dateSlots();
    if (!this.selectedDate() || !detail) return true;
    return detail.durations_available.includes(hours);
  }

  formatHour(hour: number): string {
    const norm = ((hour % 24) + 24) % 24;
    const period = norm < 12 ? 'AM' : 'PM';
    const h12 = norm % 12 === 0 ? 12 : norm % 12;
    return `${h12}:00 ${period}`;
  }

  selectDuration(hours: 6 | 8 | 10 | 12): void {
    if (!this.isDurationFit(hours)) return;
    this.selectedDuration.set(hours);
    const detail = this.dateSlots();
    if (detail) {
      const matching = detail.slots.filter((s) => s.duration_hours === hours && s.available);
      const current = this.selectedStartHour();
      if (!matching.some((m) => m.start_hour === current)) {
        this.selectedStartHour.set(matching.length > 0 ? matching[0].start_hour : null);
      }
    }
  }

  selectStartHour(startHour: number): void {
    this.selectedStartHour.set(startHour);
    this.submitError.set(null);
  }

  getAddOnPrice(item: AddOnItem): number {
    return item.prices[String(this.selectedDuration())] ?? 0;
  }

  getQuantity(itemId: string): number {
    return this.addOnQuantities()[itemId] ?? 0;
  }

  adjustQuantity(item: AddOnItem, delta: number): void {
    const current = this.getQuantity(item.id);
    const next = Math.max(0, Math.min(item.max_quantity, current + delta));
    this.addOnQuantities.update((prev) => ({ ...prev, [item.id]: next }));
  }

  toggleAddOn(item: AddOnItem): void {
    const current = this.getQuantity(item.id);
    this.addOnQuantities.update((prev) => ({ ...prev, [item.id]: current > 0 ? 0 : 1 }));
  }

  formatInr(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  }

  hasError(controlName: keyof typeof this.bookingForm.controls, errorCode?: string): boolean {
    const ctrl = this.bookingForm.controls[controlName];
    if (!ctrl || !(ctrl.touched || ctrl.dirty)) {
      return false;
    }
    return errorCode ? ctrl.hasError(errorCode) : ctrl.invalid;
  }

  submitBooking(): void {
    const chosenDate = this.selectedDate();
    if (!chosenDate) {
      this.submitError.set('Please select an available (green) event date on the calendar first.');
      return;
    }

    const startHour = this.selectedStartHour();
    if (startHour === null) {
      this.submitError.set('Please select an available event time window on the selected date.');
      return;
    }

    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      this.submitError.set('Please fill in all required organizer and company details.');
      return;
    }

    this.submitting.set(true);
    this.submitError.set(null);

    const formVal = this.bookingForm.getRawValue();
    const addOnsPayload = this.selectedAddOnLines().map((line) => ({
      id: line.item.id,
      quantity: line.quantity,
    }));

    this.api
      .createBooking({
        event_date: chosenDate,
        duration_hours: this.selectedDuration(),
        start_hour: startHour,
        add_ons: addOnsPayload,
        with_gst: true,
        organizer_name: formVal.organizer_name,
        company_name: formVal.company_name,
        phone: formVal.phone,
        email: formVal.email,
        event_title: formVal.event_title,
        notes: formVal.notes,
      })
      .subscribe({
        next: (booking) => {
          this.submitting.set(false);
          this.awaitingPaymentBooking.set(booking);
          this.selectedDate.set(null);
          this.dateSlots.set(null);
          this.selectedStartHour.set(null);
          this.loadAvailability(this.currentMonth());
          if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        },
        error: (err) => {
          this.submitting.set(false);
          const msg = err?.error?.detail || 'Could not create booking. Please try again.';
          this.submitError.set(msg);
          this.loadAvailability(this.currentMonth());
          if (chosenDate) {
            this.loadDateSlots(chosenDate);
          }
        },
      });
  }

  copyUpiId(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(this.upiId).then(() => {
        this.copiedUpi.set(true);
        setTimeout(() => this.copiedUpi.set(false), 2200);
      });
    }
  }

  onProofFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.screenshotFile.set(input.files[0]);
      this.proofError.set(null);
    }
  }

  submitPaymentProof(): void {
    const pending = this.awaitingPaymentBooking();
    if (!pending) return;

    const utr = this.utrNumber().trim();
    if (utr.length < 6) {
      this.proofError.set('Please enter your UPI Transaction ID / UTR number (minimum 6 characters).');
      return;
    }

    this.proofSubmitting.set(true);
    this.proofError.set(null);

    this.api.submitPaymentProof(pending.id, utr, this.screenshotFile()).subscribe({
      next: (updated) => {
        this.proofSubmitting.set(false);
        this.awaitingPaymentBooking.set(null);
        this.confirmedBooking.set(updated);
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      error: (err) => {
        this.proofSubmitting.set(false);
        this.proofError.set(err?.error?.detail || 'Failed to submit payment proof. Please try again.');
      },
    });
  }

  startNewBooking(): void {
    this.awaitingPaymentBooking.set(null);
    this.confirmedBooking.set(null);
    this.selectedDate.set(null);
    this.dateSlots.set(null);
    this.selectedStartHour.set(null);
    this.utrNumber.set('');
    this.screenshotFile.set(null);
    this.addOnQuantities.set({});
    this.bookingForm.reset({
      organizer_name: '',
      company_name: '',
      phone: '',
      email: '',
      event_title: '',
      notes: '',
    });
    this.loadAvailability(this.currentMonth());
  }

  private toYearMonth(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }
}
