import {
  afterRenderEffect,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  Injectable,
  signal,
  viewChild,
} from '@angular/core';

export interface ConfirmOptions {
  message: string;
  title?: string;
  /** Lines shown under the message, e.g. the appointments that overlap. */
  details?: string[];
  confirmLabel?: string;
  /** Red button: for what cannot be undone (delete, no-show). */
  danger?: boolean;
}

interface OpenConfirm extends ConfirmOptions {
  answer: (yes: boolean) => void;
}

/**
 * Asks a yes/no question in a window inside the site, instead of the browser's confirm().
 *   if (!(await this.confirm.ask({ message: 'Delete?', danger: true }))) return;
 * The window itself (<app-confirm-dialog />) sits once in app.html.
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly open = signal<OpenConfirm | null>(null);

  ask(options: ConfirmOptions): Promise<boolean> {
    // A question still open is answered "no" before the new one takes its place.
    this.open()?.answer(false);
    return new Promise((resolve) => {
      this.open.set({
        ...options,
        answer: (yes) => {
          this.open.set(null);
          resolve(yes);
        },
      });
    });
  }
}

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  protected readonly service = inject(ConfirmService);
  private readonly confirmButton = viewChild<ElementRef<HTMLButtonElement>>('confirmButton');

  constructor() {
    // The window takes the keyboard focus: Enter confirms, Escape cancels.
    afterRenderEffect(() => {
      if (this.service.open()) {
        this.confirmButton()?.nativeElement.focus();
      }
    });

    // Escape cancels the question only: caught first (capture), so the drawer or panel
    // underneath, which also closes on Escape, does not close with it.
    const document = inject(DOCUMENT);
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && this.service.open()) {
        event.stopPropagation();
        this.cancel();
      }
    };
    document.addEventListener('keydown', onKeydown, true);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('keydown', onKeydown, true));
  }

  cancel(): void {
    this.service.open()?.answer(false);
  }

  confirm(): void {
    this.service.open()?.answer(true);
  }
}
