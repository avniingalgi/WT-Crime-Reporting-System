<?php
/**
 * CrimeGuard — Role-Based Access Control (RBAC) & Permission Middleware
 */

require_once __DIR__ . '/../utils/response.php';

function requireRole(array $currentUser, array $allowedRoles) {
    if (!in_array($currentUser['role'], $allowedRoles, true)) {
        jsonResponse(false, 'Access denied. You do not have permission to access this resource.', null, 403, [
            'required_roles' => $allowedRoles,
            'current_role' => $currentUser['role']
        ]);
    }
}

/**
 * Checks if citizen owns the report or if officer/supervisor has jurisdiction
 */
function verifyReportAccess(array $currentUser, array $report): bool {
    $role = $currentUser['role'];
    $userId = (int)$currentUser['id'];

    if ($role === 'admin') {
        return true;
    }

    if ($role === 'citizen') {
        return !empty($report['citizen_id']) && (int)$report['citizen_id'] === $userId;
    }

    if ($role === 'supervisor') {
        // Supervisor can access reports in their station or unassigned reports
        if (empty($currentUser['station_id'])) {
            return true;
        }
        return empty($report['station_id']) || (int)$report['station_id'] === (int)$currentUser['station_id'];
    }

    if ($role === 'officer') {
        // Officer can access if assigned to them or if in same station
        if (!empty($report['assigned_officer_id']) && (int)$report['assigned_officer_id'] === $userId) {
            return true;
        }
        if (!empty($currentUser['station_id']) && !empty($report['station_id'])) {
            return (int)$report['station_id'] === (int)$currentUser['station_id'];
        }
    }

    return false;
}

