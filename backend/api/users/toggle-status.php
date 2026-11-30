<?php
/**
 * CrimeGuard API: Toggle User Active/Inactive Status (Admin Only)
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
$targetUserId = (int)($input['user_id'] ?? 0);
$newStatus = trim($input['status'] ?? '');

if ($targetUserId <= 0 || !in_array($newStatus, ['active', 'inactive', 'suspended'], true)) {
    jsonResponse(false, 'Valid user ID and status (active/inactive/suspended) are required.', null, 422);
}

// CRITICAL SECURITY RULE: Prevent admin from deactivating their own account
if ($targetUserId === (int)$currentUser['id']) {
    jsonResponse(false, 'Security Violation: Administrators are strictly prohibited from deactivating or altering their own administrative account.', null, 403);
}

$db = Database::getConnection();

// Verify target user exists
$stmt = $db->prepare('SELECT id, full_name, email, role, status FROM users WHERE id = ? LIMIT 1');
$stmt->execute([$targetUserId]);
$targetUser = $stmt->fetch();

if (!$targetUser) {
    jsonResponse(false, 'User not found.', null, 404);
}

$updateStmt = $db->prepare('UPDATE users SET status = ?, updated_at = NOW() WHERE id = ?');
$updateStmt->execute([$newStatus, $targetUserId]);

logAudit(
    $currentUser['id'],
    'USER_STATUS_CHANGE',
    'users',
    (string)$targetUserId,
    "Admin changed status of {$targetUser['full_name']} from {$targetUser['status']} to {$newStatus}."
);

jsonResponse(true, "User status updated to {$newStatus}.", [
    'user_id' => $targetUserId,
    'status' => $newStatus
]);

