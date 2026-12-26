import { Component, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LEGAL, LegalLayout } from './legal-info';

/**
 * Privacy policy (GDPR, art. 13): who is responsible, what is kept, why, for how long, who else sees it,
 * and the client's rights. The periods match the back end (database/queries/privacy.py): change both together.
 */
@Component({
  selector: 'app-privacy-page',
  imports: [LegalLayout, RouterLink],
  template: `
    @if (pt) {
      <app-legal-layout title="Política de privacidade">
        <p>
          Esta política explica que dados pessoais o site {{ legal.brand }} guarda, para que servem, durante quanto
          tempo e quais são os seus direitos, de acordo com o Regulamento Geral sobre a Proteção de Dados (RGPD) e a
          lei portuguesa (Lei n.º 58/2019).
        </p>

        <h3>1. Quem é responsável pelos seus dados</h3>
        <ul>
          <li>{{ legal.controllerName || legal.brand }}@if (legal.nif) {, NIF {{ legal.nif }}}</li>
          <li>Morada: {{ legal.address }}</li>
          <li>Email: <a [href]="'mailto:' + legal.email">{{ legal.email }}</a></li>
        </ul>
        <p>Não existe encarregado de proteção de dados (não é obrigatório para um estúdio desta dimensão): para qualquer pedido, use o email acima.</p>

        <h3>2. Que dados guardamos</h3>
        <ul>
          <li><strong>Identificação:</strong> nome, apelido e o seu Instagram.</li>
          <li><strong>Contacto:</strong> telemóvel e email (guardados cifrados).</li>
          <li><strong>Conta:</strong> a palavra-passe (apenas uma versão cifrada, que ninguém consegue ler), se quer receber emails quando a agenda abre, e a língua do site.</li>
          <li><strong>Marcações:</strong> data e hora, serviço, preço estimado e final, sinal (pago, devolvido), presença, cancelamentos, pedidos de remoção e as notas que escrever na marcação ou no pedido.</li>
          <li><strong>Notas do estúdio:</strong> preferências sobre o serviço (por exemplo, o formato de unhas que prefere), que só o estúdio vê.</li>
          <li><strong>Dados técnicos:</strong> registos do servidor (endereço IP, data e página pedida), mantidos por pouco tempo para segurança e para corrigir erros.</li>
        </ul>
        <p>
          <strong>Dados de saúde:</strong> não pedimos. Se nos disser algo sobre a sua saúde que seja importante para o serviço (por exemplo,
          uma alergia), só o registamos com o seu consentimento explícito (art. 9.º, n.º 2, alínea a) do RGPD), apenas para a sua segurança,
          e pode pedir para o apagar a qualquer momento.
        </p>

        <h3>3. Para que usamos os dados, e com que fundamento</h3>
        <ul>
          <li><strong>Criar e gerir a sua conta e as suas marcações</strong> (confirmar, lembrar, alterar, cancelar, sinal e devoluções): execução do contrato de prestação de serviços (art. 6.º, n.º 1, alínea b)).</li>
          <li><strong>Avisar por email quando a agenda de um mês abre:</strong> interesse legítimo do estúdio em informar as suas clientes sobre os mesmos serviços (art. 6.º, n.º 1, alínea f)). Pode desligar estes emails no seu perfil, a qualquer momento.</li>
          <li><strong>Contabilidade e obrigações fiscais:</strong> cumprimento de obrigação legal (art. 6.º, n.º 1, alínea c)).</li>
          <li><strong>Segurança do site</strong> (só clientes autorizadas podem marcar, prevenção de abusos, registos técnicos): interesse legítimo (art. 6.º, n.º 1, alínea f)).</li>
        </ul>
        <p>Não vendemos os seus dados, não fazemos publicidade com eles e não tomamos decisões automatizadas sobre si.</p>

        <h3>4. Quem mais tem acesso</h3>
        <p>Só a {{ legal.brand }}. Para o site funcionar, alguns fornecedores tratam dados por nossa conta, com contrato e só para esse fim:</p>
        <ul>
          <li>{{ legal.hostingPt }}.</li>
          <li>O serviço de envio de email do site (confirmações, lembretes, códigos).</li>
          <li>O Google (Gmail), quando nos escreve para {{ legal.email }}.</li>
        </ul>
        <p>
          Se falar connosco pelo Instagram, essa conversa é tratada também pela Meta, segundo a política de privacidade dela.
          Podemos ainda ter de entregar dados às autoridades (por exemplo, a Autoridade Tributária) quando a lei o obriga.
        </p>

        <h3>5. Dados fora da União Europeia</h3>
        <p>
          O servidor está no Canadá. A Comissão Europeia reconhece que o Canadá protege os dados pessoais a um nível adequado
          (Decisão 2002/2/CE), por isso a transferência é permitida sem outras garantias (art. 45.º do RGPD).
          O Google pode tratar emails nos Estados Unidos, ao abrigo do Quadro de Proteção de Dados UE-EUA.
        </p>

        <h3>6. Durante quanto tempo</h3>
        <ul>
          <li><strong>A sua conta:</strong> enquanto a usar. Se apagar a conta, os seus dados pessoais são apagados de imediato. Uma conta sem marcações há 2 anos é apagada automaticamente.</li>
          <li><strong>Registos das marcações</strong> (data, serviço, preço): 10 anos, o prazo que a lei fiscal portuguesa exige para a contabilidade, mas sem nada que a identifique depois de a conta ser apagada.</li>
          <li><strong>Cópias de segurança:</strong> 14 dias; depois são substituídas.</li>
          <li><strong>Códigos de verificação</strong> (email, palavra-passe): minutos, até serem usados ou expirarem.</li>
        </ul>

        <h3>7. Os seus direitos</h3>
        <p>Pode, a qualquer momento:</p>
        <ul>
          <li><strong>aceder</strong> aos seus dados e receber uma cópia (também num formato para levar para outro serviço: <strong>portabilidade</strong>);</li>
          <li><strong>corrigir</strong> os seus dados (nome, email, telemóvel e Instagram estão no seu <a routerLink="/profile">perfil</a>);</li>
          <li><strong>apagar</strong> a sua conta, no seu perfil, em "Apagar a minha conta";</li>
          <li><strong>limitar</strong> o tratamento ou <strong>opor-se</strong> a ele (por exemplo, aos emails da agenda);</li>
          <li><strong>retirar o consentimento</strong> que tenha dado, sem afetar o que foi feito antes.</li>
        </ul>
        <p>
          Para isso, escreva para <a [href]="'mailto:' + legal.email">{{ legal.email }}</a>. Respondemos no prazo de um mês.
          Pode também apresentar reclamação à Comissão Nacional de Proteção de Dados (<a [href]="legal.authorityUrl" target="_blank" rel="noopener noreferrer">www.cnpd.pt</a>).
        </p>

        <h3>8. Como protegemos os dados</h3>
        <p>
          Ligação sempre cifrada (HTTPS), email e telemóvel guardados cifrados, palavras-passe guardadas apenas como "hash",
          acesso de administração só para o estúdio e cópias de segurança diárias.
        </p>

        <h3>9. Cookies</h3>
        <p>O site só usa o estritamente necessário para funcionar. Veja a <a routerLink="/cookies">política de cookies</a>.</p>

        <h3>10. Alterações</h3>
        <p>Se esta política mudar, a data no topo muda também. Se a mudança for importante, avisamos por email.</p>
      </app-legal-layout>
    } @else {
      <app-legal-layout title="Privacy policy">
        <p>
          This policy explains what personal data the {{ legal.brand }} website keeps, what it is for, for how long, and
          your rights, under the General Data Protection Regulation (GDPR) and Portuguese law (Law 58/2019).
        </p>

        <h3>1. Who is responsible for your data</h3>
        <ul>
          <li>{{ legal.controllerName || legal.brand }}@if (legal.nif) {, tax number (NIF) {{ legal.nif }}}</li>
          <li>Address: {{ legal.address }}</li>
          <li>Email: <a [href]="'mailto:' + legal.email">{{ legal.email }}</a></li>
        </ul>
        <p>There is no data protection officer (not required for a studio of this size): for any request, use the email above.</p>

        <h3>2. What we keep</h3>
        <ul>
          <li><strong>Identification:</strong> first name, last name and your Instagram.</li>
          <li><strong>Contact:</strong> phone and email (stored encrypted).</li>
          <li><strong>Account:</strong> your password (only an encrypted version nobody can read), whether you want emails when the agenda opens, and the site's language.</li>
          <li><strong>Appointments:</strong> date and time, service, estimated and final price, deposit (paid, refunded), attendance, cancellations, removal requests and any notes you write in the booking or request.</li>
          <li><strong>Studio notes:</strong> preferences about the service (e.g. the nail shape you like), seen only by the studio.</li>
          <li><strong>Technical data:</strong> server logs (IP address, date and page requested), kept for a short time for security and to fix errors.</li>
        </ul>
        <p>
          <strong>Health data:</strong> we do not ask for it. If you tell us something about your health that matters for the service
          (e.g. an allergy), we only record it with your explicit consent (GDPR art. 9(2)(a)), only for your safety, and you can ask
          us to delete it at any time.
        </p>

        <h3>3. What we use the data for, and on what basis</h3>
        <ul>
          <li><strong>Creating and managing your account and appointments</strong> (confirming, reminding, changing, cancelling, deposits and refunds): performance of the service contract (art. 6(1)(b)).</li>
          <li><strong>Emailing you when a month's agenda opens:</strong> the studio's legitimate interest in telling its clients about the same services (art. 6(1)(f)). You can turn these emails off in your profile at any time.</li>
          <li><strong>Accounting and tax duties:</strong> legal obligation (art. 6(1)(c)).</li>
          <li><strong>Keeping the site secure</strong> (only approved clients can book, preventing abuse, technical logs): legitimate interest (art. 6(1)(f)).</li>
        </ul>
        <p>We do not sell your data, do not use it for advertising and make no automated decisions about you.</p>

        <h3>4. Who else has access</h3>
        <p>Only {{ legal.brand }}. For the site to work, some providers process data on our behalf, under contract and only for that purpose:</p>
        <ul>
          <li>{{ legal.hostingEn }}.</li>
          <li>The site's email sending service (confirmations, reminders, codes).</li>
          <li>Google (Gmail), when you write to {{ legal.email }}.</li>
        </ul>
        <p>
          If you talk to us on Instagram, that conversation is also processed by Meta, under its own privacy policy.
          We may also have to hand data to the authorities (e.g. the Portuguese Tax Authority) when the law requires it.
        </p>

        <h3>5. Data outside the European Union</h3>
        <p>
          The server is in Canada. The European Commission recognises that Canada protects personal data at an adequate level
          (Decision 2002/2/EC), so the transfer is allowed without further safeguards (GDPR art. 45).
          Google may process emails in the United States, under the EU-US Data Privacy Framework.
        </p>

        <h3>6. For how long</h3>
        <ul>
          <li><strong>Your account:</strong> while you use it. If you delete it, your personal data is deleted at once. An account without appointments for 2 years is deleted automatically.</li>
          <li><strong>Appointment records</strong> (date, service, price): 10 years, the period Portuguese tax law requires for the accounts, but with nothing that identifies you once your account is deleted.</li>
          <li><strong>Backups:</strong> 14 days; then they are replaced.</li>
          <li><strong>Verification codes</strong> (email, password): minutes, until used or expired.</li>
        </ul>

        <h3>7. Your rights</h3>
        <p>At any time, you can:</p>
        <ul>
          <li><strong>access</strong> your data and get a copy (also in a format to take to another service: <strong>portability</strong>);</li>
          <li><strong>correct</strong> your data (name, email, phone and Instagram are in your <a routerLink="/profile">profile</a>);</li>
          <li><strong>delete</strong> your account, in your profile, under "Delete my account";</li>
          <li><strong>restrict</strong> or <strong>object to</strong> the processing (e.g. the agenda emails);</li>
          <li><strong>withdraw any consent</strong> you gave, without affecting what was done before.</li>
        </ul>
        <p>
          To do so, write to <a [href]="'mailto:' + legal.email">{{ legal.email }}</a>. We reply within one month.
          You can also complain to the Portuguese Data Protection Authority, CNPD (<a [href]="legal.authorityUrl" target="_blank" rel="noopener noreferrer">www.cnpd.pt</a>).
        </p>

        <h3>8. How we protect the data</h3>
        <p>
          Always-encrypted connection (HTTPS), email and phone stored encrypted, passwords stored only as a "hash",
          admin access for the studio only, and daily backups.
        </p>

        <h3>9. Cookies</h3>
        <p>The site only uses what it strictly needs to work. See the <a routerLink="/cookies">cookie policy</a>.</p>

        <h3>10. Changes</h3>
        <p>If this policy changes, the date at the top changes too. If the change is important, we let you know by email.</p>
      </app-legal-layout>
    }
  `,
})
export class PrivacyPage {
  protected readonly legal = LEGAL;
  protected readonly pt = inject(LOCALE_ID).startsWith('pt');
}
