import '../styles/shared.css';

type MensagemErroProps = {
  mensagem: string;
  onTentarNovamente: () => void;
  compacta?: boolean;
};

export function MensagemErro({ mensagem, onTentarNovamente, compacta = false }: MensagemErroProps) {
  return (
    <div className={`caixa-estado caixa-estado--erro${compacta ? ' caixa-estado--compacta' : ''}`}>
      <div>{mensagem}</div>

      <button
        type="button"
        onClick={onTentarNovamente}
        className="btn-run btn-small botao-tentar-novamente"
      >
        Tentar novamente
      </button>
    </div>
  );
}
