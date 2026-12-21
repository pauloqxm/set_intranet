import React, { useEffect, useRef, useState } from 'react';
import { MensagemErro } from './MensagemErro';
import { ROTAS, SISTEMAS_INTERNOS } from '../constants';
import { contemTermo } from '../utils/texto';
import type { LinkBusca, LinkInstitucional, Page, SistemaDiario } from '../types';
import './Header.css';

const CLASSE_POR_CATEGORIA: Record<string, string> = {
  'Institucional': 'badge-blue',
  'Sistema Interno': 'badge-orange',
};

const PAGINAS_MENU: { page: Page; texto: string }[] = [
  { page: 'home', texto: 'Início' },
  { page: 'ramais', texto: 'Ramais' },
  { page: 'documentos', texto: 'Documentos' },
  { page: 'aniversariantes', texto: 'Aniversariantes' },
];

type HeaderProps = {
  onNavigate: (page: Page) => void;
  paginaAtual: string;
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
  paginaAtual,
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
  const [menuInstitucionalAberto, setMenuInstitucionalAberto] = useState(false);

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
        setMenuInstitucionalAberto(false);
      }

      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setShowSearchSuggestions(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuInstitucionalAberto(false);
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

  const abrirSugestao = (suggestion: LinkBusca) => {
    if (suggestion.page) {
      onNavigate(suggestion.page);
    } else if (suggestion.href) {
      window.open(suggestion.href, '_blank', 'noopener,noreferrer');
    }

    setSearchTerm('');
    setShowSearchSuggestions(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (searchSuggestions.length > 0) {
      abrirSugestao(searchSuggestions[0]);
    }
  };

  return (
    <header className="topbar">
      <div className="wrap topbar-linha">
        <button type="button" className="topbar-marca" onClick={() => onNavigate('home')}>
          <img
            className="topbar-logo"
            src="/imagens/Logo_SET.png"
            alt="Logo da Secretaria do Trabalho"
          />
          <span className="topbar-titulos">
            <span className="eyebrow">Secretaria do Trabalho</span>
            <span className="topbar-titulo">Intranet da SET</span>
          </span>
        </button>

        <div ref={searchBoxRef} className="topbar-busca">
          <form onSubmit={handleSubmit} role="search">
            <label className="campo-busca">
              <span className="sr-only">Busca interna</span>
              <input
                type="search"
                placeholder="Buscar sistemas e links..."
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
                className="campo"
                autoComplete="off"
              />
            </label>
          </form>

          {showSearchSuggestions && searchSuggestions.length > 0 && (
            <div className="topbar-flutuante busca-sugestoes">
              {searchSuggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion.text}-${index}`}
                  type="button"
                  onClick={() => abrirSugestao(suggestion)}
                  className="busca-sugestao"
                >
                  <span>{suggestion.text}</span>
                  <span className={`badge ${CLASSE_POR_CATEGORIA[suggestion.categoria] || 'badge-ok'}`}>
                    {suggestion.categoria}
                  </span>
                </button>
              ))}
            </div>
          )}

          {showSearchSuggestions && searchTerm.trim() !== '' && searchSuggestions.length === 0 && (
            <div className="topbar-flutuante busca-sem-resultado">
              Nenhum sistema ou link encontrado.
            </div>
          )}
        </div>

        <div className="topbar-fonte" role="group" aria-label="Tamanho da fonte">
          <button type="button" onClick={onDecreaseFont} className="btn-ghost btn-small" title="Diminuir tamanho da fonte">A-</button>
          <button type="button" onClick={onResetFont} className="btn-ghost btn-small" title="Restaurar tamanho da fonte original">A</button>
          <button type="button" onClick={onIncreaseFont} className="btn-ghost btn-small" title="Aumentar tamanho da fonte">A+</button>
        </div>
      </div>

      <div className="topbar-nav-faixa">
        <nav className="wrap topbar-nav" aria-label="Páginas da intranet">
          {PAGINAS_MENU.map(({ page, texto }) => {
            const ativa = paginaAtual === ROTAS[page];

            return (
              <button
                key={page}
                type="button"
                onClick={() => onNavigate(page)}
                aria-current={ativa ? 'page' : undefined}
                className={ativa ? 'nav-pilula is-on' : 'nav-pilula'}
              >
                {texto}
              </button>
            );
          })}

          <div ref={menuRef} className="menu-institucional">
            <button
              type="button"
              onClick={() => setMenuInstitucionalAberto((aberto) => !aberto)}
              aria-expanded={menuInstitucionalAberto}
              aria-haspopup="true"
              className="menu-toggle"
            >
              <span className="menu-icone" aria-hidden="true" />
              Institucional
            </button>

            {menuInstitucionalAberto && (
              <div className="topbar-flutuante menu-lista">
                {institucionalLoading ? (
                  <p className="menu-aviso">Carregando links...</p>
                ) : institucionalError ? (
                  <MensagemErro
                    compacta
                    mensagem="Não foi possível carregar os links institucionais."
                    onTentarNovamente={onRecarregarInstitucional}
                  />
                ) : institucionalData.length === 0 ? (
                  <p className="menu-aviso">Nenhum link cadastrado.</p>
                ) : (
                  institucionalData.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="menu-link"
                      onClick={() => setMenuInstitucionalAberto(false)}
                    >
                      {link.texto}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ))
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
