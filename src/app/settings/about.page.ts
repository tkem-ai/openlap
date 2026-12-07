import { Component, ChangeDetectionStrategy } from '@angular/core';

import { AppService } from '../services/app.service';

@Component({
    templateUrl: 'about.page.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AboutPage {

  version: Promise<string>;

  constructor(app: AppService) {
    this.version = app.getVersion();
  }
}
