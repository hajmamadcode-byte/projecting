<?php
require_once __DIR__ . '/../includes/functions.php';
require_admin();
$db = void_db();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = (string)($_POST['action'] ?? '');
    $id = (int)($_POST['id'] ?? 0);
    $title = trim((string)($_POST['title'] ?? ''));
    $description = trim((string)($_POST['description'] ?? ''));
    $imageUrl = trim((string)($_POST['image_url'] ?? ''));
    $purchaseUrl = trim((string)($_POST['purchase_url'] ?? ''));
    $price = (int)($_POST['price_toman'] ?? 0);
    $sort = (int)($_POST['sort_order'] ?? 0);
    $isActive = isset($_POST['is_active']) ? 1 : 0;

    try {
        if ($action === 'delete' && $id > 0) {
            $stmt = $db->prepare('DELETE FROM products WHERE id = :id');
            $stmt->execute([':id' => $id]);
            set_flash('success', 'محصول حذف شد.');
            redirect('/admin/products.php');
        }
        if ($title === '' || mb_strlen($title) > 200) {
            throw new RuntimeException('عنوان محصول الزامی است و حداکثر ۲۰۰ کاراکتر باشد.');
        }
        if ($price < 0) {
            throw new RuntimeException('قیمت نمی‌تواند منفی باشد.');
        }
        if (!validate_url_field($imageUrl) || !validate_url_field($purchaseUrl)) {
            throw new RuntimeException('لینک تصویر و لینک خرید باید نشانی معتبر http/https یا مسیر داخلی باشند.');
        }

        if ($action === 'update' && $id > 0) {
            $stmt = $db->prepare('UPDATE products SET title = :t, description = :d, image_url = :img, price_toman = :p, purchase_url = :buy, sort_order = :s, is_active = :a, updated_at = CURRENT_TIMESTAMP WHERE id = :id');
            $stmt->execute([':t' => $title, ':d' => $description, ':img' => $imageUrl, ':p' => $price, ':buy' => $purchaseUrl, ':s' => $sort, ':a' => $isActive, ':id' => $id]);
            set_flash('success', 'محصول به‌روزرسانی شد.');
        } else {
            $stmt = $db->prepare('INSERT INTO products (title, description, image_url, price_toman, purchase_url, sort_order, is_active) VALUES (:t, :d, :img, :p, :buy, :s, :a)');
            $stmt->execute([':t' => $title, ':d' => $description, ':img' => $imageUrl, ':p' => $price, ':buy' => $purchaseUrl, ':s' => $sort, ':a' => $isActive]);
            set_flash('success', 'محصول جدید به فروشگاه اضافه شد.');
        }
        redirect('/admin/products.php');
    } catch (Throwable $ex) {
        set_flash('error', $ex->getMessage());
        redirect('/admin/products.php' . ($id > 0 ? '?edit_id=' . $id : ''));
    }
}

$editId = (int)($_GET['edit_id'] ?? 0);
$editing = null;
if ($editId > 0) {
    $stmt = $db->prepare('SELECT * FROM products WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $editId]);
    $editing = $stmt->fetch() ?: null;
}

$stmt = $db->prepare('SELECT * FROM products ORDER BY sort_order ASC, id DESC');
$stmt->execute();
$products = $stmt->fetchAll();

require_once __DIR__ . '/../includes/header.php';
?>
<section class="admin-layout">
  <?php require __DIR__ . '/../includes/admin_nav.php'; ?>
  <div>
    <h2 style="margin-top:0">مدیریت فروشگاه</h2>
    <p style="color:var(--muted)">ایجاد، ویرایش و حذف محصولات؛ قیمت‌ها به تومان و مستقیم از دیتابیس نمایش داده می‌شوند.</p>

    <div class="card">
      <h3><?= $editing ? 'ویرایش محصول' : 'افزودن محصول جدید' ?></h3>
      <form method="post" action="/admin/products.php">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="<?= $editing ? 'update' : 'create' ?>">
        <?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif; ?>
        <label for="title">عنوان محصول *</label>
        <input id="title" name="title" type="text" required maxlength="200" value="<?= e((string)($editing['title'] ?? '')) ?>">
        <label for="description">توضیحات</label>
        <textarea id="description" name="description"><?= e((string)($editing['description'] ?? '')) ?></textarea>
        <label for="image_url">لینک تصویر محصول</label>
        <input id="image_url" name="image_url" type="url" dir="ltr" value="<?= e((string)($editing['image_url'] ?? '')) ?>" placeholder="https://...">
        <label for="price_toman">قیمت (تومان) *</label>
        <input id="price_toman" name="price_toman" type="number" min="0" step="1" required value="<?= e((string)($editing['price_toman'] ?? 0)) ?>">
        <label for="purchase_url">لینک خرید مستقیم</label>
        <input id="purchase_url" name="purchase_url" type="url" dir="ltr" value="<?= e((string)($editing['purchase_url'] ?? '')) ?>" placeholder="https://...">
        <label for="sort_order">ترتیب نمایش</label>
        <input id="sort_order" name="sort_order" type="number" step="1" value="<?= e((string)($editing['sort_order'] ?? 0)) ?>">
        <p><label><input style="width:auto" type="checkbox" name="is_active" value="1" <?= (!$editing || (int)$editing['is_active'] === 1) ? 'checked' : '' ?>> محصول فعال و قابل نمایش در فروشگاه باشد</label></p>
        <p>
          <button class="btn" type="submit"><?= $editing ? 'ذخیره تغییرات' : 'افزودن محصول' ?></button>
          <?php if ($editing): ?><a class="btn btn-secondary" href="/admin/products.php">انصراف</a><?php endif; ?>
        </p>
      </form>
    </div>

    <div class="card" style="margin-top:1rem">
      <h3>محصولات ثبت‌شده</h3>
      <?php if ($products): ?>
        <table>
          <thead><tr><th>عنوان</th><th>قیمت تومان</th><th>فعال</th><th>لینک خرید</th><th>عملیات</th></tr></thead>
          <tbody>
          <?php foreach ($products as $p): ?>
            <tr>
              <td><?= e($p['title']) ?></td>
              <td><?= fa_num((int)$p['price_toman']) ?> تومان</td>
              <td><?= (int)$p['is_active'] === 1 ? 'بله' : 'خیر' ?></td>
              <td><?php if (($p['purchase_url'] ?? '') !== ''): ?><a href="<?= e($p['purchase_url']) ?>" target="_blank" rel="noopener noreferrer">مشاهده</a><?php else: ?>—<?php endif; ?></td>
              <td>
                <a class="btn btn-secondary btn-small" href="/admin/products.php?edit_id=<?= (int)$p['id'] ?>">ویرایش</a>
                <form method="post" action="/admin/products.php" style="display:inline" onsubmit="return confirm('این محصول حذف شود؟');">
                  <?= csrf_field() ?>
                  <input type="hidden" name="action" value="delete">
                  <input type="hidden" name="id" value="<?= (int)$p['id'] ?>">
                  <button class="btn btn-danger btn-small" type="submit">حذف</button>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
          </tbody>
        </table>
      <?php else: ?>
        <p class="empty">هنوز محصولی در دیتابیس ثبت نشده است.</p>
      <?php endif; ?>
    </div>
  </div>
</section>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
