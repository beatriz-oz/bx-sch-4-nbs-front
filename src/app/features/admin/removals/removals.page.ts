import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { apiErrorMessage } from '../../../core/api/errors';
import { AdminAppointment, AdminRemovalRequest } from '../../../core/api/types';
import { ConfirmService } from '../../../shared/confirm-dialog';
import { StudioDatePipe } from '../../../shared/studio-date.pipe';
import { AdminApiService } from '../admin-api.service';
import { BookingDrawer } from '../booking-drawer/booking-drawer';
import { RemovalRequestsStore } from './removal-requests.store';

/**
 * Removals the clients asked for. Scooby agrees the time with each one on Instagram and sets it
 * here: that books the removal, and the request leaves the list (the API closes it).
 */
@Component({
  selector: 'app-removals-page',
  imports: [BookingDrawer, RouterLink, StudioDatePipe],
  templateUrl: './removals.page.html',
})
export class RemovalsPage {
  private readonly api = inject(AdminApiService);
  private readonly confirmDialog = inject(ConfirmService);
  private readonly studioDate = new StudioDatePipe();
  protected readonly store = inject(RemovalRequestsStore);

  readonly toSchedule = signal<AdminRemovalRequest | null>(null);
  readonly notice = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  protected instagramUrl(handle: string): string {
    return `https://instagram.com/${handle}`;
  }

  schedule(request: AdminRemovalRequest): void {
    this.notice.set(null);
    this.error.set(null);
    this.toSchedule.set(request);
  }

  scheduled(appointment: AdminAppointment): void {
    this.toSchedule.set(null);
    const name = appointment.client.name;
    const when = this.studioDate.transform(appointment.scheduled_at);
    this.notice.set($localize`:@@removals.booked:Booked for ${name}:name:: ${when}:when:. It is already in the calendar.`);
    this.store.refresh();
  }

  async dismiss(request: AdminRemovalRequest): Promise<void> {
    this.notice.set(null);
    this.error.set(null);
    const confirmed = await this.confirmDialog.ask({
      message: $localize`:@@removals.dismissQuestion:Remove ${request.client.name}:name:'s request from the list? Nothing is booked and no email is sent.`,
      confirmLabel: $localize`:@@removals.dismiss:Remove from the list`,
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.api.dismissRemovalRequest(request.id).subscribe({
      next: () => this.store.refresh(),
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.store.refresh();
      },
    });
  }
}
