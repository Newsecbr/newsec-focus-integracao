import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { dataCurta, horaDoDia, horas, porcentagem, ROTULO_TIPO } from "./formato.js";
// ----------------------------------------------------------------------------
//  Composição do expediente (mesma ordem e cores do painel)
// ----------------------------------------------------------------------------
const FATIAS = [
    { campo: "minutos_produtivos", rotulo: "Produtivo", classe: "fx-produtivo" },
    { campo: "minutos_neutros", rotulo: "Neutro", classe: "fx-neutro" },
    { campo: "minutos_improdutivos", rotulo: "Improdutivo", classe: "fx-improdutivo" },
    { campo: "minutos_sem_classificar", rotulo: "Sem classificação", classe: "fx-sem-classificar" },
    { campo: "minutos_ociosos", rotulo: "Ocioso", classe: "fx-ocioso" },
    { campo: "minutos_bloqueado", rotulo: "Bloqueado", classe: "fx-bloqueado" },
    { campo: "minutos_sem_dados", rotulo: "Sem dados", classe: "fx-sem-dados" },
];
/** Barra empilhada: como o expediente foi usado. */
export function BarraExpediente({ linha }) {
    const partes = FATIAS.map((f) => ({ ...f, minutos: Math.max(0, Number(linha[f.campo] ?? 0)) }));
    const total = partes.reduce((s, p) => s + p.minutos, 0);
    if (total <= 0)
        return _jsx("span", { className: "fx-barra fx-barra-vazia", "aria-label": "Sem expediente no per\u00EDodo" });
    const descricao = partes
        .filter((p) => p.minutos > 0)
        .map((p) => `${p.rotulo}: ${horas(p.minutos)}`)
        .join(", ");
    return (_jsx("span", { className: "fx-barra", role: "img", "aria-label": descricao, title: descricao, children: partes
            .filter((p) => p.minutos > 0)
            .map((p) => (_jsx("span", { className: `fx-fatia ${p.classe}`, style: { width: `${(p.minutos / total) * 100}%` } }, p.campo))) }));
}
export function LegendaExpediente() {
    return (_jsx("ul", { className: "fx-legenda", "aria-label": "Legenda da composi\u00E7\u00E3o do expediente", children: FATIAS.map((f) => (_jsxs("li", { children: [_jsx("span", { className: `fx-ponto ${f.classe}`, "aria-hidden": "true" }), f.rotulo] }, f.campo))) }));
}
// ----------------------------------------------------------------------------
//  Resumo em números
// ----------------------------------------------------------------------------
export function ResumoIndice({ resumo, rotulo = "da empresa" }) {
    return (_jsxs("div", { className: "fx-resumo", children: [_jsx(Indicador, { titulo: `Índice médio ${rotulo}`, valor: porcentagem(resumo?.indice_medio), ajuda: "Tempo produtivo \u00F7 expediente da escala, m\u00E9dia simples por pessoa.", destaque: true }), _jsx(Indicador, { titulo: "Cobertura do expediente", valor: porcentagem(resumo?.aderencia_media), ajuda: "Parte do expediente em que o computador enviou registro." }), _jsx(Indicador, { titulo: "Pessoas com expediente", valor: String(resumo?.pessoas ?? 0), ajuda: "Pessoas com escala prevista no per\u00EDodo." })] }));
}
function Indicador({ titulo, valor, ajuda, destaque = false }) {
    return (_jsxs("div", { className: `fx-indicador${destaque ? " fx-indicador-destaque" : ""}`, children: [_jsx("span", { className: "fx-indicador-titulo", children: titulo }), _jsx("strong", { className: "fx-indicador-valor", children: valor }), _jsx("span", { className: "fx-indicador-ajuda", children: ajuda })] }));
}
// ----------------------------------------------------------------------------
//  Equipes
// ----------------------------------------------------------------------------
export function RankingEquipes({ equipes }) {
    const comBase = equipes.filter((e) => e.pessoas > 0);
    if (comBase.length === 0)
        return _jsx(EstadoVazio, { texto: "Nenhuma equipe com expediente no per\u00EDodo." });
    const maior = Math.max(1, ...comBase.map((e) => Number(e.indice_medio ?? 0)));
    return (_jsx("ol", { className: "fx-ranking", children: comBase.map((e, i) => (_jsxs("li", { className: "fx-ranking-item", children: [_jsx("span", { className: "fx-ranking-posicao", "aria-hidden": "true", children: i + 1 }), _jsxs("div", { className: "fx-ranking-corpo", children: [_jsxs("div", { className: "fx-ranking-linha", children: [_jsx("span", { className: "fx-ranking-nome", children: e.equipe }), _jsx("strong", { className: "fx-ranking-valor", children: porcentagem(e.indice_medio) })] }), _jsx("span", { className: "fx-trilho", "aria-hidden": "true", children: _jsx("span", { className: "fx-trilho-preenchido", style: { width: `${(Number(e.indice_medio ?? 0) / maior) * 100}%` } }) }), _jsxs("span", { className: "fx-ranking-detalhe", children: [e.pessoas, " ", e.pessoas === 1 ? "pessoa" : "pessoas", " \u00B7 cobertura ", porcentagem(e.aderencia_media)] })] })] }, e.equipe_id ?? `sem-${i}`))) }));
}
// ----------------------------------------------------------------------------
//  Evolução do índice (SVG, sem biblioteca)
// ----------------------------------------------------------------------------
export function GraficoEvolucao({ serie, agrupar = "dia" }) {
    const pontos = serie.filter((p) => p.indice_medio !== null);
    if (pontos.length === 0)
        return _jsx(EstadoVazio, { texto: "Ainda n\u00E3o h\u00E1 \u00EDndice para mostrar neste per\u00EDodo." });
    const L = 640, A = 200, M = { e: 36, d: 12, t: 12, b: 26 };
    const maxDado = Math.max(...pontos.map((p) => Number(p.indice_medio)));
    const topo = Math.max(10, Math.ceil(maxDado / 10) * 10);
    const x = (i) => M.e + (serie.length <= 1 ? (L - M.e - M.d) / 2 : (i / (serie.length - 1)) * (L - M.e - M.d));
    const y = (v) => M.t + (1 - v / topo) * (A - M.t - M.b);
    // Linha interrompida onde não há dado (dia sem expediente), em vez de ligar pontas.
    const trechos = [];
    let atual = "";
    serie.forEach((p, i) => {
        if (p.indice_medio === null) {
            if (atual)
                trechos.push(atual);
            atual = "";
            return;
        }
        atual += `${atual ? "L" : "M"}${x(i).toFixed(1)},${y(Number(p.indice_medio)).toFixed(1)}`;
    });
    if (atual)
        trechos.push(atual);
    const mensal = agrupar === "mes";
    const marcas = [0, Math.floor((serie.length - 1) / 2), serie.length - 1].filter((v, i, a) => a.indexOf(v) === i);
    const ultimo = pontos[pontos.length - 1];
    const resumo = `Índice médio de ${dataCurta(serie[0].balde, mensal)} a ${dataCurta(serie[serie.length - 1].balde, mensal)}. Último valor: ${porcentagem(ultimo.indice_medio)}.`;
    return (_jsxs("figure", { className: "fx-grafico", children: [_jsxs("svg", { viewBox: `0 0 ${L} ${A}`, role: "img", "aria-label": resumo, preserveAspectRatio: "none", children: [[0, topo / 2, topo].map((v) => (_jsxs("g", { children: [_jsx("line", { x1: M.e, x2: L - M.d, y1: y(v), y2: y(v), className: "fx-grafico-grade" }), _jsxs("text", { x: M.e - 6, y: y(v) + 4, textAnchor: "end", className: "fx-grafico-eixo", children: [v, "%"] })] }, v))), trechos.map((d, i) => (_jsx("path", { d: d, className: "fx-grafico-linha" }, i))), serie.map((p, i) => p.indice_medio === null ? null : (_jsx("circle", { cx: x(i), cy: y(Number(p.indice_medio)), r: 3, className: "fx-grafico-ponto", children: _jsx("title", { children: `${dataCurta(p.balde, mensal)}: ${porcentagem(p.indice_medio)} (${p.pessoas} pessoas)` }) }, p.balde))), marcas.map((i) => (_jsx("text", { x: x(i), y: A - 6, textAnchor: i === 0 ? "start" : i === serie.length - 1 ? "end" : "middle", className: "fx-grafico-eixo", children: dataCurta(serie[i].balde, mensal) }, i)))] }), _jsx("figcaption", { className: "fx-sr", children: resumo })] }));
}
// ----------------------------------------------------------------------------
//  Tabelas (viram cartões no celular — ver focus.css)
// ----------------------------------------------------------------------------
export function TabelaProdutividade({ linhas, mostrarEquipe = true }) {
    if (linhas.length === 0)
        return _jsx(EstadoVazio, { texto: "Nenhuma pessoa com registro ou expediente no per\u00EDodo." });
    const ordenadas = [...linhas].sort((a, b) => (b.indice ?? -1) - (a.indice ?? -1));
    return (_jsx(Tabela, { cabecalho: ["Pessoa", "Índice", "Composição do expediente", "Produtivo", "Expediente", "Cobertura"], children: ordenadas.map((l) => (_jsxs("tr", { children: [_jsxs("td", { "data-rotulo": "Pessoa", children: [_jsx("span", { className: "fx-nome", children: l.colaborador }), mostrarEquipe && _jsx("span", { className: "fx-sub", children: l.equipe ?? "Sem equipe" })] }), _jsxs("td", { "data-rotulo": "\u00CDndice", className: "fx-num", children: [_jsx("strong", { children: porcentagem(l.indice) }), l.aproximado && _jsx(Aproximado, {})] }), _jsx("td", { "data-rotulo": "Composi\u00E7\u00E3o", className: "fx-celula-barra", children: _jsx(BarraExpediente, { linha: l }) }), _jsx("td", { "data-rotulo": "Produtivo", className: "fx-num", children: horas(l.minutos_produtivos) }), _jsx("td", { "data-rotulo": "Expediente", className: "fx-num", children: horas(l.minutos_expediente) }), _jsx("td", { "data-rotulo": "Cobertura", className: "fx-num", children: porcentagem(l.aderencia) })] }, l.colaborador_id))) }));
}
export function TabelaJornada({ linhas, mostrarEquipe = true }) {
    if (linhas.length === 0)
        return _jsx(EstadoVazio, { texto: "Nenhuma jornada no per\u00EDodo." });
    return (_jsx(Tabela, { cabecalho: ["Pessoa", "Escala", "Cobertura", "Início médio", "Fim médio", "Dias com registro", "Fora da escala"], children: linhas.map((l) => (_jsxs("tr", { children: [_jsxs("td", { "data-rotulo": "Pessoa", children: [_jsx("span", { className: "fx-nome", children: l.colaborador }), mostrarEquipe && _jsx("span", { className: "fx-sub", children: l.equipe ?? "Sem equipe" })] }), _jsx("td", { "data-rotulo": "Escala", children: l.escala ?? "—" }), _jsxs("td", { "data-rotulo": "Cobertura", className: "fx-num", children: [porcentagem(l.cobertura), l.aproximado && _jsx(Aproximado, {})] }), _jsxs("td", { "data-rotulo": "In\u00EDcio m\u00E9dio", className: "fx-num", children: [horaDoDia(l.primeiro_registro_medio), l.horarios_por_bloco && _jsx(Aproximado, { texto: "Estimado em blocos de 15 minutos" })] }), _jsx("td", { "data-rotulo": "Fim m\u00E9dio", className: "fx-num", children: horaDoDia(l.ultimo_registro_medio) }), _jsxs("td", { "data-rotulo": "Dias com registro", className: "fx-num", children: [l.dias_com_registro, " de ", l.dias_com_expediente] }), _jsx("td", { "data-rotulo": "Fora da escala", className: "fx-num", children: horas(l.minutos_ativos_fora) })] }, l.colaborador_id))) }));
}
export function TabelaAplicativos({ itens }) {
    if (itens.length === 0)
        return _jsx(EstadoVazio, { texto: "Nenhum aplicativo ou site usado no per\u00EDodo." });
    return (_jsx(Tabela, { cabecalho: ["Aplicativo ou site", "Classificação", "Tempo de uso", "Pessoas", "Dias"], children: itens.map((a) => (_jsxs("tr", { children: [_jsxs("td", { "data-rotulo": "Aplicativo ou site", children: [_jsx("span", { className: "fx-nome", children: a.alvo }), _jsxs("span", { className: "fx-sub", children: [a.eh_site ? "Site" : "Aplicativo", a.categoria_nome ? ` · ${a.categoria_nome}` : ""] })] }), _jsx("td", { "data-rotulo": "Classifica\u00E7\u00E3o", children: _jsx("span", { className: `fx-etiqueta fx-etiqueta-${(a.tipo ?? "SEM").toLowerCase()}`, children: a.tipo ? ROTULO_TIPO[a.tipo] : "Sem classificação" }) }), _jsx("td", { "data-rotulo": "Tempo de uso", className: "fx-num", children: horas(a.minutos) }), _jsx("td", { "data-rotulo": "Pessoas", className: "fx-num", children: a.pessoas }), _jsx("td", { "data-rotulo": "Dias", className: "fx-num", children: a.dias })] }, a.alvo))) }));
}
// ----------------------------------------------------------------------------
//  Peças de apoio
// ----------------------------------------------------------------------------
/** Caixa com título para agrupar um bloco. */
export function Bloco({ titulo, descricao, acoes, children, style }) {
    return (_jsxs("section", { className: "fx-bloco", style: style, children: [_jsxs("header", { className: "fx-bloco-cabecalho", children: [_jsxs("div", { children: [_jsx("h2", { className: "fx-bloco-titulo", children: titulo }), descricao && _jsx("p", { className: "fx-bloco-descricao", children: descricao })] }), acoes] }), children] }));
}
export function EstadoVazio({ texto }) {
    return _jsx("p", { className: "fx-vazio", children: texto });
}
function Aproximado({ texto = "Valor aproximado: escala fora de :00, :15, :30 ou :45" }) {
    return (_jsx("span", { className: "fx-aproximado", title: texto, "aria-label": texto, children: "~" }));
}
function Tabela({ cabecalho, children }) {
    return (_jsx("div", { className: "fx-tabela-moldura", children: _jsxs("table", { className: "fx-tabela", children: [_jsx("thead", { children: _jsx("tr", { children: cabecalho.map((c) => (_jsx("th", { scope: "col", children: c }, c))) }) }), _jsx("tbody", { children: children })] }) }));
}
