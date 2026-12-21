const PASTA_ICONES = '/imagens/AcessoRapido';
const ICONE_PADRAO = `${PASTA_ICONES}/icone_comp.png`;
const EXTENSOES_ACEITAS = /\.(png|svg)$/i;

const ICONES_POR_TITULO: Array<{ teste: RegExp; arquivo: string }> = [
  { teste: /projet/, arquivo: 'icone_projetos_tarefas.png' },
  { teste: /process/, arquivo: 'icone_processos.png' },
  { teste: /contrat|painel|gestao/, arquivo: 'icone_painelGestao.svg' },
  { teste: /vaga|emprego|cidadao/, arquivo: 'icone_cidadao.png' },
  { teste: /observ/, arquivo: 'icone_observatorio.png' },
  { teste: /etic/, arquivo: 'icone_eticaServidor.png' },
  { teste: /diari/, arquivo: 'icone_diario.png' },
  { teste: /anivers/, arquivo: 'icone_aniversario.png' },
  { teste: /lei\s*geral|lgpd/, arquivo: 'icone_LeiGeral.png' },
  { teste: /balanc|justic/, arquivo: 'icone_balanca.png' },
];

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function ehUrlRemota(valor: string): boolean {
  return /^https?:\/\//i.test(valor);
}

function nomeDoArquivo(valor: string): string {
  const semQuery = valor.split('?')[0];
  const partes = semQuery.replace(/\\/g, '/').split('/');
  return partes[partes.length - 1] || '';
}

function caminhoLocal(arquivo: string): string {
  if (arquivo.startsWith('/imagens/')) return arquivo;
  return `${PASTA_ICONES}/${arquivo}`;
}

/**
 * Resolve o ícone de um atalho para um arquivo local em
 * public/imagens/AcessoRapido (PNG ou SVG).
 * Links do Drive quebrados caem no arquivo da pasta pelo título.
 */
export function iconeAcessoRapido(imagem: string | undefined, titulo = ''): string {
  const bruto = (imagem || '').trim();

  if (bruto && !ehUrlRemota(bruto)) {
    const nome = nomeDoArquivo(bruto);
    if (nome) {
      const arquivo = EXTENSOES_ACEITAS.test(nome) ? nome : `${nome}.png`;
      return caminhoLocal(bruto.startsWith('/imagens/') ? bruto : arquivo);
    }
  }

  const tituloNorm = normalizar(titulo);
  const porTitulo = ICONES_POR_TITULO.find((item) => item.teste.test(tituloNorm));
  if (porTitulo) {
    return caminhoLocal(porTitulo.arquivo);
  }

  return ICONE_PADRAO;
}

/** Troca PNG por SVG (e o contrário) quando o arquivo da extensão atual não existe. */
export function iconeAcessoRapidoAlternativo(srcAtual: string): string | null {
  if (/\.png(\?|$)/i.test(srcAtual)) {
    return srcAtual.replace(/\.png/i, '.svg');
  }

  if (/\.svg(\?|$)/i.test(srcAtual)) {
    return srcAtual.replace(/\.svg/i, '.png');
  }

  return null;
}

export { ICONE_PADRAO };
