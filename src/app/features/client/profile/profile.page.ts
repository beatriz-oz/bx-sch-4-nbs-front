import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { apiErrorMessage } from '../../../core/api/errors';
import { AuthService } from '../../../core/auth/auth.service';
import { ChangeEmailForm } from '../../../shared/change-email-form';
import { ChangeNameForm } from '../../../shared/change-name-form';
import { ChangePasswordForm } from '../../../shared/change-password-form';
import { ChangePhoneForm } from '../../../shared/change-phone-form';
import { ConfirmService } from '../../../shared/confirm-dialog';

/** Her details (name, password, email, phone) and the one preference she controls: the "agenda is open" emails. */
@Component({
  selector: 'app-profile-page',
  imports: [RouterLink, ChangeNameForm, ChangePasswordForm, ChangeEmailForm, ChangePhoneForm],
  templateUrl: './profile.page.html',
})
export class ProfilePage {
  protected readonly auth = inject(AuthService);
  private readonly confirmDialog = inject(ConfirmService);
  private readonly router = inject(Router);

  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly deleteError = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly notice = signal<string | null>(null);

  toggleAgendaEmails(): void {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    const wanted = !user.wants_agenda_emails;
    this.saving.set(true);
    this.error.set(null);
    this.notice.set(null);
    this.auth.updateProfile({ wants_agenda_emails: wanted }).subscribe({
      next: () => {
        this.saving.set(false);
        this.notice.set(
          wanted
            ? $localize`:@@profile.agendaOn:Done: we will email you when a new month opens.`
            : $localize`:@@profile.agendaOff:Done: you will no longer get the "agenda is open" emails.`,
        );
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  /** GDPR right to erasure: asked twice (the dialog says what goes and what stays), then she is logged out. */
  async deleteAccount(): Promise<void> {
    const confirmed = await this.confirmDialog.ask({
      title: $localize`:@@profile.delete.title:Delete your account?`,
      message: $localize`:@@profile.delete.question:Your name, email, phone, Instagram, password and notes are deleted at once, and you are logged out. This cannot be undone.`,
      details: [
        $localize`:@@profile.delete.kept:Your past appointments stay in the studio's accounts (date, service, price), without your name, for 10 years as the tax law asks.`,
        $localize`:@@profile.delete.again:To book again later, ask the studio on Instagram to approve you again.`,
      ],
      confirmLabel: $localize`:@@profile.delete.confirm:Delete my account`,
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.deleting.set(true);
    this.deleteError.set(null);
    this.auth.deleteAccount().subscribe({
      next: () => void this.router.navigateByUrl('/login'),
      error: (error: unknown) => {
        this.deleting.set(false);
        // 409: an appointment is coming up (it has a deposit and a slot: it is cancelled first, under the policies).
        this.deleteError.set(
          error instanceof HttpErrorResponse && error.status === 409
            ? $localize`:@@profile.delete.upcoming:You have an appointment coming up. Cancel it first (in My appointments), then delete your account.`
            : apiErrorMessage(error),
        );
      },
    });
  }
}
