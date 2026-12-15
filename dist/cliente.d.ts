import { type ReactNode } from "react";
import type { Agrupamento } from "./gerado/tipos.js";
export interface Periodo {
    /** Primeiro dia, AAAA-MM-DD (no fuso da empresa). */
    inicio: string;
    /** Último dia, AAAA-MM-DD, incluído. */
    fim: string;
}
export interface OpcoesPainel extends Periodo {
    /** Rota do seu servidor que repassa ao Focus. Padrão: "/api/focus". */
    endpoint?: string;
    /** Cor principal e outros ajustes visuais (variáveis --fx-*). */
    tema?: {
        cor?: string;
        fonte?: string;
        fundo?: string;
    };
}
interface Estado<T> {
    dados: T | null;
    meta?: Record<string, unknown>;
    carregando: boolean;
    erro: string | null;
}
/** Busca um recurso na rota do seu servidor. Refaz quando os parâmetros mudam. */
export declare function useFocus<T>(recurso: string, parametros?: Record<string, string | number | undefined>, endpoint?: string): Estado<T>;
/** Raiz com a classe .fx e o tema. Todo painel já vem dentro de uma. */
export declare function FocusTema({ tema, children }: {
    tema?: OpcoesPainel["tema"];
    children: ReactNode;
}): import("react").JSX.Element;
/** Índice médio, evolução e ranking de equipes. */
export declare function FocusVisaoGeral({ inicio, fim, endpoint, tema, agrupar }: OpcoesPainel & {
    agrupar?: Agrupamento;
}): import("react").JSX.Element;
/** Ranking de equipes. */
export declare function FocusEquipes({ inicio, fim, endpoint, tema }: OpcoesPainel): import("react").JSX.Element;
/** Pessoas com índice e composição do expediente. */
export declare function FocusPessoas({ inicio, fim, endpoint, tema, equipe }: OpcoesPainel & {
    equipe?: string;
}): import("react").JSX.Element;
/** Cobertura do expediente e horários médios. */
export declare function FocusJornada({ inicio, fim, endpoint, tema, equipe }: OpcoesPainel & {
    equipe?: string;
}): import("react").JSX.Element;
/** Aplicativos e sites mais usados. */
export declare function FocusAplicativos({ inicio, fim, endpoint, tema, filtro, limite }: OpcoesPainel & {
    filtro?: "todos" | "aplicativos" | "sites" | "sem_classificacao";
    limite?: number;
}): import("react").JSX.Element;
export {};
