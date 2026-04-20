import { Component, inject } from '@angular/core';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    @if (loadingService.loading()) {
      <div class="loader-overlay">
        <div class="loader-spinner"></div>
      </div>
    }
  `
})
export class LoaderComponent {
  readonly loadingService = inject(LoadingService);
}
