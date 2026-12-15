// GERADO a partir do painel do NewSec Focus (scripts/exportar-pacote-react.mjs). Não edite aqui.
// ============================================================================
//  Componentes visuais do NewSec Focus — telas embutidas e pacote React.
//
//  Só apresentação: recebem os dados como a API devolve e não buscam nada.
//  Visual por variáveis CSS (focus.css), para o CRM trocar cor, fonte e fundo
//  sem mexer no código. Mesma paleta do expediente do painel.
// ============================================================================

import type { CSSProperties, ReactNode } from "react";
import { dataCurta, horaDoDia, horas, porcentagem, ROTULO_TIPO } from "./formato.js";
import type {
  Agrupamento,
  EquipeResumo,
  ItemAplicativo,
  LinhaJornada,
  LinhaProdutividade,
  MinutosExpediente,
  PontoSerie,
  ResumoGeral,
} from "./tipos.js";

// ----------------------------------------------------------------------------
//  Composição do expediente (mesma ordem e cores do painel)
// ----------------------------------------------------------------------------

const FATIAS: { campo: keyof MinutosExpediente; rotulo: string; classe: string }[] = [
  { campo: "minutos_produtivos", rotulo: "Produtivo", classe: "fx-produtivo" },
  { campo: "minutos_neutros", rotulo: "Neutro", classe: "fx-neutro" },
  { campo: "minutos_improdutivos", rotulo: "Improdutivo", classe: "fx-improdutivo" },
  { campo: "minutos_sem_classificar", rotulo: "Sem classificação", classe: "fx-sem-classificar" },
  { campo: "minutos_ociosos", rotulo: "Ocioso", classe: "fx-ocioso" },
  { campo: "minutos_bloqueado", rotulo: "Bloqueado", classe: "fx-bloqueado" },
  { campo: "minutos_sem_dados", rotulo: "Sem dados", classe: "fx-sem-dados" },
];

/** Barra empilhada: como o expediente foi usado. */
export function BarraExpediente({ linha }: { linha: MinutosExpediente }) {
  const partes = FATIAS.map((f) => ({ ...f, minutos: Math.max(0, Number(linha[f.campo] ?? 0)) }));
  const total = partes.reduce((s, p) => s + p.minutos, 0);
  if (total <= 0) return <span className="fx-barra fx-barra-vazia" aria-label="Sem expediente no período" />;
  const descricao = partes
    .filter((p) => p.minutos > 0)
    .map((p) => `${p.rotulo}: ${horas(p.minutos)}`)
    .join(", ");
  return (
    <span className="fx-barra" role="img" aria-label={descricao} title={descricao}>
      {partes
        .filter((p) => p.minutos > 0)
        .map((p) => (
          <span key={p.campo} className={`fx-fatia ${p.classe}`} style={{ width: `${(p.minutos / total) * 100}%` }} />
        ))}
    </span>
  );
}

export function LegendaExpediente() {
  return (
    <ul className="fx-legenda" aria-label="Legenda da composição do expediente">
      {FATIAS.map((f) => (
        <li key={f.campo}>
          <span className={`fx-ponto ${f.classe}`} aria-hidden="true" />
          {f.rotulo}
        </li>
      ))}
    </ul>
  );
}

// ----------------------------------------------------------------------------
//  Resumo em números
// ----------------------------------------------------------------------------

export function ResumoIndice({ resumo, rotulo = "da empresa" }: { resumo: ResumoGeral | null; rotulo?: string }) {
  return (
    <div className="fx-resumo">
      <Indicador
        titulo={`Índice médio ${rotulo}`}
        valor={porcentagem(resumo?.indice_medio)}
        ajuda="Tempo produtivo ÷ expediente da escala, média simples por pessoa."
        destaque
      />
      <Indicador
        titulo="Cobertura do expediente"
        valor={porcentagem(resumo?.aderencia_media)}
        ajuda="Parte do expediente em que o computador enviou registro."
      />
      <Indicador
        titulo="Pessoas com expediente"
        valor={String(resumo?.pessoas ?? 0)}
        ajuda="Pessoas com escala prevista no período."
      />
    </div>
  );
}

function Indicador({ titulo, valor, ajuda, destaque = false }: { titulo: string; valor: string; ajuda: string; destaque?: boolean }) {
  return (
    <div className={`fx-indicador${destaque ? " fx-indicador-destaque" : ""}`}>
      <span className="fx-indicador-titulo">{titulo}</span>
      <strong className="fx-indicador-valor">{valor}</strong>
      <span className="fx-indicador-ajuda">{ajuda}</span>
    </div>
  );
}

// ----------------------------------------------------------------------------
//  Equipes
// ----------------------------------------------------------------------------

export function RankingEquipes({ equipes }: { equipes: EquipeResumo[] }) {
  const comBase = equipes.filter((e) => e.pessoas > 0);
  if (comBase.length === 0) return <EstadoVazio texto="Nenhuma equipe com expediente no período." />;
  const maior = Math.max(1, ...comBase.map((e) => Number(e.indice_medio ?? 0)));
  return (
    <ol className="fx-ranking">
      {comBase.map((e, i) => (
        <li key={e.equipe_id ?? `sem-${i}`} className="fx-ranking-item">
          <span className="fx-ranking-posicao" aria-hidden="true">{i + 1}</span>
          <div className="fx-ranking-corpo">
            <div className="fx-ranking-linha">
              <span className="fx-ranking-nome">{e.equipe}</span>
              <strong className="fx-ranking-valor">{porcentagem(e.indice_medio)}</strong>
            </div>
            <span className="fx-trilho" aria-hidden="true">
              <span className="fx-trilho-preenchido" style={{ width: `${(Number(e.indice_medio ?? 0) / maior) * 100}%` }} />
            </span>
            <span className="fx-ranking-detalhe">
              {e.pessoas} {e.pessoas === 1 ? "pessoa" : "pessoas"} · cobertura {porcentagem(e.aderencia_media)}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}

// ----------------------------------------------------------------------------
//  Evolução do índice (SVG, sem biblioteca)
// ----------------------------------------------------------------------------

export function GraficoEvolucao({ serie, agrupar = "dia" }: { serie: PontoSerie[]; agrupar?: Agrupamento }) {
  const pontos = serie.filter((p) => p.indice_medio !== null);
  if (pontos.length === 0) return <EstadoVazio texto="Ainda não há índice para mostrar neste período." />;

  const L = 640, A = 200, M = { e: 36, d: 12, t: 12, b: 26 };
  const maxDado = Math.max(...pontos.map((p) => Number(p.indice_medio)));
  const topo = Math.max(10, Math.ceil(maxDado / 10) * 10);
  const x = (i: number) => M.e + (serie.length <= 1 ? (L - M.e - M.d) / 2 : (i / (serie.length - 1)) * (L - M.e - M.d));
  const y = (v: number) => M.t + (1 - v / topo) * (A - M.t - M.b);

  // Linha interrompida onde não há dado (dia sem expediente), em vez de ligar pontas.
  const trechos: string[] = [];
  let atual = "";
  serie.forEach((p, i) => {
    if (p.indice_medio === null) {
      if (atual) trechos.push(atual);
      atual = "";
      return;
    }
    atual += `${atual ? "L" : "M"}${x(i).toFixed(1)},${y(Number(p.indice_medio)).toFixed(1)}`;
  });
  if (atual) trechos.push(atual);

  const mensal = agrupar === "mes";
  const marcas = [0, Math.floor((serie.length - 1) / 2), serie.length - 1].filter((v, i, a) => a.indexOf(v) === i);
  const ultimo = pontos[pontos.length - 1];
  const resumo = `Índice médio de ${dataCurta(serie[0].balde, mensal)} a ${dataCurta(serie[serie.length - 1].balde, mensal)}. Último valor: ${porcentagem(ultimo.indice_medio)}.`;

  return (
    <figure className="fx-grafico">
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label={resumo} preserveAspectRatio="none">
        {[0, topo / 2, topo].map((v) => (
          <g key={v}>
            <line x1={M.e} x2={L - M.d} y1={y(v)} y2={y(v)} className="fx-grafico-grade" />
            <text x={M.e - 6} y={y(v) + 4} textAnchor="end" className="fx-grafico-eixo">{v}%</text>
          </g>
        ))}
        {trechos.map((d, i) => (
          <path key={i} d={d} className="fx-grafico-linha" />
        ))}
        {serie.map((p, i) =>
          p.indice_medio === null ? null : (
            <circle key={p.balde} cx={x(i)} cy={y(Number(p.indice_medio))} r={3} className="fx-grafico-ponto">
              <title>{`${dataCurta(p.balde, mensal)}: ${porcentagem(p.indice_medio)} (${p.pessoas} pessoas)`}</title>
            </circle>
          ),
        )}
        {marcas.map((i) => (
          <text key={i} x={x(i)} y={A - 6} textAnchor={i === 0 ? "start" : i === serie.length - 1 ? "end" : "middle"} className="fx-grafico-eixo">
            {dataCurta(serie[i].balde, mensal)}
          </text>
        ))}
      </svg>
      <figcaption className="fx-sr">{resumo}</figcaption>
    </figure>
  );
}

// ----------------------------------------------------------------------------
//  Tabelas (viram cartões no celular — ver focus.css)
// ----------------------------------------------------------------------------

export function TabelaProdutividade({ linhas, mostrarEquipe = true }: { linhas: LinhaProdutividade[]; mostrarEquipe?: boolean }) {
  if (linhas.length === 0) return <EstadoVazio texto="Nenhuma pessoa com registro ou expediente no período." />;
  const ordenadas = [...linhas].sort((a, b) => (b.indice ?? -1) - (a.indice ?? -1));
  return (
    <Tabela cabecalho={["Pessoa", "Índice", "Composição do expediente", "Produtivo", "Expediente", "Cobertura"]}>
      {ordenadas.map((l) => (
        <tr key={l.colaborador_id}>
          <td data-rotulo="Pessoa">
            <span className="fx-nome">{l.colaborador}</span>
            {mostrarEquipe && <span className="fx-sub">{l.equipe ?? "Sem equipe"}</span>}
          </td>
          <td data-rotulo="Índice" className="fx-num">
            <strong>{porcentagem(l.indice)}</strong>
            {l.aproximado && <Aproximado />}
          </td>
          <td data-rotulo="Composição" className="fx-celula-barra">
            <BarraExpediente linha={l} />
          </td>
          <td data-rotulo="Produtivo" className="fx-num">{horas(l.minutos_produtivos)}</td>
          <td data-rotulo="Expediente" className="fx-num">{horas(l.minutos_expediente)}</td>
          <td data-rotulo="Cobertura" className="fx-num">{porcentagem(l.aderencia)}</td>
        </tr>
      ))}
    </Tabela>
  );
}

export function TabelaJornada({ linhas, mostrarEquipe = true }: { linhas: LinhaJornada[]; mostrarEquipe?: boolean }) {
  if (linhas.length === 0) return <EstadoVazio texto="Nenhuma jornada no período." />;
  return (
    <Tabela cabecalho={["Pessoa", "Escala", "Cobertura", "Início médio", "Fim médio", "Dias com registro", "Fora da escala"]}>
      {linhas.map((l) => (
        <tr key={l.colaborador_id}>
          <td data-rotulo="Pessoa">
            <span className="fx-nome">{l.colaborador}</span>
            {mostrarEquipe && <span className="fx-sub">{l.equipe ?? "Sem equipe"}</span>}
          </td>
          <td data-rotulo="Escala">{l.escala ?? "—"}</td>
          <td data-rotulo="Cobertura" className="fx-num">
            {porcentagem(l.cobertura)}
            {l.aproximado && <Aproximado />}
          </td>
          <td data-rotulo="Início médio" className="fx-num">
            {horaDoDia(l.primeiro_registro_medio)}
            {l.horarios_por_bloco && <Aproximado texto="Estimado em blocos de 15 minutos" />}
          </td>
          <td data-rotulo="Fim médio" className="fx-num">{horaDoDia(l.ultimo_registro_medio)}</td>
          <td data-rotulo="Dias com registro" className="fx-num">
            {l.dias_com_registro} de {l.dias_com_expediente}
          </td>
          <td data-rotulo="Fora da escala" className="fx-num">{horas(l.minutos_ativos_fora)}</td>
        </tr>
      ))}
    </Tabela>
  );
}

export function TabelaAplicativos({ itens }: { itens: ItemAplicativo[] }) {
  if (itens.length === 0) return <EstadoVazio texto="Nenhum aplicativo ou site usado no período." />;
  return (
    <Tabela cabecalho={["Aplicativo ou site", "Classificação", "Tempo de uso", "Pessoas", "Dias"]}>
      {itens.map((a) => (
        <tr key={a.alvo}>
          <td data-rotulo="Aplicativo ou site">
            <span className="fx-nome">{a.alvo}</span>
            <span className="fx-sub">{a.eh_site ? "Site" : "Aplicativo"}{a.categoria_nome ? ` · ${a.categoria_nome}` : ""}</span>
          </td>
          <td data-rotulo="Classificação">
            <span className={`fx-etiqueta fx-etiqueta-${(a.tipo ?? "SEM").toLowerCase()}`}>
              {a.tipo ? ROTULO_TIPO[a.tipo] : "Sem classificação"}
            </span>
          </td>
          <td data-rotulo="Tempo de uso" className="fx-num">{horas(a.minutos)}</td>
          <td data-rotulo="Pessoas" className="fx-num">{a.pessoas}</td>
          <td data-rotulo="Dias" className="fx-num">{a.dias}</td>
        </tr>
      ))}
    </Tabela>
  );
}

// ----------------------------------------------------------------------------
//  Peças de apoio
// ----------------------------------------------------------------------------

/** Caixa com título para agrupar um bloco. */
export function Bloco({ titulo, descricao, acoes, children, style }: {
  titulo: string;
  descricao?: string;
  acoes?: ReactNode;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <section className="fx-bloco" style={style}>
      <header className="fx-bloco-cabecalho">
        <div>
          <h2 className="fx-bloco-titulo">{titulo}</h2>
          {descricao && <p className="fx-bloco-descricao">{descricao}</p>}
        </div>
        {acoes}
      </header>
      {children}
    </section>
  );
}

export function EstadoVazio({ texto }: { texto: string }) {
  return <p className="fx-vazio">{texto}</p>;
}

function Aproximado({ texto = "Valor aproximado: escala fora de :00, :15, :30 ou :45" }: { texto?: string }) {
  return (
    <span className="fx-aproximado" title={texto} aria-label={texto}>
      ~
    </span>
  );
}

function Tabela({ cabecalho, children }: { cabecalho: string[]; children: ReactNode }) {
  return (
    <div className="fx-tabela-moldura">
      <table className="fx-tabela">
        <thead>
          <tr>
            {cabecalho.map((c) => (
              <th key={c} scope="col">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
