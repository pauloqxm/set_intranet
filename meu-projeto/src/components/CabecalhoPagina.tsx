import '../styles/shared.css';

type CabecalhoPaginaProps = {
  titulo: string;
  onBack: () => void;
};

/**
 * Título das páginas internas, com o botão "Voltar" para a Home.
 */
export function CabecalhoPagina({ titulo, onBack }: CabecalhoPaginaProps) {
  return (
    <div className="pagina-cabecalho">
      <h2 className="pagina-titulo">{titulo}</h2>

      <button onClick={onBack} className="botao-primario">
        Voltar
      </button>
    </div>
  );
}
