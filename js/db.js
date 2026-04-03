/**
 * db.js — Симуляція бази даних MySQL через localStorage
 * Таблиці: users, categories, products
 * Тематика: Каталог канцелярських товарів — КанцСвіт
 */

const DB = {
  // ======== ІНІЦІАЛІЗАЦІЯ ========
  init() {
    if (!localStorage.getItem('db_initialized')) {
      this._seed();
      localStorage.setItem('db_initialized', '1');
    }
  },

  _seed() {
    // USERS
    const users = [
      { id: 1, name: 'Адміністратор', email: 'admin@kancsvit.ua', password: 'admin123', phone: '+380501234567', role: 'admin', createdAt: '2026-01-01' },
      { id: 2, name: 'Тестовий Користувач', email: 'user@test.ua', password: 'user1234', phone: '+380671234567', role: 'user', createdAt: '2026-02-15' },
    ];
    localStorage.setItem('users', JSON.stringify(users));

    // CATEGORIES — канцтовари
    const categories = [
      { id: 1, name: 'Письмове приладдя', slug: 'pens', icon: '✏️' },
      { id: 2, name: 'Папір та зошити',   slug: 'paper', icon: '📄' },
      { id: 3, name: 'Папки та архіви',   slug: 'folders', icon: '📁' },
      { id: 4, name: 'Товари для творчості', slug: 'art', icon: '🎨' },
      { id: 5, name: 'Офісне приладдя',   slug: 'office', icon: '📎' },
      { id: 6, name: 'Рюкзаки та сумки', slug: 'bags', icon: '🎒' },
    ];
    localStorage.setItem('categories', JSON.stringify(categories));

    // PRODUCTS — канцтовари
    const products = [

      // ── ПИСЬМОВЕ ПРИЛАДДЯ ──────────────────────────────────────────
      {
        id: 1, categoryId: 1, name: 'Ручка кулькова BIC Cristal (синя)', brand: 'BIC',
        price: 12, oldPrice: null, emoji: '🖊️',
        description: 'Класична кулькова ручка BIC Cristal з прозорим корпусом та синіми чорнилами. Надійна та зручна для щоденного використання в школі та офісі.',
        status: 'instock',
        specs: { 'Тип': 'Кулькова', 'Колір чорнил': 'Синій', 'Товщина лінії': '0.4 мм', 'Корпус': 'Прозорий пластик', 'Ковпачок': 'Є', 'Кількість у упаковці': '1 шт' }
      },
      {
        id: 2, categoryId: 1, name: 'Ручка гелева Pilot G2 (чорна)', brand: 'Pilot',
        price: 68, oldPrice: 80, emoji: '🖊️',
        description: 'Преміальна гелева ручка Pilot G2 з м\'яким письмом та яскравими гелевими чорнилами. Ідеальна для ділових нотаток та навчання.',
        status: 'instock',
        specs: { 'Тип': 'Гелева', 'Колір чорнил': 'Чорний', 'Товщина лінії': '0.7 мм', 'Механізм': 'Кліп-ретрактор', 'Корпус': 'Гумовий грип', 'Заправка': 'Замінна' }
      },
      {
        id: 3, categoryId: 1, name: 'Олівець механічний Rotring 600 (0.5 мм)', brand: 'Rotring',
        price: 890, oldPrice: 1050, emoji: '✏️',
        description: 'Преміальний механічний олівець Rotring 600 з латунним корпусом та фіксованою втулкою. Точне письмо для креслення та письма.',
        status: 'instock',
        specs: { 'Тип': 'Механічний', 'Діаметр грифеля': '0.5 мм', 'Корпус': 'Латунь', 'Система подачі': 'Кнопкова', 'Рекомендується для': 'Креслення, письмо' }
      },
      {
        id: 4, categoryId: 1, name: 'Набір маркерів Staedtler Triplus (20 кольорів)', brand: 'Staedtler',
        price: 420, oldPrice: 490, emoji: '🖍️',
        description: 'Набір фломастерів з тонким наконечником для малювання та письма. Яскраві кольори, не висихають із відкритою кришечкою до 8 годин.',
        status: 'instock',
        specs: { 'Тип': 'Фломастери', 'К-сть кольорів': '20', 'Товщина лінії': '0.3 мм', 'Основа': 'Водна', 'Особливість': 'Не висихають 8 год без ковпачка' }
      },
      {
        id: 5, categoryId: 1, name: 'Ручка перова Lamy Safari (синя)', brand: 'Lamy',
        price: 1250, oldPrice: null, emoji: '🖋️',
        description: 'Іконічна перова ручка Lamy Safari з ABS-пластику. Ергономічний захоплювач, сумісна зі змінними картриджами та конвертером.',
        status: 'instock',
        specs: { 'Тип': 'Перова', 'Перо': 'EF (дуже тонке)', 'Корпус': 'ABS-пластик', 'Заправка': 'Картридж T10 або конвертер Z24', 'Колір': 'Синій' }
      },
      {
        id: 6, categoryId: 1, name: 'Текстмаркер Stabilo Boss (6 кольорів)', brand: 'Stabilo',
        price: 185, oldPrice: 220, emoji: '🖍️',
        description: 'Класичний текстмаркер Stabilo BOSS з широким/тонким подвійним наконечником. Набір 6 яскравих кольорів для виділення та нотаток.',
        status: 'instock',
        specs: { 'Тип': 'Текстмаркер', 'К-сть у наборі': '6 шт', 'Наконечник': 'Клиноподібний 2–5 мм', 'Основа': 'Водна', 'Колір корпусу': 'Відповідає кольору чорнил' }
      },
      {
        id: 7, categoryId: 1, name: 'Олівець чорнографітний Faber-Castell HB (12 шт)', brand: 'Faber-Castell',
        price: 95, oldPrice: null, emoji: '✏️',
        description: 'Набір класичних чорнографітних олівців Faber-Castell HB. Легко заточуються, не ламаються, ідеальні для школярів.',
        status: 'instock',
        specs: { 'Тип': 'Графітний', 'Твердість': 'HB', 'К-сть у упаковці': '12 шт', 'Корпус': 'Натуральне дерево', 'Гумка': 'Не входить' }
      },

      // ── ПАПІР ТА ЗОШИТИ ─────────────────────────────────────────────
      {
        id: 8, categoryId: 2, name: 'Папір офісний А4 Снігова Королева 80 г/м² (500 арк)', brand: 'Снігова Королева',
        price: 189, oldPrice: 210, emoji: '📄',
        description: 'Білий офісний папір формату А4 щільністю 80 г/м². Підходить для всіх типів принтерів та копіювальних апаратів. Пачка 500 аркушів.',
        status: 'instock',
        specs: { 'Формат': 'А4 (210×297 мм)', 'Щільність': '80 г/м²', 'Білизна': '146% CIE', 'К-сть аркушів': '500', 'Сумісність': 'Лазерні та струменеві принтери, копіри' }
      },
      {
        id: 9, categoryId: 2, name: 'Зошит учнівський 48 аркушів (клітинка)', brand: 'Предіум',
        price: 28, oldPrice: null, emoji: '📒',
        description: 'Учнівський зошит 48 аркушів у клітинку з щільною обкладинкою. Папір офсетний, без запаху.',
        status: 'instock',
        specs: { 'Формат': 'А5', 'К-сть аркушів': '48', 'Розлиновка': 'Клітинка 5×5 мм', 'Обкладинка': 'Крейдований картон', 'Папір': 'Офсет 60 г/м²' }
      },
      {
        id: 10, categoryId: 2, name: 'Блокнот Moleskine Classic (A5, лінований)', brand: 'Moleskine',
        price: 650, oldPrice: 750, emoji: '📓',
        description: 'Легендарний блокнот Moleskine Classic з лінованими сторінками, закруглені кути, кишенька всередині задньої обкладинки. Ідеальний для нотаток.',
        status: 'instock',
        specs: { 'Формат': 'А5 (13×21 см)', 'К-сть сторінок': '240 (120 аркушів)', 'Розлиновка': 'Лінований', 'Обкладинка': 'Тверда, чорна', 'Застібка': 'Гумка' }
      },
      {
        id: 11, categoryId: 2, name: 'Щоденник датований А5 2026 (тверда обкл.)', brand: 'Brunnen',
        price: 320, oldPrice: null, emoji: '📅',
        description: 'Датований щоденник на 2026 рік формату А5 з твердою ламінованою обкладинкою. Одна сторінка на день, закладка-ляссе.',
        status: 'instock',
        specs: { 'Формат': 'А5', 'Рік': '2026', 'К-сть аркушів': '176', 'Обкладинка': 'Тверда, ламінована', 'Додатково': 'Закладка, ляссе' }
      },
      {
        id: 12, categoryId: 2, name: 'Папір для нотаток на клею 75×75 мм (Post-it, 100 арк)', brand: 'Post-it',
        price: 89, oldPrice: 105, emoji: '🗒️',
        description: 'Самоклейні папірці Post-it 75×75 мм яскраво-жовтого кольору. 100 аркушів, багаторазово клеяться, не залишають слідів.',
        status: 'instock',
        specs: { 'Розмір': '75×75 мм', 'К-сть аркушів': '100', 'Колір': 'Жовтий', 'Тип клею': 'Багаторазовий', 'Компанія': '3M' }
      },

      // ── ПАПКИ ТА АРХІВИ ─────────────────────────────────────────────
      {
        id: 13, categoryId: 3, name: 'Папка-реєстратор А4 75 мм (синя)', brand: 'Buromax',
        price: 145, oldPrice: null, emoji: '📁',
        description: 'Папка-реєстратор формату А4 з шириною корінця 75 мм (650 аркушів). Покриття PVC, металеві кільця, знімний механізм.',
        status: 'instock',
        specs: { 'Формат': 'А4', 'Ширина корінця': '75 мм (650 арк.)', 'Механізм': 'Металевий 2 кільця', 'Покриття': 'PVC', 'Колір': 'Синій' }
      },
      {
        id: 14, categoryId: 3, name: 'Папка пластикова з кнопкою А4 (асорті, 10 шт)', brand: 'Economix',
        price: 135, oldPrice: 160, emoji: '📂',
        description: 'Набір пластикових папок А4 з кнопкою-кнопкою, 10 штук різних кольорів. Прозора передня обкладинка.',
        status: 'instock',
        specs: { 'Формат': 'А4', 'Застібка': 'Кнопка', 'К-сть у наборі': '10 шт', 'Матеріал': 'Поліпропілен', 'Прозорість': 'Прозора обкладинка' }
      },
      {
        id: 15, categoryId: 3, name: 'Архівний короб А4 (75 мм, картон)', brand: 'Buromax',
        price: 72, oldPrice: null, emoji: '🗂️',
        description: 'Картонний архівний короб для зберігання документів формату А4. Ширина 75 мм, кришка на зав\'язках.',
        status: 'instock',
        specs: { 'Формат': 'А4', 'Ширина': '75 мм', 'Матеріал': 'Мікрогофрокартон', 'Кришка': 'На зав\'язках', 'Навантаження': 'до 5 кг' }
      },
      {
        id: 16, categoryId: 3, name: 'Папка-скоросшивач А4 пластикова (прозора)', brand: 'Axent',
        price: 22, oldPrice: null, emoji: '📋',
        description: 'Пластикова папка-скоросшивач формату А4 з прозорою передньою обкладинкою та непрозорою задньою. Кут обрізаний.',
        status: 'outofstock',
        specs: { 'Формат': 'А4', 'Тип': 'Скоросшивач', 'Матеріал': 'Поліпропілен', 'Передня обкл.': 'Прозора', 'Задня обкл.': 'Непрозора' }
      },

      // ── ТОВАРИ ДЛЯ ТВОРЧОСТІ ───────────────────────────────────────
      {
        id: 17, categoryId: 4, name: 'Акварельні фарби Kite (24 кольори)', brand: 'Kite',
        price: 185, oldPrice: 220, emoji: '🎨',
        description: 'Набір акварельних фарб 24 кольори у пластиковому пеналі. Яскраві, легко розводяться водою, підходять для дітей та початківців.',
        status: 'instock',
        specs: { 'Тип': 'Акварель', 'К-сть кольорів': '24', 'Упаковка': 'Пластиковий пенал', 'Основа': 'Водна', 'Вік': '6+' }
      },
      {
        id: 18, categoryId: 4, name: 'Кольоровий картон А4 (10 кол., 20 арк.)', brand: 'Marco',
        price: 48, oldPrice: null, emoji: '🗞️',
        description: 'Набір кольорового двостороннього картону А4, 10 кольорів по 2 аркуші. Щільність 250 г/м², ідеально для аплікацій та поробок.',
        status: 'instock',
        specs: { 'Формат': 'А4', 'К-сть аркушів': '20 (10 кольорів)', 'Щільність': '250 г/м²', 'Тип': 'Двосторонній', 'Призначення': 'Аплікації, поробки' }
      },
      {
        id: 19, categoryId: 4, name: 'Кольорові олівці Faber-Castell Polychromos (36 шт)', brand: 'Faber-Castell',
        price: 2150, oldPrice: 2400, emoji: '🖍️',
        description: 'Преміальні художні кольорові олівці Polychromos на масляній основі. Стійкі до стирання, яскраві кольори, для професійних художників.',
        status: 'instock',
        specs: { 'К-сть кольорів': '36', 'Тип': 'Олівці масляні художні', 'Грифель': '3.8 мм', 'Основа': 'Масляна', 'Призначення': 'Художнє малювання' }
      },
      {
        id: 20, categoryId: 4, name: 'Пластилін Jovi (10 кольорів, 150 г)', brand: 'Jovi',
        price: 112, oldPrice: null, emoji: '🟡',
        description: 'М\'який пластилін Jovi 10 кольорів по 15 г. Не засихає, без запаху, безпечний для дітей від 3 років.',
        status: 'instock',
        specs: { 'К-сть кольорів': '10', 'Загальна вага': '150 г', 'Склад': 'Натуральна олія, крейда', 'Безпека': 'Нетоксичний, без запаху', 'Вік': '3+' }
      },

      // ── ОФІСНЕ ПРИЛАДДЯ ────────────────────────────────────────────
      {
        id: 21, categoryId: 5, name: 'Степлер настільний Novus B4 (24/6, до 30 арк)', brand: 'Novus',
        price: 285, oldPrice: 330, emoji: '📎',
        description: 'Металевий настільний степлер Novus B4 для скоб 24/6 та 26/6. Зшиває до 30 аркушів, антизасміченнєвий механізм.',
        status: 'instock',
        specs: { 'Тип скоб': '24/6, 26/6', 'Ємність скоб': '100 шт', 'Аркушів за один раз': 'до 30', 'Корпус': 'Метал', 'Глибина захоплення': '60 мм' }
      },
      {
        id: 22, categoryId: 5, name: 'Діркопробивач металевий (до 30 арк)', brand: 'Buromax',
        price: 195, oldPrice: null, emoji: '🔩',
        description: 'Металевий діркопробивач з пластиковим лотком для збирання обрізків. Пробиває до 30 аркушів, стандартна відстань між отворами 80 мм.',
        status: 'instock',
        specs: { 'Аркушів за один раз': 'до 30', 'Відстань між отворами': '80 мм', 'Діаметр отвору': '5.5 мм', 'Корпус': 'Метал', 'Лоток': 'Знімний пластик' }
      },
      {
        id: 23, categoryId: 5, name: 'Клей-олівець Kores (20 г, 3 шт)', brand: 'Kores',
        price: 65, oldPrice: 78, emoji: '🖊️',
        description: 'Набір клею-олівця Kores 20 г, 3 штуки. Не залишає плям, прозорий після висихання, безпечний, без розчинників.',
        status: 'instock',
        specs: { 'Маса': '20 г', 'К-сть у наборі': '3 шт', 'Тип': 'Клей-олівець', 'Після висихання': 'Прозорий', 'Розчинники': 'Відсутні' }
      },
      {
        id: 24, categoryId: 5, name: 'Ножиці канцелярські 21 см (нержавіюча сталь)', brand: 'Maped',
        price: 145, oldPrice: null, emoji: '✂️',
        description: 'Канцелярські ножиці Maped 21 см із гострими лезами з нержавіючої сталі. Пластикові ручки з м\'якими вставками.',
        status: 'instock',
        specs: { 'Довжина': '21 см', 'Леза': 'Нержавіюча сталь', 'Ручки': 'ABS з TPR вставками', 'Рекомендований вік': '7+' }
      },
      {
        id: 25, categoryId: 5, name: 'Калькулятор настільний Citizen CT-500J', brand: 'Citizen',
        price: 380, oldPrice: 420, emoji: '🔢',
        description: 'Настільний калькулятор Citizen 12-розрядний з двоядерним живленням (сонячна батарея + батарейка). Функції: відсотки, кутові функції, пам\'ять.',
        status: 'instock',
        specs: { 'Розрядність': '12', 'Живлення': 'Сонячне + батарейка LR1130', 'Функції': 'Відсотки, пам\'ять, √', 'Розмір': '137×100×28 мм', 'Гарантія': '1 рік' }
      },

      // ── РЮКЗАКИ ТА СУМКИ ──────────────────────────────────────────
      {
        id: 26, categoryId: 6, name: 'Рюкзак шкільний Kite Education (28 л, синій)', brand: 'Kite',
        price: 1850, oldPrice: 2100, emoji: '🎒',
        description: 'Шкільний рюкзак Kite Education об\'ємом 28 л із жорсткою спинкою та ортопедичним м\'яким прошарком. 3 відділення, USB-порт.',
        status: 'instock',
        specs: { 'Об\'єм': '28 л', 'Матеріал': 'Поліестер 600D', 'Спинка': 'Ортопедична, вентильована', 'Відділення': '3 основних + 2 бокових', 'USB-порт': 'Є', 'Вага': '0.9 кг' }
      },
      {
        id: 27, categoryId: 6, name: 'Пенал твердий Oxford (синій, 20×9 см)', brand: 'Oxford',
        price: 245, oldPrice: null, emoji: '🖊️',
        description: 'Твердий пенал Oxford з металевим замком. Одне відділення, внутрішня кришка-органайзер. Розмір 20×9 см.',
        status: 'instock',
        specs: { 'Тип': 'Твердий', 'Матеріал': 'Металева рамка + ПВХ обкладинка', 'Замок': 'Металевий', 'Відділення': '1 основне', 'Розмір': '20×9 см' }
      },
      {
        id: 28, categoryId: 6, name: 'Сумка для ноутбука Samsonite Pro (15.6", чорна)', brand: 'Samsonite',
        price: 2490, oldPrice: 2850, emoji: '💼',
        description: 'Ділова сумка Samsonite для ноутбука 15.6". Пом\'якшений відсік для ноутбука, відділення для планшета, органайзер для дрібниць.',
        status: 'preorder',
        specs: { 'Ноутбук': 'до 15.6"', 'Матеріал': 'Поліестер', 'Відсіків': '3', 'Планшет': 'до 10.5"', 'Ремінь': 'Знімний', 'Розмір': '40×30×9 см' }
      },
    ];
    localStorage.setItem('products', JSON.stringify(products));
  },

  // ======== USERS ========
  getUsers() { return JSON.parse(localStorage.getItem('users') || '[]'); },
  saveUsers(users) { localStorage.setItem('users', JSON.stringify(users)); },
  getUserByEmail(email) { return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()); },
  addUser(user) {
    const users = this.getUsers();
    user.id = Date.now(); user.role = 'user'; user.createdAt = new Date().toISOString().slice(0,10);
    users.push(user); this.saveUsers(users); return user;
  },
  updateUser(id, data) {
    const users = this.getUsers(); const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) { Object.assign(users[idx], data); this.saveUsers(users); }
  },
  deleteUser(id) { this.saveUsers(this.getUsers().filter(u => u.id !== id)); },

  // ======== CATEGORIES ========
  getCategories() { return JSON.parse(localStorage.getItem('categories') || '[]'); },
  saveCategories(cats) { localStorage.setItem('categories', JSON.stringify(cats)); },
  getCategoryBySlug(slug) { return this.getCategories().find(c => c.slug === slug); },
  addCategory(cat) {
    const cats = this.getCategories(); cat.id = Date.now(); cats.push(cat); this.saveCategories(cats); return cat;
  },
  updateCategory(id, data) {
    const cats = this.getCategories(); const idx = cats.findIndex(c => c.id === id);
    if (idx !== -1) { Object.assign(cats[idx], data); this.saveCategories(cats); }
  },
  deleteCategory(id) { this.saveCategories(this.getCategories().filter(c => c.id !== id)); },

  // ======== PRODUCTS ========
  getProducts(filters = {}) {
    let products = JSON.parse(localStorage.getItem('products') || '[]');
    if (filters.categoryId) products = products.filter(p => p.categoryId === filters.categoryId);
    if (filters.brand) products = products.filter(p => p.brand === filters.brand);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      products = products.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (filters.minPrice) products = products.filter(p => p.price >= filters.minPrice);
    if (filters.maxPrice) products = products.filter(p => p.price <= filters.maxPrice);
    if (filters.instock) products = products.filter(p => p.status === 'instock');
    return products;
  },
  saveProducts(products) { localStorage.setItem('products', JSON.stringify(products)); },
  getProductById(id) { return this.getProducts().find(p => p.id === id); },
  addProduct(product) {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    product.id = Date.now(); products.push(product); this.saveProducts(products); return product;
  },
  updateProduct(id, data) {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) { Object.assign(products[idx], data); this.saveProducts(products); }
  },
  deleteProduct(id) {
    this.saveProducts(JSON.parse(localStorage.getItem('products') || '[]').filter(p => p.id !== id));
  },
  getBrands() {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    return [...new Set(products.map(p => p.brand))].sort();
  },
};

// Скидання бази при зміні теми
if (localStorage.getItem('db_theme') !== 'stationery') {
  localStorage.removeItem('db_initialized');
  localStorage.setItem('db_theme', 'stationery');
}

DB.init();
