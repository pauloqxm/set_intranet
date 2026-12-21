import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MensagemErro } from './MensagemErro';
import { ATALHOS_EXTRAS } from '../config/acessoRapido';
import { ROTAS, SISTEMAS_INTERNOS } from '../constants';
import { contemTermo } from '../utils/texto';
import { ramalCurto, tituloExibicao } from '../utils/formato';
import type {
  Aniversariante,
  Documento,
  LinkBusca,
  LinkInstitucional,
  Page,
  Ramal,
  SistemaDiario
} from '../types';
import './Header.css';

const CLASSE_POR_CATEGORIA: Record<string, string> = {
  Institucional: 'badge-blue',
  'Sistema Interno': 'badge-orange',
  Sistemas: 'badge-ok',
  Ramais: 'badge-blue',
  Documentos: 'badge-orange',
  Aniversariantes: 'badge-ok',
  Páginas: 'badge-orange',
};

const ORDEM_GRUPOS = ['Ramais', 'Documentos', 'Aniversariantes', 'Sistemas', 'Institucional', 'Páginas'];

const PAGINAS_MENU: { page: Page; texto: string }[] = [
  { page: 'home', texto: 'Início' },
  { page: 'ramais', texto: 'Ramais' },
  { page: 'documentos', texto: 'Documentos' },
  { page: 'aniversariantes', texto: 'Aniversariantes' },
];

type MenuAberto = 'sistemas' | 'institucional' | null;

type HeaderProps = {
  paginaAtual: string;
  sistemasDiariosData: SistemaDiario[];
  sistemasDiariosLoading: boolean;
  sistemasDiariosError: boolean;
  onRecarregarSistemasDiarios: () => void;
  institucionalData: LinkInstitucional[];
  institucionalLoading: boolean;
  institucionalError: boolean;
  onRecarregarInstitucional: () => void;
  ramaisData: Ramal[];
  documentosData: Documento[];
  aniversariantesData: Aniversariante[];
  onResetFont: () => void;
  onDecreaseFont: () => void;
  onIncreaseFont: () => void;
};

export function Header({
  paginaAtual,
  sistemasDiariosData,
  sistemasDiariosLoading,
  sistemasDiariosError,
  onRecarregarSistemasDiarios,
  institucionalData,
  institucionalLoading,
  institucionalError,
  onRecarregarInstitucional,
  ramaisData,
  documentosData,
  aniversariantesData,
  onResetFont,
  onDecreaseFont,
  onIncreaseFont
}: HeaderProps) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const [menuAberto, setMenuAberto] = useState<MenuAberto>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const linksSistemas = useMemo(
    () => [
      ...sistemasDiariosData.filter((item) => item.url?.trim()),
      ...ATALHOS_EXTRAS.filter((item) => item.url?.trim()).map((item, index) => ({
        id: 1000 + index,
        titulo: item.titulo,
        url: item.url,
      })),
    ],
    [sistemasDiariosData]
  );

  const resultados = useMemo((): LinkBusca[] => {
    const termo = searchTerm.trim();

    if (!termo) {
      return [] as LinkBusca[];
    }

    const ramais = ramaisData
      .filter((item) => contemTermo(termo, item.setor, item.equipe, item.ramal, item.email))
      .map((item) => ({
        text: item.equipe || item.setor,
        detalhe: `Ramal ${ramalCurto(item.ramal) || item.ramal} · ${item.setor}`,
        categoria: 'Ramais',
        page: 'ramais' as const,
        query: termo,
      }));

    const documentos = documentosData
      .filter((item) => contemTermo(termo, item.titulo, item.orgao, item.tipo, item.dataPublicacao))
      .map((item) => ({
        text: tituloExibicao(item.titulo),
        detalhe: item.tipo,
        href: item.arquivo,
        categoria: 'Documentos',
        page: 'documentos' as const,
        query: termo,
      }));

    const aniversariantes = aniversariantesData
      .filter((item) => contemTermo(termo, item.name))
      .map((item) => ({
        text: item.name,
        detalhe: `${String(item.day).padStart(2, '0')}/${String(item.month).padStart(2, '0')}`,
        categoria: 'Aniversariantes',
        page: 'aniversariantes' as const,
        query: termo,
      }));

    const sistemas = linksSistemas
      .filter((item) => contemTermo(termo, tituloExibicao(item.titulo)))
      .map((item) => ({
        text: tituloExibicao(item.titulo),
        href: item.url,
        categoria: 'Sistemas',
      }));

    const institucional = institucionalData
      .filter((item) => contemTermo(termo, item.texto))
      .map((item) => ({
        text: item.texto,
        href: item.url,
        categoria: 'Institucional',
      }));

    const paginas = SISTEMAS_INTERNOS.filter((item) => contemTermo(termo, item.text));

    return [...ramais, ...documentos, ...aniversariantes, ...sistemas, ...institucional, ...paginas];
  }, [
    searchTerm,
    ramaisData,
    documentosData,
    aniversariantesData,
    linksSistemas,
    institucionalData,
  ]);

  const grupos = ORDEM_GRUPOS
    .map((nome) => ({
      nome,
      itens: resultados.filter((item) => item.categoria === nome),
    }))
    .filter((grupo) => grupo.itens.length > 0);

  useEffect(() => {
    setIndiceAtivo(0);
  }, [searchTerm]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuAberto(null);
      }

      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setShowSearchSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const abrirSugestao = (suggestion: LinkBusca) => {
    if (suggestion.page) {
      const busca = suggestion.query
        ? `${ROTAS[suggestion.page]}?q=${encodeURIComponent(suggestion.query)}`
        : ROTAS[suggestion.page];
      navigate(busca);
    } else if (suggestion.href) {
      window.open(suggestion.href, '_blank', 'noopener,noreferrer');
    }

    setSearchTerm('');
    setShowSearchSuggestions(false);
  };

  const alternarMenu = (menu: Exclude<MenuAberto, null>) => {
    setMenuAberto((atual) => (atual === menu ? null : menu));
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setShowSearchSuggestions(false);
      setMenuAberto(null);
      event.currentTarget.blur();
      return;
    }

    if (!showSearchSuggestions || resultados.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIndiceAtivo((atual) => (atual + 1) % resultados.length);
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIndiceAtivo((atual) => (atual - 1 + resultados.length) % resultados.length);
    }

    if (event.key === 'Enter' && resultados[indiceAtivo]) {
      event.preventDefault();
      abrirSugestao(resultados[indiceAtivo]);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (resultados[indiceAtivo]) {
      abrirSugestao(resultados[indiceAtivo]);
    }
  };

  let indicePlano = -1;

  return (
    <header className="topbar">
      <div className="wrap topbar-linha">
        <Link to={ROTAS.home} className="topbar-marca">
          <img
            className="topbar-logo"
            src="/imagens/Logo_SET.png"
            alt="Logo da Secretaria do Trabalho"
          />
          <span className="topbar-titulos">
            <span className="eyebrow">Secretaria do Trabalho</span>
            <span className="topbar-titulo">Intranet da SET</span>
          </span>
        </Link>

        <div ref={searchBoxRef} className="topbar-busca">
          <form onSubmit={handleSubmit} role="search">
            <label className="campo-busca">
              <span className="sr-only">Busca interna</span>
              <input
                type="search"
                placeholder="Buscar pessoas, ramais, documentos e sistemas..."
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
                onKeyDown={handleSearchKeyDown}
                className="campo"
                autoComplete="off"
                aria-autocomplete="list"
                aria-expanded={showSearchSuggestions && searchTerm.trim() !== ''}
                aria-controls="busca-sugestoes"
              />
            </label>
          </form>

          {showSearchSuggestions && resultados.length > 0 && (
            <div id="busca-sugestoes" className="topbar-flutuante busca-sugestoes" role="listbox">
              {grupos.map((grupo) => (
                <div key={grupo.nome} className="busca-grupo">
                  <p className="busca-grupo-titulo">{grupo.nome}</p>
                  {grupo.itens.map((suggestion) => {
                    indicePlano += 1;
                    const indice = indicePlano;
                    const ativo = indice === indiceAtivo;

                    return (
                      <button
                        key={`${suggestion.categoria}-${suggestion.text}-${indice}`}
                        type="button"
                        role="option"
                        aria-selected={ativo}
                        onMouseEnter={() => setIndiceAtivo(indice)}
                        onClick={() => abrirSugestao(suggestion)}
                        className={ativo ? 'busca-sugestao is-on' : 'busca-sugestao'}
                      >
                        <span>
                          <span className="busca-sugestao-texto">{suggestion.text}</span>
                          {suggestion.detalhe && (
                            <span className="busca-sugestao-detalhe">{suggestion.detalhe}</span>
                          )}
                        </span>
                        <span className={`badge ${CLASSE_POR_CATEGORIA[suggestion.categoria] || 'badge-ok'}`}>
                          {suggestion.categoria}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {showSearchSuggestions && searchTerm.trim() !== '' && resultados.length === 0 && (
            <div className="topbar-flutuante busca-sem-resultado">
              Nenhum resultado encontrado.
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
            const destino = ROTAS[page];
            const ativa = paginaAtual === destino;

            return (
              <Link
                key={page}
                to={destino}
                aria-current={ativa ? 'page' : undefined}
                className={ativa ? 'nav-pilula is-on' : 'nav-pilula'}
              >
                {texto}
              </Link>
            );
          })}

          <div ref={menuRef} className="topbar-menus">
            <div className="menu-dropdown">
              <button
                type="button"
                onClick={() => alternarMenu('sistemas')}
                aria-expanded={menuAberto === 'sistemas'}
                aria-haspopup="true"
                className="menu-toggle"
              >
                Sistemas
              </button>

              {menuAberto === 'sistemas' && (
                <div className="topbar-flutuante menu-lista">
                  {sistemasDiariosLoading ? (
                    <p className="menu-aviso">Carregando sistemas...</p>
                  ) : sistemasDiariosError ? (
                    <MensagemErro
                      compacta
                      mensagem="Não foi possível carregar os sistemas."
                      onTentarNovamente={onRecarregarSistemasDiarios}
                    />
                  ) : linksSistemas.length === 0 ? (
                    <p className="menu-aviso">Nenhum sistema cadastrado.</p>
                  ) : (
                    linksSistemas.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="menu-link"
                        onClick={() => setMenuAberto(null)}
                      >
                        {tituloExibicao(link.titulo)}
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="menu-dropdown">
              <button
                type="button"
                onClick={() => alternarMenu('institucional')}
                aria-expanded={menuAberto === 'institucional'}
                aria-haspopup="true"
                className="menu-toggle"
              >
                <span className="menu-icone" aria-hidden="true" />
                Institucional
              </button>

              {menuAberto === 'institucional' && (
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
                        onClick={() => setMenuAberto(null)}
                      >
                        {link.texto}
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
