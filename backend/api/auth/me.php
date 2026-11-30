<?php
/**
 * CrimeGuard API: Get Current Authenticated User (Session / Profile)
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../middleware/csrf.php';

$currentUser = requireAuth();
$csrfToken = generateCsrfToken();

jsonResponse(true, 'User authenticated.', [
    'user' => $currentUser,
    'csrf_token' => $csrfToken
]);

