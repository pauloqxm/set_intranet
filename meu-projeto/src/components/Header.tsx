import React, { useEffect, useRef, useState } from 'react';
import { HeaderLink } from './HeaderLink';
import { MensagemErro } from './MensagemErro';
import { ROTAS, SISTEMAS_INTERNOS } from '../constants';
import { contemTermo } from '../utils/texto';
import type { LinkBusca, LinkInstitucional, Page, SistemaDiario } from '../types';
import './Header.css';

const CLASSE_POR_CATEGORIA: Record<string, string> = {
  'Institucional': 'institucional',
  'Sistema Interno': 'sistema-interno',
};

type HeaderProps = {
  onNavigate: (page: Page) => void;
  sistemasDiariosData: SistemaDiario[];
  institucionalData: LinkInstitucional[];
  institucionalLoading: boolean;
  institucionalError: boolean;
  onRecarregarInstitucional: () => void;
  onResetFont: () => void;
  onDecreaseFont: () => void;
  onIncreaseFont: () => void;
};

export function Header({
  onNavigate,
  sistemasDiariosData,
  institucionalData,
  institucionalLoading,
  institucionalError,
  onRecarregarInstitucional,
  onResetFont,
  onDecreaseFont,
  onIncreaseFont
}: HeaderProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [activeMenu, setActiveMenu] = useState<'INSTITUCIONAL' | 'SERVICOS' | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const linksPesquisaveis: LinkBusca[] = [
    ...sistemasDiariosData.map((item) => ({
      text: item.titulo,
      href: item.url,
      categoria: 'Sistema de Uso Diário'
    })),

    ...institucionalData.map((item) => ({
      text: item.texto,
      href: item.url,
      categoria: 'Institucional'
    })),

    ...SISTEMAS_INTERNOS
  ];

  const searchSuggestions = searchTerm.trim() === ''
    ? []
    : linksPesquisaveis.filter((link) =>
      contemTermo(searchTerm, link.text)
    );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }

      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setShowSearchSuggestions(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveMenu(null);
        setShowSearchSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (searchSuggestions.length === 0) {
      return;
    }

    const suggestion = searchSuggestions[0];

    if (suggestion.page) {
      onNavigate(suggestion.page);
    } else if (suggestion.href) {
      window.open(suggestion.href, '_blank', 'noopener,noreferrer');
    }

    setSearchTerm('');
    setShowSearchSuggestions(false);
  };

  const toggleMenu = (menuName: 'INSTITUCIONAL' | 'SERVICOS') => {
    setActiveMenu(prev => (prev === menuName ? null : menuName));
  };

  return (
    <>
      <div className="barra-superior">
        <div className="barra-superior-conteudo">

          <div className="barra-superior-marca" onClick={() => onNavigate('home')}>
            <img
              className="barra-superior-logo"
              src='/imagens/Logo_SET.png'
              alt='Logo da Secretaria do Trabalho'
            />
            <h3 className="barra-superior-titulo">
              Intranet da SET
            </h3>
          </div>

          <div className="barra-superior-acoes">
            <div className="acessibilidade-painel">
              <div className="acessibilidade-botoes">
                <button onClick={onResetFont} className="accessibility-btn" title="Restaurar tamanho da fonte original">A</button>
                <button onClick={onDecreaseFont} className="accessibility-btn" title="Diminuir tamanho da fonte">A-</button>
                <button onClick={onIncreaseFont} className="accessibility-btn" title="Aumentar tamanho da fonte">A+</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <header className="cabecalho">
        <div className="cabecalho-conteudo">

          <div ref={searchBoxRef} className="busca-interna">
            <div className="busca-interna-rotulo">
              BUSCA INTERNA
            </div>

            <form onSubmit={handleSubmit} className="busca-interna-form">
              <input
                type="text"
                placeholder="Busque por sistemas..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSearchSuggestions(true);
                }}
                onFocus={() => {
                  if (searchTerm.trim() !== '') {
                    setShowSearchSuggestions(true);
                  }
                }}
                className="busca-interna-input"
              />
              <button type="submit" className="busca-interna-botao">
                <img
                  src="/imagens/Header/icone_busca.png"
                  alt="Icone busca"
                />
              </button>
            </form>

            {showSearchSuggestions && searchSuggestions.length > 0 && (
              <div className="busca-sugestoes">
                {searchSuggestions.map((suggestion, index) => (
                  <button
                    key={`${suggestion.text}-${index}`}
                    type="button"
                    onClick={() => {
                      if (suggestion.page) {
                        onNavigate(suggestion.page);
                      } else if (suggestion.href) {
                        window.open(suggestion.href, '_blank', 'noopener,noreferrer');
                      }

                      setSearchTerm('');
                      setShowSearchSuggestions(false);
                    }}
                    className="busca-sugestao"
                  >
                    <span>› {suggestion.text}</span>
                    <span className={`busca-sugestao-categoria ${CLASSE_POR_CATEGORIA[suggestion.categoria] || ''}`}>
                      {suggestion.categoria}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {showSearchSuggestions && searchTerm.trim() !== '' && searchSuggestions.length === 0 && (
              <div className="busca-sem-resultado">
                Nenhum sistema ou link encontrado.
              </div>
            )}
          </div>

          <nav className="cabecalho-links">

            <div className="cabecalho-links-divisor" />

            <HeaderLink
              icon="/imagens/Header/icone+.png"
              href={`#${ROTAS.documentos}`}
              text={<>DOCUMENTOS <br />& ARQUIVOS</>}
            />

            <div className="cabecalho-links-divisor" />

            <HeaderLink
              icon="/imagens/Header/icone_info.svg"
              href={`#${ROTAS.ramais}`}
              text={<>LISTA DE<br />RAMAIS</>}
            />

          </nav>
        </div>

        <div ref={menuRef} className="menu-area">
          <div className="menu-barra">
            <div className="menu-barra-itens">

              <button
                onClick={() => toggleMenu('INSTITUCIONAL')}
                aria-expanded={activeMenu === 'INSTITUCIONAL'}
                className={activeMenu === 'INSTITUCIONAL' ? 'menu-botao ativo' : 'menu-botao'}
              >
                <img src="/imagens/Header/img_topicos.png" alt="" />
                INSTITUCIONAL
              </button>

            </div>
          </div>

          {activeMenu && (
            <div className="menu-dropdown">
              <div className="menu-dropdown-conteudo">
                <button onClick={() => setActiveMenu(null)} className="menu-fechar">
                  ✕
                </button>

                {activeMenu === 'INSTITUCIONAL' && institucionalLoading && (
                  <div className="menu-carregando">
                    Carregando links...
                  </div>
                )}

                {activeMenu === 'INSTITUCIONAL' && !institucionalLoading && institucionalError && (
                  <MensagemErro
                    compacta
                    mensagem="Não foi possível carregar os links institucionais."
                    onTentarNovamente={onRecarregarInstitucional}
                  />
                )}

                {activeMenu === 'INSTITUCIONAL' && !institucionalLoading && !institucionalError && (
                  <div>
                    <div className="menu-links">
                      {institucionalData.map((link, index) => (
                        <React.Fragment key={link.id}>
                          {index > 0 && (
                            <span className="menu-links-divisor">
                              |
                            </span>
                          )}

                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="dropdown-link"
                          >
                            {link.texto}
                          </a>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}
        </div>

        <div className="cabecalho-detalhe">
          <img
            src="/imagens/Header/bg-bottom-menu.svg"
            alt="Detalhe"
          />
        </div>
      </header>
    </>
  );
}
