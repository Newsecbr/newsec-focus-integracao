// GERADO a partir do painel do NewSec Focus (scripts/exportar-pacote-react.mjs). Não edite aqui.
// ============================================================================
//  Formato dos dados da API de integração (v1), como chegam em "dados".
//  Fonte: api_executar() — migrations 0038/0039. Números em minutos; índices
//  em porcentagem de 0 a 100 (null = sem base).
//
//  Esta pasta é PORTÁTIL: só React e CSS, sem Next, sem Tailwind, sem "@/".
//  É copiada para o pacote React público (scripts/exportar-pacote-react.mjs).
// ============================================================================

export interface MinutosExpediente {
  minutos_expediente: number;
  minutos_registrados: number;
  minutos_ativos: number;
  minutos_produtivos: number;
  minutos_neutros: number;
  minutos_improdutivos: number;
  minutos_sem_classificar: number;
  minutos_ociosos: number;
  minutos_bloqueado: number;
  minutos_sem_dados: number;
  minutos_ativos_fora: number;
  minutos_sobrepostos: number;
}

/** Uma linha de /v1/produtividade. */
export interface LinhaProdutividade extends MinutosExpediente {
  colaborador_id: string;
  colaborador: string;
  equipe_id: string | null;
  equipe: string | null;
  dias_com_expediente: number;
  dias_com_registro: number;
  aproximado: boolean;
  indice: number | null;
  aderencia: number | null;
}

/** Uma linha de /v1/produtividade/equipes. */
export interface EquipeResumo {
  equipe_id: string | null;
  equipe: string;
  pessoas: number;
  indice_medio: number | null;
  aderencia_media: number | null;
}

/** meta.empresa de /v1/produtividade/equipes. */
export interface ResumoGeral {
  pessoas: number;
  indice_medio: number | null;
  aderencia_media: number | null;
}

/** Um ponto de /v1/produtividade/serie. */
export interface PontoSerie {
  balde: string;
  pessoas: number;
  indice_medio: number | null;
  aderencia_media: number | null;
}

/** Uma linha de /v1/jornada. */
export interface LinhaJornada {
  colaborador_id: string;
  colaborador: string;
  equipe_id: string | null;
  equipe: string | null;
  escala: string | null;
  dias_com_expediente: number;
  dias_com_registro: number;
  minutos_expediente: number;
  minutos_registrados: number;
  minutos_ativos_fora: number;
  cobertura: number | null;
  primeiro_registro_medio: number | null;
  ultimo_registro_medio: number | null;
  horarios_por_bloco: boolean;
  aproximado: boolean;
}

export type TipoClassificacao = "PRODUCTIVE" | "NEUTRAL" | "UNPRODUCTIVE" | null;

/** Um item de /v1/aplicativos. */
export interface ItemAplicativo {
  alvo: string;
  eh_site: boolean;
  tipo: TipoClassificacao;
  categoria_id: string | null;
  categoria_nome: string | null;
  minutos: number;
  pessoas: number;
  dias: number;
}

export type Agrupamento = "dia" | "semana" | "mes";
