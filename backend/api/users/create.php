<?php
/**
 * CrimeGuard API: Admin Create User / Officer Account
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../middleware/permissions.php';
require_once __DIR__ . '/../../middleware/csrf.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/logger.php';

$currentUser = requireAuth();
requireRole($currentUser, ['admin']);
validateCsrfToken();

$input = getJsonInput();
$fullName = trim($input['full_name'] ?? '');
$email = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$password = $input['password'] ?? '';
$role = trim($input['role'] ?? 'officer');
$phone = trim($input['phone'] ?? '');

$stationId = !empty($input['station_id']) ? (int)$input['station_id'] : 1;
$badgeNumber = trim($input['badge_number'] ?? '');
$rank = trim($input['rank'] ?? 'Investigating Officer');
$specialization = trim($input['specialization'] ?? 'General Crimes');

if (empty($fullName) || !$email || strlen($password) < 8) {
    jsonResponse(false, 'Full name, valid email, and password (min 8 chars) are required.', null, 422);
}

if (!in_array($role, ['citizen', 'officer', 'supervisor', 'admin'], true)) {
    jsonResponse(false, 'Invalid user role specified.', null, 422);
}

$db = Database::getConnection();

// Check if email taken
$chk = $db->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$chk->execute([$email]);
if ($chk->fetch()) {
    jsonResponse(false, 'Email already registered in system.', null, 409);
}

$hash = password_hash($password, PASSWORD_BCRYPT);

$db->beginTransaction();

try {
    $userStmt = $db->prepare('
        INSERT INTO users (full_name, email, password_hash, phone, role, status, created_at)
        VALUES (?, ?, ?, ?, ?, "active", NOW())
    ');
    $userStmt->execute([$fullName, $email, $hash, $phone ?: null, $role]);
    $newUserId = (int)$db->lastInsertId();

    if (in_array($role, ['officer', 'supervisor'], true)) {
        if (empty($badgeNumber)) {
            $badgeNumber = 'BADGE-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));
        }

        $profStmt = $db->prepare('
            INSERT INTO officer_profiles (user_id, station_id, badge_number, rank, specialization, is_available, created_at)
            VALUES (?, ?, ?, ?, ?, 1, NOW())
        ');
        $profStmt->execute([$newUserId, $stationId, $badgeNumber, $rank, $specialization]);
    }

    $db->commit();

    logAudit($currentUser['id'], 'USER_CREATED', 'users', (string)$newUserId, "Created {$role} account for {$fullName} ({$email}).");

    jsonResponse(true, 'User account successfully created.', [
        'id' => $newUserId,
        'full_name' => $fullName,
        'email' => $email,
        'role' => $role
    ], 201);
} catch (Exception $e) {
    $db->rollBack();
    jsonResponse(false, 'Failed to create user account: ' . $e->getMessage(), null, 500);
}

