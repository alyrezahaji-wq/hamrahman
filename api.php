<?php
// ==================== تنظیمات دیتابیس ====================
$host = 'localhost';
$dbname = 'نام_دیتابیس_شما';   // مثال: qvjaartk_hamrahman
$username = 'نام_کاربری_شما';  // مثال: qvjaartk_hamrahman_user
$password = 'رمز_عبور_دیتابیس'; // رمزی که در cPanel ساختی

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['error' => 'خطا در اتصال به دیتابیس: ' . $e->getMessage()]);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$action = $_GET['action'] ?? '';

function hashPassword($password, $salt) {
    return hash('sha256', $salt . ':' . $password);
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

// ==================== دریافت پروفایل‌ها ====================
if ($action === 'get_profiles') {
    $email = $input['email'] ?? '';
    $stmt = $pdo->prepare("SELECT * FROM profiles WHERE owner_email = ?");
    $stmt->execute([$email]);
    $profiles = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($profiles);
}

// ==================== ذخیره پروفایل جدید ====================
if ($action === 'save_profile') {
    $id = $input['id'] ?? bin2hex(random_bytes(6));
    $token = $input['token'] ?? bin2hex(random_bytes(6));
    $owner = $input['owner_email'] ?? '';
    $type = $input['type'] ?? '';
    $name = $input['name'] ?? '';
    $fields = json_encode($input['fields'] ?? []);
    $vis = json_encode($input['vis'] ?? []);
    $diseases = json_encode($input['diseases'] ?? []);
    
    $stmt = $pdo->prepare("INSERT INTO profiles (id, token, owner_email, type, name, fields, vis, diseases) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([$id, $token, $owner, $type, $name, $fields, $vis, $diseases]);
    echo json_encode(['success' => true, 'id' => $id, 'token' => $token]);
}

// ==================== ویرایش پروفایل ====================
if ($action === 'update_profile') {
    $id = $input['id'] ?? '';
    $name = $input['name'] ?? '';
    $fields = json_encode($input['fields'] ?? []);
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
    $token = $input['token'] ?? '';
    $stmt = $pdo->prepare("SELECT * FROM profiles WHERE token = ?");
    $stmt->execute([$token]);
    $profile = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($profile) {
        $profile['fields'] = json_decode($profile['fields'], true);
        $profile['vis'] = json_decode($profile['vis'], true);
        $profile['diseases'] = json_decode($profile['diseases'], true);
    }
    echo json_encode($profile);
}

// ==================== شمارش اسکن ====================
if ($action === 'increment_scan') {
    $token = $input['token'] ?? '';
    $stmt = $pdo->prepare("INSERT INTO scans (profile_token, count) VALUES (?, 1) ON DUPLICATE KEY UPDATE count = count + 1");
    $stmt->execute([$token]);
    echo json_encode(['success' => true]);
}

// ==================== ثبت سفارش ====================
if ($action === 'place_order') {
    $id = 'ORD-' . rand(1000, 9999);
    $stmt = $pdo->prepare("INSERT INTO orders (id, customer_email, customer_name, product_name, linked_profile_id, linked_profile_name, linked_profile_token) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([$id, $input['customer_email'], $input['customer_name'], $input['product_name'], $input['linked_profile_id'], $input['linked_profile_name'], $input['linked_profile_token']]);
    echo json_encode(['success' => true]);
}

// ==================== حذف حساب کاربری ====================
if ($action === 'delete_user') {
    $email = $input['email'] ?? '';
    $stmt = $pdo->prepare("DELETE FROM users WHERE email = ?");
    $stmt->execute([$email]);
    echo json_encode(['success' => true]);
}
?>