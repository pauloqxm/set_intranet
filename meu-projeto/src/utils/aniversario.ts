import type { Aniversariante } from '../types';
import { partesDataNoFuso } from './fuso';

/**
 * Converte o dia/mês vindo da planilha em número.
 * Compara por número para que "9", "09" e " 9 " sejam tratados igualmente.
 */
function paraNumero(valor: string): number {
  return Number(String(valor).trim());
}

export function fazAniversarioNoMes(person: Aniversariante, mes: number): boolean {
  return paraNumero(person.month) === mes;
}

export function fazAniversarioNoDia(person: Aniversariante, dia: number, mes: number): boolean {
  return paraNumero(person.month) === mes && paraNumero(person.day) === dia;
}

/** Dia e mês atuais no fuso America/Fortaleza (mês de 1 a 12). */
export function diaEMesAtuais(): { dia: number; mes: number } {
  const { dia, mes } = partesDataNoFuso();
  return { dia, mes };
}

/** Ordena por mês e, dentro do mês, por dia. */
export function compararPorData(a: Aniversariante, b: Aniversariante): number {
  return (
    paraNumero(a.month) - paraNumero(b.month) ||
    paraNumero(a.day) - paraNumero(b.day)
  );
}

/** Data no formato DD/MM, com zero à esquerda. */
export function formatarDiaMes(person: Aniversariante): string {
  return `${String(paraNumero(person.day)).padStart(2, '0')}/${String(paraNumero(person.month)).padStart(2, '0')}`;
}
