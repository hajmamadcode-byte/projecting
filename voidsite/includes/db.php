<?php
declare(strict_types=1);

require_once __DIR__ . '/schema.php';

function void_env_load(): void
{
    static $loaded = false;
    if ($loaded) {
        return;
    }
    $loaded = true;
    $path = __DIR__ . '/../.env';
    if (is_file($path)) {
        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || $line[0] === '#') {
                continue;
            }
            $pos = strpos($line, '=');
            if ($pos === false) {
                continue;
            }
            $key = trim(substr($line, 0, $pos));
            $value = trim(substr($line, $pos + 1));
            if (strlen($value) >= 2 && (($value[0] === '"' && substr($value, -1) === '"') || ($value[0] === "'" && substr($value, -1) === "'"))) {
                $value = substr($value, 1, -1);
            }
            if ($key !== '' && getenv($key) === false) {
                putenv($key . '=' . $value);
                $_ENV[$key] = $value;
            }
        }
    }
}

function void_env(string $key, string $default = ''): string
{
    void_env_load();
    $value = getenv($key);
    return ($value === false || $value === '') ? $default : (string)$value;
}

function void_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $driver = strtolower(void_env('DB_DRIVER', ''));
    if ($driver === '') {
        $driver = void_env('DB_HOST', '') !== '' ? 'mysql' : 'sqlite';
    }

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    if ($driver === 'mysql') {
        $host = void_env('DB_HOST', '127.0.0.1');
        $port = void_env('DB_PORT', '3306');
        $name = void_env('DB_NAME', 'voidstarmc');
        $user = void_env('DB_USER', 'root');
        $pass = void_env('DB_PASS', '');
        $dsn = 'mysql:host=' . $host . ';port=' . $port . ';dbname=' . $name . ';charset=utf8mb4';
        $pdo = new PDO($dsn, $user, $pass, $options);
    } else {
        $path = void_env('DB_SQLITE_PATH', '');
        if ($path === '') {
            $path = __DIR__ . '/../storage/database.sqlite';
        }
        $dir = dirname($path);
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }
        $pdo = new PDO('sqlite:' . $path, null, null, $options);
        $pdo->exec('PRAGMA foreign_keys = ON');
    }

    void_ensure_schema($pdo);

    return $pdo;
}
