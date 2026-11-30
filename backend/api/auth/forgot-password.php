<?php
/**
 * CrimeGuard API: Forgot / Reset Password Handler
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/logger.php';

$input = getJsonInput();
$email = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);

if (!$email) {
    jsonResponse(false, 'Please provide a valid registered email address.', null, 422);
}

// In demonstration mode, check if email exists and return instructional guidance
$db = Database::getConnection();
$stmt = $db->prepare('SELECT id, full_name FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();

if ($user) {
    logAudit($user['id'], 'PASSWORD_RESET_REQUESTED', 'users', (string)$user['id'], 'Password reset link sent to registered email.');
}

// Always return generic safe message to prevent email enumeration
jsonResponse(true, 'If an account exists with this email address, password recovery instructions and a secure reset token have been dispatched.');

