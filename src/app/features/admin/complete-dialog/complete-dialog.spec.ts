import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';

import { AdminAppointment, FinalPriceEstimate } from '../../../core/api/types';
import { AdminApiService } from '../admin-api.service';
import { CompleteDialog } from './complete-dialog';

const APPOINTMENT = {
  id: 1,
  scheduled_at: '2026-12-27T10:00:00+00:00',
  status: 'Confirmed',
  service: 'Maintenance',
  nail_size: 'L',
  nail_art_level: 'Level 2',
  broken_nails: 0,
  extra_charms: 0,
  has_other_professional_nails: false,
  estimated_price: '48.00',
  final_price: null,
  duration_minutes: 150,
  client: { id: 1, name: 'Ana', last_name: 'Silva', is_active: true, approved: true },
} as unknown as AdminAppointment;

describe('CompleteDialog', () => {
  const api = { estimate: vi.fn(), complete: vi.fn() };
  let fixture: ComponentFixture<CompleteDialog>;
  let dialog: CompleteDialog;

  beforeEach(() => {
    vi.useFakeTimers();
    api.estimate.mockReset().mockReturnValue(of({ service: 'Maintenance', price: '50.00' }));
    api.complete.mockReset().mockReturnValue(of(APPOINTMENT));
    TestBed.configureTestingModule({ providers: [{ provide: AdminApiService, useValue: api }] });
    fixture = TestBed.createComponent(CompleteDialog);
    fixture.componentRef.setInput('appointment', APPOINTMENT);
    fixture.detectChanges();
    dialog = fixture.componentInstance;
    dialog.duration.set(195);
  });

  afterEach(() => vi.useRealTimers());

  function addCharms(count: number): void {
    dialog.extraCharms.set(count);
    dialog.detailsChanged();
  }

  it('updates the price when the charms change, and saves both', () => {
    addCharms(4);
    vi.advanceTimersByTime(300);
    expect(dialog.finalPrice()).toBe('50.00');

    dialog.complete();
    expect(api.complete).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ extra_charms: 4, final_price: '50.00', nail_art_level: 'Level 2' }),
    );
  });

  it('cannot be completed while the new price is on its way', () => {
    addCharms(4);
    expect(dialog.calculating()).toBe(true);
    vi.advanceTimersByTime(300);
    expect(dialog.calculating()).toBe(false);
  });

  it('keeps a price she typed, and warns that the details changed after it', () => {
    dialog.typePrice('45');
    addCharms(4);
    vi.advanceTimersByTime(300);
    expect(api.estimate).not.toHaveBeenCalled();
    expect(dialog.finalPrice()).toBe('45');
    expect(dialog.priceOutdated()).toBe(true);

    dialog.recalculate();
    vi.advanceTimersByTime(300);
    expect(dialog.finalPrice()).toBe('50.00');
    expect(dialog.priceOutdated()).toBe(false);
  });

  it('does not replace a price typed while the calculation was on its way', () => {
    const answer = new Subject<FinalPriceEstimate>();
    api.estimate.mockReturnValue(answer);
    addCharms(4);
    vi.advanceTimersByTime(300);
    dialog.typePrice('45');
    answer.next({ service: 'Maintenance', price: '50.00' });
    expect(dialog.finalPrice()).toBe('45');
    expect(dialog.calculating()).toBe(false);
  });
});
