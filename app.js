const tg = window.Telegram?.WebApp;
if (tg) {
  tg.expand();
  tg.setHeaderColor('#FFF9FB');
  tg.setBackgroundColor('#FCEEF2');

  const firstName = tg.initDataUnsafe?.user?.first_name;
  if (firstName) {
    document.getElementById('userGreeting').innerText = `Привет, ${firstName}!`;
  }
}

// Функция тактильного отклика (вибрации)
function haptic(style = 'light') {
  if (tg?.HapticFeedback) {
    tg.HapticFeedback.impactOccurred(style);
  }
}

// Каталог с описаниями и размерами (если фото в папке images, допиши 'images/cross.jpg')
const products = [
  {
    id: 1,
    name: 'Кроссовки Air',
    price: 5000,
    img: 'images/image-boots.jpg',
    desc: 'Легкие повседневные кроссовки из дышащего текстиля и замши с мягкой амортизирующей подошвой.',
    sizes: ['40', '41', '42', '43', '44']
  },
  {
    id: 2,
    name: 'Худи черное',
    price: 3500,
    img: 'images/image-hudi.jpg',
    desc: 'Оверсайз-худи из плотного премиального футера (420 г/м²) в матовом графитовом оттенке.',
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 3,
    name: 'Кепка Classic',
    price: 1200,
    img: 'images/image-cup.jpg',
    desc: 'Базовая шестиклинка из плотного вареного хлопка с регулируемой металлической застежкой.',
    sizes: ['One Size']
  },
  {
    id: 4,
    name: 'Рюкзак City',
    price: 4200,
    img: 'images/image-back.jpg',
    desc: 'Минималистичный городской рюкзак с влагозащитным покрытием и отделением для ноутбука до 16".',
    sizes: ['One Size']
  }
];

let cart = [];
let selectedSize = null;
const catalogDiv = document.getElementById('catalog');

const trashIcon = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
`;

function getControlsHTML(id) {
  const count = cart.filter(item => item.id === id).length;
  if (count === 0) {
    return `<button class="add-btn" onclick="handleCardAdd(${id})">+ В корзину</button>`;
  }
  return `
    <div class="btn-group">
      <button class="add-btn" onclick="handleCardAdd(${id})">+ Еще (${count})</button>
      <button class="trash-btn" onclick="removeItem(${id})" title="Убрать товар">${trashIcon}</button>
    </div>
  `;
}

// Отрисовка витрины
products.forEach(item => {
  catalogDiv.innerHTML += `
    <div class="card">
      <div>
        <img src="${item.img}" alt="${item.name}" onclick="openModal(${item.id})">
        <div class="title" onclick="openModal(${item.id})">${item.name}</div>
        <div class="price">${item.price} ₽</div>
      </div>
      <div id="controls-${item.id}">
        ${getControlsHTML(item.id)}
      </div>
    </div>
  `;
});

// Если размер один — добавляем сразу, если несколько — открываем выбор
function handleCardAdd(id) {
  const product = products.find(p => p.id === id);
  if (product.sizes.length === 1) {
    addToCart(id, product.sizes[0]);
  } else {
    openModal(id);
  }
}

// Открытие карточки товара
function openModal(id) {
  haptic('light');
  const product = products.find(p => p.id === id);
  selectedSize = product.sizes[0];

  document.getElementById('modalImg').src = product.img;
  document.getElementById('modalTitle').innerText = product.name;
  document.getElementById('modalPrice').innerText = `${product.price} ₽`;
  document.getElementById('modalDesc').innerText = product.desc;

  renderSizePills(product.sizes);

  const modalAddBtn = document.getElementById('modalAddBtn');
  modalAddBtn.onclick = () => {
    addToCart(product.id, selectedSize);
    closeModal();
  };

  document.getElementById('modalOverlay').classList.add('active');
}

function renderSizePills(sizes) {
  const sizesDiv = document.getElementById('modalSizes');
  sizesDiv.innerHTML = '';
  sizes.forEach(size => {
    const btn = document.createElement('button');
    btn.className = `size-pill ${size === selectedSize ? 'selected' : ''}`;
    btn.innerText = size;
    btn.onclick = () => {
      haptic('light');
      selectedSize = size;
      renderSizePills(sizes);
    };
    sizesDiv.appendChild(btn);
  });
}

function closeModal(event) {
  if (!event || event.target.id === 'modalOverlay') {
    document.getElementById('modalOverlay').classList.remove('active');
  }
}

function updateCardControl(id) {
  const controlBox = document.getElementById(`controls-${id}`);
  if (controlBox) {
    controlBox.innerHTML = getControlsHTML(id);
  }
}

function updateCartUI() {
  const orderBtn = document.getElementById('orderBtn');
  const clearBtn = document.getElementById('clearBtn');
  const headerCount = document.getElementById('headerCount');

  headerCount.innerText = `${cart.length} шт.`;

  if (cart.length === 0) {
    orderBtn.innerText = 'Корзина пуста';
    clearBtn.style.display = 'none';
  } else {
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    orderBtn.innerText = `Заказать (${cart.length} шт. • ${total} ₽)`;
    clearBtn.style.display = 'block';
  }
}

function addToCart(id, size) {
  haptic('medium');
  const product = products.find(p => p.id === id);
  cart.push({ id: product.id, name: product.name, price: product.price, size: size });
  updateCardControl(id);
  updateCartUI();
}

function removeItem(id) {
  haptic('rigid');
  cart = cart.filter(item => item.id !== id);
  updateCardControl(id);
  updateCartUI();
}

function clearCart() {
  haptic('heavy');
  cart = [];
  products.forEach(p => updateCardControl(p.id));
  updateCartUI();
}

function sendOrder() {
  if (cart.length === 0) return;
  if (tg?.HapticFeedback) {
    tg.HapticFeedback.notificationOccurred('success');
  }

  // Умная группировка одинаковых товаров с учетом размера
  const grouped = {};
  cart.forEach(item => {
    const key = `${item.id}_${item.size}`;
    if (!grouped[key]) {
      grouped[key] = { ...item, qty: 1 };
    } else {
      grouped[key].qty += 1;
    }
  });

  const itemsList = Object.values(grouped)
    .map(i => {
      const sizeText = i.size !== 'One Size' ? ` (${i.size})` : '';
      return `${i.name}${sizeText} × ${i.qty} шт. — ${i.price * i.qty} ₽`;
    })
    .join('%0A');

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const text = `Привет! Хочу заказать:%0A${itemsList}%0A%0AИтого: ${total} ₽`;

  const username = 'Player2488';
  const url = 'https://t.me' + username + '?text=' + text;

  if (tg && tg.openTelegramLink) {
    tg.openTelegramLink(url);
  } else {
    window.open(url, '_blank');
  }
}
