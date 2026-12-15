"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// ============================================================================
//  @newsec/focus-react — painéis prontos para o navegador.
//
//  Os painéis buscam os dados na rota do SEU servidor (padrão /api/focus, ver
//  criarRotaFocus em "@newsec/focus-react/servidor"), nunca direto no Focus:
//  a chave de API fica no servidor. Visual pelas variáveis CSS --fx-* de
//  "@newsec/focus-react/estilos.css".
// ============================================================================
import { useEffect, useState } from "react";
import { Bloco, EstadoVazio, GraficoEvolucao, LegendaExpediente, RankingEquipes, ResumoIndice, TabelaAplicativos, TabelaJornada, TabelaProdutividade, } from "./gerado/componentes.js";
/** Busca um recurso na rota do seu servidor. Refaz quando os parâmetros mudam. */
export function useFocus(recurso, parametros = {}, endpoint = "/api/focus") {
    const query = new URLSearchParams(Object.entries(parametros).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString();
    const [estado, setEstado] = useState({ dados: null, carregando: true, erro: null });
    useEffect(() => {
        const controle = new AbortController();
        setEstado((e) => ({ ...e, carregando: true, erro: null }));
        fetch(`${endpoint.replace(/\/$/, "")}/${recurso}${query ? `?${query}` : ""}`, { signal: controle.signal })
            .then(async (r) => {
            const corpo = (await r.json().catch(() => ({})));
            if (!r.ok)
                throw new Error(corpo.erro ?? `Erro ${r.status}`);
            setEstado({ dados: corpo.dados ?? null, meta: corpo.meta, carregando: false, erro: null });
        })
            .catch((e) => {
            if (controle.signal.aborted)
                return;
            setEstado({ dados: null, carregando: false, erro: e instanceof Error ? e.message : "Falha ao carregar." });
        });
        return () => controle.abort();
    }, [endpoint, recurso, query]);
    return estado;
}
/** Raiz com a classe .fx e o tema. Todo painel já vem dentro de uma. */
export function FocusTema({ tema, children }) {
    const estilo = {
        ...(tema?.cor ? { "--fx-cor": tema.cor } : {}),
        ...(tema?.fonte ? { "--fx-fonte": tema.fonte } : {}),
        ...(tema?.fundo ? { "--fx-fundo": tema.fundo } : {}),
    };
    return (_jsx("div", { className: "fx", style: estilo, children: children }));
}
function Situacao({ estado, children }) {
    if (estado.carregando && !estado.dados)
        return _jsx("p", { className: "fx-vazio", "aria-busy": "true", children: "Carregando\u2026" });
    if (estado.erro)
        return _jsxs("p", { className: "fx-vazio", role: "alert", children: ["N\u00E3o foi poss\u00EDvel carregar: ", estado.erro] });
    return _jsx(_Fragment, { children: children() });
}
/** Índice médio, evolução e ranking de equipes. */
export function FocusVisaoGeral({ inicio, fim, endpoint, tema, agrupar = "dia" }) {
    const equipes = useFocus("produtividade/equipes", { inicio, fim }, endpoint);
    const serie = useFocus("produtividade/serie", { inicio, fim, agrupar }, endpoint);
    return (_jsxs(FocusTema, { tema: tema, children: [_jsx(Situacao, { estado: equipes, children: () => _jsx(ResumoIndice, { resumo: (equipes.meta?.empresa ?? null) }) }), _jsxs("div", { className: "fx-grade-2", style: { display: "grid", gap: 16, marginTop: 16, gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }, children: [_jsx(Bloco, { titulo: "Evolu\u00E7\u00E3o do \u00EDndice", children: _jsx(Situacao, { estado: serie, children: () => _jsx(GraficoEvolucao, { serie: serie.dados ?? [], agrupar: agrupar }) }) }), _jsx(Bloco, { titulo: "Equipes", descricao: "M\u00E9dia simples do \u00EDndice de cada pessoa.", style: { marginTop: 0 }, children: _jsx(Situacao, { estado: equipes, children: () => _jsx(RankingEquipes, { equipes: equipes.dados ?? [] }) }) })] })] }));
}
/** Ranking de equipes. */
export function FocusEquipes({ inicio, fim, endpoint, tema }) {
    const equipes = useFocus("produtividade/equipes", { inicio, fim }, endpoint);
    return (_jsx(FocusTema, { tema: tema, children: _jsx(Bloco, { titulo: "Equipes", descricao: "M\u00E9dia simples do \u00EDndice de cada pessoa com expediente.", children: _jsx(Situacao, { estado: equipes, children: () => _jsx(RankingEquipes, { equipes: equipes.dados ?? [] }) }) }) }));
}
/** Pessoas com índice e composição do expediente. */
export function FocusPessoas({ inicio, fim, endpoint, tema, equipe }) {
    const pessoas = useFocus("produtividade", { inicio, fim, equipe }, endpoint);
    return (_jsx(FocusTema, { tema: tema, children: _jsx(Bloco, { titulo: "Pessoas", descricao: "Do maior para o menor \u00EDndice. A barra mostra como o expediente foi usado.", children: _jsx(Situacao, { estado: pessoas, children: () => (_jsxs(_Fragment, { children: [_jsx(TabelaProdutividade, { linhas: pessoas.dados ?? [] }), _jsx(LegendaExpediente, {})] })) }) }) }));
}
/** Cobertura do expediente e horários médios. */
export function FocusJornada({ inicio, fim, endpoint, tema, equipe }) {
    const jornada = useFocus("jornada", { inicio, fim, equipe }, endpoint);
    return (_jsx(FocusTema, { tema: tema, children: _jsx(Bloco, { titulo: "Jornada", descricao: "Hor\u00E1rios no fuso da empresa.", children: _jsx(Situacao, { estado: jornada, children: () => _jsx(TabelaJornada, { linhas: jornada.dados ?? [] }) }) }) }));
}
/** Aplicativos e sites mais usados. */
export function FocusAplicativos({ inicio, fim, endpoint, tema, filtro = "todos", limite = 25 }) {
    const apps = useFocus("aplicativos", { inicio, fim, filtro, limite }, endpoint);
    return (_jsx(FocusTema, { tema: tema, children: _jsx(Bloco, { titulo: "Aplicativos e sites", descricao: "Do mais usado para o menos usado.", children: _jsx(Situacao, { estado: apps, children: () => (apps.dados?.length ? _jsx(TabelaAplicativos, { itens: apps.dados }) : _jsx(EstadoVazio, { texto: "Nada usado no per\u00EDodo." })) }) }) }));
}
