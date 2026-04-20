import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <section class="empty-state">
      <h3>{{ title() }}</h3>
      <p>{{ description() }}</p>
    </section>
  `
})
export class EmptyStateComponent {
  readonly title = input('No hay datos disponibles');
  readonly description = input('Probá cambiando los filtros aplicados.');
}
