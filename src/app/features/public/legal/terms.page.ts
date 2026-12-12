import { Component, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LEGAL, LegalLayout } from './legal-info';

/**
 * Terms of use: what the site is, the account, how bookings work (the booking policies have the details),
 * intellectual property, and how to complain (Complaints Book and an ADR entity: mandatory in Portugal).
 */
@Component({
  selector: 'app-terms-page',
  imports: [LegalLayout, RouterLink],
  template: `
    @if (pt) {
      <app-legal-layout title="Termos de utilização">
        <h3>1. Quem somos</h3>
        <p>
          O site {{ legal.brand }} pertence a {{ legal.controllerName || legal.brand }}@if (legal.nif) {, NIF {{ legal.nif }}},
          com estúdio em {{ legal.address }}. Contacto: <a [href]="'mailto:' + legal.email">{{ legal.email }}</a> ou
          {{ '@' + legal.instagram }} no Instagram.
        </p>

        <h3>2. Para que serve o site</h3>
        <p>Para ver os preços e as políticas do estúdio e, para clientes autorizadas, marcar, alterar e cancelar serviços de manicure.</p>

        <h3>3. A sua conta</h3>
        <ul>
          <li>Só pode criar conta quem o estúdio autorizou, através do Instagram.</li>
          <li>Os dados que indicar devem ser verdadeiros e estar atualizados (pode corrigi-los no seu perfil).</li>
          <li>A palavra-passe é pessoal: não a partilhe. Se suspeitar que alguém a conhece, mude-a no perfil.</li>
          <li>Pode apagar a sua conta a qualquer momento, no perfil.</li>
        </ul>

        <h3>4. Marcações, preços e sinal</h3>
        <ul>
          <li>Cada marcação segue as <a routerLink="/policies">políticas de marcação</a> que aceita ao marcar (sinal, cancelamentos, atrasos e faltas).</li>
          <li>O preço mostrado ao marcar é uma estimativa; o preço final depende do serviço feito e é indicado no estúdio.</li>
          <li>Os preços incluem os impostos aplicáveis.</li>
        </ul>

        <h3>5. Utilização correta</h3>
        <p>
          Não pode usar o site para fins ilegais, tentar aceder a contas de outras pessoas, interferir com o seu funcionamento
          ou fazer marcações sem intenção de comparecer. O estúdio pode suspender o acesso de quem não cumprir estes termos.
        </p>

        <h3>6. Propriedade intelectual</h3>
        <p>
          Os textos, fotografias, logótipo, design e o código do site pertencem a {{ legal.brand }}. Todos os direitos reservados.
          Não os pode copiar, reutilizar ou distribuir sem autorização escrita. Veja as <a routerLink="/licenses">licenças</a>.
        </p>

        <h3>7. Responsabilidade</h3>
        <p>
          Fazemos o possível para que o site esteja sempre disponível e correto, mas pode haver interrupções (por exemplo, por
          manutenção). Nada nestes termos limita os direitos que a lei lhe dá enquanto consumidora.
        </p>

        <h3>8. Reclamações e resolução de litígios</h3>
        <ul>
          <li>Pode usar o <a [href]="legal.complaintsBook" target="_blank" rel="noopener noreferrer">Livro de Reclamações Eletrónico</a>.</li>
          <li>
            Em caso de litígio de consumo, pode recorrer a uma entidade de resolução alternativa de litígios:
            <a [href]="legal.disputeEntityUrl" target="_blank" rel="noopener noreferrer">{{ legal.disputeEntity }}</a>.
            Mais informação no Portal do Consumidor (<a href="https://www.consumidor.gov.pt" target="_blank" rel="noopener noreferrer">www.consumidor.gov.pt</a>).
          </li>
        </ul>

        <h3>9. Lei aplicável e alterações</h3>
        <p>
          Estes termos regem-se pela lei portuguesa. Se mudarem, a data no topo muda também; as marcações já feitas mantêm as
          regras aceites quando foram feitas.
        </p>
        <p>Sobre os seus dados, veja a <a routerLink="/privacy">política de privacidade</a>.</p>
      </app-legal-layout>
    } @else {
      <app-legal-layout title="Terms of use">
        <h3>1. Who we are</h3>
        <p>
          The {{ legal.brand }} website belongs to {{ legal.controllerName || legal.brand }}@if (legal.nif) {, tax number (NIF) {{ legal.nif }}},
          with a studio at {{ legal.address }}. Contact: <a [href]="'mailto:' + legal.email">{{ legal.email }}</a> or
          {{ '@' + legal.instagram }} on Instagram.
        </p>

        <h3>2. What the site is for</h3>
        <p>To see the studio's prices and policies and, for approved clients, to book, change and cancel manicure services.</p>

        <h3>3. Your account</h3>
        <ul>
          <li>Only clients the studio approved, through Instagram, can create an account.</li>
          <li>The details you give must be true and up to date (you can correct them in your profile).</li>
          <li>Your password is personal: do not share it. If you think someone knows it, change it in your profile.</li>
          <li>You can delete your account at any time, in your profile.</li>
        </ul>

        <h3>4. Bookings, prices and deposit</h3>
        <ul>
          <li>Each booking follows the <a routerLink="/policies">booking policies</a> you accept when booking (deposit, cancellations, lateness and no-shows).</li>
          <li>The price shown when booking is an estimate; the final price depends on the service done and is given at the studio.</li>
          <li>Prices include the applicable taxes.</li>
        </ul>

        <h3>5. Proper use</h3>
        <p>
          You may not use the site for illegal purposes, try to access other people's accounts, interfere with how it works, or
          book with no intention of coming. The studio may suspend the access of anyone who does not follow these terms.
        </p>

        <h3>6. Intellectual property</h3>
        <p>
          The texts, photos, logo, design and code of the site belong to {{ legal.brand }}. All rights reserved.
          You may not copy, reuse or distribute them without written permission. See the <a routerLink="/licenses">licenses</a>.
        </p>

        <h3>7. Liability</h3>
        <p>
          We do our best to keep the site available and correct, but there may be interruptions (e.g. for maintenance). Nothing in
          these terms limits the rights the law gives you as a consumer.
        </p>

        <h3>8. Complaints and dispute resolution</h3>
        <ul>
          <li>You can use the Portuguese <a [href]="legal.complaintsBook" target="_blank" rel="noopener noreferrer">Electronic Complaints Book</a>.</li>
          <li>
            For a consumer dispute, you can turn to an alternative dispute resolution entity:
            <a [href]="legal.disputeEntityUrl" target="_blank" rel="noopener noreferrer">{{ legal.disputeEntity }}</a>.
            More information on the Consumer Portal (<a href="https://www.consumidor.gov.pt" target="_blank" rel="noopener noreferrer">www.consumidor.gov.pt</a>).
          </li>
        </ul>

        <h3>9. Governing law and changes</h3>
        <p>
          These terms are governed by Portuguese law. If they change, the date at the top changes too; bookings already made keep
          the rules accepted when they were made.
        </p>
        <p>About your data, see the <a routerLink="/privacy">privacy policy</a>.</p>
      </app-legal-layout>
    }
  `,
})
export class TermsPage {
  protected readonly legal = LEGAL;
  protected readonly pt = inject(LOCALE_ID).startsWith('pt');
}
