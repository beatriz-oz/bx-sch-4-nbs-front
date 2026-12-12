import { Component, inject, LOCALE_ID } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';

import { AuthService } from './core/auth/auth.service';
import { rememberLanguage, SiteLanguage } from './core/language';
import { ConfirmDialog } from './shared/confirm-dialog';
import { LanguageChooser } from './shared/language-chooser';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LanguageChooser, ConfirmDialog],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /**
   * The language is chosen when building: each one is its own copy of the site, under
   * /pt-PT/ and /en/. Switching opens the same page in the other copy (a full page load).
   */
  protected readonly isPortuguese = inject(LOCALE_ID).startsWith('pt');

  /** For the © in the footer. */
  protected readonly year = new Date().getFullYear();

  /**
   * Pages marked with data.texture in the routes (login, first appointment, create password, prices, policies):
   * the texture fills the page background and the header stays plain white...
   */
  protected readonly texturedPage = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.currentRouteData()['texture'] === true),
    ),
    { initialValue: false },
  );

  /** ...unless data.headerTexture asks for it in the header too (prices, policies: the client's menu). */
  protected readonly headerTexture = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.currentRouteData()['texture'] !== true || this.currentRouteData()['headerTexture'] === true),
    ),
    { initialValue: true },
  );

  /** The data of the page on screen: the deepest route (the outer ones are only wrappers). */
  private currentRouteData(): Record<string, unknown> {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route.data;
  }

  languageHref(language: SiteLanguage): string {
    return `/${language}${this.router.url}`;
  }

  /** Switching in the header also counts as a choice: "/" opens this language next time. */
  protected readonly rememberLanguage = rememberLanguage;

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
