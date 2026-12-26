import { computed, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, Subject, switchMap } from 'rxjs';

import { apiErrorMessage } from '../../../core/api/errors';
import { AdminRemovalRequest } from '../../../core/api/types';
import { AdminApiService } from '../admin-api.service';

/**
 * The removal requests waiting for a day and time, shared by the menu (the number) and the
 * Removals page (the list). The admin frame provides it and keeps it up to date.
 */
@Injectable()
export class RemovalRequestsStore {
  private readonly api = inject(AdminApiService);
  private readonly refreshes = new Subject<void>();

  /** Null until the first answer. */
  readonly requests = signal<AdminRemovalRequest[] | null>(null);
  readonly error = signal<string | null>(null);
  readonly count = computed(() => this.requests()?.length ?? 0);

  constructor() {
    // Only the latest answer counts: an older one could bring back a request already handled.
    this.refreshes
      .pipe(
        switchMap(() =>
          this.api.removalRequests().pipe(
            catchError((error: unknown) => {
              this.error.set(apiErrorMessage(error));
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((requests) => {
        this.error.set(null);
        this.requests.set(requests);
      });
  }

  refresh(): void {
    this.refreshes.next();
  }
}
