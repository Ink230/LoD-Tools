import { TestBed } from '@angular/core/testing';
import { ClipboardService } from 'ngx-clipboard';
import { IrongoonComponent } from '../components/irongoon/irongoon.component';
import { IrongoonService } from './irongoon.service';

describe('Irongoon profile targets', () => {
  const copy = vi.fn();
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: ClipboardService, useValue: { copyFromContent: copy } }] });
  });

  it('exports only supported settings and preserves shared edits', () => {
    const builder = TestBed.inject(IrongoonService);
    const values = () => Object.fromEntries(builder.getConfigList().filter(row => !row.name.startsWith('#')).map(row => [row.name.slice(0, -1), row.value]));
    expect(Object.keys(values())).toHaveLength(82);
    expect(values()).toMatchObject({ enemyFormation: 'STOCK', battleCommandChangeCharacter: 10, additionCounterShieldColour: 'STOCK' });
    expect(values()).not.toHaveProperty('battleCharacterSwapping');
    builder.setTarget('future');
    expect(Object.keys(values())).toHaveLength(155);
    expect(values()).toMatchObject({ battleCharacterSwapping: 'STOCK', battleCommandChangeCharacter: 10, additionCounterShieldColour: 'STOCK', enemyFormation: 'STOCK' });
    const guard = builder.optionCategories.flatMap(c => c.columns).flatMap(c => c.settings).flatMap(s => s.options).find(o => o.descriptor === 'battleCommandGuard');
    guard.value = 75;
    builder.setTarget('rb3');
    expect(Object.keys(values())).toHaveLength(74);
    expect(values()).toMatchObject({ battleCommands: 'STOCK', battleCommandGuard: 75, partyRecruitment: 'STOCK', additionGuideColour: 'STOCK' });
    expect(values()).not.toHaveProperty('battleCharacterSwapping');
    expect(values()).not.toHaveProperty('dragoonSpellUnlocks');
    builder.randomizeOptionCategories();
    expect(Number(values()['battleCommandGuard'])).toBeLessThanOrEqual(100);
    builder.resetOptionCategories();
    expect(values()['battleCommandGuard']).toBe(20);
    builder.setTarget('future');
    expect(values()['battleCharacterSwapping']).toBe('STOCK');
    expect(Object.values(values())).not.toContain(undefined);
  });

  it('updates the command checklist and clipboard when changing target', async () => {
    const fixture = TestBed.createComponent(IrongoonComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    root.querySelectorAll<HTMLElement>('.tab')[5].click();
    fixture.detectChanges();
    const checkbox = root.querySelector<HTMLInputElement>('[aria-label="Include Guard"]');
    expect(checkbox.checked).toBe(true);
    checkbox.click();
    fixture.detectChanges();
    const target = root.querySelector<HTMLSelectElement>('.builder-toolbar select');
    target.value = 'rb3';
    target.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(root.textContent).not.toContain('Voluntary Swaps');
    root.querySelector<HTMLElement>('.copyButton').click();
    const yaml = copy.mock.lastCall[0];
    expect(yaml).toContain('battleCommandGuard: 0');
    expect(yaml).not.toContain('battleCommandChangeCharacter');
    expect(yaml).not.toContain('undefined');
    checkbox.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(root.querySelector<HTMLInputElement>('#battleCommandGuard').value).toBe('20');
  });
});
