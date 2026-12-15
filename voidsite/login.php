<?php
require_once __DIR__ . '/includes/functions.php';

if (current_user()) {
    redirect(is_admin() ? '/admin/' : '/panel.php');
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $username = trim((string)($_POST['username'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    $identifier = 'login:' . mb_strtolower($username) . ':' . client_ip();

    if ($username === '' || $password === '') {
        $error = 'نام کاربری و رمز عبور را وارد کنید.';
    } elseif (rate_limit_exceeded($identifier)) {
        $error = 'تلاش‌های ورود بیش از حد بوده است. لطفاً چند دقیقه دیگر تلاش کنید.';
    } else {
        $stmt = void_db()->prepare('SELECT id, username, password_hash, role FROM users WHERE username = :u LIMIT 1');
        $stmt->execute([':u' => $username]);
        $row = $stmt->fetch();
        if ($row && password_verify($password, (string)$row['password_hash'])) {
            clear_login_attempts($identifier);
            login_user($row);
            set_flash('success', 'به وید استار ام‌سی خوش آمدید، ' . $row['username'] . '!');
            redirect(($row['role'] ?? '') === 'admin' ? '/admin/' : '/panel.php');
        }
        record_login_attempt($identifier);
        $error = 'نام کاربری یا رمز عبور نادرست است.';
    }
}

require_once __DIR__ . '/includes/header.php';
?>
<section class="card form-card">
  <h2 style="text-align:center;margin-top:0">ورود به حساب کاربری</h2>
  <p style="text-align:center;color:var(--muted)">با نام کاربری ماینکرفت خود وارد شوید.</p>
  <?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
  <form method="post" action="/login.php" autocomplete="on">
    <?= csrf_field() ?>
    <label for="username">نام کاربری ماینکرفت</label>
    <input id="username" name="username" type="text" dir="ltr" required maxlength="16" autocomplete="username" placeholder="Steve_2024">
    <label for="password">رمز عبور</label>
    <input id="password" name="password" type="password" required autocomplete="current-password">
    <p><button class="btn" type="submit" style="width:100%">ورود</button></p>
  </form>
  <p style="text-align:center">حساب ندارید؟ <a href="/register.php">ثبت‌نام کنید</a></p>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
