import { normalizarTexto } from './texto';

/** "1 ramal encontrado" / "11 ramais encontrados". */
export function contarItens(
  quantidade: number,
  singular: string,
  plural: string,
  encontradoSingular = 'encontrado',
  encontradoPlural = 'encontrados'
): string {
  if (quantidade === 1) {
    return `1 ${singular} ${encontradoSingular}`;
  }

  return `${quantidade} ${plural} ${encontradoPlural}`;
}

/** Correções de grafia conhecidas na exibição, sem alterar a planilha. */
export function tituloExibicao(texto: string): string {
  return texto.replace(/Catal[oó]go/gi, 'Catálogo');
}

/** Ramal curto a partir de "3376-1100 * 1005" ou "1005". */
export function ramalCurto(valor: string): string {
  const texto = valor.trim();

  if (!texto) {
    return '';
  }

  const partes = texto.split('*').map((parte) => parte.trim()).filter(Boolean);
  return partes[partes.length - 1] || texto;
}

export const NUMERO_GERAL_SET = '3376-1100';

/** Nomes da equipe separados por barra, vírgula ou ponto e vírgula. */
export function nomesDaEquipe(equipe: string): string[] {
  return equipe
    .split(/\s*[/,;]\s*/)
    .map((nome) => nome.trim())
    .filter(Boolean);
}

const TIPOS_DOCUMENTO = [
  {
    rotulo: 'Gestão por processos',
    chaves: ['gestao por processos', 'gestao de processos'],
  },
  {
    rotulo: 'Informativos',
    chaves: ['informativo', 'informativos'],
  },
  {
    rotulo: 'Publicações',
    chaves: ['publicacao', 'publicacoes'],
  },
] as const;

export type TipoDocumentoPadrao = (typeof TIPOS_DOCUMENTO)[number]['rotulo'];

export function tipoDocumentoPadrao(tipo: string): TipoDocumentoPadrao | string {
  const chave = normalizarTexto(tipo);

  const encontrado = TIPOS_DOCUMENTO.find((item) =>
    item.chaves.some((opcao) => chave === opcao || chave.includes(opcao))
  );

  return encontrado?.rotulo || tipo;
}

export const FILTROS_DOCUMENTO: TipoDocumentoPadrao[] = TIPOS_DOCUMENTO.map((item) => item.rotulo);
