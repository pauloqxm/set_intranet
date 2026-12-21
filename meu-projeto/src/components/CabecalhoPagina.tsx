import '../styles/shared.css';

type CabecalhoPaginaProps = {
  titulo: string;
  subtitulo?: string;
  onBack: () => void;
};

/**
 * Banner das páginas internas, com o botão "Voltar" para a Home.
 */
export function CabecalhoPagina({ titulo, subtitulo, onBack }: CabecalhoPaginaProps) {
  return (
    <header className="page-banner">
      <div>
        <p className="eyebrow">Intranet da SET</p>
        <h1>{titulo}</h1>
        {subtitulo && <p className="page-banner-lead">{subtitulo}</p>}
      </div>

      <button type="button" onClick={onBack} className="btn-run btn-claro">
        ← Voltar ao início
      </button>
    </header>
  );
}
