<?php
require_once __DIR__ . '/includes/functions.php';

if (current_user()) {
    redirect(is_admin() ? '/admin/' : '/panel.php');
}

$error = '';
$oldUsername = '';
$oldEmail = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $oldUsername = trim((string)($_POST['username'] ?? ''));
    $oldEmail = trim((string)($_POST['email'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    $confirm = (string)($_POST['password_confirm'] ?? '');

    if (!valid_minecraft_username($oldUsername)) {
        $error = 'نام کاربری ماینکرفت باید ۳ تا ۱۶ کاراکتر و فقط شامل حروف انگلیسی، عدد و _ باشد.';
    } elseif ($oldEmail !== '' && filter_var($oldEmail, FILTER_VALIDATE_EMAIL) === false) {
        $error = 'ایمیل واردشده معتبر نیست.';
    } elseif (strlen($password) < 8) {
        $error = 'رمز عبور باید حداقل ۸ کاراکتر باشد.';
    } elseif ($password !== $confirm) {
        $error = 'رمز عبور و تکرار آن یکسان نیستند.';
    } else {
        $stmt = void_db()->prepare('SELECT id FROM users WHERE username = :u OR (email IS NOT NULL AND email <> :empty AND email = :e) LIMIT 1');
        $stmt->execute([':u' => $oldUsername, ':empty' => '', ':e' => $oldEmail]);
        if ($stmt->fetch()) {
            $error = 'این نام کاربری یا ایمیل قبلاً ثبت شده است.';
        } else {
            $stmt = void_db()->prepare('INSERT INTO users (username, email, password_hash, role) VALUES (:u, :e, :h, \'user\')');
            $stmt->execute([
                ':u' => $oldUsername,
                ':e' => $oldEmail !== '' ? $oldEmail : null,
                ':h' => password_hash($password, PASSWORD_DEFAULT),
            ]);
            $newId = (int)void_db()->lastInsertId();
            login_user(['id' => $newId, 'username' => $oldUsername]);
            set_flash('success', 'حساب شما با موفقیت ساخته شد. به پنل کاربری خوش آمدید!');
            redirect('/panel.php');
        }
    }
}

require_once __DIR__ . '/includes/header.php';
?>
<section class="card form-card">
  <h2 style="text-align:center;margin-top:0">ثبت‌نام در وید استار ام‌سی</h2>
  <p style="text-align:center;color:var(--muted)">نام کاربری باید دقیقاً همان نام کاربری ماینکرفت شما باشد.</p>
  <?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
  <form method="post" action="/register.php" autocomplete="on">
    <?= csrf_field() ?>
    <label for="username">نام کاربری ماینکرفت *</label>
    <input id="username" name="username" type="text" dir="ltr" required maxlength="16" autocomplete="username" value="<?= e($oldUsername) ?>" placeholder="Steve_2024">
    <p class="hint">۳ تا ۱۶ کاراکتر؛ حروف انگلیسی، عدد و _</p>
    <label for="email">ایمیل (اختیاری)</label>
    <input id="email" name="email" type="email" dir="ltr" autocomplete="email" value="<?= e($oldEmail) ?>">
    <label for="password">رمز عبور *</label>
    <input id="password" name="password" type="password" required minlength="8" autocomplete="new-password">
    <label for="password_confirm">تکرار رمز عبور *</label>
    <input id="password_confirm" name="password_confirm" type="password" required autocomplete="new-password">
    <p><button class="btn" type="submit" style="width:100%">ساخت حساب و ورود به پنل</button></p>
  </form>
  <p style="text-align:center">قبلاً حساب ساخته‌اید؟ <a href="/login.php">وارد شوید</a></p>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
