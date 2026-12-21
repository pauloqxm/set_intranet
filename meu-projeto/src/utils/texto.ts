/**
 * Prepara um texto para comparação em buscas:
 * remove acentos e cedilha, ignora maiúsculas/minúsculas
 * e espaços nas pontas. Ex.: "  Gestão " -> "gestao".
 */
export function normalizarTexto(texto: string | undefined | null): string {
  return (texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Indica se o termo buscado aparece em algum dos textos,
 * ignorando acentos e maiúsculas/minúsculas.
 */
export function contemTermo(termo: string, ...textos: (string | undefined | null)[]): boolean {
  const termoNormalizado = normalizarTexto(termo);

  if (!termoNormalizado) {
    return true;
  }

  return textos.some((texto) => normalizarTexto(texto).includes(termoNormalizado));
}
