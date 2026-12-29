import { Component, input, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NumericInputDirective } from 'src/app/directives/numeric-input.directive';
import { IrongoonOption } from 'src/app/models/irongoon.model';
import { IrongoonService } from 'src/app/services/irongoon.service';
import { IrongoonFormTooltipComponent } from '../irongoon-form-tooltip/irongoon-form-tooltip.component';

@Component({
  selector: 'app-irongoon-number',
  imports: [FormsModule, NumericInputDirective, IrongoonFormTooltipComponent],
  templateUrl: './irongoon-number.component.html',
  styleUrl: './irongoon-number.component.css',
})
export class IrongoonNumberComponent {
  private irongoonService = inject(IrongoonService);

  option = input<IrongoonOption>();
  isActiveTooltip = signal(false);

  onFocusHighlightText(inputElement: HTMLInputElement) {
    inputElement.select();
  }

  private lastChance = 25;

  toggleChance(checked: boolean) {
    const option = this.option();
    if (option.value > 0) this.lastChance = option.value;
    option.value = checked ? this.lastChance : 0;
    this.updateOption();
  }

  updateOption() {
    const option = this.option();
    if (option.maximum !== undefined) {
      option.value = Math.min(option.maximum, Math.max(0, Math.trunc(Number(option.value) || 0)));
      if (option.percentage && option.value > 0) this.lastChance = option.value;
    }
    this.irongoonService.sendOptionUpdate();
  }

  toggleTooltips() {
    return this.irongoonService.toggleTooltips();
  }
}
