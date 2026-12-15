// ============================================================================
//  @newsec/focus-react/servidor — funções para o SERVIDOR do seu sistema.
//
//  A chave de API do Focus enxerga a empresa inteira e nunca pode ir para o
//  navegador. Tudo aqui roda no servidor (rota de API do Next.js, Express,
//  Remix, Bun, Deno...), com a chave numa variável de ambiente.
//
//    • criarAcessoFocus()  — o botão "Focus": cria o link do Focus embutido.
//    • lerFocus()          — lê um recurso da API (para montar suas telas).
//    • criarRotaFocus()    — rota pronta que os componentes React chamam.
// ============================================================================

/** Endereço da API v1 do Focus. Pode ser trocado por FOCUS_API_URL. */
export const URL_PADRAO_FOCUS = "https://auwotdrgxjrrhhhmmekc.supabase.co/functions/v1/focus-api/v1";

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
  tema?: { cor?: string; logo?: string; titulo?: string };
}

export class ErroFocus extends Error {
  constructor(public status: number, mensagem: string) {
    super(mensagem);
    this.name = "ErroFocus";
  }
}

/** FOCUS_API_URL, se o ambiente tiver process.env (Node, Bun, Next). */
const urlDoAmbiente = () =>
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.FOCUS_API_URL;

const base = (op: OpcoesFocus) => (op.url ?? urlDoAmbiente() ?? URL_PADRAO_FOCUS).replace(/\/$/, "");

async function corpoOuErro(resposta: Response) {
  const corpo = (await resposta.json().catch(() => ({}))) as { dados?: unknown; meta?: Record<string, unknown>; erro?: string };
  if (!resposta.ok) throw new ErroFocus(resposta.status, corpo.erro ?? `Focus respondeu ${resposta.status}.`);
  return corpo;
}

/**
 * Cria o link do Focus embutido para quem clicou no botão. O link vale uma vez
 * só, por 5 minutos — gere um novo a cada clique e abra em seguida (iframe ou
 * aba nova). Depois de aberto, o acesso dura 4 horas.
 */
export async function criarAcessoFocus(op: OpcoesFocus, acesso: AcessoFocus = {}): Promise<{ url: string; expira_em: string }> {
  const resposta = await fetch(`${base(op)}/sessoes`, {
    method: "POST",
    headers: { Authorization: `Bearer ${op.chave}`, "Content-Type": "application/json" },
    body: JSON.stringify(acesso),
    cache: "no-store",
  });
  return (await corpoOuErro(resposta)).dados as { url: string; expira_em: string };
}

/** Lê um recurso da API (ex.: "produtividade/equipes"). */
export async function lerFocus<T = unknown>(
  op: OpcoesFocus,
  recurso: string,
  parametros: Record<string, string | number | undefined> = {},
): Promise<{ dados: T; meta?: Record<string, unknown> }> {
  const query = new URLSearchParams(
    Object.entries(parametros).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)]),
  ).toString();
  const resposta = await fetch(`${base(op)}/${recurso}${query ? `?${query}` : ""}`, {
    headers: { Authorization: `Bearer ${op.chave}` },
    cache: "no-store",
  });
  const corpo = await corpoOuErro(resposta);
  return { dados: corpo.dados as T, meta: corpo.meta };
}

/** Recursos de leitura que a rota pronta repassa. */
export const RECURSOS_FOCUS = [
  "empresa", "equipes", "pessoas", "produtividade", "produtividade/diaria", "produtividade/serie",
  "produtividade/equipes", "horas-extras", "jornada", "aplicativos", "estacoes",
] as const;

const PARAMETROS = ["inicio", "fim", "equipe", "pessoa", "busca", "situacao", "agrupar", "filtro", "limite", "pagina"];

export interface OpcoesRota extends OpcoesFocus {
  /** Prefixo da rota no seu sistema. Padrão: "/api/focus". */
  prefixo?: string;
  /**
   * Quem está pedindo e o que pode ver. OBRIGATÓRIO: confira aqui o login do
   * seu sistema. Devolva false para negar, {} para a empresa inteira ou
   * { equipe: "<id>" } para prender a pessoa a uma equipe.
   */
  autorizar: (req: Request) => Promise<false | { equipe?: string }>;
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
export function criarRotaFocus(op: OpcoesRota): (req: Request) => Promise<Response> {
  const prefixo = (op.prefixo ?? "/api/focus").replace(/\/$/, "");
  return async (req) => {
    const json = (corpo: unknown, status: number) =>
      new Response(JSON.stringify(corpo), {
        status,
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store" },
      });

    const permissao = await op.autorizar(req);
    if (!permissao) return json({ erro: "Sem permissão." }, 403);

    const url = new URL(req.url);
    const recurso = url.pathname.startsWith(prefixo) ? url.pathname.slice(prefixo.length).replace(/^\/|\/$/g, "") : "";
    if (!(RECURSOS_FOCUS as readonly string[]).includes(recurso)) return json({ erro: "Recurso não encontrado." }, 404);

    const parametros: Record<string, string> = {};
    for (const nome of PARAMETROS) {
      const valor = url.searchParams.get(nome);
      if (valor !== null) parametros[nome] = valor;
    }
    // Pessoa presa a uma equipe: a equipe da permissão manda, o pedido não.
    if (permissao.equipe) parametros.equipe = permissao.equipe;
    if (permissao.equipe && (recurso === "equipes" || recurso === "estacoes" || recurso === "empresa")) {
      // Estes recursos não filtram por equipe na API; filtramos aqui.
      try {
        const r = await lerFocus<Array<{ id?: string; equipe_id?: string }>>(op, recurso, parametros);
        const dados = Array.isArray(r.dados)
          ? r.dados.filter((x) => (x.id ?? x.equipe_id) === permissao.equipe)
          : r.dados;
        return json({ dados, meta: r.meta }, 200);
      } catch (e) {
        return json({ erro: e instanceof ErroFocus ? e.message : "Falha ao consultar o Focus." }, e instanceof ErroFocus ? e.status : 502);
      }
    }

    try {
      return json(await lerFocus(op, recurso, parametros), 200);
    } catch (e) {
      return json({ erro: e instanceof ErroFocus ? e.message : "Falha ao consultar o Focus." }, e instanceof ErroFocus ? e.status : 502);
    }
  };
}
