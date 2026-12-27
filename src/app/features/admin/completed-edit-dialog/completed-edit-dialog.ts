import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { apiErrorMessage } from '../../../core/api/errors';
import {
  AdminAppointment,
  CompletedAppointmentDetails,
  NailArtLevel,
  NailSize,
  Service,
  TradeItem,
} from '../../../core/api/types';
import { formatMinutes, studioDateTime, studioDay, studioMinutes } from '../../../core/dates';
import { SERVICE_LABELS, TRADE_ITEM_LABELS } from '../../../shared/labels';
import { DurationInput } from '../duration-input/duration-input';
import { AdminApiService } from '../admin-api.service';

/**
 * Fixes an appointment already completed: what was really done (e.g. booked as maintenance,
 * but it was an application), the day and time, the price charged and how long it took.
 * The client gets no email. The estimate stays the one from the booking.
 */
@Component({
  selector: 'app-completed-edit-dialog',
  imports: [FormsModule, DurationInput],
  templateUrl: './completed-edit-dialog.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class CompletedEditDialog implements OnInit {
  private readonly api = inject(AdminApiService);

  readonly appointment = input.required<AdminAppointment>();
  readonly saved = output<AdminAppointment>();
  readonly closed = output<void>();

  protected readonly serviceLabels = SERVICE_LABELS;
  protected readonly tradeItemLabels = TRADE_ITEM_LABELS;
  protected readonly services: Service[] = ['Application', 'Maintenance', 'Removal', 'Press-on', 'Trading', 'Other'];
  protected readonly sizes: NailSize[] = ['S', 'M', 'L', 'XL', 'XXL'];
  protected readonly artLevels: NailArtLevel[] = ['Level 1', 'Level 2', 'Level 3'];
  protected readonly tradeItems: TradeItem[] = ['Nails', 'Press-ons'];

  readonly day = signal('');
  readonly time = signal('');
  readonly service = signal<Service>('Application');
  readonly nailSize = signal<NailSize | null>(null);
  readonly nailArtLevel = signal<NailArtLevel | null>(null);
  readonly brokenNails = signal(0);
  readonly extraCharms = signal(0);
  readonly otherProfessional = signal(false);
  readonly tradeItem = signal<TradeItem | null>(null);
  readonly notes = signal('');
  readonly finalPrice = signal('');
  readonly duration = signal<number | null>(null);
  readonly completionNotes = signal('');

  /**
   * What was done changed, but the price is still the one recorded. It is not recalculated by itself:
   * it may be a price she agreed with the client.
   */
  readonly priceOutdated = signal(false);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly isTrading = computed(() => this.service() === 'Trading');
  /** Size and nail art: required for application and maintenance, optional for a trade of nails. */
  readonly showSizeAndArt = computed(
    () => this.hasDetails() || (this.isTrading() && this.tradeItem() === 'Nails'),
  );
  readonly hasDetails = computed(() => this.service() === 'Application' || this.service() === 'Maintenance');
  readonly needsNotes = computed(() => this.service() === 'Other' || this.isTrading());
  /** The booking notes only when there are some: two empty boxes for notes looked like the same one twice. */
  readonly showBookingNotes = computed(() => this.needsNotes() || !!this.appointment().notes);

  ngOnInit(): void {
    const appointment = this.appointment();
    this.day.set(studioDay(appointment.scheduled_at));
    this.time.set(formatMinutes(studioMinutes(appointment.scheduled_at)));
    this.service.set(appointment.service);
    this.nailSize.set(appointment.nail_size);
    this.nailArtLevel.set(appointment.nail_art_level);
    this.brokenNails.set(appointment.broken_nails);
    this.extraCharms.set(appointment.extra_charms);
    this.otherProfessional.set(appointment.has_other_professional_nails);
    this.tradeItem.set(appointment.trade_item);
    this.notes.set(appointment.notes ?? '');
    this.finalPrice.set(appointment.final_price ?? appointment.estimated_price);
    this.duration.set(appointment.duration_minutes);
    this.completionNotes.set(appointment.completion_notes ?? '');
  }

  typePrice(price: string): void {
    this.finalPrice.set(price);
    this.priceOutdated.set(false);
  }

  recalculate(): void {
    if (!this.nailSize() || !this.nailArtLevel()) {
      this.error.set($localize`:@@booking.error.details:Choose the nail size and the nail art level.`);
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    this.api
      .estimate(this.appointment().id, {
        service: this.service(),
        nail_size: this.nailSize(),
        nail_art_level: this.nailArtLevel(),
        broken_nails: Number(this.brokenNails()) || 0,
        extra_charms: Number(this.extraCharms()) || 0,
        complete_removal: this.otherProfessional(),
      })
      .subscribe({
        next: (estimate) => {
          this.busy.set(false);
          this.typePrice(estimate.price);
        },
        error: (error: unknown) => {
          this.busy.set(false);
          this.error.set(apiErrorMessage(error));
        },
      });
  }

  save(): void {
    const price = this.isTrading() ? '0' : this.finalPrice().trim().replace(',', '.');
    const duration = this.duration();
    if (!this.day() || !this.time()) {
      this.error.set($localize`:@@completedEdit.whenRequired:Fill in the day and the time.`);
      return;
    }
    if (this.hasDetails() && (!this.nailSize() || !this.nailArtLevel())) {
      this.error.set($localize`:@@booking.error.details:Choose the nail size and the nail art level.`);
      return;
    }
    if (this.isTrading() && !this.tradeItem()) {
      this.error.set($localize`:@@completedEdit.tradeItem:Choose what was traded (nails or press-ons).`);
      return;
    }
    if (this.needsNotes() && !this.notes().trim()) {
      this.error.set($localize`:@@booking.error.notes:Describe the service in the notes.`);
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(price)) {
      this.error.set($localize`:@@complete.invalidPrice:Enter a valid price, e.g. 45 or 45.50.`);
      return;
    }
    if (duration === null || duration < 15 || duration > 600) {
      this.error.set($localize`:@@complete.invalidDuration:The duration must be between 15 minutes and 10 hours.`);
      return;
    }

    const sizeAndArt = this.showSizeAndArt();
    const data: CompletedAppointmentDetails = {
      scheduled_at: studioDateTime(this.day(), this.time()),
      service: this.service(),
      nail_size: sizeAndArt ? this.nailSize() : null,
      nail_art_level: sizeAndArt ? this.nailArtLevel() : null,
      broken_nails: this.hasDetails() ? Number(this.brokenNails()) || 0 : 0,
      extra_charms: this.hasDetails() ? Number(this.extraCharms()) || 0 : 0,
      has_other_professional_nails: this.otherProfessional(),
      trade_item: this.isTrading() ? this.tradeItem() : null,
      notes: this.notes().trim() || null,
      final_price: price,
      duration_minutes: duration,
      completion_notes: this.completionNotes().trim() || null,
    };

    this.busy.set(true);
    this.error.set(null);
    this.api.editCompleted(this.appointment().id, data).subscribe({
      next: (updated) => {
        this.busy.set(false);
        this.saved.emit(updated);
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }
}
