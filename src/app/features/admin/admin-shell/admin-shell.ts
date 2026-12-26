import { Component, HostListener, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, merge, tap, timer } from 'rxjs';

import { RemovalRequestsStore } from '../removals/removal-requests.store';

/** How often the number of removal requests is checked while the dashboard stays open. */
const REFRESH_MS = 60_000;

/**
 * The admin frame: the side menu and the page on the right. On phones the menu hides behind
 * a hamburger (top left) and opens as a drawer; choosing a page closes it.
 */
@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-shell.html',
  // Shared with the pages inside this frame.
  providers: [RemovalRequestsStore],
})
export class AdminShell {
  private readonly router = inject(Router);

  protected readonly removals = inject(RemovalRequestsStore);

  readonly menuOpen = signal(false);

  /** The page on screen, next to the hamburger: its route title without " · Nails by Scooby". */
  readonly currentTitle = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      tap(() => this.menuOpen.set(false)),
      map(() => this.pageTitle()),
    ),
    { initialValue: this.pageTitle() },
  );

  constructor() {
    // The number in the menu: now, on every page change and every minute (not while the tab is hidden).
    const pageChanges = this.router.events.pipe(filter((event) => event instanceof NavigationEnd));
    merge(timer(0, REFRESH_MS), pageChanges)
      .pipe(
        filter(() => !document.hidden),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.removals.refresh());
  }

  /** The title of the deepest route (the page itself), as the routes define it. */
  private pageTitle(): string {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return (route.title ?? '').split(' · ')[0];
  }

  @HostListener('document:keydown.escape')
  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
