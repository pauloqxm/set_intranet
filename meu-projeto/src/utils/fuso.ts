export const FUSO_SET = 'America/Fortaleza';

type PartesData = {
  ano: number;
  mes: number;
  dia: number;
  hora: number;
};

/** Data e hora atuais no fuso da SET. */
export function partesDataNoFuso(fuso = FUSO_SET, referencia = new Date()): PartesData {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: fuso,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(referencia);

  const mapa = Object.fromEntries(
    partes.filter((parte) => parte.type !== 'literal').map((parte) => [parte.type, parte.value])
  );

  return {
    ano: Number(mapa.year),
    mes: Number(mapa.month),
    dia: Number(mapa.day),
    hora: Number(mapa.hour),
  };
}

/** Hoje no formato AAAA-MM-DD, no fuso da SET. */
export function dataISONoFuso(fuso = FUSO_SET, referencia = new Date()): string {
  const { ano, mes, dia } = partesDataNoFuso(fuso, referencia);
  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}
