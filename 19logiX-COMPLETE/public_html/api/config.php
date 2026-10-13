<?php
// Server-side configuration. Never expose a provider key in browser code.
declare(strict_types=1);
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {http_response_code(404); exit;}
$key = getenv('GEMINI_API_KEY') ?: '';
if ($key === '' && is_file(__DIR__ . '/gemini-secret.php')) {
    $stored = require __DIR__ . '/gemini-secret.php';
    if (is_string($stored)) $key = $stored;
}
return [
    'api_key' => $key,
    // Inherited model family; confirm current availability and free quota for
    // your own Google project. No setting can guarantee provider billing terms.
    'model' => getenv('GEMINI_MODEL') ?: 'gemini-2.5-flash',
    'allowed_models' => ['gemini-2.5-flash', 'gemini-3.1-flash-lite'],
    'allowed_origins' => ['https://19logix.com', 'https://www.19logix.com'],
    'admin_email' => 'hello@19logix.com',
    'max_message_chars' => 4000,
    'max_history' => 12,
    'max_output_tokens' => 800,
    'chat_rate_limit' => 24,
    'mail_rate_limit' => 8,
    'rate_window' => 3600,
];
