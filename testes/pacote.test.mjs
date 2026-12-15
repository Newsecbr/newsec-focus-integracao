// Testes do pacote compilado (dist/): rode "npm run build" antes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import * as focus from "../dist/index.js";
import { criarRotaFocus, criarAcessoFocus, ErroFocus } from "../dist/servidor.js";

const linha = {
  colaborador_id: "p1", colaborador: "Ana", equipe_id: "e1", equipe: "Comercial",
  minutos_expediente: 240, minutos_registrados: 230, minutos_ativos: 200, minutos_produtivos: 120,
  minutos_neutros: 40, minutos_improdutivos: 10, minutos_sem_classificar: 10, minutos_ociosos: 20,
  minutos_bloqueado: 0, minutos_sem_dados: 10, minutos_ativos_fora: 30, minutos_sobrepostos: 0,
  dias_com_expediente: 1, dias_com_registro: 1, aproximado: false, indice: 50, aderencia: 95.8,
};

test("componentes renderizam no servidor", () => {
  const html = renderToString(h("div", { className: "fx" },
    h(focus.ResumoIndice, { resumo: { pessoas: 3, indice_medio: 16.45, aderencia_media: 80 } }),
    h(focus.RankingEquipes, { equipes: [{ equipe_id: "e1", equipe: "Comercial", pessoas: 2, indice_medio: 40, aderencia_media: 90 }] }),
    h(focus.GraficoEvolucao, { serie: [{ balde: "2026-12-01", pessoas: 2, indice_medio: 30, aderencia_media: 80 }, { balde: "2026-12-02", pessoas: 2, indice_medio: null, aderencia_media: null }, { balde: "2026-12-03", pessoas: 2, indice_medio: 40, aderencia_media: 85 }] }),
    h(focus.TabelaProdutividade, { linhas: [linha] }),
  ));
  assert.match(html, /16,5%/);
  assert.match(html, /Comercial/);
  assert.match(html, /2h/);
  assert.equal(focus.porcentagem(null), "—");
  assert.equal(focus.horaDoDia(485), "08:05");
});

test("painel pronto renderiza o estado de carregamento", () => {
  const html = renderToString(h(focus.FocusPessoas, { inicio: "2026-12-01", fim: "2026-12-15" }));
  assert.match(html, /Carregando/);
});

function falsoFocus() {
  const pedidos = [];
  globalThis.fetch = async (url, init = {}) => {
    pedidos.push({ url: String(url), init });
    const u = new URL(String(url));
    if (u.pathname.endsWith("/equipes")) return Response.json({ dados: [{ id: "e1", nome: "A" }, { id: "e2", nome: "B" }] });
    if (u.pathname.endsWith("/sessoes")) return Response.json({ dados: { url: "https://painel/embutido/entrar?codigo=fe_x", expira_em: "x" } });
    return Response.json({ dados: [], meta: {} });
  };
  return pedidos;
}

test("rota pronta: nega sem permissão e recusa recurso fora da lista", async () => {
  falsoFocus();
  const negar = criarRotaFocus({ chave: "fk_x", autorizar: async () => false });
  assert.equal((await negar(new Request("http://crm/api/focus/produtividade"))).status, 403);
  const rota = criarRotaFocus({ chave: "fk_x", autorizar: async () => ({}) });
  assert.equal((await rota(new Request("http://crm/api/focus/sessoes"))).status, 404);
});

test("rota pronta: a equipe da permissão manda, o pedido não", async () => {
  const pedidos = falsoFocus();
  const rota = criarRotaFocus({ chave: "fk_x", autorizar: async () => ({ equipe: "e1" }) });
  await rota(new Request("http://crm/api/focus/produtividade?inicio=2026-12-01&equipe=e2"));
  assert.match(pedidos.at(-1).url, /equipe=e1/);
  assert.doesNotMatch(pedidos.at(-1).url, /equipe=e2/);
  assert.equal(pedidos.at(-1).init.headers.Authorization, "Bearer fk_x", "a chave vai só no servidor");
  const r = await (await rota(new Request("http://crm/api/focus/equipes"))).json();
  assert.deepEqual(r.dados.map((e) => e.id), ["e1"]);
});

test("criarAcessoFocus envia nome, escopo e tema", async () => {
  const pedidos = falsoFocus();
  const acesso = await criarAcessoFocus({ chave: "fk_x" }, { nome: "Maria", escopo: "equipe", equipe: "e1", tema: { cor: "#0a7d4f" } });
  assert.match(acesso.url, /embutido\/entrar/);
  assert.equal(pedidos.at(-1).init.method, "POST");
  assert.deepEqual(JSON.parse(pedidos.at(-1).init.body), { nome: "Maria", escopo: "equipe", equipe: "e1", tema: { cor: "#0a7d4f" } });
  assert.ok(new ErroFocus(401, "x") instanceof Error);
});
