import { config } from '../config';

const IMAGEM_PADRAO_SISTEMA =
  '/imagens/AcessoRapido/icone_comp.png';

const URL_BASE =
  `https://docs.google.com/spreadsheets/d/${config.googleSheetsId}/gviz/tq?tqx=out:csv&sheet=`;

const CACHE_TTL_MS = config.cacheTtlMs;

const TIMEOUT_GOOGLE_MS = config.timeoutGoogleMs;

// Abas lidas pelo site e o cabeçalho esperado na coluna A de cada uma.
// Serve para detectar aba inexistente: nesse caso o Google não dá erro,
// e sim devolve silenciosamente a PRIMEIRA aba da planilha.
const CABECALHO_POR_ABA: Record<string, string> = {
  Ramais: 'SETOR',
  Aniversariantes: 'NOME',
  SistemasDiarios: 'TITULO',
  Documentos: 'TITULO',
  Institucional: 'TITULO',
  Banners: 'TITULO',
  Avisos: 'TITULO',
};

const ABAS = Object.keys(CABECALHO_POR_ABA);

/** Remove acentos, espaços nas pontas e ignora maiúsculas/minúsculas. */
function normalizar(texto: string | undefined): string {
  return (texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toUpperCase();
}

const cacheCSV = new Map<string, { data: string; timestamp: number }>();

// Consultas ao Google em andamento, por aba.
// Evita que várias requisições simultâneas disparem a mesma consulta.
const consultasEmAndamento = new Map<string, Promise<string>>();

/**
 * Faz a consulta de uma aba diretamente no Google Sheets,
 * com timeout e validação do conteúdo retornado.
 */
async function consultarGoogle(nomeAba: string): Promise<string> {
  const url = `${URL_BASE}${encodeURIComponent(nomeAba)}`;

  const response = await fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_GOOGLE_MS),
  });

  if (!response.ok) {
    throw new Error(
      `Erro ao consultar a planilha. Status: ${response.status}`
    );
  }

  // Quando a planilha perde o compartilhamento público ou o Google
  // limita o acesso, a resposta pode vir com status 200 contendo HTML.
  const contentType = response.headers.get('content-type') || '';

  if (!contentType.includes('text/csv')) {
    throw new Error(
      `Resposta inesperada da planilha (aba "${nomeAba}"). Content-Type: ${contentType}`
    );
  }

  const csv = await response.text();

  const cabecalhoEsperado = CABECALHO_POR_ABA[nomeAba];
  const cabecalhoRecebido = parseCSV(csv)[0]?.[0];

  if (cabecalhoEsperado && normalizar(cabecalhoRecebido) !== cabecalhoEsperado) {
    console.warn(
      `[planilha] Aba "${nomeAba}" não encontrada ou com cabeçalho diferente ` +
      `(coluna A: esperado "${cabecalhoEsperado}", recebido "${cabecalhoRecebido ?? ''}"). ` +
      'Mantendo os dados anteriores, ou vazio se não houver.'
    );

    // Guarda o resultado (anterior válido ou vazio) para não consultar
    // o Google a cada requisição; nova tentativa após o TTL.
    const dadosAnteriores = cacheCSV.get(nomeAba)?.data ?? '';
    cacheCSV.set(nomeAba, { data: dadosAnteriores, timestamp: Date.now() });

    return dadosAnteriores;
  }

  cacheCSV.set(nomeAba, { data: csv, timestamp: Date.now() });

  return csv;
}

/**
 * Dispara a consulta de uma aba, reaproveitando a consulta
 * em andamento caso já exista uma.
 */
function atualizarAba(nomeAba: string): Promise<string> {
  const emAndamento = consultasEmAndamento.get(nomeAba);

  if (emAndamento) {
    return emAndamento;
  }

  const consulta = consultarGoogle(nomeAba).finally(() => {
    consultasEmAndamento.delete(nomeAba);
  });

  consultasEmAndamento.set(nomeAba, consulta);

  return consulta;
}

/**
 * Consulta uma aba pública do Google Sheets
 * e retorna o conteúdo em formato CSV.
 *
 * - Dentro do TTL (CACHE_TTL_MINUTOS, padrão 1), responde direto do cache.
 * - Com o cache vencido, responde com o dado anterior e
 *   atualiza em segundo plano.
 * - Se o Google falhar, o último dado válido continua sendo usado.
 * - Só lança erro quando nunca houve um dado válido para a aba.
 */
async function buscarCSV(nomeAba: string): Promise<string> {
  const emCache = cacheCSV.get(nomeAba);

  if (!emCache) {
    return atualizarAba(nomeAba);
  }

  if (Date.now() - emCache.timestamp >= CACHE_TTL_MS) {
    atualizarAba(nomeAba).catch((error) => {
      console.error(
        `Falha ao atualizar a aba "${nomeAba}". Mantendo dados anteriores.`,
        error
      );
    });
  }

  return emCache.data;
}

/**
 * Carrega todas as abas no cache ao iniciar o servidor,
 * para que o primeiro acesso não precise esperar o Google.
 */
export async function aquecerCache(): Promise<void> {
  const resultados = await Promise.allSettled(ABAS.map(atualizarAba));

  resultados.forEach((resultado, index) => {
    if (resultado.status === 'rejected') {
      console.error(
        `Falha ao pré-carregar a aba "${ABAS[index]}":`,
        resultado.reason
      );
    }
  });
}


/**
 * Converte CSV em matriz de linhas e colunas.
 *
 * Trata:
 * - campos separados por vírgula
 * - campos entre aspas
 * - vírgulas dentro de campos
 * - aspas duplas escapadas
 * - quebra de linha Windows/Linux
 */
function parseCSV(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let insideQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    const nextChar = csv[i + 1];

    // Aspas duplas escapadas: ""
    if (char === '"' && insideQuotes && nextChar === '"') {
      value += '"';
      i++;
    }

    // Abre/fecha campo entre aspas
    else if (char === '"') {
      insideQuotes = !insideQuotes;
    }

    // Separador de coluna
    else if (char === ',' && !insideQuotes) {
      row.push(value);
      value = '';
    }

    // Final da linha
    else if (
      (char === '\n' || char === '\r') &&
      !insideQuotes
    ) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }

      row.push(value);
      value = '';

      if (row.some(cell => cell.trim() !== '')) {
        rows.push(row);
      }

      row = [];
    }

    // Caractere normal
    else {
      value += char;
    }
  }

  // Última linha
  if (value !== '' || row.length > 0) {
    row.push(value);

    if (row.some(cell => cell.trim() !== '')) {
      rows.push(row);
    }
  }

  return rows;
}


/* ============================================================
   RAMAIS
   ============================================================ */

export type Ramal = {
  setor: string;
  ramal: string;
  email: string;
  equipe: string;
};


export async function buscarRamais(): Promise<Ramal[]> {
  const csv = await buscarCSV('Ramais');

  const rows = parseCSV(csv);

  if (rows.length <= 1) {
    return [];
  }

  return rows.slice(1).map((row) => ({
    setor: row[0]?.trim() || '',
    ramal: row[1]?.trim() || '',
    email: row[2]?.trim() || '',
    equipe: row[3]?.trim() || '',
  }));
}


/* ============================================================
   ANIVERSARIANTES
   ============================================================ */

export type Aniversariante = {
  id: number;
  name: string;
  day: string;
  month: string;
  image: string;
};


export async function buscarAniversariantes(): Promise<Aniversariante[]> {
  const csv = await buscarCSV('Aniversariantes');

  const rows = parseCSV(csv);

  if (rows.length <= 1) {
    return [];
  }

  return rows.slice(1).map((row, index) => ({
    // Linha 2 da planilha = ID 1
    id: index + 1,
    name: row[0]?.trim() || '',
    day: row[1]?.trim() || '',
    month: row[2]?.trim() || '',
    image: converterLinkImagem(row[3]?.trim() || ''),
  }));
}


/* ============================================================
   SISTEMAS DE USO DIÁRIO
   ============================================================ */

export type SistemaDiario = {
  id: number;
  titulo: string;
  url: string;
  imagem: string;
};

export async function buscarSistemasDiarios(): Promise<SistemaDiario[]> {
  const csv = await buscarCSV('SistemasDiarios');

  const rows = parseCSV(csv);

  if (rows.length <= 1) {
    return [];
  }

  return rows.slice(1).map((row, index) => ({
    // Linha 2 da planilha = ID 1
    id: index + 1,
    titulo: row[0]?.trim() || '',
    url: row[1]?.trim() || '',
    imagem: resolverImagemSistema(row[2]?.trim() || ''),
  }));
}

/* ============================================================
   DOCUMENTOS
   ============================================================ */

export type Documento = {
  id: number;
  titulo: string;
  dataPublicacao: string;
  orgao: string;
  tipo: string;
  arquivo: string;
};


export async function buscarDocumentos(): Promise<Documento[]> {
  const csv = await buscarCSV('Documentos');

  const rows = parseCSV(csv);

  if (rows.length <= 1) {
    return [];
  }

  return rows.slice(1).map((row, index) => ({
    // Linha 2 da planilha = ID 1
    id: index + 1,
    titulo: row[0]?.trim() || '',
    dataPublicacao: row[1]?.trim() || '',
    orgao: row[2]?.trim() || '',
    tipo: row[3]?.trim() || '',
    arquivo: row[4]?.trim() || '',
  }));
}

/* ============================================================
   INSTITUCIONAL
   ============================================================ */

export type LinkInstitucional = {
  id: number;
  texto: string;
  url: string;
};

export async function buscarLinksInstitucionais(): Promise<LinkInstitucional[]> {
  const csv = await buscarCSV('Institucional');

  const rows = parseCSV(csv);

  if (rows.length <= 1) {
    return [];
  }

  return rows.slice(1).map((row, index) => ({
    id: index + 1,
    texto: row[0]?.trim() || '',
    url: row[1]?.trim() || '',
  }));
}
/* ============================================================
   BANNERS
   ============================================================ */

export type Banner = {
  id: number;
  titulo: string;
  imagem: string;
  // Datas no formato AAAA-MM-DD, ou null quando não definidas.
  inicio: string | null;
  fim: string | null;
  ativo: boolean;
};

export type AvisoSet = {
  id: number;
  titulo: string;
  texto: string;
  data: string;
  link: string;
  inicio: string | null;
  fim: string | null;
  ativo: boolean;
  fixar: boolean;
};

/**
 * Ícones dos sistemas: arquivo local (PNG ou SVG) em /imagens/AcessoRapido
 * ou link do Drive convertido para miniatura.
 */
function resolverImagemSistema(valor: string): string {
  const texto = valor.trim();

  if (!texto) {
    return IMAGEM_PADRAO_SISTEMA;
  }

  if (/drive\.google\.com|lh3\.googleusercontent\.com/i.test(texto)) {
    return converterLinkImagem(texto);
  }

  if (/^https?:\/\//i.test(texto)) {
    return texto;
  }

  const normalizado = texto.replace(/\\/g, '/');

  if (normalizado.startsWith('/imagens/')) {
    return normalizado;
  }

  if (normalizado.startsWith('imagens/')) {
    return `/${normalizado}`;
  }

  const nome = normalizado.split('/').pop() || normalizado;

  if (/\.(png|svg)$/i.test(nome)) {
    return `/imagens/AcessoRapido/${nome}`;
  }

  if (nome && !nome.includes('.')) {
    return `/imagens/AcessoRapido/${nome}.png`;
  }

  return IMAGEM_PADRAO_SISTEMA;
}

function converterLinkImagem(link: string): string {
  const padroesDrive = [
    /drive\.google\.com\/file\/d\/([\w-]+)/,
    /drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([\w-]+)/,
  ];

  for (const padrao of padroesDrive) {
    const encontrado = link.match(padrao);

    if (encontrado) {
      return `https://drive.google.com/thumbnail?id=${encontrado[1]}&sz=w1920`;
    }
  }

  return link;
}

/**
 * Lê uma data da planilha (DD/MM/AAAA ou AAAA-MM-DD) e devolve AAAA-MM-DD.
 * Vazia ou inválida devolve null (inválida também gera um aviso no log).
 */
function lerData(valor: string, contexto: string): string | null {
  const texto = valor.trim().split(' ')[0];

  if (!texto) {
    return null;
  }

  let dia: number, mes: number, ano: number;

  const br = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = texto.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);

  if (br) {
    [dia, mes, ano] = [Number(br[1]), Number(br[2]), Number(br[3])];
  } else if (iso) {
    [ano, mes, dia] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  } else {
    console.warn(`[planilha] Data inválida em ${contexto}: "${valor}". Use DD/MM/AAAA.`);
    return null;
  }

  const data = new Date(ano, mes - 1, dia);

  if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) {
    console.warn(`[planilha] Data inexistente em ${contexto}: "${valor}".`);
    return null;
  }

  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

/**
 * Interpreta SIM/NÃO, S/N, 1/0, TRUE/FALSE, ATIVO/INATIVO.
 * Célula vazia usa o valor padrão (banners e avisos ativos por omissão).
 */
function lerLogico(valor: string, padrao: boolean): boolean {
  const texto = normalizar(valor);

  if (!texto) {
    return padrao;
  }

  if (['NAO', 'N', 'FALSE', '0', 'INATIVO', 'OFF'].includes(texto)) {
    return false;
  }

  if (['SIM', 'S', 'TRUE', '1', 'ATIVO', 'ON', 'YES'].includes(texto)) {
    return true;
  }

  console.warn(`[planilha] Valor lógico ignorado: "${valor}". Use SIM ou NÃO.`);
  return padrao;
}

export async function buscarBanners(): Promise<Banner[]> {
  const csv = await buscarCSV('Banners');

  const rows = parseCSV(csv);

  if (rows.length <= 1) {
    return [];
  }

  return rows.slice(1)
    .map((row, index) => {
      const linha = index + 2;

      return {
        // Linha 2 da planilha = ID 1
        id: index + 1,
        titulo: row[0]?.trim() || '',
        imagem: converterLinkImagem(row[1]?.trim() || ''),
        inicio: lerData(row[2] || '', `Banners, linha ${linha} (início)`),
        fim: lerData(row[3] || '', `Banners, linha ${linha} (fim)`),
        ativo: lerLogico(row[4] || '', true),
      };
    })
    .filter((banner) => banner.imagem !== '');
}

export async function buscarAvisos(): Promise<AvisoSet[]> {
  const csv = await buscarCSV('Avisos');
  const rows = parseCSV(csv);

  if (rows.length <= 1) {
    return [];
  }

  return rows.slice(1).map((row, index) => {
    const linha = index + 2;

    return {
      id: index + 1,
      titulo: row[0]?.trim() || '',
      texto: row[1]?.trim() || '',
      data: row[2]?.trim() || '',
      link: row[3]?.trim() || '',
      inicio: lerData(row[4] || '', `Avisos, linha ${linha} (início)`),
      fim: lerData(row[5] || '', `Avisos, linha ${linha} (fim)`),
      ativo: lerLogico(row[6] || '', true),
      fixar: lerLogico(row[7] || '', false),
    };
  }).filter((aviso) => aviso.titulo !== '');
}
