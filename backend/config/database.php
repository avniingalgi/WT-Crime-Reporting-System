<?php
/**
 * CrimeGuard — Database Configuration & Connection Provider
 * Uses PDO with Prepared Statements & UTF8mb4
 */

class Database {
    private static ?PDO $instance = null;

    private static function loadEnv() {
        $envPaths = [
            __DIR__ . '/../.env',
            __DIR__ . '/../../.env'
        ];

        foreach ($envPaths as $envFile) {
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
                break;
            }
        }
    }

    public static function getConnection(): PDO {
        if (self::$instance === null) {
            self::loadEnv();

            // Default standard XAMPP configuration: 127.0.0.1, port 3306, user 'root', empty password
            $host = getenv('DB_HOST') ?: '127.0.0.1';
            $port = getenv('DB_PORT') ?: '3306';
            $dbname = getenv('DB_NAME') ?: 'crimeguard_db';
            $user = getenv('DB_USER') ?: 'root';
            $pass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : '';

            $dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";
            
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
            ];

            try {
                self::$instance = new PDO($dsn, $user, $pass, $options);
            } catch (PDOException $e) {
                // Return safe JSON error without guessing or retrying passwords
                http_response_code(500);
                echo json_encode([
                    'success' => false,
                    'message' => 'Database connection failed. Please ensure MySQL is running and crimeguard_db credentials in backend/.env are configured.',
                    'error_code' => 'DB_CONNECTION_ERROR',
                    'connection_info' => [
                        'host' => $host,
                        'port' => $port,
                        'database' => $dbname,
                        'user' => $user
                    ]
                ], JSON_UNESCAPED_SLASHES);
                exit;
            }
        }

        return self::$instance;
    }
}
