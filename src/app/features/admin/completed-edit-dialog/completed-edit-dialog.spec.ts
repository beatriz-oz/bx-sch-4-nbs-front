import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { AdminAppointment } from '../../../core/api/types';
import { AdminApiService } from '../admin-api.service';
import { CompletedEditDialog } from './completed-edit-dialog';

const APPOINTMENT = {
  id: 1,
  scheduled_at: '2026-12-27T10:00:00+00:00',
  status: 'Completed',
  service: 'Maintenance',
  nail_size: 'L',
  nail_art_level: 'Level 2',
  broken_nails: 0,
  extra_charms: 4,
  has_other_professional_nails: false,
  estimated_price: '48.00',
  final_price: '48.00',
  notes: null,
  completion_notes: null,
  trade_item: null,
  duration_minutes: 195,
  client: { id: 1, name: 'Ana', last_name: 'Silva' },
} as unknown as AdminAppointment;

describe('CompletedEditDialog', () => {
  const api = { estimate: vi.fn(), editCompleted: vi.fn() };
  let fixture: ComponentFixture<CompletedEditDialog>;

  function open(changes: Partial<AdminAppointment> = {}): CompletedEditDialog {
    api.estimate.mockReset().mockReturnValue(of({ service: 'Maintenance', price: '50.00' }));
    api.editCompleted.mockReset().mockReturnValue(of(APPOINTMENT));
    TestBed.configureTestingModule({ providers: [{ provide: AdminApiService, useValue: api }] });
    fixture = TestBed.createComponent(CompletedEditDialog);
    fixture.componentRef.setInput('appointment', { ...APPOINTMENT, ...changes });
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  const noteBoxes = () => fixture.nativeElement.querySelectorAll('textarea').length;

  it('shows the charms recorded and saves them', () => {
    const dialog = open();
    expect(dialog.extraCharms()).toBe(4);
    dialog.extraCharms.set(6);
    dialog.save();
    expect(api.editCompleted).toHaveBeenCalledWith(1, expect.objectContaining({ extra_charms: 6 }));
  });

  it('has one box for notes, and a second only when there are booking notes', () => {
    open();
    expect(noteBoxes()).toBe(1);
    TestBed.resetTestingModule();
    open({ notes: 'Allergic to latex' });
    expect(noteBoxes()).toBe(2);
  });

  it('only changes the recorded price when asked', () => {
    const dialog = open();
    expect(dialog.finalPrice()).toBe('48.00');
    dialog.recalculate();
    expect(dialog.finalPrice()).toBe('50.00');
  });
});
