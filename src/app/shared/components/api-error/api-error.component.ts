import { Component, input } from '@angular/core';

@Component({
  selector: 'app-api-error',
  standalone: true,
  template: `
    @if (message()) {
      <div class="api-error">
        <strong>La operación falló.</strong>
        <span>{{ message() }}</span>
      </div>
    }
  `
})
export class ApiErrorComponent {
  readonly message = input('');
}
