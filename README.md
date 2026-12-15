# NewSec Focus — integração com o seu CRM

Três formas de levar os números do **NewSec Focus** (produtividade medida contra o expediente) para
dentro do CRM ou de outro sistema da sua empresa. Escolha a que cabe no seu caso:

| Forma | Para quem | Esforço |
|---|---|---|
| **1. Botão "Focus"** | Qualquer sistema web (PHP, .NET, Java, Node, Python, Next.js…) | Um botão e uma rota no servidor (~15 linhas) |
| **2. Componentes React** | Sistemas em React que querem os painéis dentro das próprias telas | Médio |
| **3. Só a API** | Quem quer montar as próprias telas ou relatórios | Alto |

Em todas, você precisa de uma **chave de API**, criada no painel do Focus em **Administração › API**.
Lá também está a documentação completa da API: recursos, campos, erros e limites.

## Regra de ouro: a chave fica no servidor

A chave (`fk_...`) enxerga a **empresa inteira**. Guarde-a numa variável de ambiente do servidor
(`FOCUS_API_CHAVE`) e nunca a coloque em página web, aplicativo, planilha ou repositório. A API do
Focus nem responde a chamadas feitas direto do navegador. Se a chave vazar, revogue-a em
Administração › API e crie outra.

---

## 1. Botão "Focus"

O gestor clica em "Focus" no seu sistema e o Focus abre (numa aba ou dentro da tela), já com a
empresa certa, sem pedir outro login.

1. Seu **servidor** chama `POST /v1/sessoes` com a chave e diz quem está clicando.
2. O Focus devolve um **link de uso único, válido por 5 minutos**.
3. Seu servidor redireciona para o link (ou o põe num `<iframe>`). O acesso dura **4 horas**.

```http
POST https://auwotdrgxjrrhhhmmekc.supabase.co/functions/v1/focus-api/v1/sessoes
Authorization: Bearer fk_...
Content-Type: application/json

{
  "nome": "Maria Souza",
  "escopo": "empresa",
  "tema": { "cor": "#1b5e8f", "logo": "https://seu-crm.com/logo.png", "titulo": "Produtividade" }
}
```

```json
{ "dados": { "url": "https://newsecfocus.vercel.app/embutido/entrar?codigo=fe_...", "expira_em": "..." } }
```

| Campo | Obrigatório | Descrição |
|---|---|---|
| `nome` | não | Quem está abrindo; aparece no cabeçalho (até 80 caracteres). |
| `escopo` | não | `empresa` (padrão) ou `equipe`. |
| `equipe` | com `escopo: "equipe"` | Id da equipe no Focus (de `GET /v1/equipes`). A pessoa só vê essa equipe, mesmo mexendo na URL. |
| `tema.cor` | não | Cor principal, hexadecimal (`#1b5e8f`). |
| `tema.logo` | não | Endereço `https://` da sua logo. |
| `tema.titulo` | não | Título no topo (padrão "Produtividade"). |

O Focus embutido mostra **Visão geral, Equipes, Pessoas, Jornada e Aplicativos e sites**, somente
leitura, sem a administração.

Exemplos prontos (troque só o login do seu sistema):
[Next.js](exemplos/botao-nextjs/route.ts) ·
[Node + Express](exemplos/botao-express.js) ·
[PHP](exemplos/botao-php.php) ·
[Python + Flask](exemplos/botao-python.py)

> Gere um link novo **a cada clique**. Não guarde o link nem o reaproveite: ele vale uma vez só.

---

## 2. Componentes React

Painéis prontos e peças soltas, com as mesmas cores e regras do painel do Focus. Funcionam com
React 18+ (Next.js, Vite, Remix…).

```bash
npm install github:Newsecbr/newsec-focus-integracao#v1.0.1
```

1. Crie no seu servidor a rota que guarda a chave e repassa os pedidos ao Focus — no Next.js, uma
   linha com `criarRotaFocus` ([exemplo](exemplos/react-nextjs/README.md)). É nela que você diz quem
   pode ver o quê (empresa inteira ou só uma equipe).
2. Use os painéis na página:

```tsx
import "@newsec/focus-react/estilos.css";
import { FocusVisaoGeral, FocusPessoas } from "@newsec/focus-react";

<FocusVisaoGeral inicio="2026-12-01" fim="2026-12-15" tema={{ cor: "#1b5e8f" }} />
<FocusPessoas inicio="2026-12-01" fim="2026-12-15" />
```

| Painel pronto | Mostra |
|---|---|
| `FocusVisaoGeral` | Índice médio, evolução e ranking de equipes |
| `FocusEquipes` | Ranking de equipes |
| `FocusPessoas` | Índice e composição do expediente de cada pessoa |
| `FocusJornada` | Cobertura do expediente e horários médios |
| `FocusAplicativos` | Aplicativos e sites mais usados, com classificação |

Para montar do seu jeito, use o hook `useFocus(recurso, parâmetros)` com as peças soltas:
`ResumoIndice`, `RankingEquipes`, `GraficoEvolucao`, `TabelaProdutividade`, `TabelaJornada`,
`TabelaAplicativos`, `BarraExpediente`, `LegendaExpediente`, `Bloco`.

### Aparência

Tudo usa variáveis CSS. Troque no seu CSS, sem mexer no pacote:

```css
.fx {
  --fx-cor: #0a7d4f;        /* cor principal */
  --fx-fonte: "Inter", sans-serif;
  --fx-fundo: #ffffff;
  --fx-fundo-suave: #f3f5f8;
  --fx-borda: #e2e7ee;
  --fx-texto: #12213a;
  --fx-raio: 10px;
}
```

As cores da composição do expediente (produtivo, neutro, ocioso…) são fixas de propósito: são as
mesmas do painel do Focus, para que todos leiam o mesmo número da mesma forma.

### Funções de servidor (`@newsec/focus-react/servidor`)

| Função | Para quê |
|---|---|
| `criarAcessoFocus(op, acesso)` | O botão "Focus": cria o link do Focus embutido |
| `lerFocus(op, recurso, parâmetros)` | Lê um recurso da API |
| `criarRotaFocus({ chave, autorizar })` | Rota pronta para os componentes |

---

## 3. Só a API

`GET /v1/{recurso}` com `Authorization: Bearer fk_...`. Recursos: `empresa`, `equipes`, `pessoas`,
`produtividade`, `produtividade/diaria`, `produtividade/serie`, `produtividade/equipes`,
`horas-extras`, `jornada`, `aplicativos`, `estacoes`. Datas `inicio` e `fim` em `AAAA-MM-DD`, no fuso
da empresa, até 366 dias. Limite de 120 chamadas por minuto por chave.

A documentação completa, com o significado de cada campo, está no painel do Focus em
**Administração › API**.

## Como ler os números

- **Índice de produtividade** = tempo produtivo ÷ expediente da escala, em %. Computador desligado,
  tela bloqueada e tempo ocioso dentro do expediente puxam o número para baixo.
- Valores reais costumam ficar entre 12% e 47%; acima de 50% já é um time muito bom.
- Índice `null` = sem base (sem expediente no período). Não é zero.
- Equipes e empresa usam a **média simples** do índice de cada pessoa.
- Atividade fora da escala é hora extra e não entra no índice.
