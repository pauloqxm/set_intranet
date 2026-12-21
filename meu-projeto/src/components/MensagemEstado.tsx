import '../styles/shared.css';

type MensagemEstadoProps = {
  mensagem: string;
  compacta?: boolean;
};

/**
 * Caixa informativa para os estados "Carregando..." e "Nenhum item encontrado".
 */
export function MensagemEstado({ mensagem, compacta = false }: MensagemEstadoProps) {
  return (
    <div className={`caixa-estado${compacta ? ' caixa-estado--compacta' : ''}`}>
      {mensagem}
    </div>
  );
}
