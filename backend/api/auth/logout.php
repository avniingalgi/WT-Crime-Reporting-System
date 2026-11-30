<?php
/**
 * CrimeGuard API: User Logout
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../middleware/session.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/logger.php';

startSecureSession();

$userId = $_SESSION['user_id'] ?? null;
if ($userId) {
    logAudit($userId, 'LOGOUT', 'users', (string)$userId, 'User signed out.');
}

// Unset all session variables
$_SESSION = [];

// Destroy session cookie
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

session_destroy();

jsonResponse(true, 'Successfully signed out.');

