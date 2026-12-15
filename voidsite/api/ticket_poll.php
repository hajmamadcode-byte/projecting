<?php
require_once __DIR__ . '/../includes/functions.php';

$user = current_user();
if (!$user) {
    json_response(['ok' => false, 'message' => 'برای مشاهده پیام‌ها وارد شوید.'], 401);
}

$ticketId = (int)($_GET['ticket_id'] ?? 0);
$afterId = (int)($_GET['after_id'] ?? 0);
if ($ticketId <= 0) {
    json_response(['ok' => false, 'message' => 'تیکت معتبر نیست.'], 422);
}

$db = void_db();
$stmt = $db->prepare('SELECT id, user_id, status FROM tickets WHERE id = :id LIMIT 1');
$stmt->execute([':id' => $ticketId]);
$ticket = $stmt->fetch();
if (!$ticket || ((int)$ticket['user_id'] !== (int)$user['id'] && ($user['role'] ?? '') !== 'admin')) {
    json_response(['ok' => false, 'message' => 'تیکت یافت نشد.'], 404);
}

$stmt = $db->prepare('SELECT m.id, m.ticket_id, m.sender_id, m.sender_role, m.body, m.attachment_path, m.attachment_name, m.attachment_mime, m.created_at, u.username AS sender_username FROM ticket_messages m JOIN users u ON u.id = m.sender_id WHERE m.ticket_id = :tid AND m.id > :after ORDER BY m.id ASC LIMIT 100');
$stmt->execute([':tid' => $ticketId, ':after' => $afterId]);
$messages = $stmt->fetchAll();

json_response(['ok' => true, 'status' => $ticket['status'], 'messages' => $messages]);
