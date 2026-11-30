-- ==============================================================
-- CrimeGuard — Online Crime Reporting System
-- Database Schema (MySQL / MariaDB)
-- Character Set: utf8mb4, Collation: utf8mb4_unicode_ci
-- ==============================================================

CREATE DATABASE IF NOT EXISTS `crimeguard_db` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `crimeguard_db`;

-- Drop existing tables in reverse dependency order
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `investigation_tasks`;
DROP TABLE IF EXISTS `audit_logs`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `investigation_notes`;
DROP TABLE IF EXISTS `evidence_files`;
DROP TABLE IF EXISTS `case_status_history`;
DROP TABLE IF EXISTS `case_assignments`;
DROP TABLE IF EXISTS `crime_reports`;
DROP TABLE IF EXISTS `crime_categories`;
DROP TABLE IF EXISTS `officer_profiles`;
DROP TABLE IF EXISTS `police_stations`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------
-- 1. USERS TABLE
-- Core identity table for Citizens, Officers, Supervisors, Admins
-- -------------------------------------------------------------
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(25) DEFAULT NULL,
  `role` ENUM('citizen', 'officer', 'supervisor', 'admin') NOT NULL DEFAULT 'citizen',
  `status` ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active',
  `avatar_url` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_users_role` (`role`),
  INDEX `idx_users_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 2. POLICE STATIONS TABLE
-- Law enforcement divisions & jurisdictional precincts
-- -------------------------------------------------------------
CREATE TABLE `police_stations` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `station_code` VARCHAR(50) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL,
  `address` TEXT NOT NULL,
  `city` VARCHAR(100) NOT NULL DEFAULT 'Metropolis',
  `state` VARCHAR(100) NOT NULL DEFAULT 'Metro State',
  `jurisdiction_area` TEXT NOT NULL,
  `contact_phone` VARCHAR(25) NOT NULL,
  `contact_email` VARCHAR(191) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_station_code` (`station_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 3. OFFICER PROFILES TABLE
-- Extended credentials and station assignment for police officers
-- -------------------------------------------------------------
CREATE TABLE `officer_profiles` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL UNIQUE,
  `station_id` INT UNSIGNED NOT NULL,
  `badge_number` VARCHAR(50) NOT NULL UNIQUE,
  `rank` VARCHAR(50) NOT NULL DEFAULT 'Investigating Officer',
  `specialization` VARCHAR(100) DEFAULT 'General Crime',
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_officer_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_officer_station` FOREIGN KEY (`station_id`) REFERENCES `police_stations` (`id`) ON DELETE RESTRICT,
  INDEX `idx_officer_station` (`station_id`),
  INDEX `idx_officer_badge` (`badge_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 4. CRIME CATEGORIES TABLE
-- Supported incident types, severities, and icons
-- -------------------------------------------------------------
CREATE TABLE `crime_categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `description` TEXT NOT NULL,
  `severity_level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
  `icon` VARCHAR(50) NOT NULL DEFAULT 'ShieldAlert',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 5. CRIME REPORTS TABLE
-- Primary incident reporting table with anonymous protection
-- -------------------------------------------------------------
CREATE TABLE `crime_reports` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reference_number` VARCHAR(30) NOT NULL UNIQUE,
  `citizen_id` INT UNSIGNED DEFAULT NULL,
  `category_id` INT UNSIGNED NOT NULL,
  `station_id` INT UNSIGNED DEFAULT NULL,
  `incident_date` DATE NOT NULL,
  `incident_time` TIME DEFAULT NULL,
  `incident_location` VARCHAR(255) NOT NULL,
  `landmark` VARCHAR(150) DEFAULT NULL,
  `latitude` DECIMAL(10, 8) DEFAULT NULL,
  `longitude` DECIMAL(11, 8) DEFAULT NULL,
  `description` TEXT NOT NULL,
  `witness_details` TEXT DEFAULT NULL,
  `is_anonymous` TINYINT(1) NOT NULL DEFAULT 0,
  `contact_email` VARCHAR(191) DEFAULT NULL,
  `contact_phone` VARCHAR(25) DEFAULT NULL,
  `status` ENUM(
    'submitted',
    'under_review',
    'assigned',
    'under_investigation',
    'evidence_collected',
    'in_court',
    'resolved',
    'dismissed'
  ) NOT NULL DEFAULT 'submitted',
  `priority` ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium',
  `rejection_reason` TEXT DEFAULT NULL,
  `resolution_summary` TEXT DEFAULT NULL,
  `closed_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_reports_citizen` FOREIGN KEY (`citizen_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_reports_category` FOREIGN KEY (`category_id`) REFERENCES `crime_categories` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_reports_station` FOREIGN KEY (`station_id`) REFERENCES `police_stations` (`id`) ON DELETE SET NULL,
  INDEX `idx_reports_ref` (`reference_number`),
  INDEX `idx_reports_citizen` (`citizen_id`),
  INDEX `idx_reports_status` (`status`),
  INDEX `idx_reports_station` (`station_id`),
  INDEX `idx_reports_date` (`incident_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 6. CASE ASSIGNMENTS TABLE
-- Station supervisor assignments to designated investigating officers
-- -------------------------------------------------------------
CREATE TABLE `case_assignments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `report_id` INT UNSIGNED NOT NULL,
  `officer_id` INT UNSIGNED NOT NULL,
  `assigned_by_supervisor_id` INT UNSIGNED NOT NULL,
  `status` ENUM('active', 'reassigned', 'completed') NOT NULL DEFAULT 'active',
  `assignment_notes` TEXT DEFAULT NULL,
  `deadline_date` DATE DEFAULT NULL,
  `assigned_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_assign_report` FOREIGN KEY (`report_id`) REFERENCES `crime_reports` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_assign_officer` FOREIGN KEY (`officer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_assign_supervisor` FOREIGN KEY (`assigned_by_supervisor_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  INDEX `idx_assign_officer` (`officer_id`),
  INDEX `idx_assign_report` (`report_id`),
  INDEX `idx_assign_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 7. CASE STATUS HISTORY TABLE
-- Full audit trail of case status transitions (visible updates for citizens)
-- -------------------------------------------------------------
CREATE TABLE `case_status_history` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `report_id` INT UNSIGNED NOT NULL,
  `old_status` VARCHAR(50) DEFAULT NULL,
  `new_status` VARCHAR(50) NOT NULL,
  `changed_by_user_id` INT UNSIGNED NOT NULL,
  `public_comment` TEXT DEFAULT NULL,
  `internal_comment` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_history_report` FOREIGN KEY (`report_id`) REFERENCES `crime_reports` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_history_user` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  INDEX `idx_history_report` (`report_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 8. EVIDENCE FILES TABLE
-- Secure metadata for uploaded documents, photos, audio, video
-- -------------------------------------------------------------
CREATE TABLE `evidence_files` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `report_id` INT UNSIGNED NOT NULL,
  `uploaded_by_user_id` INT UNSIGNED DEFAULT NULL,
  `original_file_name` VARCHAR(255) NOT NULL,
  `stored_file_name` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(255) NOT NULL,
  `file_size_bytes` BIGINT UNSIGNED NOT NULL,
  `mime_type` VARCHAR(100) NOT NULL,
  `file_type` ENUM('document', 'image', 'video', 'audio', 'archive', 'other') NOT NULL DEFAULT 'document',
  `description` VARCHAR(255) DEFAULT NULL,
  `is_sensitive` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_evidence_report` FOREIGN KEY (`report_id`) REFERENCES `crime_reports` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_evidence_user` FOREIGN KEY (`uploaded_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  INDEX `idx_evidence_report` (`report_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 9. INVESTIGATION NOTES TABLE
-- Confidential officer & supervisor notes (strictly hidden from citizens)
-- -------------------------------------------------------------
CREATE TABLE `investigation_notes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `report_id` INT UNSIGNED NOT NULL,
  `officer_id` INT UNSIGNED NOT NULL,
  `note_type` ENUM('general', 'witness_interview', 'forensic_finding', 'suspect_profile', 'action_taken') NOT NULL DEFAULT 'general',
  `note_text` TEXT NOT NULL,
  `is_internal_only` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_notes_report` FOREIGN KEY (`report_id`) REFERENCES `crime_reports` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_notes_officer` FOREIGN KEY (`officer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_notes_report` (`report_id`),
  INDEX `idx_notes_officer` (`officer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 10. INVESTIGATION TASKS TABLE
-- Actionable checklists & follow-ups with due dates for officers
-- -------------------------------------------------------------
CREATE TABLE `investigation_tasks` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `report_id` INT UNSIGNED NOT NULL,
  `officer_id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `due_date` DATE DEFAULT NULL,
  `status` ENUM('pending', 'in_progress', 'completed', 'overdue') NOT NULL DEFAULT 'pending',
  `completed_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_tasks_report` FOREIGN KEY (`report_id`) REFERENCES `crime_reports` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tasks_officer` FOREIGN KEY (`officer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_tasks_report` (`report_id`),
  INDEX `idx_tasks_officer` (`officer_id`),
  INDEX `idx_tasks_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 11. NOTIFICATIONS TABLE
-- Real-time alerts for citizens and department personnel
-- -------------------------------------------------------------
CREATE TABLE `notifications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `type` ENUM('info', 'success', 'warning', 'urgent') NOT NULL DEFAULT 'info',
  `report_reference` VARCHAR(30) DEFAULT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_notif_user` (`user_id`),
  INDEX `idx_notif_read` (`is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 12. AUDIT LOGS TABLE
-- Comprehensive compliance logging for high-security operations
-- -------------------------------------------------------------
CREATE TABLE `audit_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `action` VARCHAR(100) NOT NULL,
  `entity_type` VARCHAR(50) NOT NULL,
  `entity_id` VARCHAR(50) DEFAULT NULL,
  `details` TEXT DEFAULT NULL,
  `ip_address` VARCHAR(45) DEFAULT NULL,
  `user_agent` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  INDEX `idx_audit_user` (`user_id`),
  INDEX `idx_audit_action` (`action`),
  INDEX `idx_audit_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

