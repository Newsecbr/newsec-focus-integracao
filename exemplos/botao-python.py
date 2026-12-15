# Botão "Focus" num CRM em Python + Flask (pip install flask requests).
#
# No menu do CRM:  <a href="/focus" target="_blank">Focus</a>
# Ou numa página:  <iframe src="/focus" style="width:100%;height:100vh;border:0"></iframe>

import os

import requests
from flask import Flask, redirect, session

app = Flask(__name__)
app.secret_key = os.environ["SEGREDO_DO_CRM"]

FOCUS_API = os.environ.get(
    "FOCUS_API_URL", "https://auwotdrgxjrrhhhmmekc.supabase.co/functions/v1/focus-api/v1"
)


@app.get("/focus")
def abrir_focus():
    # Troque pelo login do seu CRM.
    usuario = session.get("usuario", {"nome": "Maria Souza"})
    if not usuario:
        return redirect("/login")

    resposta = requests.post(
        f"{FOCUS_API}/sessoes",
        headers={"Authorization": f"Bearer {os.environ['FOCUS_API_CHAVE']}"},
        json={
            "nome": usuario["nome"],
            "escopo": "empresa",  # ou "equipe" com "equipe": "<id da equipe no Focus>"
            "tema": {"cor": "#1b5e8f", "titulo": "Produtividade"},
        },
        timeout=15,
    )
    corpo = resposta.json()
    if resposta.status_code != 200:
        return f"Focus indisponível: {corpo.get('erro')}", 502

    return redirect(corpo["dados"]["url"])
