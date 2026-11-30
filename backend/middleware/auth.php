<?php
/**
 * CrimeGuard — Authentication Middleware
 */

require_once __DIR__ . '/session.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

function requireAuth(): array {
    startSecureSession();

    // Support standard session or Bearer token header
    $userId = $_SESSION['user_id'] ?? null;

    if (!$userId) {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        if (preg_match('/Bearer\s+(.+)/i', $authHeader, $matches)) {
            $token = trim($matches[1]);
            // If Bearer token is passed as user_id:session_token or custom format
            if (is_numeric($token)) {
                $userId = (int)$token;
            }
        }
    }

    if (!$userId) {
        jsonResponse(false, 'Authentication required. Please sign in.', null, 401);
    }

    $db = Database::getConnection();
    $stmt = $db->prepare('
        SELECT u.id, u.full_name, u.email, u.phone, u.role, u.status, u.avatar_url,
               op.id AS officer_profile_id, op.station_id, op.badge_number, op.rank, op.specialization,
               ps.name AS station_name, ps.station_code
        FROM users u
        LEFT JOIN officer_profiles op ON op.user_id = u.id
        LEFT JOIN police_stations ps ON ps.id = op.station_id
        WHERE u.id = ? LIMIT 1
    ');
    $stmt->execute([$userId]);
    $user = $stmt->fetch();

    if (!$user) {
        session_destroy();
        jsonResponse(false, 'User account no longer exists.', null, 401);
    }

    if ($user['status'] !== 'active') {
        session_destroy();
        jsonResponse(false, 'Your account has been deactivated or suspended.', null, 403);
    }

    return $user;
}

function getOptionalAuth(): ?array {
    startSecureSession();
    $userId = $_SESSION['user_id'] ?? null;
    if (!$userId) {
        return null;
    }

    try {
        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT id, full_name, email, role, status FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        return $user ?: null;
    } catch (Exception $e) {
        return null;
    }
}

