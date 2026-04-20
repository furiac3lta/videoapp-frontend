import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './layout/components/navbar/navbar.component';
import { LoaderComponent } from './shared/components/loader/loader.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, LoaderComponent],
  template: `
    <app-loader></app-loader>
    <app-navbar></app-navbar>
    <main class="page-shell app-shell">
      <router-outlet></router-outlet>
    </main>
  `
})
export class AppComponent {}
