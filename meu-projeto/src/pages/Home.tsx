import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BANNER_ESQUERDA_SUPERIOR, ROTAS } from '../constants';
import { ATALHOS_EXTRAS } from '../config/acessoRapido';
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
    </main>
  );
}
