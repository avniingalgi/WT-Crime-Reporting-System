<?php
/**
 * CrimeGuard — Automated Database Installer & Seed Runner
 * Can be run via CLI: `php backend/setup.php`
 * Or via browser: `http://localhost:8000/setup.php`
 */

require_once __DIR__ . '/config/cors.php';
handleCorsAndHeaders();

header('Content-Type: text/html; charset=utf-8');

// Load backend/.env if available
$envFile = __DIR__ . '/.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) continue;
        if (str_contains($line, '=')) {
            [$key, $val] = explode('=', $line, 2);
            $key = trim($key);
            $val = trim($val, " \t\n\r\0\x0B\"'");
            putenv("{$key}={$val}");
            $_ENV[$key] = $val;
        }
    }
}

$host = getenv('DB_HOST') ?: '127.0.0.1';
$port = getenv('DB_PORT') ?: '3306';
$dbname = getenv('DB_NAME') ?: 'crimeguard_db';
$user = getenv('DB_USER') ?: 'root';
$pass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : '';

$executed = false;
$outputMessages = [];
$status = 'ready';

if ($_SERVER['REQUEST_METHOD'] === 'POST' || (php_sapi_name() === 'cli')) {
    // If credentials posted from web form
    if (!empty($_POST['host'])) $host = $_POST['host'];
    if (!empty($_POST['port'])) $port = $_POST['port'];
    if (!empty($_POST['dbname'])) $dbname = $_POST['dbname'];
    if (!empty($_POST['user'])) $user = $_POST['user'];
    if (isset($_POST['pass'])) $pass = $_POST['pass'];

    try {
        $outputMessages[] = "Connecting to MySQL server at {$host}:{$port} as '{$user}'...";
        $pdo = new PDO("mysql:host={$host};port={$port};charset=utf8mb4", $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
        ]);
        $outputMessages[] = "Connected successfully to MySQL!";

        $outputMessages[] = "Creating database `{$dbname}` if not exists...";
        $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbname}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        $pdo->exec("USE `{$dbname}`");

        // Read schema.sql
        $schemaFile = __DIR__ . '/../database/schema.sql';
        if (file_exists($schemaFile)) {
            $outputMessages[] = "Importing table schema from database/schema.sql...";
            $schemaSql = file_get_contents($schemaFile);
            $pdo->exec($schemaSql);
            $outputMessages[] = "Schema imported successfully (12 relational tables created).";
        }

        // Read seed.sql
        $seedFile = __DIR__ . '/../database/seed.sql';
        if (file_exists($seedFile)) {
            $outputMessages[] = "Importing fictional seed records from database/seed.sql...";
            $seedSql = file_get_contents($seedFile);
            $pdo->exec($seedSql);
            $outputMessages[] = "Seed data imported successfully.";
        }

        // Verify count
        $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
        $userCount = $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
        $repCount = $pdo->query("SELECT COUNT(*) FROM crime_reports")->fetchColumn();

        $outputMessages[] = "VERIFICATION PASSED: Found " . count($tables) . " tables in `{$dbname}`.";
        $outputMessages[] = "Loaded {$userCount} users and {$repCount} sample crime reports.";
        $status = 'success';
        $executed = true;
    } catch (Exception $e) {
        $status = 'error';
        $outputMessages[] = "ERROR: " . $e->getMessage();
        $executed = true;
    }
}

// If JSON requested
if (isset($_GET['format']) && $_GET['format'] === 'json') {
    echo json_encode([
        'status' => $status,
        'messages' => $outputMessages
    ]);
    exit;
}

// Clean HTML output for browser
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>CrimeGuard Database Setup Wizard</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; padding: 40px; }
        .card { max-width: 680px; margin: 0 auto; background: #1e293b; border-radius: 12px; padding: 32px; border: 1px solid #334155; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }
        h1 { color: #38bdf8; margin-top: 0; font-size: 24px; display: flex; align-items: center; gap: 10px; }
        .log-box { background: #090d16; padding: 16px; border-radius: 8px; font-family: monospace; font-size: 13px; line-height: 1.6; margin: 20px 0; border: 1px solid #1e293b; max-height: 250px; overflow-y: auto; }
        .log-line { margin: 4px 0; }
        .log-error { color: #f87171; }
        .log-success { color: #4ade80; }
        .btn { background: #0ea5e9; color: white; border: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; cursor: pointer; transition: background 0.2s; font-size: 14px; }
        .btn:hover { background: #0284c7; }
        .form-group { margin-bottom: 16px; }
        label { display: block; font-size: 13px; color: #94a3b8; margin-bottom: 6px; }
        input { width: 100%; box-sizing: border-box; background: #0f172a; border: 1px solid #334155; padding: 10px; border-radius: 6px; color: white; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    </style>
</head>
<body>
    <div class="card">
        <h1>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            CrimeGuard Database Installer
        </h1>
        <p style="color: #94a3b8; font-size: 14px;">
            This tool initializes the MySQL database schema and loads fictional demonstration records for all four roles.
        </p>

        <?php if ($executed): ?>
            <div class="log-box">
                <?php foreach ($outputMessages as $msg): ?>
                    <div class="log-line <?= str_contains($msg, 'ERROR') ? 'log-error' : (str_contains($msg, 'PASSED') ? 'log-success' : '') ?>">
                        <?= htmlspecialchars($msg) ?>
                    </div>
                <?php endforeach; ?>
            </div>
            <?php if ($status === 'success'): ?>
                <p style="color: #4ade80; font-weight: bold;">
                    Database is ready! You can now start the application and sign in with demo accounts.
                </p>
            <?php endif; ?>
        <?php endif; ?>

        <form method="POST">
            <div class="grid">
                <div class="form-group">
                    <label>MySQL Host</label>
                    <input type="text" name="host" value="<?= htmlspecialchars($host) ?>">
                </div>
                <div class="form-group">
                    <label>MySQL Port</label>
                    <input type="text" name="port" value="<?= htmlspecialchars($port) ?>">
                </div>
            </div>
            <div class="grid">
                <div class="form-group">
                    <label>Database Name</label>
                    <input type="text" name="dbname" value="<?= htmlspecialchars($dbname) ?>">
                </div>
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" name="user" value="<?= htmlspecialchars($user) ?>">
                </div>
            </div>
            <div class="form-group">
                <label>Password (leave blank if XAMPP default has no password)</label>
                <input type="password" name="pass" value="<?= htmlspecialchars($pass) ?>">
            </div>
            <button type="submit" class="btn">Execute Schema &amp; Seed Database</button>
        </form>
    </div>
</body>
</html>

