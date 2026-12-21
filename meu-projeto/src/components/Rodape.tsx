import './Rodape.css';

function IconeFacebook() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M14 8h3V4h-3c-2.8 0-5 2.2-5 5v2H7v4h2v8h4v-8h3.2l.8-4H13V9c0-.6.4-1 1-1z"
      />
    </svg>
  );
}

function IconeInstagram() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm10 1.8H7A2.2 2.2 0 0 0 4.8 7v10A2.2 2.2 0 0 0 7 19.2h10A2.2 2.2 0 0 0 19.2 17V7A2.2 2.2 0 0 0 17 4.8zM12 7.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5zm0 1.8A2.7 2.7 0 1 0 14.7 12 2.7 2.7 0 0 0 12 9.3zm5.35-2.55a1.05 1.05 0 1 1-1.05 1.05 1.05 1.05 0 0 1 1.05-1.05z"
      />
    </svg>
  );
}

export function Rodape() {
  return (
    <footer className="site-footer" aria-label="Rodapé institucional">
      <div className="site-footer__wrapper wrap">
        <div className="site-footer__brand">
          <a
            className="site-footer__link-gov"
            href="http://www.trabalho.ce.gov.br"
            target="_blank"
            rel="noopener noreferrer"
          >
            <p className="site-footer__marca">TRABALHO.CE.GOV.BR</p>
          </a>
        </div>

        <div className="site-footer__content">
          <div className="site-footer__box">
            <p className="site-footer__titulo">Sede da Secretaria do Trabalho do Estado do Ceará - SET</p>
            <p>
              Rua Rufino de Alencar, 134 - Centro
              <br />
              Fortaleza, CE
              <br />
              CEP: 60.060-145
            </p>
          </div>

          <div className="site-footer__box">
            <p className="site-footer__titulo">Horário de Atendimento</p>
            <p>08 às 17 horas</p>
            <p className="site-footer__titulo">Telefone</p>
            <p>(85) 3376-1100</p>
            <p className="site-footer__titulo">E-mail</p>
            <p>
              <a href="mailto:trabalho@trabalho.ce.gov.br">trabalho@trabalho.ce.gov.br</a>
            </p>
          </div>

          <div className="site-footer__box">
            <p className="site-footer__titulo">Nossos canais</p>
            <ul className="site-footer__social">
              <li>
                <a
                  href="https://facebook.com/trabalho.ce"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconeFacebook />
                  <span>Facebook</span>
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/trabalho.ce"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconeInstagram />
                  <span>Instagram</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="site-footer__box site-footer__copyright">
            <p>
              © 2017 - 2026 - Governo do Estado do Ceará
              <br />
              Todos os direitos reservados
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
