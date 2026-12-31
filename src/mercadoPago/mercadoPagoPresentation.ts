import type { OperacionMp } from './types';

export function ordenarMovimientosMp(operaciones: OperacionMp[]) {
  return [...operaciones].sort((a, b) => Date.parse(b.fecha) - Date.parse(a.fecha) || a.id.localeCompare(b.id));
}

export function agruparMovimientosMp(operaciones: OperacionMp[], limite: number) {
  return agruparOrdenadasMp(ordenarMovimientosMp(operaciones).slice(0, limite));
}

export function agruparOrdenadasMp(ordenadas: OperacionMp[]) {
  const grupos: { dia: string; titulo: string; operaciones: OperacionMp[] }[] = [];
  for (const op of ordenadas) {
    const fecha = new Date(op.fecha);
    const dia = [fecha.getFullYear(), fecha.getMonth(), fecha.getDate()].join('-');
    let grupo = grupos.at(-1);
    if (grupo?.dia !== dia) {
      grupo = { dia, titulo: fecha.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }), operaciones: [] };
      grupos.push(grupo);
    }
    grupo!.operaciones.push(op);
  }
  return grupos;
}

export function alternarSeleccionMp(visibles: OperacionMp[], seleccionadas: string[], confirmada = (_op: OperacionMp) => false) {
  const elegibles = visibles.filter(op => !op.revisionPendiente && !op.provisional && (!op.pendienteConfirmacion || confirmada(op))).slice(0, 500).map(op => op.id);
  return elegibles.length && elegibles.every(id => seleccionadas.includes(id)) ? [] : elegibles;
}
