<?php
require_once '../config.php';

$method = $_SERVER['REQUEST_METHOD'];
$conn = getDBConnection();

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = $conn->real_escape_string($_GET['id']);
            $sql = "SELECT id, name, email, phone, role, created_at FROM users WHERE id = '$id'";
            $result = $conn->query($sql);
            if ($result->num_rows > 0) {
                echo json_encode($result->fetch_assoc());
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'User not found']);
            }
        } else {
            // Get all users (for admin)
            $sql = "SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC";
            $result = $conn->query($sql);
            $users = [];
            while ($row = $result->fetch_assoc()) {
                $users[] = $row;
            }
            echo json_encode($users);
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        if (!$data) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON data']);
            break;
        }

        if (isset($_GET['login'])) {
            // Login
            $email = $conn->real_escape_string($data['email']);
            $password = $data['password'];

            $sql = "SELECT * FROM users WHERE email = '$email'";
            $result = $conn->query($sql);

            if ($result->num_rows > 0) {
                $user = $result->fetch_assoc();
                if (password_verify($password, $user['password'])) {
                    unset($user['password']);
                    echo json_encode(['success' => true, 'user' => $user]);
                } else {
                    http_response_code(401);
                    echo json_encode(['error' => 'Invalid password']);
                }
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'User not found']);
            }
        } elseif (isset($_GET['register'])) {
            // Register
            $name = $conn->real_escape_string($data['name']);
            $email = $conn->real_escape_string($data['email']);
            $password = password_hash($data['password'], PASSWORD_DEFAULT);
            $phone = isset($data['phone']) ? $conn->real_escape_string($data['phone']) : null;

            // Check if email exists
            $check_sql = "SELECT id FROM users WHERE email = '$email'";
            $check_result = $conn->query($check_sql);
            if ($check_result->num_rows > 0) {
                http_response_code(409);
                echo json_encode(['error' => 'Email already exists']);
                break;
            }

            $id = uniqid('user_', true);
            $sql = "INSERT INTO users (id, name, email, password, phone)
                    VALUES ('$id', '$name', '$email', '$password', " .
                    ($phone ? "'$phone'" : 'NULL') . ")";

            if ($conn->query($sql)) {
                echo json_encode(['success' => true, 'id' => $id]);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to register user: ' . $conn->error]);
            }
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

$conn->close();
?>