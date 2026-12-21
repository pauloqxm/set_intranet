/**
 * Configurações do backend, lidas do arquivo .env.
 *
 * Todas são opcionais: quando ausentes ou inválidas,
 * é usado o valor padrão e um aviso é exibido no log.
 */

const PADROES = {
  GOOGLE_SHEETS_ID: '13coJ_pMD-BAw2L3bUvQzZnFlxzlcfpkEqdXAX0Zhxm0',
  CACHE_TTL_MINUTOS: 1,
  TIMEOUT_GOOGLE_SEGUNDOS: 8,
  CACHE_IMAGENS_HORAS: 6,
};

function lerTexto(nome: keyof typeof PADROES, padrao: string): string {
  const valor = process.env[nome]?.trim();

  if (!valor) {
    console.warn(`[config] ${nome} não definido no .env. Usando o padrão: ${padrao}`);
    return padrao;
  }

  return valor;
}

function lerNumeroPositivo(nome: keyof typeof PADROES, padrao: number): number {
  const texto = process.env[nome]?.trim();

  if (!texto) {
    return padrao;
  }

  const valor = Number(texto.replace(',', '.'));

  if (!Number.isFinite(valor) || valor <= 0) {
    console.warn(`[config] ${nome}="${texto}" é inválido. Usando o padrão: ${padrao}`);
    return padrao;
  }

  return valor;
}

export const config = {
  googleSheetsId: lerTexto('GOOGLE_SHEETS_ID', PADROES.GOOGLE_SHEETS_ID),
  cacheTtlMs: lerNumeroPositivo('CACHE_TTL_MINUTOS', PADROES.CACHE_TTL_MINUTOS) * 60 * 1000,
  timeoutGoogleMs: lerNumeroPositivo('TIMEOUT_GOOGLE_SEGUNDOS', PADROES.TIMEOUT_GOOGLE_SEGUNDOS) * 1000,
  cacheImagensMs: lerNumeroPositivo('CACHE_IMAGENS_HORAS', PADROES.CACHE_IMAGENS_HORAS) * 60 * 60 * 1000,
};
