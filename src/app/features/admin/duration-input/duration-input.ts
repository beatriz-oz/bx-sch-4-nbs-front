import { Component, model, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

/**
 * How long something took: hours and minutes, both typed (any minute, e.g. 2 h 37 min).
 * The value is the total in minutes, or null while a box is empty or out of range.
 *   <app-duration-input [(minutes)]="duration" />
 */
@Component({
  selector: 'app-duration-input',
  imports: [FormsModule],
  template: `
    <div class="flex items-center gap-2">
      <input type="number" min="0" max="10" inputmode="numeric" [ngModel]="hours()" (ngModelChange)="setHours($event)"
        aria-label="Hours" i18n-aria-label="@@complete.durationHours" placeholder="0"
        class="w-20 rounded-lg border border-gray-300 px-3 py-2 text-right" />
      <span>h</span>
      <input type="number" min="0" max="59" inputmode="numeric" [ngModel]="mins()" (ngModelChange)="setMinutes($event)"
        aria-label="Minutes" i18n-aria-label="@@complete.durationMinutes" placeholder="00"
        class="w-20 rounded-lg border border-gray-300 px-3 py-2 text-right" />
      <span>min</span>
    </div>
  `,
})
export class DurationInput implements OnInit {
  readonly minutes = model<number | null>(null);

  readonly hours = signal<number | null>(null);
  readonly mins = signal<number | null>(null);

  ngOnInit(): void {
    // Starts from the value given (empty when there is none).
    const total = this.minutes();
    if (total !== null) {
      this.hours.set(Math.floor(total / 60));
      this.mins.set(total % 60);
    }
  }

  setHours(value: number | null): void {
    this.hours.set(value);
    this.emit();
  }

  setMinutes(value: number | null): void {
    this.mins.set(value);
    this.emit();
  }

  private emit(): void {
    const hours = this.hours();
    const minutes = this.mins();
    // Both empty: nothing filled in yet. One empty counts as 0 (e.g. only "45" in the minutes).
    // Only whole numbers in range: 0–10 hours and 0–59 minutes.
    const valid = (value: number | null, max: number) =>
      value === null || (Number.isInteger(Number(value)) && value >= 0 && value <= max);
    if ((hours === null && minutes === null) || !valid(hours, 10) || !valid(minutes, 59)) {
      this.minutes.set(null);
      return;
    }
    this.minutes.set(Number(hours ?? 0) * 60 + Number(minutes ?? 0));
  }
}
