import { TituloBloco } from './TituloBloco';
import '../styles/shared.css';

type CabecalhoPaginaProps = {
  titulo: string;
  subtitulo?: string;
  icone: string;
  onBack: () => void;
};

/**
 * Banner das páginas internas, com o botão "Voltar" para a Home.
 */
export function CabecalhoPagina({ titulo, subtitulo, icone, onBack }: CabecalhoPaginaProps) {
  return (
    <header className="page-banner">
      <div>
        <TituloBloco
          icone={icone}
          eyebrow="Intranet da SET"
          titulo={titulo}
          lead={subtitulo}
          nivel={1}
        />
      </div>

      <button type="button" onClick={onBack} className="btn-run btn-claro">
        ← Voltar ao início
      </button>
    </header>
  );
}
