<?php
/**
 * CrimeGuard API: User Login
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/session.php';
require_once __DIR__ . '/../../middleware/csrf.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/logger.php';

startSecureSession();

$input = getJsonInput();
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

if (empty($email) || empty($password)) {
    jsonResponse(false, 'Email address and password are required.', null, 422, [
        'email' => empty($email) ? 'Email is required.' : null,
        'password' => empty($password) ? 'Password is required.' : null,
    ]);
}

$db = Database::getConnection();
$stmt = $db->prepare('
    SELECT u.id, u.full_name, u.email, u.password_hash, u.phone, u.role, u.status, u.avatar_url,
           op.id AS officer_profile_id, op.station_id, op.badge_number, op.rank, op.specialization,
           ps.name AS station_name, ps.station_code
    FROM users u
    LEFT JOIN officer_profiles op ON op.user_id = u.id
    LEFT JOIN police_stations ps ON ps.id = op.station_id
    WHERE u.email = ? LIMIT 1
');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    jsonResponse(false, 'Invalid email or password. Please verify your credentials.', null, 401);
}

if ($user['status'] !== 'active') {
    jsonResponse(false, 'Your account is currently ' . htmlspecialchars($user['status']) . '. Please contact support.', null, 403);
}

// Regenerate session ID to prevent session fixation
session_regenerate_id(true);
$_SESSION['user_id'] = $user['id'];
$_SESSION['role'] = $user['role'];
$_SESSION['email'] = $user['email'];

$csrfToken = generateCsrfToken();

// Don't send password hash back to client
unset($user['password_hash']);

logAudit($user['id'], 'LOGIN_SUCCESS', 'users', (string)$user['id'], 'User signed in successfully.');

jsonResponse(true, 'Sign in successful.', [
    'user' => $user,
    'csrf_token' => $csrfToken,
    'token' => (string)$user['id'] // Convenient fallback token for dev environments
]);

