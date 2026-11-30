<?php
/**
 * CrimeGuard API: CSRF Token Endpoint
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../middleware/csrf.php';
require_once __DIR__ . '/../../utils/response.php';

$token = generateCsrfToken();
jsonResponse(true, 'CSRF token retrieved.', [
    'csrf_token' => $token
]);

