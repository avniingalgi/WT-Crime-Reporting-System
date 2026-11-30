<?php
/**
 * CrimeGuard API: List Crime Reports (Role-Scoped & Filterable)
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../middleware/permissions.php';
require_once __DIR__ . '/../../utils/response.php';

$currentUser = requireAuth();
$role = $currentUser['role'];
$userId = (int)$currentUser['id'];

$search = trim($_GET['search'] ?? '');
$status = trim($_GET['status'] ?? '');
$categoryId = !empty($_GET['category_id']) ? (int)$_GET['category_id'] : 0;
$priority = trim($_GET['priority'] ?? '');
$filterScope = trim($_GET['scope'] ?? 'all'); // 'assigned', 'available', 'all'
$page = max(1, (int)($_GET['page'] ?? 1));
$limit = min(50, max(5, (int)($_GET['limit'] ?? 10)));
$offset = ($page - 1) * $limit;

$db = Database::getConnection();

$whereClauses = ['1=1'];
$params = [];

// Role-based scoping
if ($role === 'citizen') {
    $whereClauses[] = 'r.citizen_id = ?';
    $params[] = $userId;
} elseif ($role === 'officer') {
    if ($filterScope === 'available') {
        // Unassigned or open reports in officer's station
        if (!empty($currentUser['station_id'])) {
            $whereClauses[] = '(r.station_id = ? AND r.status IN ("submitted", "under_review"))';
            $params[] = $currentUser['station_id'];
        } else {
            $whereClauses[] = 'r.status IN ("submitted", "under_review")';
        }
    } else {
        // Assigned to this officer
        $whereClauses[] = 'EXISTS (SELECT 1 FROM case_assignments ca WHERE ca.report_id = r.id AND ca.officer_id = ? AND ca.status = "active")';
        $params[] = $userId;
    }
} elseif ($role === 'supervisor') {
    if (!empty($currentUser['station_id'])) {
        $whereClauses[] = '(r.station_id = ? OR r.station_id IS NULL)';
        $params[] = $currentUser['station_id'];
    }
    if ($filterScope === 'unassigned') {
        $whereClauses[] = 'NOT EXISTS (SELECT 1 FROM case_assignments ca WHERE ca.report_id = r.id AND ca.status = "active")';
    }
}
// Admin can view all reports with unrestricted query

// Filters
if (!empty($search)) {
    $whereClauses[] = '(r.reference_number LIKE ? OR r.incident_location LIKE ? OR r.description LIKE ?)';
    $searchTerm = "%{$search}%";
    $params[] = $searchTerm;
    $params[] = $searchTerm;
    $params[] = $searchTerm;
}

if (!empty($status) && $status !== 'all') {
    $whereClauses[] = 'r.status = ?';
    $params[] = $status;
}

if ($categoryId > 0) {
    $whereClauses[] = 'r.category_id = ?';
    $params[] = $categoryId;
}

if (!empty($priority) && $priority !== 'all') {
    $whereClauses[] = 'r.priority = ?';
    $params[] = $priority;
}

$whereSql = implode(' AND ', $whereClauses);

// Count total matching
$countSql = "SELECT COUNT(*) as total FROM crime_reports r WHERE {$whereSql}";
$countStmt = $db->prepare($countSql);
$countStmt->execute($params);
$totalRecords = (int)$countStmt->fetchColumn();

// Fetch paginated records
$sql = "
    SELECT r.id, r.reference_number, r.incident_date, r.incident_time, r.incident_location,
           r.status, r.priority, r.is_anonymous, r.created_at, r.updated_at,
           c.name AS category_name, c.code AS category_code, c.icon AS category_icon, c.severity_level,
           ps.name AS station_name, ps.station_code,
           u.full_name AS citizen_name, u.email AS citizen_email,
           (SELECT u_off.full_name 
            FROM case_assignments ca 
            JOIN users u_off ON u_off.id = ca.officer_id 
            WHERE ca.report_id = r.id AND ca.status = 'active' 
            LIMIT 1) AS assigned_officer_name,
           (SELECT COUNT(*) FROM evidence_files ef WHERE ef.report_id = r.id) AS evidence_count,
           (SELECT COUNT(*) FROM investigation_tasks it WHERE it.report_id = r.id AND it.status != 'completed') AS pending_tasks_count
    FROM crime_reports r
    JOIN crime_categories c ON c.id = r.category_id
    LEFT JOIN police_stations ps ON ps.id = r.station_id
    LEFT JOIN users u ON u.id = r.citizen_id
    WHERE {$whereSql}
    ORDER BY r.created_at DESC
    LIMIT {$limit} OFFSET {$offset}
";

$stmt = $db->prepare($sql);
$stmt->execute($params);
$reports = $stmt->fetchAll();

// Cleanse anonymous details for citizens viewing list
foreach ($reports as &$rpt) {
    if ($rpt['is_anonymous'] && $role !== 'admin') {
        $rpt['citizen_name'] = 'Anonymous Citizen';
        $rpt['citizen_email'] = null;
    }
}

jsonResponse(true, 'Reports retrieved successfully.', [
    'reports' => $reports,
    'pagination' => [
        'current_page' => $page,
        'limit' => $limit,
        'total_records' => $totalRecords,
        'total_pages' => ceil($totalRecords / $limit)
    ]
]);

