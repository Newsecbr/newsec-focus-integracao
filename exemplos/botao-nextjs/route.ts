// app/focus/route.ts — Botão "Focus" num CRM em Next.js (App Router).
//
// No menu do CRM:  <a href="/focus" target="_blank">Focus</a>
// Ou dentro de uma página do CRM:  <iframe src="/focus" style={{ width: "100%", height: "100vh", border: 0 }} />
//
// A cada clique este servidor pede ao Focus um link novo (vale 5 minutos e uma
// vez só) para a pessoa logada e redireciona para ele.

import { NextResponse } from "next/server";
import { criarAcessoFocus } from "@newsec/focus-react/servidor";

// Troque pelo login do seu CRM.
async function usuarioLogado(): Promise<{ nome: string; ehLider: boolean; equipeFocus?: string } | null> {
  return { nome: "Maria Souza", ehLider: false };
}

export async function GET() {
  const usuario = await usuarioLogado();
  if (!usuario) return NextResponse.redirect(new URL("/login", process.env.URL_DO_CRM));

  const { url } = await criarAcessoFocus(
    { chave: process.env.FOCUS_API_CHAVE! },
    {
      nome: usuario.nome,
      // Líder vê só a equipe dele (id da equipe no Focus, de /v1/equipes).
      ...(usuario.ehLider && usuario.equipeFocus ? { escopo: "equipe", equipe: usuario.equipeFocus } : { escopo: "empresa" }),
      tema: { cor: "#1b5e8f", titulo: "Produtividade" },
    },
  );
  return NextResponse.redirect(url);
}
