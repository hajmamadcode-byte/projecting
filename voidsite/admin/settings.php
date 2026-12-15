<?php
require_once __DIR__ . '/../includes/functions.php';
require_admin();
$db = void_db();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = (string)($_POST['action'] ?? '');

    try {
        if ($action === 'save_settings') {
            $fields = [
                'server_ip' => trim((string)($_POST['server_ip'] ?? '')),
                'server_port' => trim((string)($_POST['server_port'] ?? '')),
                'player_count_value' => trim((string)($_POST['player_count_value'] ?? '')),
                'site_title' => trim((string)($_POST['site_title'] ?? '')),
                'hero_title' => trim((string)($_POST['hero_title'] ?? '')),
                'hero_subtitle' => trim((string)($_POST['hero_subtitle'] ?? '')),
                'hero_text' => trim((string)($_POST['hero_text'] ?? '')),
                'featured_title' => trim((string)($_POST['featured_title'] ?? '')),
                'featured_text' => trim((string)($_POST['featured_text'] ?? '')),
                'shop_note' => trim((string)($_POST['shop_note'] ?? '')),
                'footer_text' => trim((string)($_POST['footer_text'] ?? '')),
            ];
            if ($fields['server_port'] !== '' && !ctype_digit($fields['server_port'])) {
                throw new RuntimeException('پورت سرور باید عدد باشد.');
            }
            if (mb_strlen($fields['server_ip']) > 255 || preg_match('/\s/', $fields['server_ip'])) {
                throw new RuntimeException('آی‌پی سرور معتبر نیست.');
            }
            foreach ($fields as $key => $value) {
                set_setting($key, $value);
            }
            set_flash('success', 'تنظیمات و محتوای صفحه اصلی به‌روزرسانی شد.');
            redirect('/admin/settings.php');
        }

        if ($action === 'feature_delete') {
            $id = (int)($_POST['id'] ?? 0);
            $stmt = $db->prepare('DELETE FROM features WHERE id = :id');
            $stmt->execute([':id' => $id]);
            set_flash('success', 'بخش برجسته حذف شد.');
            redirect('/admin/settings.php');
        }

        if ($action === 'feature_save') {
            $id = (int)($_POST['id'] ?? 0);
            $icon = trim((string)($_POST['icon'] ?? '★'));
            $title = trim((string)($_POST['title'] ?? ''));
            $body = trim((string)($_POST['body'] ?? ''));
            $sort = (int)($_POST['sort_order'] ?? 0);
            $active = isset($_POST['is_active']) ? 1 : 0;
            if ($title === '') {
                throw new RuntimeException('عنوان بخش برجسته الزامی است.');
            }
            if ($id > 0) {
                $stmt = $db->prepare('UPDATE features SET icon = :i, title = :t, body = :b, sort_order = :s, is_active = :a WHERE id = :id');
                $stmt->execute([':i' => mb_substr($icon, 0, 20), ':t' => $title, ':b' => $body, ':s' => $sort, ':a' => $active, ':id' => $id]);
                set_flash('success', 'بخش برجسته به‌روزرسانی شد.');
            } else {
                $stmt = $db->prepare('INSERT INTO features (icon, title, body, sort_order, is_active) VALUES (:i, :t, :b, :s, :a)');
                $stmt->execute([':i' => mb_substr($icon, 0, 20), ':t' => $title, ':b' => $body, ':s' => $sort, ':a' => $active]);
                set_flash('success', 'بخش برجسته جدید اضافه شد.');
            }
            redirect('/admin/settings.php');
        }
    } catch (Throwable $ex) {
        set_flash('error', $ex->getMessage());
        redirect('/admin/settings.php');
    }
}

$editFeatureId = (int)($_GET['edit_feature_id'] ?? 0);
$editingFeature = null;
if ($editFeatureId > 0) {
    $stmt = $db->prepare('SELECT * FROM features WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $editFeatureId]);
    $editingFeature = $stmt->fetch() ?: null;
}
$stmt = $db->prepare('SELECT * FROM features ORDER BY sort_order ASC, id ASC');
$stmt->execute();
$features = $stmt->fetchAll();

$val = static fn(string $key): string => get_setting($key, '');

require_once __DIR__ . '/../includes/header.php';
?>
<section class="admin-layout">
  <?php require __DIR__ . '/../includes/admin_nav.php'; ?>
  <div>
    <h2 style="margin-top:0">تنظیمات سرور و CMS</h2>
    <p style="color:var(--muted)">این مقادیر مستقیماً در دیتابیس ذخیره و در صفحه اصلی نمایش داده می‌شوند؛ هیچ آماری به‌صورت ساختگی نمایش داده نمی‌شود.</p>

    <div class="card">
      <h3>تنظیمات سرور</h3>
      <form method="post" action="/admin/settings.php">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="save_settings">
        <label for="server_ip">آی‌پی سرور (با دکمه کپی در سایت نمایش داده می‌شود)</label>
        <input id="server_ip" name="server_ip" type="text" dir="ltr" maxlength="255" value="<?= e($val('server_ip')) ?>" placeholder="play.voidstarmc.ir">
        <label for="server_port">پورت سرور (اختیاری)</label>
        <input id="server_port" name="server_port" type="text" dir="ltr" value="<?= e($val('server_port')) ?>" placeholder="25565">
        <label for="player_count_value">متغیر تعداد بازیکنان آنلاین</label>
        <input id="player_count_value" name="player_count_value" type="text" maxlength="100" value="<?= e($val('player_count_value')) ?>" placeholder="خالی بماند تا هیچ عددی نمایش داده نشود؛ یا مقدار واقعی دریافتی از سرور">
        <p class="hint">اگر این فیلد خالی باشد، در سایت هیچ عدد جعلی نمایش داده نمی‌شود. مقدار واقعی را از کوئری سرور ماینکرفت یا اسکریپت خارجی خود اینجا قرار دهید.</p>

        <h3 style="margin-top:2rem">محتوای صفحه اصلی (CMS)</h3>
        <label for="site_title">عنوان سایت</label>
        <input id="site_title" name="site_title" type="text" value="<?= e($val('site_title')) ?>">
        <label for="hero_title">عنوان اصلی صفحه</label>
        <input id="hero_title" name="hero_title" type="text" value="<?= e($val('hero_title')) ?>">
        <label for="hero_subtitle">زیرعنوان اصلی</label>
        <input id="hero_subtitle" name="hero_subtitle" type="text" value="<?= e($val('hero_subtitle')) ?>">
        <label for="hero_text">متن معرفی</label>
        <textarea id="hero_text" name="hero_text"><?= e($val('hero_text')) ?></textarea>
        <label for="featured_title">عنوان بخش برجسته</label>
        <input id="featured_title" name="featured_title" type="text" value="<?= e($val('featured_title')) ?>">
        <label for="featured_text">متن بخش برجسته</label>
        <textarea id="featured_text" name="featured_text"><?= e($val('featured_text')) ?></textarea>
        <label for="shop_note">یادداشت فروشگاه</label>
        <textarea id="shop_note" name="shop_note"><?= e($val('shop_note')) ?></textarea>
        <label for="footer_text">متن فوتر</label>
        <input id="footer_text" name="footer_text" type="text" value="<?= e($val('footer_text')) ?>">
        <p><button class="btn" type="submit">ذخیره تنظیمات</button></p>
      </form>
    </div>

    <div class="card" style="margin-top:1rem">
      <h3><?= $editingFeature ? 'ویرایش بخش برجسته' : 'افزودن بخش برجسته جدید' ?></h3>
      <form method="post" action="/admin/settings.php">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="feature_save">
        <?php if ($editingFeature): ?><input type="hidden" name="id" value="<?= (int)$editingFeature['id'] ?>"><?php endif; ?>
        <label for="f_icon">آیکون (ایموجی یا کاراکتر)</label>
        <input id="f_icon" name="icon" type="text" maxlength="20" value="<?= e((string)($editingFeature['icon'] ?? '★')) ?>">
        <label for="f_title">عنوان *</label>
        <input id="f_title" name="title" type="text" required maxlength="150" value="<?= e((string)($editingFeature['title'] ?? '')) ?>">
        <label for="f_body">توضیحات</label>
        <textarea id="f_body" name="body"><?= e((string)($editingFeature['body'] ?? '')) ?></textarea>
        <label for="f_sort">ترتیب نمایش</label>
        <input id="f_sort" name="sort_order" type="number" step="1" value="<?= e((string)($editingFeature['sort_order'] ?? 0)) ?>">
        <p><label><input style="width:auto" type="checkbox" name="is_active" value="1" <?= (!$editingFeature || (int)$editingFeature['is_active'] === 1) ? 'checked' : '' ?>> فعال باشد</label></p>
        <p>
          <button class="btn" type="submit"><?= $editingFeature ? 'ذخیره تغییرات' : 'افزودن بخش برجسته' ?></button>
          <?php if ($editingFeature): ?><a class="btn btn-secondary" href="/admin/settings.php">انصراف</a><?php endif; ?>
        </p>
      </form>

      <h3 style="margin-top:2rem">بخش‌های برجسته فعلی</h3>
      <?php if ($features): ?>
        <table>
          <thead><tr><th>آیکون</th><th>عنوان</th><th>فعال</th><th>عملیات</th></tr></thead>
          <tbody>
          <?php foreach ($features as $f): ?>
            <tr>
              <td><?= e($f['icon']) ?></td>
              <td><?= e($f['title']) ?></td>
              <td><?= (int)$f['is_active'] === 1 ? 'بله' : 'خیر' ?></td>
              <td>
                <a class="btn btn-secondary btn-small" href="/admin/settings.php?edit_feature_id=<?= (int)$f['id'] ?>">ویرایش</a>
                <form method="post" action="/admin/settings.php" style="display:inline" onsubmit="return confirm('این بخش حذف شود؟');">
                  <?= csrf_field() ?>
                  <input type="hidden" name="action" value="feature_delete">
                  <input type="hidden" name="id" value="<?= (int)$f['id'] ?>">
                  <button class="btn btn-danger btn-small" type="submit">حذف</button>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
          </tbody>
        </table>
      <?php else: ?>
        <p class="empty">هنوز بخش برجسته‌ای ثبت نشده است.</p>
      <?php endif; ?>
    </div>
  </div>
</section>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
