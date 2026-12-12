import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, LOCALE_ID, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { apiErrorMessage } from '../../../core/api/errors';
import { YearReport } from '../../../core/api/types';
import { studioToday } from '../../../core/dates';
import { EXPENSE_CATEGORY_LABELS, SERVICE_LABELS, TRADE_ITEM_LABELS } from '../../../shared/labels';
import { AdminApiService } from '../admin-api.service';
import { MonthBars } from './month-bars';
import { formatDuration } from './report-format';

/** How much the studio worked, earned and spent, month by month. */
@Component({
  selector: 'app-reports-page',
  imports: [CurrencyPipe, MonthBars, RouterLink],
  templateUrl: './reports.page.html',
})
export class ReportsPage {
  private readonly api = inject(AdminApiService);
  private readonly locale = inject(LOCALE_ID);

  protected readonly serviceLabels = SERVICE_LABELS;
  protected readonly categoryLabels = EXPENSE_CATEGORY_LABELS;
  protected readonly tradeItemLabels = TRADE_ITEM_LABELS;
  protected readonly formatDuration = formatDuration;
  protected readonly currentYear = Number(studioToday().slice(0, 4));

  // The two selectors: the page opens on this month, and every card follows what is chosen.
  readonly year = signal(this.currentYear);
  readonly month = signal(Number(studioToday().slice(5, 7)));
  /** From the first year with data (the API starts in 2026) to next year, to look at what is booked ahead. */
  readonly years = Array.from({ length: this.currentYear + 2 - 2026 }, (_, index) => 2026 + index);
  readonly report = signal<YearReport | null>(null);
  readonly error = signal<string | null>(null);

  /** The chart shown in the carousel: 0 income, 1 hours, 2 clients. */
  readonly chart = signal(0);
  readonly chartCount = 3;

  // --- export to a spreadsheet ---
  readonly exportOpen = signal(false);
  readonly exportStart = signal('');
  readonly exportEnd = signal('');
  /** Each month of the period in its own sheet of the file. */
  readonly exportByMonth = signal(false);
  readonly exporting = signal(false);
  readonly exportError = signal<string | null>(null);

  /** "Jan", "Feb"… in the site's language. */
  readonly monthLabels = Array.from({ length: 12 }, (_, index) =>
    new Intl.DateTimeFormat(this.locale, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, index, 15))),
  );
  readonly monthNames = Array.from({ length: 12 }, (_, index) =>
    new Intl.DateTimeFormat(this.locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, index, 15))),
  );

  /** "November" / "Novembro": the month's name with a capital, for the middle of a sentence. */
  monthTitle(month: number): string {
    const name = this.monthNames[month - 1];
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  readonly selected = computed(() => this.report()?.months[this.month() - 1] ?? null);
  readonly revenues = computed(() => (this.report()?.months ?? []).map((m) => Number(m.total_revenue)));
  readonly hours = computed(() => (this.report()?.months ?? []).map((m) => m.worked_minutes / 60));
  /** Clients served each month (completed paid appointments, a client who came twice counts once). */
  readonly clients = computed(() => (this.report()?.months ?? []).map((m) => m.clients));

  // Per hour, clients, days and the averages all come computed from the API (the year's totals too):
  // a client who came in two months is still one client in the year, so the months cannot just be added up here.

  // Axis and tooltip formats for the two charts.
  readonly euros = (value: number): string =>
    new Intl.NumberFormat(this.locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
  readonly hoursLabel = (value: number): string => `${Math.round(value * 10) / 10}h`;
  /** Whole clients only: a "0.5" line of the axis stays without a label (rounding it would write "1" twice). */
  readonly clientsLabel = (value: number): string => (Number.isInteger(value) ? String(value) : '');

  /** Next or previous chart; it goes round (after the last comes the first). */
  moveChart(direction: -1 | 1): void {
    this.chart.update((index) => (index + direction + this.chartCount) % this.chartCount);
  }

  constructor() {
    this.load();
  }

  /** Opens the export box with the month being looked at; the dates can then be changed. */
  openExport(): void {
    const month = String(this.month()).padStart(2, '0');
    const lastDay = new Date(Date.UTC(this.year(), this.month(), 0)).getUTCDate();
    this.exportStart.set(`${this.year()}-${month}-01`);
    this.exportEnd.set(`${this.year()}-${month}-${String(lastDay).padStart(2, '0')}`);
    this.exportError.set(null);
    this.exportOpen.set(true);
  }

  downloadExport(): void {
    const start = this.exportStart();
    const end = this.exportEnd();
    if (!start || !end || end < start) {
      this.exportError.set($localize`:@@export.error.dates:Choose a start date and an end date after it.`);
      return;
    }
    const language = this.locale.startsWith('pt') ? 'pt' : 'en';
    this.exporting.set(true);
    this.exportError.set(null);
    this.api.exportAppointments(start, end, language, this.exportByMonth()).subscribe({
      next: (file) => {
        this.exporting.set(false);
        // The file arrives through HttpClient (with the login token), so the browser
        // is asked to save it from memory: a temporary link to the Blob, clicked once.
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = `${language === 'pt' ? 'marcacoes' : 'appointments'}_${start}_${end}.xlsx`;
        link.click();
        URL.revokeObjectURL(link.href);
        this.exportOpen.set(false);
      },
      error: () => {
        this.exporting.set(false);
        // The error body is a Blob too; the only expected one is a period over 2 years.
        this.exportError.set($localize`:@@export.error.failed:The file could not be created. Choose a period of up to 2 years.`);
      },
    });
  }

  /** A month tapped in a chart or in the table: its card comes into view (only scrolls if it is out of sight). */
  showMonth(month: number): void {
    this.month.set(month);
    setTimeout(() => document.getElementById('month-detail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  }

  /** Another year: the same month stays chosen (December 2026 → December 2027). */
  setYear(year: number): void {
    this.year.set(year);
    this.load();
  }

  load(): void {
    this.error.set(null);
    this.api.yearReport(this.year()).subscribe({
      next: (report) => this.report.set(report),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
}
