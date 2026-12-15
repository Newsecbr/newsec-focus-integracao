// Botão "Focus" num CRM em Node.js + Express. Node 18+ (fetch nativo).
//
// No menu do CRM:  <a href="/focus" target="_blank">Focus</a>
// Ou numa página:  <iframe src="/focus" style="width:100%;height:100vh;border:0"></iframe>

import express from "express";

const FOCUS_API = process.env.FOCUS_API_URL ?? "https://auwotdrgxjrrhhhmmekc.supabase.co/functions/v1/focus-api/v1";
const app = express();

app.get("/focus", async (req, res) => {
  // Troque pelo login do seu CRM.
  const usuario = req.user ?? { nome: "Maria Souza" };
  if (!usuario) return res.redirect("/login");

  const resposta = await fetch(`${FOCUS_API}/sessoes`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.FOCUS_API_CHAVE}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nome: usuario.nome,
      escopo: "empresa", // ou "equipe" com "equipe": "<id da equipe no Focus>"
      tema: { cor: "#1b5e8f", titulo: "Produtividade" },
    }),
  });
  const corpo = await resposta.json();
  if (!resposta.ok) return res.status(502).send(`Focus indisponível: ${corpo.erro}`);

  res.redirect(corpo.dados.url);
});

app.listen(3000);
