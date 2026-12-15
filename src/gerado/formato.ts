// GERADO a partir do painel do NewSec Focus (scripts/exportar-pacote-react.mjs). Não edite aqui.
// Formatação em pt-BR usada pelos componentes do Focus. Portátil (sem dependências).

const numero1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 16.45 → "16,5%"; null → "—". */
export function porcentagem(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || Number.isNaN(Number(valor))) return "—";
  return `${numero1.format(Number(valor))}%`;
}

/** 135 → "2h 15min"; 40 → "40min". */
export function horas(minutos: number | null | undefined): string {
  const m = Math.max(0, Math.round(Number(minutos ?? 0)));
  const h = Math.floor(m / 60);
  const resto = m % 60;
  if (h === 0) return `${resto}min`;
  return resto === 0 ? `${h}h` : `${h}h ${String(resto).padStart(2, "0")}min`;
}

/** Minutos desde a meia-noite → "08:05". */
export function horaDoDia(minutos: number | null | undefined): string {
  if (minutos === null || minutos === undefined) return "—";
  const m = Math.round(Number(minutos));
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** "2026-12-15" → "15/12" (ou "12/2026" no agrupamento mensal). */
export function dataCurta(dia: string, mensal = false): string {
  const [ano, mes, d] = dia.slice(0, 10).split("-");
  return mensal ? `${mes}/${ano}` : `${d}/${mes}`;
}

export const ROTULO_TIPO: Record<string, string> = {
  PRODUCTIVE: "Produtivo",
  NEUTRAL: "Neutro",
  UNPRODUCTIVE: "Improdutivo",
};
