<?php
/**
 * CrimeGuard API: Citizen Registration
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
$fullName = trim($input['full_name'] ?? '');
$email = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$password = $input['password'] ?? '';
$phone = trim($input['phone'] ?? '');

$errors = [];

if (empty($fullName) || strlen($fullName) < 2) {
    $errors['full_name'] = 'Full legal name must be at least 2 characters.';
}

if (!$email) {
    $errors['email'] = 'A valid email address is required.';
}

if (strlen($password) < 8) {
    $errors['password'] = 'Password must be at least 8 characters long.';
}

if (!empty($errors)) {
    jsonResponse(false, 'Validation failed. Please correct the highlighted errors.', null, 422, $errors);
}

$db = Database::getConnection();

// Check if email already registered
$checkStmt = $db->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$checkStmt->execute([$email]);
if ($checkStmt->fetch()) {
    jsonResponse(false, 'This email address is already registered. Please sign in or use a different email.', null, 409, [
        'email' => 'Email is already in use.'
    ]);
}

// Hash password with strong bcrypt algorithm
$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 11]);

$insertStmt = $db->prepare('
    INSERT INTO users (full_name, email, password_hash, phone, role, status, created_at)
    VALUES (?, ?, ?, ?, "citizen", "active", NOW())
');
$insertStmt->execute([$fullName, $email, $hash, $phone ?: null]);
$userId = (int)$db->lastInsertId();

// Create session
session_regenerate_id(true);
$_SESSION['user_id'] = $userId;
$_SESSION['role'] = 'citizen';
$_SESSION['email'] = $email;

$csrfToken = generateCsrfToken();

// Send welcome notification
createNotification(
    $userId, 
    'Welcome to CrimeGuard', 
    'Your citizen account has been successfully verified. You can now submit and track crime reports safely and transparently.', 
    'success'
);

logAudit($userId, 'CITIZEN_REGISTERED', 'users', (string)$userId, 'Citizen registered account.');

$user = [
    'id' => $userId,
    'full_name' => $fullName,
    'email' => $email,
    'phone' => $phone,
    'role' => 'citizen',
    'status' => 'active',
    'avatar_url' => null,
];

jsonResponse(true, 'Registration successful. Welcome to CrimeGuard!', [
    'user' => $user,
    'csrf_token' => $csrfToken,
    'token' => (string)$userId
], 201);

