import { useCallback, useEffect, useMemo, useState } from 'react';
import { BANNER_ESQUERDA_SUPERIOR } from '../constants';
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
import { urlDeImagem } from '../utils/imagens';
import { BannerPadrao } from '../components/BannerPadrao';
import type { Aniversariante, Banner, Page, SistemaDiario } from '../types';
import '../styles/shared.css';
import './Home.css';

function saudacao(): string {
  const hora = new Date().getHours();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

/** Ex.: "segunda-feira, 21 de dezembro". */
function dataPorExtenso(): string {
  return new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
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
  onNavigate: (page: Page) => void;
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
  onNavigate
}: HomeProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFade, setIsFade] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Aniversariante | null>(null);

  // Recalculado a cada renderização (o slider re-renderiza a cada 5s),
  // o que atualiza a lista e o destaque automaticamente na virada do dia/mês.
  const { dia: diaAtual, mes: mesAtual } = diaEMesAtuais();

  const aniversariantesDoMes = useMemo(
    () => aniversariantesData
      .filter((person) => fazAniversarioNoMes(person, mesAtual))
      .sort(compararPorData),
    [aniversariantesData, mesAtual]
  );

  const idsAniversariantesDeHoje = useMemo(
    () => new Set(
      aniversariantesDoMes
        .filter((person) => fazAniversarioNoDia(person, diaAtual, mesAtual))
        .map((person) => person.id)
    ),
    [aniversariantesDoMes, diaAtual, mesAtual]
  );

  // Banners da planilha que estão dentro do período de exibição hoje.
  // Imagens que falharem ao carregar (link quebrado) saem da rotação.
  const hojeISO = dataDeHojeISO();
  const [imagensComFalha, setImagensComFalha] = useState<string[]>([]);

  const bannersAtivos = useMemo(
    () => bannersData
      .filter((banner) => bannerEstaAtivo(banner, hojeISO))
      .map((banner) => ({ titulo: banner.titulo, url: urlDeImagem(banner.imagem) }))
      .filter((banner) => !imagensComFalha.includes(banner.url)),
    [bannersData, hojeISO, imagensComFalha]
  );

  const marcarBannerComFalha = useCallback((imagem: string) => {
    console.warn('Banner não pôde ser carregado e foi ignorado:', imagem);
    setImagensComFalha((atual) => (atual.includes(imagem) ? atual : [...atual, imagem]));
  }, []);

  const totalBanners = bannersAtivos.length;

  // Mantém o índice válido se a lista de banners mudar de tamanho.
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
    if (totalBanners <= 1) return;

    const interval = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [nextSlide, totalBanners]);

  // A foto grande começa pelo aniversariante do dia (se houver);
  // depois a rotação segue normalmente pela lista do mês.
  useEffect(() => {
    const primeiroDeHoje = aniversariantesDoMes.find(
      (person) => idsAniversariantesDeHoje.has(person.id)
    );

    setSelectedPerson(primeiroDeHoje || aniversariantesDoMes[0] || null);
  }, [aniversariantesDoMes, idsAniversariantesDeHoje]);

  useEffect(() => {
    if (aniversariantesDoMes.length <= 1) {
      return;
    }

    const interval = setInterval(() => {
      setSelectedPerson((currentPerson) => {
        const currentIndex = aniversariantesDoMes.findIndex(
          (person) => person.id === currentPerson?.id
        );

        const nextIndex =
          currentIndex === -1
            ? 0
            : (currentIndex + 1) % aniversariantesDoMes.length;

        return aniversariantesDoMes[nextIndex];
      });
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [aniversariantesDoMes]);

  // Pré-carrega apenas as fotos exibidas na Home (aniversariantes do mês).
  useEffect(() => {
    aniversariantesDoMes.forEach((person) => {
      if (!person.image?.trim()) return;

      const img = new Image();
      img.src = urlDeImagem(person.image);
    });
  }, [aniversariantesDoMes]);

  // Pré-carrega os banners e já descarta os que não carregarem,
  // antes mesmo de chegar a vez deles no carrossel.
  useEffect(() => {
    bannersAtivos.forEach(({ url }) => {
      const img = new Image();
      img.onerror = () => marcarBannerComFalha(url);
      img.src = url;
    });
  }, [bannersAtivos, marcarBannerComFalha]);

  return (
    <main className="wrap home">
      <header className="page-banner">
        <div>
          <p className="eyebrow">{dataPorExtenso()}</p>
          <h2>{saudacao()}! Boas-vindas à Intranet da SET</h2>
          <p className="page-banner-lead">
            Ramais, documentos, aniversariantes e os sistemas do dia a dia da Secretaria do Trabalho.
          </p>
        </div>
      </header>

      <section className="home-destaques">
        <div className="panel slider-container">
          {bannersLoading ? null : totalBanners > 0 ? (
            <>
              <img
                src={bannersAtivos[slideAtual].url}
                alt={bannersAtivos[slideAtual].titulo || `Banner de Avisos ${slideAtual + 1}`}
                className={isFade ? 'slider-imagem fade' : 'slider-imagem'}
                onError={() => marcarBannerComFalha(bannersAtivos[slideAtual].url)}
              />

              {totalBanners > 1 && (
                <>
                  <button type="button" onClick={prevSlide} className="slider-btn slider-btn-anterior" aria-label="Imagem Anterior">‹</button>
                  <button type="button" onClick={nextSlide} className="slider-btn slider-btn-proximo" aria-label="Próxima Imagem">›</button>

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
                  </div>
                </>
              )}
            </>
          ) : (
            <BannerPadrao />
          )}
        </div>

        <aside className="panel home-aniversariantes">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Este mês</p>
              <h3 className="panel-title">Aniversariantes</h3>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('aniversariantes')}
              className="linkish"
            >
              Ver todos →
            </button>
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
                  : 'Banner padrão'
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

            ) : aniversariantesDoMes.length === 0 ? (
              <MensagemEstado compacta mensagem="Nenhum aniversariante neste mês." />

            ) : (
              aniversariantesDoMes.map((person) => {
                const isSelected = selectedPerson?.id === person.id;
                const isHoje = idsAniversariantesDeHoje.has(person.id);

                const classes = ['birthday-item'];
                if (isSelected) classes.push('selecionado');
                if (isHoje) classes.push('hoje');

                return (
                  <button
                    key={person.id}
                    type="button"
                    className={classes.join(' ')}
                    onClick={() => setSelectedPerson(person)}
                  >
                    <span className="birthday-nome">
                      {person.name}
                    </span>

                    <span className="birthday-direita">
                      {isHoje && (
                        <span className="selo-hoje">Hoje</span>
                      )}

                      <span className="birthday-data">
                        {formatarDiaMes(person)}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>
      </section>

      <section className="home-sistemas">
        <div className="home-secao-cabecalho">
          <p className="eyebrow">Acesso rápido</p>
          <h3 className="home-secao-titulo">Sistemas de uso diário</h3>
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
            {sistemasDiariosData.map((item) => (
              <li key={item.id}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sistema-diario-card"
                  // O sistema abre em nova aba: tira o foco do card para que,
                  // ao voltar para a intranet, ele não fique destacado.
                  onClick={(e) => e.currentTarget.blur()}
                >
                  <span className="sistema-diario-icone">
                    <img src={item.imagem} alt="" />
                  </span>

                  <span className="sistema-diario-title">
                    {item.titulo}
                  </span>

                  <span className="sistema-diario-abrir" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
