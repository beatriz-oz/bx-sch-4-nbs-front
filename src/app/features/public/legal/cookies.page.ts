import { Component, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LEGAL, LegalLayout } from './legal-info';

/**
 * Cookie policy (ePrivacy Directive, art. 5(3); Lei 41/2004 in Portugal). The site only stores what it
 * strictly needs (the language and the login), so no consent banner is required: this page only informs.
 * If analytics, ads or embedded videos are ever added, they need consent BEFORE they load.
 */
@Component({
  selector: 'app-cookies-page',
  imports: [LegalLayout, RouterLink],
  template: `
    @if (pt) {
      <app-legal-layout title="Política de cookies">
        <p>
          Os cookies e o armazenamento local são pequenos ficheiros que um site guarda no seu browser. O site {{ legal.brand }}
          só usa os que são <strong>estritamente necessários</strong> para funcionar. Por isso, a lei não exige o seu
          consentimento prévio e não mostramos um aviso para aceitar cookies.
        </p>
        <p><strong>Não usamos</strong> cookies de estatísticas, de publicidade, de redes sociais nem de terceiros.</p>

        <h3>O que guardamos no seu browser</h3>
        <table>
          <thead><tr><th>Nome</th><th>Tipo</th><th>Para quê</th><th>Duração</th></tr></thead>
          <tbody>
            <tr><td><code>nbs_lang</code></td><td>Cookie</td><td>Lembrar a língua que escolheu (português ou inglês).</td><td>1 ano</td></tr>
            <tr><td><code>nbs_token</code></td><td>Armazenamento local</td><td>Manter a sessão iniciada depois de entrar na sua conta.</td><td>Até sair da conta (a sessão expira em 24 horas)</td></tr>
          </tbody>
        </table>

        <h3>Links para outros sites</h3>
        <p>
          O ícone do Instagram é apenas um link: nada do Instagram é carregado no nosso site. Se o abrir, aplica-se a política de
          cookies da Meta. O mesmo para o link do Livro de Reclamações.
        </p>

        <h3>Como apagar</h3>
        <p>
          Pode apagar estes dados nas definições do seu browser, em qualquer momento. Se o fizer, o site volta a perguntar a língua
          e terá de entrar de novo na sua conta.
        </p>
        <p>Para saber mais sobre os seus dados, veja a <a routerLink="/privacy">política de privacidade</a>.</p>
      </app-legal-layout>
    } @else {
      <app-legal-layout title="Cookie policy">
        <p>
          Cookies and local storage are small files a website keeps in your browser. The {{ legal.brand }} website only uses
          the ones that are <strong>strictly necessary</strong> for it to work. That is why the law does not require your
          prior consent, and we show no banner to accept cookies.
        </p>
        <p>We <strong>do not use</strong> analytics, advertising, social media or third-party cookies.</p>

        <h3>What we keep in your browser</h3>
        <table>
          <thead><tr><th>Name</th><th>Type</th><th>What for</th><th>Duration</th></tr></thead>
          <tbody>
            <tr><td><code>nbs_lang</code></td><td>Cookie</td><td>Remember the language you chose (Portuguese or English).</td><td>1 year</td></tr>
            <tr><td><code>nbs_token</code></td><td>Local storage</td><td>Keep you logged in after you sign in to your account.</td><td>Until you log out (the session expires after 24 hours)</td></tr>
          </tbody>
        </table>

        <h3>Links to other sites</h3>
        <p>
          The Instagram icon is only a link: nothing from Instagram loads on our site. If you open it, Meta's cookie policy applies.
          The same goes for the Complaints Book link.
        </p>

        <h3>How to delete them</h3>
        <p>
          You can delete this data in your browser's settings at any time. If you do, the site asks for your language again and you
          will need to log in again.
        </p>
        <p>To learn more about your data, see the <a routerLink="/privacy">privacy policy</a>.</p>
      </app-legal-layout>
    }
  `,
})
export class CookiesPage {
  protected readonly legal = LEGAL;
  protected readonly pt = inject(LOCALE_ID).startsWith('pt');
}
