<?php
require_once __DIR__ . '/includes/functions.php';
logout_user();
void_start_session();
set_flash('success', 'با موفقیت از حساب خود خارج شدید.');
redirect('/index.php');
