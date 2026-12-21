import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useDadosApi } from './hooks/useDadosApi';
import { ROTAS } from './constants';
import { Header } from './components/Header';
import { Rodape } from './components/Rodape';
import { Home } from './pages/Home';
import { Ramais } from './pages/Ramais';
import { Aniversariantes } from './pages/Aniversariantes';
import { Documentos } from './pages/Documentos';
import type { Aniversariante, Banner, LinkInstitucional, Page, SistemaDiario } from './types';

const CHAVE_ESCALA_FONTE = 'intranet-set:escala-fonte';
const ESCALA_FONTE_MINIMA = 0.85;
const ESCALA_FONTE_MAXIMA = 1.25;

function lerEscalaFonteSalva(): number {
  try {
    const valor = Number(localStorage.getItem(CHAVE_ESCALA_FONTE));

    if (valor >= ESCALA_FONTE_MINIMA && valor <= ESCALA_FONTE_MAXIMA) {
      return valor;
    }
  } catch {
    // Sem acesso ao armazenamento: usa o tamanho padrão.
  }

  return 1;
}

export default function App() {

  const navigate = useNavigate();
  const { pathname } = useLocation();

  const navegarPara = (page: Page) => navigate(ROTAS[page]);

  const {
    data: bannersData,
    loading: bannersLoading
  } = useDadosApi<Banner>('banners');

  const {
    data: aniversariantesData,
    loading: aniversariantesLoading,
    error: aniversariantesError,
    recarregar: recarregarAniversariantes
  } = useDadosApi<Aniversariante>('aniversariantes');

  const {
    data: sistemasDiariosData,
    loading: sistemasDiariosLoading,
    error: sistemasDiariosError,
    recarregar: recarregarSistemasDiarios
  } = useDadosApi<SistemaDiario>('sistemas-diarios');

  const {
    data: institucionalData,
    loading: institucionalLoading,
    error: institucionalError,
    recarregar: recarregarInstitucional
  } = useDadosApi<LinkInstitucional>('institucional');

  const [fontSizeScale, setFontSizeScale] = useState<number>(lerEscalaFonteSalva);

  // Arredonda para evitar acúmulo de erro (ex.: 0.9500000001).
  const ajustarFonte = (valor: number) =>
    Math.round(Math.min(ESCALA_FONTE_MAXIMA, Math.max(ESCALA_FONTE_MINIMA, valor)) * 100) / 100;

  const handleResetFont = () => setFontSizeScale(1);
  const handleDecreaseFont = () => setFontSizeScale(prev => ajustarFonte(prev - 0.1));
  const handleIncreaseFont = () => setFontSizeScale(prev => ajustarFonte(prev + 0.1));

  // Aplicado no <html> porque o CSS usa rem; mantém o tamanho ao recarregar a página.
  useEffect(() => {
    document.documentElement.style.fontSize = `${16 * fontSizeScale}px`;

    try {
      localStorage.setItem(CHAVE_ESCALA_FONTE, String(fontSizeScale));
    } catch {
      // Navegador sem acesso ao armazenamento (ex.: modo restrito): apenas não salva.
    }
  }, [fontSizeScale]);

  // Ao trocar de página, volta ao topo (como numa navegação comum).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const irParaHome = () => navegarPara('home');

  return (
    <div className="app">

      <Header
        onNavigate={navegarPara}
        paginaAtual={pathname}
        sistemasDiariosData={sistemasDiariosData}
        institucionalData={institucionalData}
        institucionalLoading={institucionalLoading}
        institucionalError={institucionalError}
        onRecarregarInstitucional={recarregarInstitucional}
        onResetFont={handleResetFont}
        onDecreaseFont={handleDecreaseFont}
        onIncreaseFont={handleIncreaseFont}
      />

      <Routes>
        <Route
          path={ROTAS.home}
          element={
            <Home
              bannersData={bannersData}
              bannersLoading={bannersLoading}
              aniversariantesData={aniversariantesData}
              aniversariantesLoading={aniversariantesLoading}
              aniversariantesError={aniversariantesError}
              onRecarregarAniversariantes={recarregarAniversariantes}
              sistemasDiariosData={sistemasDiariosData}
              sistemasDiariosLoading={sistemasDiariosLoading}
              sistemasDiariosError={sistemasDiariosError}
              onRecarregarSistemasDiarios={recarregarSistemasDiarios}
              onNavigate={navegarPara}
            />
          }
        />

        <Route path={ROTAS.ramais} element={<Ramais onBack={irParaHome} />} />

        <Route
          path={ROTAS.aniversariantes}
          element={
            <Aniversariantes
              aniversariantesData={aniversariantesData}
              aniversariantesLoading={aniversariantesLoading}
              aniversariantesError={aniversariantesError}
              onRecarregarAniversariantes={recarregarAniversariantes}
              onBack={irParaHome}
            />
          }
        />

        <Route path={ROTAS.documentos} element={<Documentos onBack={irParaHome} />} />

        {/* Endereço desconhecido: volta para a Home */}
        <Route path="*" element={<Navigate to={ROTAS.home} replace />} />
      </Routes>

      <Rodape />
    </div>
  );
}
