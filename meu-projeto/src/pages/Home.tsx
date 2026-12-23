import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BANNER_ESQUERDA_SUPERIOR, ROTAS } from '../constants';
import { ATALHOS_EXTRAS } from '../config/acessoRapido';
import { CARDS_PARTICIPACAO, CEARA_DIGITAL } from '../config/transparencia';
import { MensagemErro } from '../components/MensagemErro';
import { MensagemEstado } from '../components/MensagemEstado';
import {
  compararPorData,
  diaEMesAtuais,
  fazAniversarioNoDia,
  fazAniversarioNoMes,
  formatarDiaMes
} from '../utils/aniversario';
import { bannerEstaAtivo, dataDeHojeISO } from '../utils/banners';
import { avisoEstaAtivo, ordenarAvisos } from '../utils/avisos';
import { urlDeImagem } from '../utils/imagens';
import {
  ICONE_PADRAO,
  iconeAcessoRapido,
  iconeAcessoRapidoAlternativo
} from '../utils/iconesAcessoRapido';
import { TituloBloco } from '../components/TituloBloco';
import { tituloExibicao } from '../utils/formato';
import { partesDataNoFuso } from '../utils/fuso';
import type { Aniversariante, AvisoSet, Banner, Noticia, SistemaDiario } from '../types';
import '../styles/shared.css';
import './Home.css';

function saudacao(): string {
  const { hora } = partesDataNoFuso();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

function dataPorExtenso(): string {
  return new Date().toLocaleDateString('pt-BR', {
    timeZone: 'America/Fortaleza',
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}

function prefereMenosMovimento(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function IconeAppStore() {
  return (
    <svg width="18" height="22" viewBox="0 0 20 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M16.7045 12.7632C16.7166 11.8433 16.9669 10.9414 17.4321 10.1413C17.8972 9.34117 18.5621 8.66894 19.3648 8.18712C18.8548 7.47607 18.1821 6.8909 17.4 6.47809C16.6178 6.06529 15.7479 5.83622 14.8592 5.80907C12.9635 5.6148 11.1258 6.91653 10.1598 6.91653C9.17506 6.91653 7.68776 5.82836 6.08616 5.86053C5.05021 5.8932 4.04059 6.18731 3.15568 6.7142C2.27077 7.24108 1.54075 7.98277 1.03674 8.867C-1.14648 12.5574 0.482005 17.981 2.57338 20.9641C3.61975 22.4248 4.84264 24.0565 6.44279 23.9986C8.00863 23.9352 8.59344 23.0238 10.4835 23.0238C12.3561 23.0238 12.9048 23.9986 14.5374 23.9618C16.2176 23.9352 17.2762 22.4946 18.2859 21.0201C19.0377 19.9793 19.6162 18.8289 20 17.6117C19.0238 17.2086 18.1908 16.5339 17.6048 15.6717C17.0187 14.8095 16.7056 13.798 16.7045 12.7632Z" />
      <path d="M13.6201 3.84713C14.5362 2.77343 14.9875 1.39335 14.8782 0C13.4786 0.143519 12.1857 0.796596 11.2572 1.82911C10.8033 2.33351 10.4556 2.92033 10.234 3.55601C10.0125 4.19168 9.92146 4.86375 9.96613 5.5338C10.6662 5.54084 11.3588 5.3927 11.9917 5.10054C12.6246 4.80838 13.1814 4.37982 13.6201 3.84713Z" />
    </svg>
  );
}

type HomeProps = {
  bannersData: Banner[];
  bannersLoading: boolean;
  aniversariantesData: Aniversariante[];
  aniversariantesLoading: boolean;
  aniversariantesError: boolean;
  onRecarregarAniversariantes: () => void;
  sistemasDiariosData: SistemaDiario[];
  sistemasDiariosLoading: boolean;
  sistemasDiariosError: boolean;
  onRecarregarSistemasDiarios: () => void;
  noticiasData: Noticia[];
  noticiasLoading: boolean;
  noticiasError: boolean;
  onRecarregarNoticias: () => void;
  avisosData: AvisoSet[];
  avisosLoading: boolean;
  avisosError: boolean;
  onRecarregarAvisos: () => void;
};

export function Home({
  bannersData,
  bannersLoading,
  aniversariantesData,
  aniversariantesLoading,
  aniversariantesError,
  onRecarregarAniversariantes,
  sistemasDiariosData,
  sistemasDiariosLoading,
  sistemasDiariosError,
  onRecarregarSistemasDiarios,
  noticiasData,
  noticiasLoading,
  noticiasError,
  onRecarregarNoticias,
  avisosData,
  avisosLoading,
  avisosError,
  onRecarregarAvisos
}: HomeProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFade, setIsFade] = useState(false);
  const [carrosselPausado, setCarrosselPausado] = useState(() => prefereMenosMovimento());
  const [selectedPerson, setSelectedPerson] = useState<Aniversariante | null>(null);
  const participacaoRef = useRef<HTMLDivElement>(null);

  const { dia: diaAtual, mes: mesAtual } = diaEMesAtuais();
  const mesSeguinte = mesAtual === 12 ? 1 : mesAtual + 1;

  const aniversariantesHoje = useMemo(
    () => aniversariantesData
      .filter((person) => fazAniversarioNoDia(person, diaAtual, mesAtual))
      .sort(compararPorData),
    [aniversariantesData, diaAtual, mesAtual]
  );

  const aniversariantesFuturosMes = useMemo(
    () => aniversariantesData
      .filter((person) => fazAniversarioNoMes(person, mesAtual) && Number(person.day) > diaAtual)
      .sort(compararPorData),
    [aniversariantesData, diaAtual, mesAtual]
  );

  const aniversariantesPassadosMes = useMemo(
    () => aniversariantesData
      .filter((person) => fazAniversarioNoMes(person, mesAtual) && Number(person.day) < diaAtual)
      .sort(compararPorData),
    [aniversariantesData, diaAtual, mesAtual]
  );

  const aniversariantesProximos = useMemo(() => {
    if (aniversariantesFuturosMes.length > 0) {
      return aniversariantesFuturosMes;
    }

    return aniversariantesData
      .filter((person) => fazAniversarioNoMes(person, mesSeguinte))
      .sort(compararPorData)
      .slice(0, 5);
  }, [aniversariantesData, aniversariantesFuturosMes, mesSeguinte]);

  const emDestaque = useMemo(
    () => [...aniversariantesHoje, ...aniversariantesProximos],
    [aniversariantesHoje, aniversariantesProximos]
  );

  const hojeISO = dataDeHojeISO();
  const [imagensComFalha, setImagensComFalha] = useState<string[]>([]);

  const bannersAtivos = useMemo(
    () => bannersData
      .filter((banner) => bannerEstaAtivo(banner, hojeISO))
      .map((banner) => ({ titulo: banner.titulo, url: urlDeImagem(banner.imagem) }))
      .filter((banner) => !imagensComFalha.includes(banner.url)),
    [bannersData, hojeISO, imagensComFalha]
  );

  const avisosAtivos = useMemo(
    () => ordenarAvisos(avisosData.filter((aviso) => avisoEstaAtivo(aviso, hojeISO))),
    [avisosData, hojeISO]
  );

  const atalhos = useMemo(
    () => [
      ...sistemasDiariosData.filter((item) => item.url?.trim()),
      ...ATALHOS_EXTRAS.filter((item) => item.url?.trim()).map((item, index) => ({
        id: 1000 + index,
        titulo: item.titulo,
        url: item.url,
        imagem: iconeAcessoRapido(item.imagem, item.titulo),
      })),
    ],
    [sistemasDiariosData]
  );

  const marcarBannerComFalha = useCallback((imagem: string) => {
    console.warn('Banner não pôde ser carregado e foi ignorado:', imagem);
    setImagensComFalha((atual) => (atual.includes(imagem) ? atual : [...atual, imagem]));
  }, []);

  const totalBanners = bannersAtivos.length;
  const mostrarCarrossel = !bannersLoading && totalBanners > 0;
  const slideAtual = totalBanners > 0 ? currentSlide % totalBanners : 0;

  const changeSlide = useCallback((nextIndex: number) => {
    if (isFade) return;
    setIsFade(true);
    setTimeout(() => {
      setCurrentSlide(nextIndex);
      setIsFade(false);
    }, 300);
  }, [isFade]);

  const nextSlide = useCallback(() => {
    changeSlide((slideAtual + 1) % totalBanners);
  }, [slideAtual, totalBanners, changeSlide]);

  const prevSlide = () => {
    changeSlide((slideAtual - 1 + totalBanners) % totalBanners);
  };

  const rolarParticipacao = (direcao: -1 | 1) => {
    const faixa = participacaoRef.current;
    if (!faixa) return;
    const card = faixa.querySelector<HTMLElement>('a');
    const passo = card ? card.getBoundingClientRect().width + 12 : 180;
    faixa.scrollBy({
      left: direcao * passo,
      behavior: prefereMenosMovimento() ? 'auto' : 'smooth',
    });
  };

  useEffect(() => {
    if (totalBanners <= 1 || carrosselPausado) return;

    const interval = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [nextSlide, totalBanners, carrosselPausado]);

  useEffect(() => {
    setSelectedPerson(emDestaque[0] || null);
  }, [emDestaque]);

  useEffect(() => {
    if (emDestaque.length <= 1 || prefereMenosMovimento()) {
      return;
    }

    const interval = setInterval(() => {
      setSelectedPerson((currentPerson) => {
        const currentIndex = emDestaque.findIndex((person) => person.id === currentPerson?.id);
        const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % emDestaque.length;
        return emDestaque[nextIndex];
      });
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [emDestaque]);

  useEffect(() => {
    emDestaque.concat(aniversariantesPassadosMes).forEach((person) => {
      if (!person.image?.trim()) return;
      const img = new Image();
      img.src = urlDeImagem(person.image);
    });
  }, [emDestaque, aniversariantesPassadosMes]);

  useEffect(() => {
    bannersAtivos.forEach(({ url }) => {
      const img = new Image();
      img.onerror = () => marcarBannerComFalha(url);
      img.src = url;
    });
  }, [bannersAtivos, marcarBannerComFalha]);

  const renderPessoa = (person: Aniversariante, destaque: boolean) => {
    const isSelected = selectedPerson?.id === person.id;
    const isHoje = aniversariantesHoje.some((item) => item.id === person.id);
    const classes = ['birthday-item'];
    if (destaque && isSelected) classes.push('selecionado');
    if (isHoje) classes.push('hoje');

    return (
      <button
        key={person.id}
        type="button"
        className={classes.join(' ')}
        onClick={() => setSelectedPerson(person)}
      >
        <span className="birthday-nome">{person.name}</span>
        <span className="birthday-direita">
          {isHoje && <span className="selo-hoje">Hoje</span>}
          <span className="birthday-data">{formatarDiaMes(person)}</span>
        </span>
      </button>
    );
  };

  return (
    <main className="wrap home">
      <header className="page-banner">
        <div>
          <p className="eyebrow">{dataPorExtenso()}</p>
          <h1>{saudacao()}! Boas-vindas à Intranet da SET</h1>
          <p className="page-banner-lead">
            Ramais, documentos, aniversariantes e os sistemas do dia a dia da Secretaria do Trabalho.
          </p>
        </div>
      </header>

      <section className="home-sistemas" aria-labelledby="titulo-acesso-rapido">
        <div className="home-secao-cabecalho">
          <TituloBloco
            icone="sistemas.png"
            eyebrow="Sistemas do dia a dia"
            titulo="Acesso rápido"
            tituloId="titulo-acesso-rapido"
            tituloClassName="home-secao-titulo"
          />
        </div>

        {sistemasDiariosLoading ? (
          <MensagemEstado mensagem="Carregando sistemas..." />
        ) : sistemasDiariosError ? (
          <MensagemErro
            mensagem="Não foi possível carregar os sistemas."
            onTentarNovamente={onRecarregarSistemasDiarios}
          />
        ) : (
          <ul className="sistemas-diarios-lista">
            {atalhos.map((item) => (
              <li key={item.id}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sistema-diario-card"
                  onClick={(e) => e.currentTarget.blur()}
                >
                  <span className="sistema-diario-icone">
                    <img
                      src={urlDeImagem(iconeAcessoRapido(item.imagem, item.titulo))}
                      alt=""
                      onError={(evento) => {
                        const img = evento.currentTarget;
                        const atual = img.getAttribute('src') || '';
                        const alternativo = iconeAcessoRapidoAlternativo(atual);

                        if (alternativo && img.dataset.ext !== '1') {
                          img.dataset.ext = '1';
                          img.src = alternativo;
                          return;
                        }

                        if (atual !== ICONE_PADRAO) {
                          img.src = ICONE_PADRAO;
                        }
                      }}
                    />
                  </span>
                  <span className="sistema-diario-title">{tituloExibicao(item.titulo)}</span>
                  <span className="sistema-diario-abrir" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="home-divisor" role="presentation" aria-hidden="true" />

      <section className={mostrarCarrossel ? 'home-destaques' : 'home-destaques sem-carrossel'}>
        {mostrarCarrossel && (
          <div className="panel slider-container">
            <img
              src={bannersAtivos[slideAtual].url}
              alt={bannersAtivos[slideAtual].titulo || `Banner ${slideAtual + 1}`}
              className={isFade ? 'slider-imagem fade' : 'slider-imagem'}
              onError={() => marcarBannerComFalha(bannersAtivos[slideAtual].url)}
            />

            {totalBanners > 1 && (
              <>
                <button type="button" onClick={prevSlide} className="slider-btn slider-btn-anterior" aria-label="Imagem anterior">‹</button>
                <button type="button" onClick={nextSlide} className="slider-btn slider-btn-proximo" aria-label="Próxima imagem">›</button>

                <div className="slider-pontos">
                  {bannersAtivos.map((banner, index) => (
                    <button
                      key={banner.url}
                      type="button"
                      onClick={() => changeSlide(index)}
                      aria-label={`Ir para o banner ${index + 1}`}
                      aria-current={index === slideAtual ? 'true' : undefined}
                      className={index === slideAtual ? 'slider-ponto is-on' : 'slider-ponto'}
                    />
                  ))}
                  <button
                    type="button"
                    className="slider-pausa"
                    onClick={() => setCarrosselPausado((pausado) => !pausado)}
                    aria-pressed={carrosselPausado}
                  >
                    {carrosselPausado ? 'Reproduzir' : 'Pausar'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        <aside className="panel home-aniversariantes">
          <div className="panel-head">
            <TituloBloco
              icone="aniversarios.png"
              eyebrow="Este mês"
              titulo="Aniversariantes"
              tituloClassName="panel-title"
            />

            <Link to={ROTAS.aniversariantes} className="linkish">
              Ver todos
            </Link>
          </div>

          <div className="home-foto-moldura">
            <img
              key={selectedPerson ? selectedPerson.id : 'default'}
              src={
                selectedPerson?.image?.trim()
                  ? urlDeImagem(selectedPerson.image)
                  : BANNER_ESQUERDA_SUPERIOR
              }
              alt={
                selectedPerson
                  ? `Aniversariante ${selectedPerson.name}`
                  : 'Foto padrão de aniversariante'
              }
              onError={(e) => {
                e.currentTarget.src = BANNER_ESQUERDA_SUPERIOR;
              }}
              className="home-foto-aniversariante"
            />
          </div>

          <div className="home-lista-aniversariantes">
            {aniversariantesLoading ? (
              <MensagemEstado compacta mensagem="Carregando aniversariantes..." />
            ) : aniversariantesError ? (
              <MensagemErro
                compacta
                mensagem="Não foi possível carregar os aniversariantes."
                onTentarNovamente={onRecarregarAniversariantes}
              />
            ) : emDestaque.length === 0 && aniversariantesPassadosMes.length === 0 ? (
              <MensagemEstado compacta mensagem="Nenhum aniversariante neste mês." />
            ) : (
              <>
                {aniversariantesHoje.length > 0 && (
                  <div className="birthday-grupo">
                    <p className="eyebrow">Hoje</p>
                    {aniversariantesHoje.map((person) => renderPessoa(person, true))}
                  </div>
                )}

                {aniversariantesProximos.length > 0 && (
                  <div className="birthday-grupo">
                    <p className="eyebrow">Próximos</p>
                    {aniversariantesProximos.map((person) => renderPessoa(person, true))}
                  </div>
                )}

                {aniversariantesPassadosMes.length > 0 && (
                  <div className="birthday-grupo">
                    {aniversariantesPassadosMes.map((person) => renderPessoa(person, false))}
                  </div>
                )}
              </>
            )}
          </div>
        </aside>
      </section>

      <div className="home-divisor" role="presentation" aria-hidden="true" />

      {!avisosLoading && !avisosError && avisosAtivos.length > 0 && (
        <section className="home-avisos" aria-labelledby="titulo-avisos">
          <div className="home-secao-cabecalho">
            <TituloBloco
              icone="avisos.png"
              eyebrow="Comunicados internos"
              titulo="Avisos da SET"
              tituloId="titulo-avisos"
              tituloClassName="home-secao-titulo"
            />
          </div>

          <ul className="avisos-lista">
            {avisosAtivos.map((aviso) => (
              <li key={aviso.id} className={aviso.fixar ? 'aviso-card is-fixo' : 'aviso-card'}>
                <div className="aviso-cabecalho">
                  {aviso.fixar && <span className="badge badge-orange">Fixado</span>}
                  {aviso.data && <p className="aviso-data">{aviso.data}</p>}
                </div>
                <h3 className="aviso-titulo">{aviso.titulo}</h3>
                {aviso.texto && <p className="aviso-texto">{aviso.texto}</p>}
                {aviso.link && (
                  <a href={aviso.link} target="_blank" rel="noopener noreferrer" className="linkish">
                    Ler mais
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {avisosError && (
        <MensagemErro
          mensagem="Não foi possível carregar os avisos da SET."
          onTentarNovamente={onRecarregarAvisos}
        />
      )}

      {(!avisosLoading && !avisosError && avisosAtivos.length > 0) || avisosError ? (
        <div className="home-divisor" role="presentation" aria-hidden="true" />
      ) : null}

      <section className="home-noticias">
        <div className="home-secao-cabecalho">
          <TituloBloco
            icone="noticias.png"
            eyebrow="Governo do Estado do Ceará"
            titulo="Notícias"
            tituloClassName="home-secao-titulo"
          />

          <a
            href="https://www.ce.gov.br/"
            target="_blank"
            rel="noopener noreferrer"
            className="linkish"
          >
            Ver todas no ce.gov.br
          </a>
        </div>

        {noticiasLoading ? (
          <MensagemEstado mensagem="Carregando notícias..." />
        ) : noticiasError ? (
          <MensagemErro
            mensagem="Não foi possível carregar as notícias do Governo do Estado."
            onTentarNovamente={onRecarregarNoticias}
          />
        ) : noticiasData.length === 0 ? (
          <MensagemEstado mensagem="Nenhuma notícia disponível no momento." />
        ) : (
          <div className="noticias-grade">
            {noticiasData[0] && (
              <a
                href={noticiasData[0].url}
                target="_blank"
                rel="noopener noreferrer"
                className="noticia-destaque"
              >
                <div className="noticia-foto">
                  {noticiasData[0].imagem ? (
                    <img src={noticiasData[0].imagem} alt="" />
                  ) : (
                    <span className="noticia-foto-vazia" aria-hidden="true" />
                  )}
                </div>

                <div className="noticia-corpo">
                  <p className="noticia-data">{noticiasData[0].dataFormatada}</p>
                  <h3 className="noticia-titulo">{noticiasData[0].titulo}</h3>
                  {noticiasData[0].resumo && (
                    <p className="noticia-resumo">{noticiasData[0].resumo}</p>
                  )}
                </div>
              </a>
            )}

            <ul className="noticias-lista">
              {noticiasData.slice(1).map((noticia) => (
                <li key={noticia.id}>
                  <a
                    href={noticia.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="noticia-card"
                  >
                    <div className="noticia-foto noticia-foto-pequena">
                      {noticia.imagem ? (
                        <img src={noticia.imagem} alt="" />
                      ) : (
                        <span className="noticia-foto-vazia" aria-hidden="true" />
                      )}
                    </div>

                    <div className="noticia-corpo">
                      <p className="noticia-data">{noticia.dataFormatada}</p>
                      <h3 className="noticia-titulo">{noticia.titulo}</h3>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <div className="home-divisor" role="presentation" aria-hidden="true" />

      <section className="home-participacao" aria-labelledby="titulo-participacao">
        <div className="home-secao-cabecalho">
          <TituloBloco
            icone="participacao.svg"
            eyebrow="Governo do Estado do Ceará"
            titulo="Participação e Transparência"
            tituloId="titulo-participacao"
            tituloClassName="home-secao-titulo"
          />
        </div>

        <div className="pt-carrossel">
          <button
            type="button"
            className="pt-nav"
            onClick={() => rolarParticipacao(-1)}
            aria-label="Anterior"
          >
            ‹
          </button>

          <div className="pt-faixa" ref={participacaoRef}>
            {CARDS_PARTICIPACAO.map((card) => (
              <a
                key={card.titulo}
                className="pt-card"
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                title={card.titulo}
              >
                <img src={card.imagem} alt={card.titulo} />
              </a>
            ))}
          </div>

          <button
            type="button"
            className="pt-nav"
            onClick={() => rolarParticipacao(1)}
            aria-label="Próximo"
          >
            ›
          </button>
        </div>
      </section>

      <section className="home-ceara-digital" aria-labelledby="titulo-ceara-digital">
        <div className="cd-banner">
          <div className="cd-aparelho" aria-hidden="true">
            <img src={CEARA_DIGITAL.imagem} alt="" />
          </div>

          <div className="cd-conteudo">
            <h2 id="titulo-ceara-digital">{CEARA_DIGITAL.titulo}</h2>
            <p>{CEARA_DIGITAL.texto}</p>

            <div className="cd-lojas">
              <a
                className="cd-loja"
                href={CEARA_DIGITAL.googlePlay.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={CEARA_DIGITAL.googlePlay.icone} alt="" />
                <span>
                  <small>{CEARA_DIGITAL.googlePlay.rotulo}</small>
                  <strong>{CEARA_DIGITAL.googlePlay.nome}</strong>
                </span>
              </a>

              <a
                className="cd-loja"
                href={CEARA_DIGITAL.appStore.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconeAppStore />
                <span>
                  <small>{CEARA_DIGITAL.appStore.rotulo}</small>
                  <strong>{CEARA_DIGITAL.appStore.nome}</strong>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
