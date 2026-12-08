<?php
// ==================== تنظیمات دیتابیس ====================
$host = 'localhost';
$dbname = 'qvjaartk_hamrahman_db';
$username = 'qvjaartk_hamrahman1';
$password = 'Alireza1342';

// هدرهای CORS و JSON
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// اتصال به دیتابیس
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['error' => 'خطا در اتصال به دیتابیس: ' . $e->getMessage()]);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $_GET['action'] ?? '';

// تابع هش کردن رمز عبور
function hashPassword($password, $salt) {
    return hash('sha256', $salt . ':' . $password);
}

// تابع اعتبارسنجی شماره موبایل
function isValidMobile($num) {
    return preg_match('/^09\d{9}$/', $num);
}

// ==================== ثبت‌نام ====================
if ($action === 'register') {
    $name = $input['name'] ?? '';
    $email = strtolower(trim($input['email'] ?? ''));
    $password = $input['password'] ?? '';
    
    if (strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
        echo json_encode(['error' => 'اطلاعات وارد شده معتبر نیست.']);
        exit;
    }
    
    $salt = bin2hex(random_bytes(16));
    $hash = hashPassword($password, $salt);
    
    $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash, salt) VALUES (?, ?, ?, ?)");
    try {
        $stmt->execute([$name, $email, $hash, $salt]);
        echo json_encode(['success' => true, 'email' => $email]);
    } catch (PDOException $e) {
        echo json_encode(['error' => 'این ایمیل قبلاً ثبت شده است.']);
    }
}

// ==================== ورود ====================
if ($action === 'login') {
    $email = strtolower(trim($input['email'] ?? ''));
    $password = $input['password'] ?? '';
    
    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($user && hashPassword($password, $user['salt']) === $user['password_hash']) {
        echo json_encode(['success' => true, 'email' => $user['email'], 'name' => $user['name']]);
    } else {
        echo json_encode(['error' => 'ایمیل یا رمز عبور اشتباه است.']);
    }
}

// ==================== دریافت پروفایل‌های یک کاربر ====================
if ($action === 'get_profiles') {
    $email = $input['email'] ?? '';
    $stmt = $pdo->prepare("SELECT * FROM profiles WHERE owner_email = ?");
    $stmt->execute([$email]);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

// ==================== دریافت همه پروفایل‌ها (برای ادمین) ====================
if ($action === 'get_profiles_all') {
    $stmt = $pdo->query("SELECT * FROM profiles");
    $profiles = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($profiles as &$p) {
        if (isset($p['fields']) && is_string($p['fields'])) {
            $decoded = json_decode($p['fields'], true);
            if ($decoded !== null) $p['fields'] = $decoded;
        }
        if (isset($p['vis']) && is_string($p['vis'])) {
            $decoded = json_decode($p['vis'], true);
            if ($decoded !== null) $p['vis'] = $decoded;
        }
        if (isset($p['diseases']) && is_string($p['diseases'])) {
            $decoded = json_decode($p['diseases'], true);
            if ($decoded !== null) $p['diseases'] = $decoded;
        }
    }
    
    echo json_encode($profiles);
}

// ==================== ذخیره پروفایل جدید ====================
if ($action === 'save_profile') {
    $id = $input['id'] ?? bin2hex(random_bytes(6));
    $token = $input['token'] ?? bin2hex(random_bytes(6));
    $owner = $input['owner_email'] ?? '';
    $type = $input['type'] ?? '';
    $name = $input['name'] ?? '';
    
    $fieldsArr = $input['fields'] ?? [];
    // اعتبارسنجی شماره موبایل
    $phone = $fieldsArr['phone'] ?? '';
    $ecPhone = $fieldsArr['ec_phone'] ?? '';
    if ($phone && !isValidMobile($phone)) {
        echo json_encode(['error' => 'شماره موبایل شخص باید ۱۱ رقم و با ۰۹ شروع شود.']);
        exit;
    }
    if ($ecPhone && !isValidMobile($ecPhone)) {
        echo json_encode(['error' => 'شماره تماس اضطراری باید ۱۱ رقم و با ۰۹ شروع شود.']);
        exit;
    }

    $fields = json_encode($fieldsArr);
    $vis = json_encode($input['vis'] ?? []);
    $diseases = json_encode($input['diseases'] ?? []);
    $active = 1;
    
    $stmt = $pdo->prepare("INSERT INTO profiles (id, token, owner_email, type, name, fields, vis, diseases, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([$id, $token, $owner, $type, $name, $fields, $vis, $diseases, $active]);
    echo json_encode(['success' => true, 'id' => $id, 'token' => $token]);
}

// ==================== ویرایش پروفایل ====================
if ($action === 'update_profile') {
    $id = $input['id'] ?? '';
    $name = $input['name'] ?? '';
    
    $fieldsArr = $input['fields'] ?? [];
    // اعتبارسنجی شماره موبایل
    $phone = $fieldsArr['phone'] ?? '';
    $ecPhone = $fieldsArr['ec_phone'] ?? '';
    if ($phone && !isValidMobile($phone)) {
        echo json_encode(['error' => 'شماره موبایل شخص باید ۱۱ رقم و با ۰۹ شروع شود.']);
        exit;
    }
    if ($ecPhone && !isValidMobile($ecPhone)) {
        echo json_encode(['error' => 'شماره تماس اضطراری باید ۱۱ رقم و با ۰۹ شروع شود.']);
        exit;
    }

    $fields = json_encode($fieldsArr);
    $vis = json_encode($input['vis'] ?? []);
    $diseases = json_encode($input['diseases'] ?? []);
    
    $stmt = $pdo->prepare("UPDATE profiles SET name=?, fields=?, vis=?, diseases=? WHERE id=?");
    $stmt->execute([$name, $fields, $vis, $diseases, $id]);
    echo json_encode(['success' => true]);
}

// ==================== حذف پروفایل ====================
if ($action === 'delete_profile') {
    $id = $input['id'] ?? '';
    $stmt = $pdo->prepare("DELETE FROM profiles WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['success' => true]);
}

// ==================== فعال/غیرفعال پروفایل ====================
if ($action === 'toggle_profile') {
    $id = $input['id'] ?? '';
    $active = $input['active'] ? 1 : 0;
    $stmt = $pdo->prepare("UPDATE profiles SET active=? WHERE id=?");
    $stmt->execute([$active, $id]);
    echo json_encode(['success' => true]);
}

// ==================== دریافت پروفایل با توکن (برای اسکن) ====================
if ($action === 'get_profile_by_token') {
    $token = $input['token'] ?? $_GET['token'] ?? '';
    $stmt = $pdo->prepare("SELECT * FROM profiles WHERE token = ?");
    $stmt->execute([$token]);
    $profile = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($profile) {
        if (isset($profile['fields']) && is_string($profile['fields'])) {
            $decoded = json_decode($profile['fields'], true);
            if ($decoded !== null) $profile['fields'] = $decoded;
        }
        if (isset($profile['vis']) && is_string($profile['vis'])) {
            $decoded = json_decode($profile['vis'], true);
            if ($decoded !== null) $profile['vis'] = $decoded;
        }
        if (isset($profile['diseases']) && is_string($profile['diseases'])) {
            $decoded = json_decode($profile['diseases'], true);
            if ($decoded !== null) $profile['diseases'] = $decoded;
        }
    }
    echo json_encode($profile);
}

// ==================== شمارش اسکن ====================
if ($action === 'increment_scan') {
    $token = $input['token'] ?? '';
    if (empty($token)) {
        echo json_encode(['error' => 'توکن نامعتبر']);
        exit;
    }
    $stmt = $pdo->prepare("INSERT INTO scans (profile_token, count) VALUES (?, 1) ON DUPLICATE KEY UPDATE count = count + 1");
    $stmt->execute([$token]);
    echo json_encode(['success' => true]);
}

// ==================== دریافت تعداد اسکن‌ها ====================
if ($action === 'get_scans') {
    $stmt = $pdo->query("SELECT profile_token, count FROM scans");
    $scans = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $scans[$row['profile_token']] = (int)$row['count'];
    }
    echo json_encode($scans);
}


// ==================== ثبت سفارش ====================
if ($action === 'place_order') {
    $id = 'ORD-' . rand(10000, 99999);
    $stmt = $pdo->prepare("INSERT INTO orders (id, customer_email, customer_name, product_name, linked_profile_id, linked_profile_name, linked_profile_token, receiver_name, receiver_phone, receiver_address, receiver_postal, receiver_note, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')");
    $stmt->execute([
        $id, 
        $input['customer_email'] ?? '', 
        $input['customer_name'] ?? '', 
        $input['product_name'] ?? '', 
        $input['linked_profile_id'] ?? '', 
        $input['linked_profile_name'] ?? '', 
        $input['linked_profile_token'] ?? '',
        $input['receiver_name'] ?? '',
        $input['receiver_phone'] ?? '',
        $input['receiver_address'] ?? '',
        $input['receiver_postal'] ?? '',
        $input['receiver_note'] ?? ''
    ]);
    echo json_encode(['success' => true, 'id' => $id]);
}

// ==================== دریافت لیست کاربران (ادمین) ====================
if ($action === 'get_users') {
    $stmt = $pdo->query("SELECT id, name, email FROM users");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

// ==================== دریافت لیست سفارش‌ها (ادمین) ====================
if ($action === 'get_orders') {
    $stmt = $pdo->query("SELECT * FROM orders ORDER BY id DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

// ==================== تکمیل سفارش (ادمین) ====================
if ($action === 'complete_order') {
    $id = $input['id'] ?? '';
    $stmt = $pdo->prepare("UPDATE orders SET status='done' WHERE id=?");
    $stmt->execute([$id]);
    echo json_encode(['success' => true]);
}

// ==================== حذف کاربر (ادمین) ====================
if ($action === 'delete_user') {
    $email = $input['email'] ?? '';
    $stmt = $pdo->prepare("DELETE FROM users WHERE email = ?");
    $stmt->execute([$email]);
    echo json_encode(['success' => true]);
}

// ==================== حذف سفارش (ادمین) ====================
if ($action === 'delete_order') {
    $id = $input['id'] ?? '';
    $stmt = $pdo->prepare("DELETE FROM orders WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['success' => true]);
}
?>