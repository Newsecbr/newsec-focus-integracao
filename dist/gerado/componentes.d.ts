import type { CSSProperties, ReactNode } from "react";
import type { Agrupamento, EquipeResumo, ItemAplicativo, LinhaJornada, LinhaProdutividade, MinutosExpediente, PontoSerie, ResumoGeral } from "./tipos.js";
/** Barra empilhada: como o expediente foi usado. */
export declare function BarraExpediente({ linha }: {
    linha: MinutosExpediente;
}): import("react").JSX.Element;
export declare function LegendaExpediente(): import("react").JSX.Element;
export declare function ResumoIndice({ resumo, rotulo }: {
    resumo: ResumoGeral | null;
    rotulo?: string;
}): import("react").JSX.Element;
export declare function RankingEquipes({ equipes }: {
    equipes: EquipeResumo[];
}): import("react").JSX.Element;
export declare function GraficoEvolucao({ serie, agrupar }: {
    serie: PontoSerie[];
    agrupar?: Agrupamento;
}): import("react").JSX.Element;
export declare function TabelaProdutividade({ linhas, mostrarEquipe }: {
    linhas: LinhaProdutividade[];
    mostrarEquipe?: boolean;
}): import("react").JSX.Element;
export declare function TabelaJornada({ linhas, mostrarEquipe }: {
    linhas: LinhaJornada[];
    mostrarEquipe?: boolean;
}): import("react").JSX.Element;
export declare function TabelaAplicativos({ itens }: {
    itens: ItemAplicativo[];
}): import("react").JSX.Element;
/** Caixa com título para agrupar um bloco. */
export declare function Bloco({ titulo, descricao, acoes, children, style }: {
    titulo: string;
    descricao?: string;
    acoes?: ReactNode;
    children: ReactNode;
    style?: CSSProperties;
}): import("react").JSX.Element;
export declare function EstadoVazio({ texto }: {
    texto: string;
}): import("react").JSX.Element;
