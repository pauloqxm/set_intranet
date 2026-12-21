import './Rodape.css';

export function Rodape() {
  return (
    <footer className="wrap rodape">
      <div className="rodape-faixa" aria-hidden="true">
        <span className="rodape-verde" />
        <span className="rodape-azul" />
        <span className="rodape-laranja" />
      </div>

      <p className="rodape-titulo">Intranet da Secretaria do Trabalho</p>
      <p className="rodape-nota">
        Governo do Estado do Ceará. Conteúdo atualizado pela equipe da SET.
      </p>
    </footer>
  );
}
