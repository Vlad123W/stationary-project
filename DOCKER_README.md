# Docker Setup для Stationery System

## Встановлення Docker

Завантажте Docker Desktop:
- **Windows**: https://www.docker.com/products/docker-desktop
- **Mac**: https://www.docker.com/products/docker-desktop
- **Linux**: `sudo apt install docker.io docker-compose`

## Варіанти запуску

### 1️⃣ Тільки MySQL (мінімальна конфігурація)

Якщо хочете розробляти локально на своїй машині:

```bash
docker-compose up -d mysql
```

**Доступ:**
- MySQL: `localhost:3306`
- phpMyAdmin: `http://localhost:8080`

### 2️⃣ Повна система (MySQL + PHP API + .NET API + phpMyAdmin)

Якщо хочете все запустити в Docker:

```bash
docker-compose -f docker-compose.full.yml up -d
```

**Доступ:**
- MySQL: `localhost:3306`
- phpMyAdmin: `http://localhost:8080`
- PHP API: `http://localhost:8000/api/`
- .NET API: `http://localhost:5000/`

## Параметри підключення

### Для локальної розробки (без Docker)

```
Host: localhost
Port: 3306
Database: stationery_db
User: stationery_user
Password: stationery_password
```

### Для Docker контейнерів (між сервісами)

```
Host: mysql (ім'я сервісу в Docker)
Port: 3306
Database: stationery_db
User: stationery_user
Password: stationery_password
```

## Конфіги

### PHP (php/config.php)

Автоматично читає параметри з `.env` файлу або використовує значення за замовчуванням.

Локально:
```php
$conn = mysqli('localhost', 'stationery_user', 'stationery_password', 'stationery_db');
```

### .NET (appsettings.json)

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=mysql;Port=3306;Database=stationery_db;User=stationery_user;Password=stationery_password;"
}
```

Локально (appsettings.Development.json):
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Port=3306;Database=stationery_db;User=stationery_user;Password=stationery_password;"
}
```

## Команди

### Запустити сервіси
```bash
# Тільки MySQL
docker-compose up -d mysql

# Вся система
docker-compose -f docker-compose.full.yml up -d
```

### Зупинити сервіси
```bash
docker-compose down

# або якщо використовували full
docker-compose -f docker-compose.full.yml down
```

### Видалити все (включая дані)
```bash
docker-compose down -v

# або для full
docker-compose -f docker-compose.full.yml down -v
```

### Переглянути логи
```bash
# Логи MySQL
docker-compose logs -f mysql

# Логи всіх сервісів
docker-compose -f docker-compose.full.yml logs -f
```

### Підключитися до MySQL
```bash
# Як користувач
docker exec -it stationery_mysql mysql -u stationery_user -p stationery_db

# Як root
docker exec -it stationery_mysql mysql -u root -p
```

### Переінцалізувати БД
```bash
docker-compose down -v
docker-compose up -d mysql
```

### Що робити якщо порти зайняті

Відредагуйте `.env` файл:

```env
DB_PORT=3307          # з 3306 на 3307
PHP_PORT=8001         # з 8000 на 8001
DOTNET_PORT=5001      # з 5000 на 5001
```

## Рекомендовані інструменти

1. **MySQL Workbench** — керування БД
   - https://dev.mysql.com/downloads/workbench/

2. **DBeaver** — тестування запитів
   - https://dbeaver.io/

3. **Postman** — тестування API
   - https://www.postman.com/

4. **VS Code Docker Extension**
   - Marketplace ID: `ms-azuretools.vscode-docker`

## Структура файлів

```
├── docker-compose.yml           # Основна конфігурація (MySQL + phpMyAdmin)
├── docker-compose.full.yml      # Повна конфігурація (MySQL + PHP + .NET + phpMyAdmin)
├── Dockerfile.php               # Для PHP API
├── Dockerfile.dotnet            # Для .NET API
├── .env                         # Параметри
│
├── php/
│   ├── config.php              # Конфіг БД (готовий для Docker)
│   ├── database.sql            # Схема БД
│   └── api/                    # API endpoints
│
├── StationeryAPI/
│   ├── appsettings.json        # Конфіг для production
│   └── appsettings.Development.json  # Конфіг для локальної розробки
│
└── index.html, catalog.html... # Фронтенд
```
