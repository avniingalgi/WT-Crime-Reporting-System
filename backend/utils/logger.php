<?php
/**
 * CrimeGuard — Audit Logger & Notification Dispatcher
 */

require_once __DIR__ . '/../config/database.php';

function logAudit(?int $userId, string $action, string $entityType, ?string $entityId = null, ?string $details = null) {
    try {
        $db = Database::getConnection();
        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
        $agent = substr($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown', 0, 255);

        $stmt = $db->prepare('
            INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details, ip_address, user_agent, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
        ');
        $stmt->execute([$userId, $action, $entityType, $entityId, $details, $ip, $agent]);
    } catch (Exception $e) {
        // Silently fail to avoid breaking parent transaction
        error_log('Audit log failure: ' . $e->getMessage());
    }
}

function createNotification(int $userId, string $title, string $message, string $type = 'info', ?string $reportRef = null) {
    try {
        $db = Database::getConnection();
        $stmt = $db->prepare('
            INSERT INTO notifications (user_id, title, message, type, report_reference, is_read, created_at)
            VALUES (?, ?, ?, ?, ?, 0, NOW())
        ');
        $stmt->execute([$userId, $title, $message, $type, $reportRef]);
    } catch (Exception $e) {
        error_log('Notification dispatch failure: ' . $e->getMessage());
    }
}

