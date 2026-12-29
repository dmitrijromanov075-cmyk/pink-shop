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

const products = [
  { id: 1, name: 'Кроссовки Air', price: 5000, img: 'images/image-boots.jpg' },
  { id: 2, name: 'Худи черное', price: 3500, img: 'images/image-hudi.jpg' },
  { id: 3, name: 'Кепка Classic', price: 1200, img: 'images/image-cup.jpg' },
  { id: 4, name: 'Рюкзак City', price: 4200, img: 'images/image-back.jpg' }
];

let cart = [];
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
    return `<button class="add-btn" onclick="addToCart(${id})">+ В корзину</button>`;
  }
  return `
    <div class="btn-group">
      <button class="add-btn" onclick="addToCart(${id})">+ Еще (${count})</button>
      <button class="trash-btn" onclick="removeItem(${id})" title="Убрать товар">${trashIcon}</button>
    </div>
  `;
}

products.forEach(item => {
  catalogDiv.innerHTML += `
    <div class="card">
      <div>
        <img src="${item.img}" alt="${item.name}">
        <div class="title">${item.name}</div>
        <div class="price">${item.price} ₽</div>
      </div>
      <div id="controls-${item.id}">
        ${getControlsHTML(item.id)}
      </div>
    </div>
  `;
});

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

function addToCart(id) {
  const product = products.find(p => p.id === id);
  cart.push(product);
  updateCardControl(id);
  updateCartUI();
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  updateCardControl(id);
  updateCartUI();
}

function clearCart() {
  cart = [];
  products.forEach(p => updateCardControl(p.id));
  updateCartUI();
}

function sendOrder() {
  if (cart.length === 0) return;
  const itemsList = cart.map(i => `${i.name} — ${i.price} ₽`).join('%0A');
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
