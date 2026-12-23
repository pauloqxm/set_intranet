import './TituloBloco.css';

type TituloBlocoProps = {
  icone: string;
  eyebrow?: string;
  titulo: string;
  tituloId?: string;
  tituloClassName?: string;
  lead?: string;
  nivel?: 1 | 2;
};

const PASTA_ICONES = '/imagens/Icones';

const BORDA_POR_ICONE: Record<string, string> = {
  'sistemas.png': 'is-azul',
  'avisos.png': 'is-laranja',
  'noticias.png': 'is-azul',
  'aniversarios.png': 'is-verde',
  'ramais.png': 'is-verde',
  'documentos.png': 'is-laranja',
  'participacao.svg': 'is-azul',
};

export function TituloBloco({
  icone,
  eyebrow,
  titulo,
  tituloId,
  tituloClassName,
  lead,
  nivel = 2
}: TituloBlocoProps) {
  const Tag = nivel === 1 ? 'h1' : 'h2';

  return (
    <div className="titulo-bloco">
      <span className={`titulo-bloco-moldura ${BORDA_POR_ICONE[icone] || 'is-verde'}`}>
        <img
          src={`${PASTA_ICONES}/${icone}`}
          alt=""
          className="titulo-bloco-icone"
        />
      </span>
      <div className="titulo-bloco-textos">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Tag id={tituloId} className={tituloClassName}>{titulo}</Tag>
        {lead && <p className="page-banner-lead">{lead}</p>}
      </div>
    </div>
  );
}
