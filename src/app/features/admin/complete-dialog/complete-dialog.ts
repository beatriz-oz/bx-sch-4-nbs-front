import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, EMPTY, Observable, Subject, switchMap, timer } from 'rxjs';

import { apiErrorMessage } from '../../../core/api/errors';
import {
  AdminAppointment,
  AppointmentCompletion,
  FinalPriceEstimate,
  NailArtLevel,
} from '../../../core/api/types';
import { SERVICE_LABELS } from '../../../shared/labels';
import { StudioDatePipe } from '../../../shared/studio-date.pipe';
import { AdminApiService } from '../admin-api.service';
import { DurationInput } from '../duration-input/duration-input';

/**
 * Closes a past appointment with what was really done and the price actually charged.
 * The price follows the details (nail art, charms…) until the manicure types one: from then on hers
 * is kept, and only "Recalculate" replaces it. Nothing is saved before "Complete".
 */
@Component({
  selector: 'app-complete-dialog',
  imports: [DecimalPipe, FormsModule, StudioDatePipe, DurationInput],
  templateUrl: './complete-dialog.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class CompleteDialog implements OnInit {
  private readonly api = inject(AdminApiService);

  readonly appointment = input.required<AdminAppointment>();
  readonly completed = output<AdminAppointment>();
  readonly closed = output<void>();

  protected readonly serviceLabels = SERVICE_LABELS;
  protected readonly artLevels: NailArtLevel[] = ['Level 1', 'Level 2', 'Level 3'];

  readonly nailArtLevel = signal<NailArtLevel | null>(null);
  readonly brokenNails = signal(0);
  readonly extraCharms = signal(0);
  readonly completeRemoval = signal(false);
  readonly finalPrice = signal('');
  /** How long it really took, in minutes: starts empty on purpose, so it is always the real time. */
  readonly duration = signal<number | null>(null);
  readonly notes = signal('');
  readonly approveClient = signal(false);

  /** The details changed after she typed a price: hers may no longer be right. */
  readonly priceOutdated = signal(false);
  /** Waiting for the new price: "Complete" waits too, or it would save the old one. */
  readonly calculating = signal(false);
  private readonly priceTyped = signal(false);
  /** true: calculate again; false: forget the calculation on its way (she typed a price). */
  private readonly calculations = new Subject<boolean>();

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.calculations
      .pipe(
        // A short wait, so typing "12" does not ask for the price of 1 charm first.
        switchMap((calculate) =>
          calculate ? timer(300).pipe(switchMap(() => this.estimate())) : EMPTY,
        ),
        takeUntilDestroyed(),
      )
      .subscribe((estimate) => {
        this.calculating.set(false);
        this.finalPrice.set(estimate.price);
      });
  }

  ngOnInit(): void {
    // Inputs are only available from here on, not in the constructor.
    const appointment = this.appointment();
    this.nailArtLevel.set(appointment.nail_art_level);
    this.brokenNails.set(appointment.broken_nails);
    this.completeRemoval.set(appointment.has_other_professional_nails);
    this.finalPrice.set(appointment.estimated_price);
    // A trade already has the duration she planned: start from it.
    if (appointment.service === 'Trading' && appointment.duration_minutes) {
      this.duration.set(appointment.duration_minutes);
    }
  }

  isTrading(): boolean {
    return this.appointment().service === 'Trading';
  }

  /** Removal and Other have no details to change: their price is just typed. */
  hasDetails(): boolean {
    const service = this.appointment().service;
    return service === 'Application' || service === 'Maintenance';
  }

  detailsChanged(): void {
    if (this.priceTyped()) {
      this.priceOutdated.set(true);
    } else {
      this.recalculate();
    }
  }

  typePrice(price: string): void {
    this.finalPrice.set(price);
    this.priceTyped.set(true);
    this.priceOutdated.set(false);
    this.calculating.set(false);
    this.calculations.next(false);
  }

  recalculate(): void {
    this.priceTyped.set(false);
    this.priceOutdated.set(false);
    this.error.set(null);
    this.calculating.set(true);
    this.calculations.next(true);
  }

  private estimate(): Observable<FinalPriceEstimate> {
    return this.api
      .estimate(this.appointment().id, {
        nail_art_level: this.nailArtLevel(),
        broken_nails: this.brokenNails(),
        extra_charms: this.extraCharms(),
        complete_removal: this.completeRemoval(),
      })
      .pipe(
        catchError((error: unknown) => {
          this.calculating.set(false);
          this.priceOutdated.set(true);
          this.error.set(apiErrorMessage(error));
          return EMPTY;
        }),
      );
  }

  complete(): void {
    // A trade has no price.
    const price = this.isTrading() ? '0' : this.finalPrice().trim().replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(price)) {
      this.error.set($localize`:@@complete.invalidPrice:Enter a valid price, e.g. 45 or 45.50.`);
      return;
    }
    const duration = this.duration();
    if (duration === null) {
      this.error.set($localize`:@@complete.durationRequired:Fill in how long it took (hours and minutes).`);
      return;
    }
    if (duration < 15 || duration > 600) {
      this.error.set($localize`:@@complete.invalidDuration:The duration must be between 15 minutes and 10 hours.`);
      return;
    }
    const completion: AppointmentCompletion = {
      final_price: price,
      duration_minutes: duration,
      notes: this.notes().trim() || null,
      approve_client: this.approveClient(),
      extra_charms: 0,
    };
    if (this.hasDetails()) {
      completion.nail_art_level = this.nailArtLevel();
      completion.broken_nails = this.brokenNails();
      completion.extra_charms = this.extraCharms();
      completion.has_other_professional_nails = this.completeRemoval();
    }
    this.run(this.api.complete(this.appointment().id, completion), (updated) =>
      this.completed.emit(updated),
    );
  }

  private run<T>(request: Observable<T>, onSuccess: (value: T) => void): void {
    this.busy.set(true);
    this.error.set(null);
    request.subscribe({
      next: (value) => {
        this.busy.set(false);
        onSuccess(value);
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }
}
