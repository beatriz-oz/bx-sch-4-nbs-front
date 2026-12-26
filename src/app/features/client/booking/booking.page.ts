import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { apiErrorMessage } from '../../../core/api/errors';
import {
  Appointment,
  AppointmentDetails,
  AvailableDay,
  Booking,
  Estimate,
  NailArtLevel,
  NailSize,
  Policy,
  PriceList,
  Service,
} from '../../../core/api/types';
import { AuthService } from '../../../core/auth/auth.service';
import { studioToday } from '../../../core/dates';
import { STUDIO_MESSAGE_URL } from '../../../shared/studio-links';
import { ART_LEVEL_HINTS, EXTRA_LABELS, SERVICE_LABELS } from '../../../shared/labels';
import { StudioDatePipe } from '../../../shared/studio-date.pipe';
import { ClientApiService } from '../client-api.service';

type Step = 'service' | 'time' | 'summary' | 'done' | 'removal' | 'requested';

/**
 * The client books in four steps: service → day and time → summary with the
 * estimate and the policies → done. Each step only asks what it needs.
 * A removal has no day and time here: she sends a request and agrees them with the studio on Instagram
 * (service → removal → requested).
 * With ?change=<id>, the same steps change an existing appointment (no policies to accept again).
 */
@Component({
  selector: 'app-booking-page',
  imports: [CurrencyPipe, RouterLink, StudioDatePipe],
  templateUrl: './booking.page.html',
})
export class BookingPage {
  private readonly api = inject(ClientApiService);
  protected readonly auth = inject(AuthService);

  protected readonly messageUrl = STUDIO_MESSAGE_URL;
  protected readonly sizes: NailSize[] = ['S', 'M', 'L', 'XL', 'XXL'];
  protected readonly artLevels: NailArtLevel[] = ['Level 1', 'Level 2', 'Level 3'];
  protected readonly serviceLabels = SERVICE_LABELS;
  protected readonly artHints = ART_LEVEL_HINTS;
  protected readonly today = studioToday();

  /** The appointment being changed, or null when booking a new one. */
  readonly changing = signal<Appointment | null>(null);

  /** An appointment cannot become a removal: that one is agreed with the studio. */
  readonly services = computed<Service[]>(() =>
    this.changing() ? ['Application', 'Maintenance'] : ['Application', 'Maintenance', 'Removal'],
  );

  readonly step = signal<Step>('service');
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  // --- step 1: the service ---
  readonly service = signal<Service | null>(null);
  readonly nailSize = signal<NailSize | null>(null);
  readonly artLevel = signal<NailArtLevel | null>(null);
  readonly brokenNails = signal(0);
  readonly otherProfessional = signal(false);
  readonly prices = signal<PriceList | null>(null);

  readonly needsDetails = computed(() => this.service() === 'Application' || this.service() === 'Maintenance');
  readonly serviceReady = computed(
    () => this.service() !== null && (!this.needsDetails() || (this.nailSize() !== null && this.artLevel() !== null)),
  );

  // --- step 2: the day and time ---
  private readonly todayYear = Number(this.today.slice(0, 4));
  private readonly todayMonth = Number(this.today.slice(5, 7));
  readonly year = signal(this.todayYear);
  readonly month = signal(this.todayMonth);
  readonly days = signal<AvailableDay[]>([]);
  readonly selectedDay = signal<string | null>(null);
  readonly selectedSlot = signal<string | null>(null);

  readonly firstDay = computed(() => `${this.year()}-${String(this.month()).padStart(2, '0')}-01`);
  readonly canGoBackMonth = computed(() => this.year() * 12 + this.month() > this.todayYear * 12 + this.todayMonth);
  readonly slotsByDay = computed(() => new Map(this.days().map((day) => [day.day, day.slots])));
  readonly selectedDaySlots = computed(() => this.slotsByDay().get(this.selectedDay() ?? '') ?? []);

  /** Every day of the month, with blanks before the 1st so it falls under its weekday. */
  readonly calendar = computed(() => {
    const first = new Date(`${this.firstDay()}T12:00:00Z`);
    const blanks = (first.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(this.year(), this.month(), 0)).getUTCDate();
    const days = Array.from(
      { length: daysInMonth },
      (_, index) => `${this.firstDay().slice(0, 8)}${String(index + 1).padStart(2, '0')}`,
    );
    return { blanks: Array.from({ length: blanks }), days };
  });

  // --- step 3: the summary ---
  readonly estimate = signal<Estimate | null>(null);
  readonly policy = signal<Policy | null>(null);
  readonly accepted = signal(false);
  readonly showPolicy = signal(false);

  /** Maintenance booked more than 35 days after the last appointment is priced as an application. */
  readonly pricedAsApplication = computed(
    () => this.service() === 'Maintenance' && this.estimate()?.service === 'Application',
  );

  // --- step 4: done ---
  readonly booking = signal<Booking | null>(null);

  // --- a removal: only a request ---
  readonly removalNotes = signal('');
  /** She already asked and has no day and time yet: she sees that instead of asking again. */
  readonly hasPendingRemoval = signal(false);

  constructor() {
    this.api.prices().subscribe((prices) => this.prices.set(prices));

    const changeId = Number(inject(ActivatedRoute).snapshot.queryParamMap.get('change'));
    if (changeId) {
      this.loadAppointmentToChange(changeId);
    } else {
      this.api.pendingRemovalRequest().subscribe({
        next: (request) => this.hasPendingRemoval.set(request !== null),
        // Not known: the API still refuses a second request.
        error: () => undefined,
      });
    }
  }

  /** Starts from what she booked; whether it can still change is the API's answer (can_change). */
  private loadAppointmentToChange(id: number): void {
    this.busy.set(true);
    this.api.myAppointments().subscribe({
      next: (appointments) => {
        this.busy.set(false);
        const appointment = appointments.find((a) => a.id === id);
        if (!appointment?.can_change) {
          this.error.set(
            $localize`:@@book.change.notAllowed:This appointment can no longer be changed here. Send a message to @nailsbyscooby on Instagram.`,
          );
          return;
        }
        this.changing.set(appointment);
        this.service.set(appointment.service);
        this.nailSize.set(appointment.nail_size ?? null);
        this.artLevel.set(appointment.nail_art_level ?? null);
        this.brokenNails.set(appointment.broken_nails);
        this.otherProfessional.set(appointment.has_other_professional_nails);
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  /** Changing: her own time is not in the free slots (it is booked by her), so it is offered apart. */
  keepCurrentTime(): void {
    const current = this.changing();
    if (current) {
      this.selectedDay.set(null);
      this.selectedSlot.set(current.scheduled_at);
    }
  }

  // Prices shown next to each option, so the client knows the cost while choosing.
  servicePrice(service: Service, size: NailSize | null): string | null {
    return this.prices()?.services.find((p) => p.service === service && p.nail_size === size)?.amount ?? null;
  }

  lowestPrice(service: Service): number | null {
    const amounts = (this.prices()?.services ?? []).filter((p) => p.service === service).map((p) => Number(p.amount));
    return amounts.length ? Math.min(...amounts) : null;
  }

  artPrice(level: NailArtLevel): string | null {
    return this.prices()?.nail_art.find((p) => p.nail_art_level === level)?.amount ?? null;
  }

  extraLabel(description: string): string {
    return EXTRA_LABELS[description] ?? description;
  }

  chooseService(service: Service): void {
    this.service.set(service);
    if (service === 'Removal') {
      this.nailSize.set(null);
      this.artLevel.set(null);
      this.brokenNails.set(0);
    }
  }

  chooseSize(size: NailSize): void {
    // XL/XXL have fewer slots: a time picked before may no longer exist.
    if (size !== this.nailSize()) {
      this.selectedSlot.set(null);
    }
    this.nailSize.set(size);
  }

  /** From the service to what comes next: the day and time, or the request when it is a removal. */
  continueFromService(): void {
    if (this.service() !== 'Removal') {
      this.goToTime();
      return;
    }
    this.error.set(null);
    this.step.set(this.hasPendingRemoval() ? 'requested' : 'removal');
  }

  requestRemoval(): void {
    this.busy.set(true);
    this.error.set(null);
    this.api.requestRemoval(this.removalNotes().trim() || null).subscribe({
      next: () => this.showRequested(),
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 409) {
          // Already asked (e.g. in another tab): what she wanted is done.
          this.showRequested();
          return;
        }
        this.busy.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  private showRequested(): void {
    this.busy.set(false);
    this.hasPendingRemoval.set(true);
    this.step.set('requested');
  }

  goBack(): void {
    this.step.set(this.step() === 'summary' ? 'time' : 'service');
    this.error.set(null);
  }

  goToTime(): void {
    this.step.set('time');
    this.error.set(null);
    this.loadMonth(true);
  }

  moveMonth(direction: -1 | 1): void {
    const index = this.year() * 12 + (this.month() - 1) + direction;
    this.year.set(Math.floor(index / 12));
    this.month.set((index % 12) + 1);
    this.selectedDay.set(null);
    this.loadMonth(false);
  }

  /** With `findNext`, skips to the next month when this one has no free slots (e.g. late in the month). */
  loadMonth(findNext: boolean): void {
    this.busy.set(true);
    this.api.availability(this.year(), this.month(), this.nailSize()).subscribe({
      next: (days) => {
        this.busy.set(false);
        this.days.set(days);
        if (!days.length && findNext && this.month() !== (this.todayMonth % 12) + 1) {
          this.moveMonth(1);
        }
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  pickDay(day: string): void {
    if (this.slotsByDay().has(day)) {
      this.selectedDay.set(day);
      this.selectedSlot.set(null);
    }
  }

  goToSummary(): void {
    this.step.set('summary');
    this.error.set(null);
    this.accepted.set(false);
    this.estimate.set(null);
    this.busy.set(true);
    forkJoin([this.api.estimate(this.details()), this.api.currentPolicy()]).subscribe({
      next: ([estimate, policy]) => {
        this.busy.set(false);
        this.estimate.set(estimate);
        this.policy.set(policy);
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  confirm(): void {
    const changing = this.changing();
    if (changing) {
      this.saveChange(changing);
      return;
    }
    const policy = this.policy();
    if (!policy || !this.accepted()) {
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    this.api.book({ ...this.details(), policy_id: policy.id, accept_policies: true }).subscribe({
      next: (booking) => {
        this.busy.set(false);
        this.booking.set(booking);
        this.step.set('done');
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.handleBookingError(error);
      },
    });
  }

  private saveChange(appointment: Appointment): void {
    this.busy.set(true);
    this.error.set(null);
    this.api.changeAppointment(appointment.id, this.details()).subscribe({
      next: (booking) => {
        this.busy.set(false);
        this.booking.set(booking);
        this.step.set('done');
      },
      error: (error: unknown) => {
        this.busy.set(false);
        // The API explains why (time taken, too late, XL in a middle slot...).
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  private handleBookingError(error: unknown): void {
    if (error instanceof HttpErrorResponse && error.status === 409) {
      const detail = String(error.error?.detail ?? '');
      if (detail.toLowerCase().includes('polic')) {
        // The studio published new policies while she was booking: show the new text.
        this.accepted.set(false);
        this.api.currentPolicy().subscribe((policy) => this.policy.set(policy));
        this.error.set($localize`:@@book.error.policyChanged:The policies were just updated. Please read them again before confirming.`);
        return;
      }
      // Someone else took the slot a moment ago.
      this.selectedSlot.set(null);
      this.step.set('time');
      this.loadMonth(false);
      this.error.set($localize`:@@book.error.slotTaken:This time was just booked by someone else. Please choose another one.`);
      return;
    }
    this.error.set(apiErrorMessage(error));
  }

  private details(): AppointmentDetails {
    const needsDetails = this.needsDetails();
    return {
      scheduled_at: this.selectedSlot() ?? '',
      service: this.service() ?? 'Application',
      nail_size: needsDetails ? this.nailSize() : null,
      nail_art_level: needsDetails ? this.artLevel() : null,
      broken_nails: needsDetails ? this.brokenNails() : 0,
      has_other_professional_nails: this.otherProfessional(),
    };
  }
}
