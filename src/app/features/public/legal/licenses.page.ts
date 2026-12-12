import { Component, inject, LOCALE_ID } from '@angular/core';

import { LEGAL, LegalLayout } from './legal-info';

interface Component3p {
  name: string;
  license: string;
  url: string;
}

/**
 * Licenses: the site itself is "all rights reserved"; the open-source parts it is built with keep their own
 * licenses, which ask for their notices to be shown. The full texts of the parts that reach the browser are in
 * licenses.txt (Angular writes it at build time; the Dockerfile serves it next to each language).
 * Check the list when a dependency is added (package.json, pyproject.toml).
 */
@Component({
  selector: 'app-licenses-page',
  imports: [LegalLayout],
  template: `
    <app-legal-layout [title]="pt ? 'Licenças' : 'Licenses'">
      <h3>{{ legal.brand }}</h3>
      <p>
        © {{ year }} {{ legal.brand }}.
        @if (pt) {
          Todos os direitos reservados. O código, o design, os textos, as fotografias e o logótipo deste site não podem ser
          copiados, modificados nem distribuídos sem autorização escrita. O facto de o código estar visível publicamente não
          concede nenhuma licença.
        } @else {
          All rights reserved. The code, design, texts, photos and logo of this site may not be copied, modified or distributed
          without written permission. The code being publicly visible grants no license.
        }
      </p>

      <h3>{{ pt ? 'Componentes de código aberto' : 'Open-source components' }}</h3>
      <p>
        @if (pt) {
          O site usa estas bibliotecas de código aberto, cada uma com a sua licença:
        } @else {
          The site uses these open-source libraries, each under its own license:
        }
      </p>

      <p class="font-medium text-gray-900">{{ pt ? 'No site (browser)' : 'In the site (browser)' }}</p>
      <table>
        <tbody>
          @for (item of browser; track item.name) {
            <tr><td><a [href]="item.url" target="_blank" rel="noopener noreferrer">{{ item.name }}</a></td><td>{{ item.license }}</td></tr>
          }
        </tbody>
      </table>
      <p>
        <a href="licenses.txt" target="_blank">{{ pt ? 'Textos completos das licenças' : 'Full license texts' }}</a>
      </p>

      <p class="mt-4 font-medium text-gray-900">{{ pt ? 'No servidor' : 'On the server' }}</p>
      <table>
        <tbody>
          @for (item of server; track item.name) {
            <tr><td><a [href]="item.url" target="_blank" rel="noopener noreferrer">{{ item.name }}</a></td><td>{{ item.license }}</td></tr>
          }
        </tbody>
      </table>
    </app-legal-layout>
  `,
})
export class LicensesPage {
  protected readonly legal = LEGAL;
  protected readonly pt = inject(LOCALE_ID).startsWith('pt');
  protected readonly year = new Date().getFullYear();

  protected readonly browser: Component3p[] = [
    { name: 'Angular', license: 'MIT', url: 'https://github.com/angular/angular/blob/main/LICENSE' },
    { name: 'RxJS', license: 'Apache-2.0', url: 'https://github.com/ReactiveX/rxjs/blob/master/LICENSE.txt' },
    { name: 'tslib', license: '0BSD', url: 'https://github.com/microsoft/tslib/blob/main/LICENSE.txt' },
    { name: 'Tailwind CSS', license: 'MIT', url: 'https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE' },
  ];

  protected readonly server: Component3p[] = [
    { name: 'FastAPI', license: 'MIT', url: 'https://github.com/fastapi/fastapi/blob/master/LICENSE' },
    { name: 'Starlette', license: 'BSD-3-Clause', url: 'https://github.com/encode/starlette/blob/master/LICENSE.md' },
    { name: 'Uvicorn', license: 'BSD-3-Clause', url: 'https://github.com/encode/uvicorn/blob/master/LICENSE.md' },
    { name: 'Pydantic', license: 'MIT', url: 'https://github.com/pydantic/pydantic/blob/main/LICENSE' },
    { name: 'SQLModel', license: 'MIT', url: 'https://github.com/fastapi/sqlmodel/blob/main/LICENSE' },
    { name: 'SQLAlchemy', license: 'MIT', url: 'https://github.com/sqlalchemy/sqlalchemy/blob/main/LICENSE' },
    { name: 'Alembic', license: 'MIT', url: 'https://github.com/sqlalchemy/alembic/blob/main/LICENSE' },
    { name: 'PyMySQL', license: 'MIT', url: 'https://github.com/PyMySQL/PyMySQL/blob/main/LICENSE' },
    { name: 'cryptography', license: 'Apache-2.0 OR BSD-3-Clause', url: 'https://github.com/pyca/cryptography/blob/main/LICENSE' },
    { name: 'PyJWT', license: 'MIT', url: 'https://github.com/jpadilla/pyjwt/blob/master/LICENSE' },
    { name: 'pwdlib', license: 'MIT', url: 'https://github.com/frankie567/pwdlib/blob/main/LICENSE' },
    { name: 'argon2-cffi', license: 'MIT', url: 'https://github.com/hynek/argon2-cffi/blob/main/LICENSE' },
    { name: 'phonenumbers', license: 'Apache-2.0', url: 'https://github.com/daviddrysdale/python-phonenumbers/blob/dev/LICENSE' },
    { name: 'email-validator', license: 'Unlicense', url: 'https://github.com/JoshData/python-email-validator/blob/main/LICENSE' },
    { name: 'openpyxl', license: 'MIT', url: 'https://foss.heptapod.net/openpyxl/openpyxl/-/blob/branch/default/LICENCE.rst' },
    { name: 'pydantic-settings', license: 'MIT', url: 'https://github.com/pydantic/pydantic-settings/blob/main/LICENSE' },
    { name: 'tzdata', license: 'Apache-2.0', url: 'https://github.com/python/tzdata/blob/master/LICENSE' },
    { name: 'Caddy', license: 'Apache-2.0', url: 'https://github.com/caddyserver/caddy/blob/master/LICENSE' },
    { name: 'MySQL Community Server', license: 'GPL-2.0', url: 'https://www.mysql.com/about/legal/licensing/oem/' },
  ];
}
