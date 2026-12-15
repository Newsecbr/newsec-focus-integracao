<?php
// focus.php — Botão "Focus" num CRM em PHP (7.4+ com cURL).
//
// No menu do CRM:  <a href="/focus.php" target="_blank">Focus</a>
// Ou numa página:  <iframe src="/focus.php" style="width:100%;height:100vh;border:0"></iframe>

session_start();

// Troque pelo login do seu CRM.
$usuario = $_SESSION['usuario'] ?? ['nome' => 'Maria Souza'];
if (!$usuario) {
    header('Location: /login.php');
    exit;
}

$api = getenv('FOCUS_API_URL') ?: 'https://auwotdrgxjrrhhhmmekc.supabase.co/functions/v1/focus-api/v1';

$ch = curl_init("$api/sessoes");
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 15,
    CURLOPT_HTTPHEADER     => [
        'Authorization: Bearer ' . getenv('FOCUS_API_CHAVE'),
        'Content-Type: application/json',
    ],
    CURLOPT_POSTFIELDS     => json_encode([
        'nome'   => $usuario['nome'],
        'escopo' => 'empresa', // ou 'equipe' com 'equipe' => '<id da equipe no Focus>'
        'tema'   => ['cor' => '#1b5e8f', 'titulo' => 'Produtividade'],
    ]),
]);
$corpo  = json_decode(curl_exec($ch), true);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($status !== 200) {
    http_response_code(502);
    echo 'Focus indisponível: ' . htmlspecialchars($corpo['erro'] ?? '');
    exit;
}

header('Location: ' . $corpo['dados']['url']);
