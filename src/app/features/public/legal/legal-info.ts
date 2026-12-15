import { Component, inject, input, LOCALE_ID } from '@angular/core';

/**
 * Filled in when the site is built (angular.json "define", empty there). The real values live only in the
 * server's deploy/.env and reach the build through the Dockerfile: this repository is public.
 */
declare const LEGAL_CONTROLLER_NAME: string;
declare const LEGAL_NIF: string;

/**
 * Who is responsible for the site and its data, in one place: the privacy policy, the terms and the
 * footer all read it. A field left empty ('') is simply not shown.
 *
 * The legal pages are written in both languages inside their templates (not in the .xlf files):
 * they are long texts, revised as a whole, and a lawyer reads them more easily that way.
 */
export const LEGAL = {
  /** The studio's name, as clients know it. */
  brand: 'Nails by Scooby',
  /** The person (or company) legally responsible: needed by the GDPR (art. 13) and by DL 7/2004. */
  controllerName: LEGAL_CONTROLLER_NAME,
  /** Tax number (NIF): asked by DL 7/2004 for anyone selling services online. */
  nif: LEGAL_NIF,
  address: 'Rua de Passos Manuel 228, 3.º esq., Porto, Portugal',
  email: 'nailsbyscooby.pt@gmail.com',
  instagram: 'nailsbyscooby',
  /** Where the server is: OVHcloud in Canada, a country with an EU adequacy decision (Decision 2002/2/EC). */
  hostingPt: 'OVHcloud, no Canadá (alojamento do servidor e das cópias de segurança)',
  hostingEn: 'OVHcloud, in Canada (hosting of the server and of the backups)',
  /** The date of the last change to these texts (shown at the top of each page). */
  updatedAt: '2026-12-12',
  /** Mandatory link in Portugal (DL 156/2005, as changed by DL 74/2017). */
  complaintsBook: 'https://www.livroreclamacoes.pt',
  /** Alternative dispute resolution for Porto (Lei 144/2015): consumers must be told about one. */
  disputeEntity: 'CICAP – Centro de Informação de Consumo e Arbitragem do Porto',
  disputeEntityUrl: 'https://www.cicap.pt',
  /** The Portuguese data protection authority. */
  authorityUrl: 'https://www.cnpd.pt',
} as const;

/** The white card the legal pages sit in (on the studio's texture), with the title and the date. */
@Component({
  selector: 'app-legal-layout',
  template: `
    <div class="px-4 py-8">
      <article class="legal mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 text-sm leading-relaxed text-gray-700 shadow-sm">
        <h2 class="text-2xl font-semibold text-gray-900">{{ title() }}</h2>
        <p class="mt-1 text-xs text-gray-500">{{ pt ? 'Última atualização' : 'Last updated' }}: {{ updated }}</p>
        <ng-content />
      </article>
    </div>
  `,
  styles: `
    :host ::ng-deep .legal h3 { margin-top: 1.5rem; font-weight: 600; color: var(--color-gray-900); }
    :host ::ng-deep .legal p { margin-top: 0.5rem; }
    :host ::ng-deep .legal ul { margin-top: 0.5rem; list-style: disc; padding-left: 1.25rem; }
    :host ::ng-deep .legal li { margin-top: 0.25rem; }
    :host ::ng-deep .legal a { font-weight: 500; text-decoration: underline; }
    :host ::ng-deep .legal table { margin-top: 0.75rem; width: 100%; font-size: 0.75rem; }
    :host ::ng-deep .legal th { text-align: left; border-bottom: 1px solid var(--color-gray-200); padding: 0.375rem 0.5rem 0.375rem 0; }
    :host ::ng-deep .legal td { vertical-align: top; border-bottom: 1px solid var(--color-gray-100); padding: 0.375rem 0.5rem 0.375rem 0; }
  `,
})
export class LegalLayout {
  readonly title = input.required<string>();
  protected readonly pt = inject(LOCALE_ID).startsWith('pt');
  protected readonly updated = new Intl.DateTimeFormat(inject(LOCALE_ID), { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${LEGAL.updatedAt}T12:00:00Z`),
  );
}
