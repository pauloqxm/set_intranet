import type { Banner } from '../types';

/** Data de hoje (horário local) no formato AAAA-MM-DD. */
export function dataDeHojeISO(): string {
  const agora = new Date();

  return [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, '0'),
    String(agora.getDate()).padStart(2, '0')
  ].join('-');
}

/**
 * Indica se o banner deve aparecer na data informada.
 * Início e fim são opcionais e inclusivos; datas AAAA-MM-DD
 * podem ser comparadas diretamente como texto.
 */
export function bannerEstaAtivo(banner: Banner, hojeISO: string): boolean {
  if (banner.inicio && hojeISO < banner.inicio) return false;
  if (banner.fim && hojeISO > banner.fim) return false;
  return true;
}
