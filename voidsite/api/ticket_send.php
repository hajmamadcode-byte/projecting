<?php
require_once __DIR__ . '/../includes/functions.php';

$isAjax = str_contains((string)($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json');
$user = current_user();
if (!$user) {
    $isAjax ? json_response(['ok' => false, 'message' => 'برای ارسال پیام وارد شوید.'], 401) : redirect('/login.php');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $isAjax ? json_response(['ok' => false, 'message' => 'روش درخواست نامعتبر است.'], 405) : redirect('/panel.php');
}

verify_csrf((string)($_POST['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')));

$ticketId = (int)($_POST['ticket_id'] ?? 0);
$body = trim((string)($_POST['body'] ?? ''));
$db = void_db();

try {
    if ($ticketId <= 0) {
        throw new RuntimeException('تیکت معتبر نیست.');
    }
    if (mb_strlen($body) > 2000) {
        throw new RuntimeException('متن پیام حداکثر ۲۰۰۰ کاراکتر است.');
    }
    if ($body === '' && empty($_FILES['attachment']['name'])) {
        throw new RuntimeException('پیام یا پیوست را وارد کنید.');
    }

    $stmt = $db->prepare('SELECT id, user_id, status FROM tickets WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $ticketId]);
    $ticket = $stmt->fetch();
    if (!$ticket) {
        throw new RuntimeException('تیکت یافت نشد.');
    }
    $isOwner = (int)$ticket['user_id'] === (int)$user['id'];
    $isAdminUser = ($user['role'] ?? '') === 'admin';
    if (!$isOwner && !$isAdminUser) {
        throw new RuntimeException('دسترسی به این تیکت مجاز نیست.');
    }
    if (($ticket['status'] ?? '') === 'closed') {
        throw new RuntimeException('این تیکت بسته شده است.');
    }

    $attachment = handle_ticket_upload($_FILES['attachment'] ?? null);
    $role = $isAdminUser && !$isOwner ? 'admin' : 'user';

    $stmt = $db->prepare('INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, body, attachment_path, attachment_name, attachment_mime) VALUES (:tid, :sid, :role, :b, :ap, :an, :am)');
    $stmt->execute([
        ':tid' => $ticketId, ':sid' => $user['id'], ':role' => $role, ':b' => $body !== '' ? $body : null,
        ':ap' => $attachment['path'] ?? null, ':an' => $attachment['name'] ?? null, ':am' => $attachment['mime'] ?? null,
    ]);
    $messageId = (int)$db->lastInsertId();

    $newStatus = $role === 'admin' ? 'answered' : 'pending';
    $stmt = $db->prepare('UPDATE tickets SET status = :s, updated_at = CURRENT_TIMESTAMP WHERE id = :id');
    $stmt->execute([':s' => $newStatus, ':id' => $ticketId]);

    $stmt = $db->prepare('SELECT m.id, m.ticket_id, m.sender_id, m.sender_role, m.body, m.attachment_path, m.attachment_name, m.attachment_mime, m.created_at, u.username AS sender_username FROM ticket_messages m JOIN users u ON u.id = m.sender_id WHERE m.id = :id');
    $stmt->execute([':id' => $messageId]);
    $message = $stmt->fetch();

    if ($isAjax) {
        json_response(['ok' => true, 'message' => $message]);
    }
    set_flash('success', 'پیام شما ارسال شد.');
    redirect(($role === 'admin' ? '/admin/tickets.php?ticket_id=' : '/panel.php?ticket_id=') . $ticketId);
} catch (Throwable $ex) {
    if ($isAjax) {
        json_response(['ok' => false, 'message' => $ex->getMessage()], 422);
    }
    set_flash('error', $ex->getMessage());
    redirect('/panel.php?ticket_id=' . $ticketId);
}
