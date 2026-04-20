import { Component, EventEmitter, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-video-filters',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="filters-panel">
      <div class="field">
        <span>Buscar por título</span>
        <input [(ngModel)]="searchTerm" type="text" placeholder="Angular, Spring, Producto...">
      </div>

      <div class="field">
        <span>Categoría</span>
        <select [(ngModel)]="selectedCategory">
          <option value="">Todas las categorías</option>
          <option value="Backend">Backend</option>
          <option value="Frontend">Frontend</option>
          <option value="Product">Product</option>
          <option value="DevOps">DevOps</option>
        </select>
      </div>

      <div class="filters-actions">
        <button class="btn btn-primary" type="button" (click)="applyFilters()">Aplicar</button>
        <button class="btn btn-secondary" type="button" (click)="reset()">Limpiar</button>
      </div>
    </section>
  `
})
export class VideoFiltersComponent {
  @Output() readonly filtersChanged = new EventEmitter<{ searchTerm: string; category: string }>();

  searchTerm = '';
  selectedCategory = '';
  readonly currentSearch = signal('');

  applyFilters(): void {
    this.currentSearch.set(this.searchTerm);
    this.filtersChanged.emit({
      searchTerm: this.searchTerm.trim(),
      category: this.selectedCategory
    });
  }

  reset(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.applyFilters();
  }
}
