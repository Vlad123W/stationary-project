<?php
require_once '../config.php';

$method = $_SERVER['REQUEST_METHOD'];
$conn = getDBConnection();

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single product
            $id = $conn->real_escape_string($_GET['id']);
            $sql = "SELECT p.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon
                    FROM products p
                    LEFT JOIN categories c ON p.category_id = c.id
                    WHERE p.id = '$id'";
            $result = $conn->query($sql);
            if ($result->num_rows > 0) {
                $product = $result->fetch_assoc();
                $product['tags'] = json_decode($product['tags'] ?? '[]');
                echo json_encode($product);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Product not found']);
            }
        } elseif (isset($_GET['category'])) {
            // Get products by category
            $category = $conn->real_escape_string($_GET['category']);
            $sql = "SELECT p.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon
                    FROM products p
                    LEFT JOIN categories c ON p.category_id = c.id
                    WHERE c.slug = '$category'
                    ORDER BY p.created_at DESC";
            $result = $conn->query($sql);
            $products = [];
            while ($row = $result->fetch_assoc()) {
                $row['tags'] = json_decode($row['tags'] ?? '[]');
                $products[] = $row;
            }
            echo json_encode($products);
        } elseif (isset($_GET['featured'])) {
            // Get featured products (with old_price for discounts)
            $sql = "SELECT p.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon
                    FROM products p
                    LEFT JOIN categories c ON p.category_id = c.id
                    WHERE p.old_price IS NOT NULL
                    ORDER BY RAND() LIMIT 6";
            $result = $conn->query($sql);
            $products = [];
            while ($row = $result->fetch_assoc()) {
                $row['tags'] = json_decode($row['tags'] ?? '[]');
                $products[] = $row;
            }
            echo json_encode($products);
        } elseif (isset($_GET['recommendations'])) {
            // Get recommended products (random selection)
            $sql = "SELECT p.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon
                    FROM products p
                    LEFT JOIN categories c ON p.category_id = c.id
                    ORDER BY RAND() LIMIT 8";
            $result = $conn->query($sql);
            $products = [];
            while ($row = $result->fetch_assoc()) {
                $row['tags'] = json_decode($row['tags'] ?? '[]');
                $products[] = $row;
            }
            echo json_encode($products);
        } else {
            // Get all products
            $sql = "SELECT p.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon
                    FROM products p
                    LEFT JOIN categories c ON p.category_id = c.id
                    ORDER BY p.created_at DESC";
            $result = $conn->query($sql);
            $products = [];
            while ($row = $result->fetch_assoc()) {
                $row['tags'] = json_decode($row['tags'] ?? '[]');
                $products[] = $row;
            }
            echo json_encode($products);
        }
        break;

    case 'POST':
        // Create new product
        $data = json_decode(file_get_contents('php://input'), true);
        if (!$data) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON data']);
            break;
        }

        $id = uniqid('prod_', true);
        $category_id = $conn->real_escape_string($data['category_id']);
        $name = $conn->real_escape_string($data['name']);
        $price = (float)$data['price'];
        $old_price = isset($data['old_price']) ? (float)$data['old_price'] : null;
        $image = isset($data['image']) ? $conn->real_escape_string($data['image']) : null;
        $tags = isset($data['tags']) ? json_encode($data['tags']) : null;

        $sql = "INSERT INTO products (id, category_id, name, price, old_price, image, tags)
                VALUES ('$id', '$category_id', '$name', $price, " .
                ($old_price ? $old_price : 'NULL') . ", " .
                ($image ? "'$image'" : 'NULL') . ", " .
                ($tags ? "'$tags'" : 'NULL') . ")";

        if ($conn->query($sql)) {
            echo json_encode(['success' => true, 'id' => $id]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to create product: ' . $conn->error]);
        }
        break;

    case 'PUT':
        // Update product
        $data = json_decode(file_get_contents('php://input'), true);
        if (!$data) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON data']);
            break;
        }

        $id = $conn->real_escape_string($data['id']);
        $category_id = $conn->real_escape_string($data['category_id']);
        $name = $conn->real_escape_string($data['name']);
        $price = (float)$data['price'];
        $old_price = isset($data['old_price']) ? (float)$data['old_price'] : null;
        $image = isset($data['image']) ? $conn->real_escape_string($data['image']) : null;
        $tags = isset($data['tags']) ? json_encode($data['tags']) : null;

        $sql = "UPDATE products SET 
                category_id = '$category_id',
                name = '$name',
                price = $price,
                old_price = " . ($old_price ? $old_price : 'NULL') . ",
                image = " . ($image ? "'$image'" : 'NULL') . ",
                tags = " . ($tags ? "'$tags'" : 'NULL') . "
                WHERE id = '$id'";

        if ($conn->query($sql)) {
            echo json_encode(['success' => true, 'message' => 'Product updated']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to update product: ' . $conn->error]);
        }
        break;

    case 'DELETE':
        // Delete product
        $id = isset($_GET['id']) ? $conn->real_escape_string($_GET['id']) : null;
        
        if (!$id) {
            http_response_code(400);
            echo json_encode(['error' => 'Product ID required']);
            break;
        }

        $sql = "DELETE FROM products WHERE id = '$id'";

        if ($conn->query($sql)) {
            echo json_encode(['success' => true, 'message' => 'Product deleted']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete product: ' . $conn->error]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

$conn->close();
?>