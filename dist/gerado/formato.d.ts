/** 16.45 → "16,5%"; null → "—". */
export declare function porcentagem(valor: number | null | undefined): string;
/** 135 → "2h 15min"; 40 → "40min". */
export declare function horas(minutos: number | null | undefined): string;
/** Minutos desde a meia-noite → "08:05". */
export declare function horaDoDia(minutos: number | null | undefined): string;
/** "2026-12-15" → "15/12" (ou "12/2026" no agrupamento mensal). */
export declare function dataCurta(dia: string, mensal?: boolean): string;
export declare const ROTULO_TIPO: Record<string, string>;
