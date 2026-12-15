"use client";

// ============================================================================
//  @newsec/focus-react — painéis prontos para o navegador.
//
//  Os painéis buscam os dados na rota do SEU servidor (padrão /api/focus, ver
//  criarRotaFocus em "@newsec/focus-react/servidor"), nunca direto no Focus:
//  a chave de API fica no servidor. Visual pelas variáveis CSS --fx-* de
//  "@newsec/focus-react/estilos.css".
// ============================================================================

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  Bloco,
  EstadoVazio,
  GraficoEvolucao,
  LegendaExpediente,
  RankingEquipes,
  ResumoIndice,
  TabelaAplicativos,
  TabelaJornada,
  TabelaProdutividade,
} from "./gerado/componentes.js";
import type {
  Agrupamento,
  EquipeResumo,
  ItemAplicativo,
  LinhaJornada,
  LinhaProdutividade,
  PontoSerie,
  ResumoGeral,
} from "./gerado/tipos.js";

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
  tema?: { cor?: string; fonte?: string; fundo?: string };
}

interface Estado<T> {
  dados: T | null;
  meta?: Record<string, unknown>;
  carregando: boolean;
  erro: string | null;
}

/** Busca um recurso na rota do seu servidor. Refaz quando os parâmetros mudam. */
export function useFocus<T>(
  recurso: string,
  parametros: Record<string, string | number | undefined> = {},
  endpoint = "/api/focus",
): Estado<T> {
  const query = new URLSearchParams(
    Object.entries(parametros).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)]),
  ).toString();
  const [estado, setEstado] = useState<Estado<T>>({ dados: null, carregando: true, erro: null });

  useEffect(() => {
    const controle = new AbortController();
    setEstado((e) => ({ ...e, carregando: true, erro: null }));
    fetch(`${endpoint.replace(/\/$/, "")}/${recurso}${query ? `?${query}` : ""}`, { signal: controle.signal })
      .then(async (r) => {
        const corpo = (await r.json().catch(() => ({}))) as { dados?: T; meta?: Record<string, unknown>; erro?: string };
        if (!r.ok) throw new Error(corpo.erro ?? `Erro ${r.status}`);
        setEstado({ dados: corpo.dados ?? null, meta: corpo.meta, carregando: false, erro: null });
      })
      .catch((e: unknown) => {
        if (controle.signal.aborted) return;
        setEstado({ dados: null, carregando: false, erro: e instanceof Error ? e.message : "Falha ao carregar." });
      });
    return () => controle.abort();
  }, [endpoint, recurso, query]);

  return estado;
}

/** Raiz com a classe .fx e o tema. Todo painel já vem dentro de uma. */
export function FocusTema({ tema, children }: { tema?: OpcoesPainel["tema"]; children: ReactNode }) {
  const estilo = {
    ...(tema?.cor ? { "--fx-cor": tema.cor } : {}),
    ...(tema?.fonte ? { "--fx-fonte": tema.fonte } : {}),
    ...(tema?.fundo ? { "--fx-fundo": tema.fundo } : {}),
  } as CSSProperties;
  return (
    <div className="fx" style={estilo}>
      {children}
    </div>
  );
}

function Situacao({ estado, children }: { estado: Estado<unknown>; children: () => ReactNode }) {
  if (estado.carregando && !estado.dados) return <p className="fx-vazio" aria-busy="true">Carregando…</p>;
  if (estado.erro) return <p className="fx-vazio" role="alert">Não foi possível carregar: {estado.erro}</p>;
  return <>{children()}</>;
}

/** Índice médio, evolução e ranking de equipes. */
export function FocusVisaoGeral({ inicio, fim, endpoint, tema, agrupar = "dia" }: OpcoesPainel & { agrupar?: Agrupamento }) {
  const equipes = useFocus<EquipeResumo[]>("produtividade/equipes", { inicio, fim }, endpoint);
  const serie = useFocus<PontoSerie[]>("produtividade/serie", { inicio, fim, agrupar }, endpoint);
  return (
    <FocusTema tema={tema}>
      <Situacao estado={equipes}>
        {() => <ResumoIndice resumo={(equipes.meta?.empresa ?? null) as ResumoGeral | null} />}
      </Situacao>
      <div className="fx-grade-2" style={{ display: "grid", gap: 16, marginTop: 16, gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
        <Bloco titulo="Evolução do índice">
          <Situacao estado={serie}>{() => <GraficoEvolucao serie={serie.dados ?? []} agrupar={agrupar} />}</Situacao>
        </Bloco>
        <Bloco titulo="Equipes" descricao="Média simples do índice de cada pessoa." style={{ marginTop: 0 }}>
          <Situacao estado={equipes}>{() => <RankingEquipes equipes={equipes.dados ?? []} />}</Situacao>
        </Bloco>
      </div>
    </FocusTema>
  );
}

/** Ranking de equipes. */
export function FocusEquipes({ inicio, fim, endpoint, tema }: OpcoesPainel) {
  const equipes = useFocus<EquipeResumo[]>("produtividade/equipes", { inicio, fim }, endpoint);
  return (
    <FocusTema tema={tema}>
      <Bloco titulo="Equipes" descricao="Média simples do índice de cada pessoa com expediente.">
        <Situacao estado={equipes}>{() => <RankingEquipes equipes={equipes.dados ?? []} />}</Situacao>
      </Bloco>
    </FocusTema>
  );
}

/** Pessoas com índice e composição do expediente. */
export function FocusPessoas({ inicio, fim, endpoint, tema, equipe }: OpcoesPainel & { equipe?: string }) {
  const pessoas = useFocus<LinhaProdutividade[]>("produtividade", { inicio, fim, equipe }, endpoint);
  return (
    <FocusTema tema={tema}>
      <Bloco titulo="Pessoas" descricao="Do maior para o menor índice. A barra mostra como o expediente foi usado.">
        <Situacao estado={pessoas}>
          {() => (
            <>
              <TabelaProdutividade linhas={pessoas.dados ?? []} />
              <LegendaExpediente />
            </>
          )}
        </Situacao>
      </Bloco>
    </FocusTema>
  );
}

/** Cobertura do expediente e horários médios. */
export function FocusJornada({ inicio, fim, endpoint, tema, equipe }: OpcoesPainel & { equipe?: string }) {
  const jornada = useFocus<LinhaJornada[]>("jornada", { inicio, fim, equipe }, endpoint);
  return (
    <FocusTema tema={tema}>
      <Bloco titulo="Jornada" descricao="Horários no fuso da empresa.">
        <Situacao estado={jornada}>{() => <TabelaJornada linhas={jornada.dados ?? []} />}</Situacao>
      </Bloco>
    </FocusTema>
  );
}

/** Aplicativos e sites mais usados. */
export function FocusAplicativos({ inicio, fim, endpoint, tema, filtro = "todos", limite = 25 }: OpcoesPainel & {
  filtro?: "todos" | "aplicativos" | "sites" | "sem_classificacao";
  limite?: number;
}) {
  const apps = useFocus<ItemAplicativo[]>("aplicativos", { inicio, fim, filtro, limite }, endpoint);
  return (
    <FocusTema tema={tema}>
      <Bloco titulo="Aplicativos e sites" descricao="Do mais usado para o menos usado.">
        <Situacao estado={apps}>
          {() => (apps.dados?.length ? <TabelaAplicativos itens={apps.dados} /> : <EstadoVazio texto="Nada usado no período." />)}
        </Situacao>
      </Bloco>
    </FocusTema>
  );
}
