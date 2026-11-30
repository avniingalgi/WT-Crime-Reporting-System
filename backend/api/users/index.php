<?php
/**
 * CrimeGuard API: List Users (Admin & Supervisor)
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../middleware/permissions.php';
require_once __DIR__ . '/../../utils/response.php';

$currentUser = requireAuth();
requireRole($currentUser, ['admin', 'supervisor']);

$role = trim($_GET['role'] ?? '');
$status = trim($_GET['status'] ?? '');
$search = trim($_GET['search'] ?? '');
$stationId = !empty($_GET['station_id']) ? (int)$_GET['station_id'] : 0;

// Supervisors can only query officers/supervisors in their station
if ($currentUser['role'] === 'supervisor') {
    $stationId = $currentUser['station_id'] ?? 1;
}

$db = Database::getConnection();

$where = ['1=1'];
$params = [];

if (!empty($role) && $role !== 'all') {
    $where[] = 'u.role = ?';
    $params[] = $role;
}

if (!empty($status) && $status !== 'all') {
    $where[] = 'u.status = ?';
    $params[] = $status;
}

if ($stationId > 0) {
    $where[] = 'op.station_id = ?';
    $params[] = $stationId;
}

if (!empty($search)) {
    $where[] = '(u.full_name LIKE ? OR u.email LIKE ? OR op.badge_number LIKE ?)';
    $s = "%{$search}%";
    $params[] = $s;
    $params[] = $s;
    $params[] = $s;
}

$whereSql = implode(' AND ', $where);

$sql = "
    SELECT u.id, u.full_name, u.email, u.phone, u.role, u.status, u.avatar_url, u.created_at,
           op.badge_number, op.rank, op.specialization, op.is_available,
           ps.name AS station_name, ps.station_code,
           (SELECT COUNT(*) FROM case_assignments ca WHERE ca.officer_id = u.id AND ca.status = 'active') as active_cases_count
    FROM users u
    LEFT JOIN officer_profiles op ON op.user_id = u.id
    LEFT JOIN police_stations ps ON ps.id = op.station_id
    WHERE {$whereSql}
    ORDER BY u.created_at DESC
";

$stmt = $db->prepare($sql);
$stmt->execute($params);
$users = $stmt->fetchAll();

jsonResponse(true, 'Users list retrieved.', $users);

