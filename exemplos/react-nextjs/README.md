# Componentes React do Focus num CRM em Next.js

Dois arquivos: uma rota no servidor (guarda a chave e repassa os pedidos ao Focus) e a página que usa
os painéis prontos.

## 1. Rota no servidor — `app/api/focus/[...recurso]/route.ts`

```ts
import { criarRotaFocus } from "@newsec/focus-react/servidor";
import { usuarioLogado } from "@/lib/sessao"; // o login do seu CRM

export const GET = criarRotaFocus({
  chave: process.env.FOCUS_API_CHAVE!,
  // Obrigatório: quem pode ver o quê.
  autorizar: async () => {
    const usuario = await usuarioLogado();
    if (!usuario) return false;                                  // sem login: 403
    if (usuario.papel === "lider") return { equipe: usuario.equipeFocus }; // só a equipe dele
    return {};                                                   // empresa inteira
  },
});
```

## 2. A página — `app/produtividade/page.tsx`

```tsx
import "@newsec/focus-react/estilos.css";
import { FocusVisaoGeral, FocusPessoas } from "@newsec/focus-react";

export default function Produtividade() {
  const periodo = { inicio: "2026-12-01", fim: "2026-12-15" };
  return (
    <>
      <FocusVisaoGeral {...periodo} tema={{ cor: "#1b5e8f" }} />
      <div style={{ marginTop: 16 }}>
        <FocusPessoas {...periodo} />
      </div>
    </>
  );
}
```

## 3. Montando do seu jeito

Os painéis prontos (`FocusVisaoGeral`, `FocusEquipes`, `FocusPessoas`, `FocusJornada`,
`FocusAplicativos`) são atalhos. Para outra disposição, use o hook e as peças soltas:

```tsx
"use client";
import { useFocus, FocusTema, ResumoIndice, RankingEquipes } from "@newsec/focus-react";

export function MeuPainel() {
  const equipes = useFocus("produtividade/equipes", { inicio: "2026-12-01", fim: "2026-12-15" });
  if (equipes.carregando) return <p>Carregando…</p>;
  return (
    <FocusTema tema={{ cor: "#7c3aed" }}>
      <ResumoIndice resumo={equipes.meta?.empresa ?? null} />
      <RankingEquipes equipes={equipes.dados ?? []} />
    </FocusTema>
  );
}
```
