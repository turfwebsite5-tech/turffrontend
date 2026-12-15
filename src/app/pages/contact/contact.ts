import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Hero } from '../../components/hero/hero';
import { BookingApiService, InquiryRecord } from '../../services/booking-api.service';
import { TurfDataService } from '../../services/turf-data.service';
import { ScrollRevealDirective } from '../../services/scroll-reveal.directive';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule, LucideDynamicIcon, Hero, ScrollRevealDirective],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(BookingApiService);
  readonly data = inject(TurfDataService);

  readonly submitting = signal(false);
  readonly submitError = signal<string | null>(null);
  readonly submitted = signal(false);
  readonly submittedSummary = signal<InquiryRecord | null>(null);

  readonly subjectOptions = [
    'Badminton Tournament Booking',
    'Corporate Event / Championship',
    'Private / Group Event Hosting',
    'General Venue Inquiry',
  ];

  readonly contactForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d\s()-]{7,18}$/)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['Badminton Tournament Booking', [Validators.required, Validators.minLength(3)]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  hasError(controlName: keyof typeof this.contactForm.controls, errorCode?: string): boolean {
    const ctrl = this.contactForm.controls[controlName];
    if (!ctrl || !(ctrl.touched || ctrl.dirty)) {
      return false;
    }
    return errorCode ? ctrl.hasError(errorCode) : ctrl.invalid;
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      this.submitError.set('Please complete all required fields before submitting.');
      return;
    }

    const raw = this.contactForm.getRawValue();
    this.submitting.set(true);
    this.submitError.set(null);

    this.api
      .submitInquiry({
        full_name: raw.fullName.trim(),
        phone: raw.phone.trim(),
        email: raw.email.trim(),
        subject: raw.subject.trim(),
        message: raw.message.trim(),
      })
      .subscribe({
        next: (saved) => {
          this.submitting.set(false);
          this.submittedSummary.set(saved);
          this.submitted.set(true);
          this.contactForm.reset({
            fullName: '',
            phone: '',
            email: '',
            subject: 'Badminton Tournament Booking',
            message: '',
          });
        },
        error: (err) => {
          this.submitting.set(false);
          this.submitError.set(
            err?.error?.detail ||
              'Unable to send your inquiry right now. Please try again or call 9600186382.'
          );
        },
      });
  }

  resetInquiry(): void {
    this.submitted.set(false);
    this.submittedSummary.set(null);
    this.submitError.set(null);
  }
}
