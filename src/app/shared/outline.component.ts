import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'outline',
    styleUrls: ['outline.component.scss'],
    templateUrl: 'outline.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class OutlineComponent {
  @Input() color: string;
}
