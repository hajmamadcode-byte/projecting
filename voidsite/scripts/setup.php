<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('دسترسی به این اسکریپت فقط از طریق خط فرمان مجاز است.');
}

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/schema.php';

function complex_password(int $length = 32): string
{
    $sets = [
        'ABCDEFGHJKLMNPQRSTUVWXYZ',
        'abcdefghjkmnpqrstuvwxyz',
        '23456789',
        '!@#$%^&*-_=+',
    ];
    $all = implode('', $sets);
    $password = '';
    foreach ($sets as $set) {
        $password .= $set[random_int(0, strlen($set) - 1)];
    }
    for ($i = strlen($password); $i < $length; $i++) {
        $password .= $all[random_int(0, strlen($all) - 1)];
    }
    $chars = str_split($password);
    for ($i = count($chars) - 1; $i > 0; $i--) {
        $j = random_int(0, $i);
        [$chars[$i], $chars[$j]] = [$chars[$j], $chars[$i]];
    }
    return implode('', $chars);
}

$pdo = void_db();
void_ensure_schema($pdo);

$driver = (string)$pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
$stmt = $driver === 'sqlite'
    ? $pdo->prepare('INSERT OR IGNORE INTO settings (setting_key, setting_value) VALUES (:k, :v)')
    : $pdo->prepare('INSERT IGNORE INTO settings (setting_key, setting_value) VALUES (:k, :v)');
foreach (void_setting_defaults() as $key => $value) {
    $stmt->execute([':k' => $key, ':v' => $value]);
}

$args = $argv ?? [];
$reset = in_array('--reset-admin', $args, true);
$adminUsername = 'voidadmin';
foreach ($args as $arg) {
    if (str_starts_with($arg, '--admin=')) {
        $adminUsername = substr($arg, 8);
    }
}
if (!preg_match('/^[A-Za-z0-9_]{3,16}$/', $adminUsername)) {
    fwrite(STDERR, "نام کاربری مدیر باید ۳ تا ۱۶ کاراکتر و شامل حروف، عدد یا _ باشد.\n");
    exit(1);
}

$check = $pdo->prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
$check->execute();
$existingAdmin = $check->fetch();

if ($existingAdmin && !$reset) {
    echo "نصب کامل شد. حساب مدیر از قبل وجود دارد؛ برای ساخت رمز جدید از --reset-admin استفاده کنید.\n";
    exit(0);
}

$password = complex_password(32);
$hash = password_hash($password, PASSWORD_DEFAULT);
if ($existingAdmin && $reset) {
    $update = $pdo->prepare("UPDATE users SET username = :u, password_hash = :h WHERE id = :id");
    $update->execute([':u' => $adminUsername, ':h' => $hash, ':id' => $existingAdmin['id']]);
} else {
    $insert = $pdo->prepare("INSERT INTO users (username, email, password_hash, role) VALUES (:u, NULL, :h, 'admin')");
    $insert->execute([':u' => $adminUsername, ':h' => $hash]);
}

echo "\n=== نصب VoidStarMc کامل شد ===\n";
echo "نام کاربری مدیر: {$adminUsername}\n";
echo "رمز عبور مدیر (فقط یک بار نمایش داده می‌شود، همین حالا ذخیره کنید):\n{$password}\n";
echo "ورود به پنل مدیریت: /admin/login.php\n";
echo "هشدار: این رمز را در جای امن نگه دارید و هرگز در محیط وب نمایش ندهید.\n";
