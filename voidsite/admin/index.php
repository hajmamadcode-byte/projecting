<?php
require_once __DIR__ . '/../includes/functions.php';
$user = require_admin();
$db = void_db();

function admin_count(PDO $db, string $sql): int
{
    try {
        $stmt = $db->prepare($sql);
        $stmt->execute();
        $row = $stmt->fetch();
        return (int)($row['c'] ?? 0);
    } catch (Throwable) {
        return 0;
    }
}

$usersCount = admin_count($db, 'SELECT COUNT(*) AS c FROM users');
$openTickets = admin_count($db, "SELECT COUNT(*) AS c FROM tickets WHERE status != 'closed'");
$pendingTickets = admin_count($db, "SELECT COUNT(*) AS c FROM tickets WHERE status = 'pending'");
$activeProducts = admin_count($db, 'SELECT COUNT(*) AS c FROM products WHERE is_active = 1');

$stmt = $db->prepare("SELECT t.*, u.username FROM tickets t JOIN users u ON u.id = t.user_id WHERE t.status != 'closed' ORDER BY t.updated_at DESC LIMIT 8");
$stmt->execute();
$recentTickets = $stmt->fetchAll();

require_once __DIR__ . '/../includes/header.php';
?>
<section class="admin-layout">
  <?php require __DIR__ . '/../includes/admin_nav.php'; ?>
  <div>
    <h2 style="margin-top:0">داشبورد مدیریت</h2>
    <p style="color:var(--muted)">تمام آمار زیر به‌صورت زنده از دیتابیس خوانده می‌شود.</p>
    <div class="stats">
      <div class="card"><div class="stat-num"><?= fa_num($usersCount) ?></div><p>کاربر ثبت‌شده</p></div>
      <div class="card"><div class="stat-num"><?= fa_num($openTickets) ?></div><p>تیکت فعال</p></div>
      <div class="card"><div class="stat-num"><?= fa_num($pendingTickets) ?></div><p>در انتظار پاسخ پشتیبانی</p></div>
      <div class="card"><div class="stat-num"><?= fa_num($activeProducts) ?></div><p>محصول فعال فروشگاه</p></div>
    </div>

    <div class="card" style="margin-top:1rem">
      <h3>آخرین تیکت‌های فعال</h3>
      <?php if ($recentTickets): ?>
        <table>
          <thead><tr><th>عنوان</th><th>کاربر</th><th>وضعیت</th><th></th></tr></thead>
          <tbody>
          <?php foreach ($recentTickets as $t): ?>
            <tr>
              <td><?= e($t['subject']) ?></td>
              <td><?= e($t['username']) ?></td>
              <td><span class="status status-<?= e($t['status']) ?>"><?= e(ticket_status_fa($t['status'])) ?></span></td>
              <td><a class="btn btn-small" href="/admin/tickets.php?ticket_id=<?= (int)$t['id'] ?>">پاسخ</a></td>
            </tr>
          <?php endforeach; ?>
          </tbody>
        </table>
      <?php else: ?>
        <p class="empty">تیکت فعالی وجود ندارد.</p>
      <?php endif; ?>
    </div>
  </div>
</section>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
