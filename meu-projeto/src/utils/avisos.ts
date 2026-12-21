import type { AvisoSet } from '../types';
import { dataDeHojeISO } from './banners';

export function avisoEstaAtivo(aviso: AvisoSet, hojeISO = dataDeHojeISO()): boolean {
  if (!aviso.ativo) return false;
  if (!aviso.titulo.trim()) return false;
  if (aviso.inicio && hojeISO < aviso.inicio) return false;
  if (aviso.fim && hojeISO > aviso.fim) return false;
  return true;
}

export function ordenarAvisos(avisos: AvisoSet[]): AvisoSet[] {
  return [...avisos].sort((a, b) => Number(b.fixar) - Number(a.fixar) || b.id - a.id);
}
