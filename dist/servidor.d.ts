/** Endereço da API v1 do Focus. Pode ser trocado por FOCUS_API_URL. */
export declare const URL_PADRAO_FOCUS = "https://auwotdrgxjrrhhhmmekc.supabase.co/functions/v1/focus-api/v1";
export interface OpcoesFocus {
    /** Chave de API da empresa (fk_...). Use process.env.FOCUS_API_CHAVE. */
    chave: string;
    /** Endereço da API, se diferente do padrão. */
    url?: string;
}
export interface AcessoFocus {
    /** Quem está abrindo (aparece no cabeçalho do Focus). */
    nome?: string;
    /** "empresa" (padrão) ou "equipe". */
    escopo?: "empresa" | "equipe";
    /** Id da equipe (de /v1/equipes), obrigatório quando escopo = "equipe". */
    equipe?: string;
    /** Aparência: cor principal (#rrggbb), logo (https://) e título. */
    tema?: {
        cor?: string;
        logo?: string;
        titulo?: string;
    };
}
export declare class ErroFocus extends Error {
    status: number;
    constructor(status: number, mensagem: string);
}
/**
 * Cria o link do Focus embutido para quem clicou no botão. O link vale uma vez
 * só, por 5 minutos — gere um novo a cada clique e abra em seguida (iframe ou
 * aba nova). Depois de aberto, o acesso dura 4 horas.
 */
export declare function criarAcessoFocus(op: OpcoesFocus, acesso?: AcessoFocus): Promise<{
    url: string;
    expira_em: string;
}>;
/** Lê um recurso da API (ex.: "produtividade/equipes"). */
export declare function lerFocus<T = unknown>(op: OpcoesFocus, recurso: string, parametros?: Record<string, string | number | undefined>): Promise<{
    dados: T;
    meta?: Record<string, unknown>;
}>;
/** Recursos de leitura que a rota pronta repassa. */
export declare const RECURSOS_FOCUS: readonly ["empresa", "equipes", "pessoas", "produtividade", "produtividade/diaria", "produtividade/serie", "produtividade/equipes", "horas-extras", "jornada", "aplicativos", "estacoes"];
export interface OpcoesRota extends OpcoesFocus {
    /** Prefixo da rota no seu sistema. Padrão: "/api/focus". */
    prefixo?: string;
    /**
     * Quem está pedindo e o que pode ver. OBRIGATÓRIO: confira aqui o login do
     * seu sistema. Devolva false para negar, {} para a empresa inteira ou
     * { equipe: "<id>" } para prender a pessoa a uma equipe.
     */
    autorizar: (req: Request) => Promise<false | {
        equipe?: string;
    }>;
}
/**
 * Rota GET pronta para os componentes React. No Next.js (App Router):
 *
 *   // app/api/focus/[...recurso]/route.ts
 *   import { criarRotaFocus } from "@newsec/focus-react/servidor";
 *   export const GET = criarRotaFocus({
 *     chave: process.env.FOCUS_API_CHAVE!,
 *     autorizar: async () => ((await meuLogin()) ? {} : false),
 *   });
 */
export declare function criarRotaFocus(op: OpcoesRota): (req: Request) => Promise<Response>;
