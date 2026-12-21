import type { Banner } from '../types';
import { dataISONoFuso } from './fuso';

/** Data de hoje no fuso America/Fortaleza, no formato AAAA-MM-DD. */
export function dataDeHojeISO(): string {
  return dataISONoFuso();
}

/**
 * Indica se o banner deve aparecer na data informada.
 * Precisa estar marcado como ativo. Início e fim são opcionais
 * e inclusivos; datas AAAA-MM-DD podem ser comparadas como texto.
 */
export function bannerEstaAtivo(banner: Banner, hojeISO: string): boolean {
  if (!banner.ativo) return false;
  if (banner.inicio && hojeISO < banner.inicio) return false;
  if (banner.fim && hojeISO > banner.fim) return false;
  return true;
}
