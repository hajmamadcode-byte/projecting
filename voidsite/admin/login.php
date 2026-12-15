<?php
require_once __DIR__ . '/../includes/functions.php';

if (current_user() && is_admin()) {
    redirect('/admin/');
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $username = trim((string)($_POST['username'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    $identifier = 'admin-login:' . mb_strtolower($username) . ':' . client_ip();

    if ($username === '' || $password === '') {
        $error = 'نام کاربری و رمز عبور مدیر را وارد کنید.';
    } elseif (rate_limit_exceeded($identifier)) {
        $error = 'تلاش‌های ورود بیش از حد بوده است. چند دقیقه دیگر تلاش کنید.';
    } else {
        $stmt = void_db()->prepare("SELECT id, username, password_hash, role FROM users WHERE username = :u AND role = 'admin' LIMIT 1");
        $stmt->execute([':u' => $username]);
        $row = $stmt->fetch();
        if ($row && password_verify($password, (string)$row['password_hash'])) {
            clear_login_attempts($identifier);
            login_user($row);
            set_flash('success', 'به پنل مدیریت VoidStarMc خوش آمدید.');
            redirect('/admin/');
        }
        record_login_attempt($identifier);
        $error = 'اطلاعات ورود مدیر نادرست است.';
    }
}

require_once __DIR__ . '/../includes/header.php';
?>
<section class="card form-card">
  <h2 style="text-align:center;margin-top:0">🔐 ورود به پنل مدیریت</h2>
  <p style="text-align:center;color:var(--muted)">رمز عبور مدیر یک رمز پیچیده و تصادفی ۳۲کاراکتری است که فقط هنگام نصب با اسکریپت <bdi dir="ltr">scripts/setup.php</bdi> از طریق خط فرمان ساخته و یک‌بار نمایش داده می‌شود.</p>
  <?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
  <form method="post" action="/admin/login.php" autocomplete="off">
    <?= csrf_field() ?>
    <label for="username">نام کاربری مدیر</label>
    <input id="username" name="username" type="text" dir="ltr" required maxlength="16" autocomplete="off">
    <label for="password">رمز عبور مدیر</label>
    <input id="password" name="password" type="password" dir="ltr" required autocomplete="off">
    <p><button class="btn" type="submit" style="width:100%">ورود به پنل مدیریت</button></p>
  </form>
</section>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
