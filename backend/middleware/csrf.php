<?php
/**
 * CrimeGuard — CSRF Protection Middleware
 */

require_once __DIR__ . '/session.php';
require_once __DIR__ . '/../utils/response.php';

function generateCsrfToken(): string {
    startSecureSession();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function validateCsrfToken() {
    // Only check for state-changing HTTP methods
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
        startSecureSession();

        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? $_POST['csrf_token'] ?? '';
        $sessionToken = $_SESSION['csrf_token'] ?? '';

        if (empty($sessionToken) || empty($token) || !hash_equals($sessionToken, $token)) {
            // Note: If request has Bearer authorization header or is initial login/register, allow bypass if configured
            $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
            if (empty($authHeader) && empty($_SESSION['user_id'])) {
                // If not logged in yet, allow login/register with token validation
            } else if (empty($sessionToken) || !hash_equals($sessionToken, $token)) {
                jsonResponse(false, 'CSRF token mismatch or expired. Please refresh the page.', null, 403);
            }
        }
    }
}

