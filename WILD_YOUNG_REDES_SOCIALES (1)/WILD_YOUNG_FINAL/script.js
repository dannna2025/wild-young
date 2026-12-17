/* =====================================================
   TODO LICORES - FUNCIONES GENERALES
   Navegacion, carrito, cuenta, favoritos y pedidos.
   Proyecto demostrativo: no procesa pagos reales.
   ===================================================== */

const STORAGE = {
  cart: 'carritoTienda',
  user: 'usuarioTienda',
  favorites: 'favoritosTienda',
  orders: 'pedidosTienda',
  lastOrder: 'ultimoPedidoTienda',
  registeredUser: 'cuentaRegistradaTienda'
};

function readData(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch (error) {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function money(value) {
  return `S/ ${Number(value).toFixed(2)}`;
}

// Navegacion principal y menu adaptable a celulares.
document.addEventListener('DOMContentLoaded', () => {
  const menuButton = document.querySelector('.menu-toggle');
  const menuLinks = document.querySelector('.nav-links');

  if (menuButton && menuLinks) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuLinks.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });
  }


  document.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => addToCart(button.dataset.add, button.dataset.price));
  });

  document.querySelectorAll('.product-card').forEach(addFavoriteControl);
  document.querySelectorAll('[data-cart-items]').forEach(renderCart);
  setupAccountPage();
  setupForms();
  setupFilters();
  setupFooterLinks();
  setupUserTestForm();
  renderLastOrder();
  renderTrackingOrder();
  showNavigationNotice();
  setupDeliveryForm();
  setupCheckoutNavigation();
  setupProductSearch();
  setupProductDetails();
});

// Fichas de producto del catálogo de demostración.
const PRODUCT_DETAILS = {
  'Pack Risas y Copas': {
    description: 'Un pack para una reunión pequeña, con bebidas y piqueos listos para compartir.',
    includes: '1 botella de vino Tabernero Borgoña 750 ml, 1 bolsa de papas Lay’s clásicas 150 g, 1 paquete de maní salado Karinto 100 g y 1 chocolate Sublime 30 g.'
  },
  'Pack para compartir': {
    description: 'Una combinación variada para disfrutar una tarde con amigos o familiares.',
    includes: 'Ron Cartavio Selecto 750 ml.\nCoca-Cola 1.5 L.\nDoritos 150 g.\nGalletas Casino.'
  },
  'Pack de celebración': {
    description: 'Una selección para brindar y acompañar una ocasión especial.',
    includes: '1 botella de espumante Riccadonna Asti 750 ml, 2 vasos acrílicos reutilizables, 1 bolsa de papas Lays 150 g y 1 paquete de chocolates Princesa (6 unidades).'
  },
  'Pack de snacks': {
    description: 'Un surtido de bocaditos dulces y salados para colocar al centro de la mesa.',
    includes: '1 bolsa de Chizitos  કર?'.replace(' કર?','') + ' 120 g, 1 bolsa de Doritos 150 g, 1 paquete de galletas Oreo 6 unidades y 1 bolsa de gomitas Ambrosoli 100 g.'
  },
  'Pack reunión': {
    description: 'Un pack abundante pensado para compartir durante una reunión o noche de juegos.',
    includes: '1 botella de whisky Johnnie Walker Red Label 750 ml, 1 gaseosa Coca-Cola 1.5 L, 1 bolsa de papas Lays 150 g, 1 bolsa de maní Karinto 100 g y 1 paquete de galletas Casino.'
  },
  'Pack especial': {
    description: 'Una combinación premium con bebida, acompañamientos y detalles para compartir.',
    includes: '1 botella de pisco Queirolo Acholado 750 ml, 1 botella de ginger ale Canada Dry 1.5 L, 1 bolsa de frutos secos 150 g y 2 vasos de vidrio.'
  },
  'Selección clásica': {
    description: 'Una alternativa clásica para quienes buscan una bebida conocida para una ocasión especial.',
    includes: '1 botella de vino Tabernero Borgoña 750 ml. Presentación: botella de vidrio.'
  },
  'Pack de celebración (Licores)': {
    description: 'Una alternativa para brindar en reuniones y celebraciones.',
    includes: '1 botella de espumante Riccadonna Asti 750 ml y 2 copas acrílicas para brindar.'
  },
  'Opción premium': {
    description: 'Una selección de mayor categoría para regalar o disfrutar en una ocasión especial.',
    includes: '1 botella de whisky Johnnie Walker Black Label 750 ml. Presentación: botella de vidrio.'
  },
  'Presentación especial': {
    description: 'Una bebida presentada en un formato ideal para compartir.',
    includes: '1 botella de pisco Queirolo Acholado 750 ml.'
  },
  'Favorito de la tienda': {
    description: 'Una opción popular para acompañar reuniones y momentos especiales.',
    includes: '1 botella de ron Cartavio Selecto 750 ml.'
  },
  'Edición especial': {
    description: 'Una alternativa de edición especial para quienes desean probar algo diferente.',
    includes: '1 botella de vino Intipalka Malbec 750 ml.'
  },
  'Papas nativas': { description: 'Papas crocantes elaboradas con variedades nativas, ideales para picar.', includes: '1 bolsa de papas nativas fritas, 100 g.' },
  'Frutos secos': { description: 'Una mezcla práctica para disfrutar como snack durante el día.', includes: '1 bolsa de mix de frutos secos (maní, pasas y pecanas), 150 g.' },
  'Mix para compartir': { description: 'Una combinación de bocaditos salados para compartir.', includes: '1 bolsa de maní salado Karinto 100 g y 1 bolsa de chips de plátano 80 g.' },
  'Snack salado': { description: 'Un snack crocante para acompañar tus momentos de descanso.', includes: '1 bolsa de papas Lay’s clásicas, 150 g.' },
  'Combo de snacks': { description: 'Un pequeño surtido de snacks dulces y salados.', includes: '1 bolsa de Doritos 90 g, 1 paquete de galletas Casino y 1 chocolate Sublime 30 g.' },
  'Dulces variados': { description: 'Una selección de golosinas para quienes prefieren los sabores dulces.', includes: '1 chocolate Sublime 30 g, 1 paquete de galletas Oreo y 1 bolsa de gomitas Ambrosoli 100 g.' },
  'Mazo de preguntas': { description: 'Un juego de cartas con preguntas para romper el hielo y animar la conversación.', includes: '50 tarjetas con preguntas, 1 instructivo y 1 caja de cartón.' },
  'Reto de amigos': { description: 'Un juego de retos sencillos para compartir en grupo.', includes: '40 tarjetas de retos, 1 dado y 1 instructivo.' },
  'Cartas de conversación': { description: 'Cartas con preguntas y temas para conocerse mejor.', includes: '60 tarjetas de conversación y 1 caja de almacenamiento.' },
  'Juego de desafíos': { description: 'Una dinámica de desafíos para poner a prueba la creatividad y la diversión del grupo.', includes: '45 tarjetas de desafíos, 1 dado y 1 instructivo.' },
  'Trivia para grupos': { description: 'Una trivia para competir amistosamente y poner a prueba los conocimientos.', includes: '60 tarjetas de preguntas, 1 tarjeta de respuestas y 1 instructivo.' },
  'Juego sorpresa': { description: 'Una actividad sorpresa para darle variedad a una reunión.', includes: '1 set sorpresa de 30 tarjetas con actividades y desafíos.' }
};

function getProductDetails(name, category) {
  return PRODUCT_DETAILS[name] || { description: `${name} forma parte de nuestra categoría ${category.toLowerCase()}.`, includes: 'Consulta los detalles de presentación en la etiqueta del producto.' };
}

function getProductDetails(name, category) {
  return PRODUCT_DETAILS[name] || { description: `${name} forma parte de nuestra categoría ${category.toLowerCase()}.`, includes: null };
}

function getProductDescription(name, category) {
  return PRODUCT_DESCRIPTIONS[name] || `${name} forma parte de nuestra categoría ${category.toLowerCase()}. Consulta sus detalles y agrégalo al carrito para continuar con tu compra.`;
}

function setupProductDetails() {
  let modal = document.querySelector('#product-details-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'product-details-modal';
    modal.className = 'product-modal';
    modal.hidden = true;
    modal.innerHTML = `
      <div class="product-modal-backdrop" data-close-product-modal></div>
      <section class="product-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="product-modal-title" tabindex="-1">
        <button class="product-modal-close" type="button" aria-label="Cerrar descripción" data-close-product-modal>×</button>
        <span class="eyebrow" id="product-modal-category">DETALLE DEL PRODUCTO</span>
        <h2 id="product-modal-title">Producto</h2>
        <p class="product-modal-description" id="product-modal-description"></p>
        <section class="product-modal-includes" id="product-modal-includes" hidden><h3>Contenido del producto</h3><p></p></section>
        <div class="product-modal-bottom">
          <strong class="product-modal-price" id="product-modal-price"></strong>
          <button class="btn btn-primary" type="button" id="product-modal-add">AÑADIR AL CARRITO</button>
        </div>
        <p class="product-modal-note">Producto y pago mostrados como parte de una demostración académica.</p>
      </section>`;
    document.body.appendChild(modal);
  }

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
  };

  modal.querySelectorAll('[data-close-product-modal]').forEach((control) => {
    if (control.dataset.boundClose) return;
    control.dataset.boundClose = 'true';
    control.addEventListener('click', closeModal);
  });

  if (!modal.dataset.boundEscape) {
    modal.dataset.boundEscape = 'true';
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  document.querySelectorAll('.product-card').forEach((card) => {
    if (card.dataset.productDetailsReady === 'true') return;
    card.dataset.productDetailsReady = 'true';
    const title = card.querySelector('h3');
    const info = card.querySelector('.product-info') || card;
    const description = info.querySelector('.muted');
    if (!title) return;

    const detailsButton = document.createElement('button');
    detailsButton.type = 'button';
    detailsButton.className = 'btn btn-light product-details-button';
    detailsButton.textContent = 'VER DESCRIPCIÓN';
    detailsButton.setAttribute('aria-label', `Ver descripción de ${title.textContent.trim()}`);
    if (description) description.after(detailsButton);
    else info.appendChild(detailsButton);

    const open = () => {
      const name = title.textContent.trim();
      const category = card.querySelector('small')?.textContent.trim() || 'Productos';
      const priceText = card.querySelector('.price')?.textContent.trim() || '';
      const addButton = card.querySelector('[data-add]');
      const price = addButton?.dataset.price || priceText.replace(/[^0-9.]/g, '');

      modal.querySelector('#product-modal-category').textContent = category.toUpperCase();
      modal.querySelector('#product-modal-title').textContent = name;
      const details = getProductDetails(name, category);
      modal.querySelector('#product-modal-description').textContent = details.description;
      const includesBox = modal.querySelector('#product-modal-includes');
      includesBox.hidden = !details.includes;
      includesBox.querySelector('p').textContent = details.includes || '';
      modal.querySelector('#product-modal-price').textContent = price ? money(price) : priceText;
      const modalAdd = modal.querySelector('#product-modal-add');
      modalAdd.onclick = () => {
        addToCart(name, price);
        closeModal();
      };

      modal.hidden = false;
      document.body.classList.add('modal-open');
      modal.querySelector('.product-modal-dialog').focus();
    };

    card.addEventListener('click', (event) => {
      if (event.target.closest('button, a, input, select, textarea')) return;
      open();
    });
    card.addEventListener('keydown', (event) => {
      if (event.target !== card) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });
    detailsButton.addEventListener('click', (event) => {
      event.stopPropagation();
      open();
    });
    card.tabIndex = 0;
    card.setAttribute('aria-label', `Seleccionar ${title.textContent.trim()} para ver sus detalles`);
  });
}

// Carrito de compras.
function addToCart(name, price) {
  const cart = readData(STORAGE.cart);
  const existing = cart.find((item) => item.name === name);

  if (existing) existing.quantity += 1;
  else cart.push({ name, price: Number(price || 0), quantity: 1 });

  saveData(STORAGE.cart, cart);
  alert(`${name} se agrego al carrito.`);
}

function renderCart(container) {
  const cart = readData(STORAGE.cart);

  if (!cart.length) {
    container.innerHTML = '<p class="notice">Tu carrito esta vacio. Explora nuestras categorias para agregar productos.</p>';
    updateCartTotals(0);
    return;
  }

  container.innerHTML = cart.map((item, index) => `
    <div class="cart-row">
      <strong>${escapeHTML(item.name)}</strong>
      <span>${money(item.price)}</span>
      <span class="qty">
        <button type="button" aria-label="Restar" data-quantity="${index}" data-change="-1">−</button>
        ${item.quantity}
        <button type="button" aria-label="Sumar" data-quantity="${index}" data-change="1">+</button>
      </span>
      <strong>${money(item.price * item.quantity)}</strong>
      <button type="button" class="btn btn-light" data-remove-item="${index}">Quitar</button>
    </div>
  `).join('');

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  updateCartTotals(total);

  container.querySelectorAll('[data-quantity]').forEach((button) => {
    button.addEventListener('click', () => changeQuantity(Number(button.dataset.quantity), Number(button.dataset.change)));
  });
  container.querySelectorAll('[data-remove-item]').forEach((button) => {
    button.addEventListener('click', () => removeCartItem(Number(button.dataset.removeItem)));
  });
}

function updateCartTotals(total) {
  document.querySelectorAll('[data-cart-total]').forEach((element) => {
    element.textContent = money(total);
  });
}

function changeQuantity(index, amount) {
  const cart = readData(STORAGE.cart);
  if (!cart[index]) return;
  cart[index].quantity += amount;
  if (cart[index].quantity <= 0) cart.splice(index, 1);
  saveData(STORAGE.cart, cart);
  document.querySelectorAll('[data-cart-items]').forEach(renderCart);
}

function removeCartItem(index) {
  const cart = readData(STORAGE.cart);
  cart.splice(index, 1);
  saveData(STORAGE.cart, cart);
  document.querySelectorAll('[data-cart-items]').forEach(renderCart);
}

// Favoritos: cada producto puede guardarse y consultarse desde Mi cuenta.
function addFavoriteControl(card) {
  const title = card.querySelector('h3');
  if (!title || card.querySelector('[data-favorite]')) return;

  const name = title.textContent.trim();
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-light favorite-button';
  button.dataset.favorite = name;
  button.textContent = isFavorite(name) ? '♥ En favoritos' : '♡ Agregar a favoritos';
  button.addEventListener('click', () => toggleFavorite(name, button));

  const info = card.querySelector('.product-info') || card;
  info.appendChild(button);
}

function isFavorite(name) {
  return readData(STORAGE.favorites).includes(name);
}

function toggleFavorite(name, button) {
  const favorites = readData(STORAGE.favorites);
  const index = favorites.indexOf(name);
  if (index >= 0) favorites.splice(index, 1);
  else favorites.push(name);
  saveData(STORAGE.favorites, favorites);
  if (button) button.textContent = isFavorite(name) ? '♥ En favoritos' : '♡ Agregar a favoritos';
  renderFavorites();
}

function renderFavorites() {
  const section = document.querySelector('#favoritos');
  if (!section) return;
  const favorites = readData(STORAGE.favorites);
  let list = section.querySelector('.saved-favorites');
  if (!list) {
    list = document.createElement('div');
    list.className = 'saved-favorites';
    section.appendChild(list);
  }
  list.innerHTML = favorites.length
    ? favorites.map((name) => `<p class="notice">♥ ${escapeHTML(name)} <button type="button" data-unfavorite="${escapeHTML(name)}">Quitar</button></p>`).join('')
    : '<p class="muted">Todavia no tienes productos favoritos.</p>';
  list.querySelectorAll('[data-unfavorite]').forEach((button) => {
    button.addEventListener('click', () => toggleFavorite(button.dataset.unfavorite));
  });
}

// Cuenta: perfil, pedidos, favoritos y acciones del usuario.
function setupAccountPage() {
  if (!document.querySelector('.account-layout')) return;

  const user = readData(STORAGE.user, null);
  const heading = document.querySelector('.account-content h1');
  const profileName = document.querySelector('[data-profile-name]');
  const profileEmail = document.querySelector('[data-profile-email]');
  const profileInitial = document.querySelector('[data-profile-initial]');
  const displayName = user?.name?.trim() || 'Usuario';

  if (heading) heading.textContent = user?.name ? `Bienvenido, ${displayName}` : 'Bienvenido a tu cuenta';
  if (profileName) profileName.textContent = user?.name || 'Usuario';
  if (profileEmail) profileEmail.textContent = user?.email || 'Inicia sesión o crea una cuenta para guardar tus datos.';
  if (profileInitial) profileInitial.textContent = (displayName.charAt(0) || 'U').toUpperCase();

  const dataCard = document.querySelector('#datos .feature-grid .category-card');
  if (dataCard) {
    dataCard.innerHTML = user
      ? `<h3>Datos personales</h3><p>${escapeHTML(user.name || 'Usuario')}</p><p class="muted">${escapeHTML(user.email || '')}</p><a href="registro.html">Editar datos</a>`
      : '<h3>Datos personales</h3><p class="muted">Todavía no has iniciado sesión.</p><a href="login.html">Iniciar sesión</a> <span class="muted">·</span> <a href="registro.html">Crear cuenta</a>';
  }

  renderOrders();
  renderFavorites();

  document.querySelectorAll('[data-delete-account]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      const confirmed = confirm('¿Seguro que deseas eliminar tu cuenta? Se borrarán tus datos, favoritos y el historial de pedidos de este navegador.');
      if (!confirmed) return;

      [STORAGE.user, STORAGE.registeredUser, STORAGE.favorites, STORAGE.orders, STORAGE.lastOrder, 'datosEntregaTienda'].forEach((key) => localStorage.removeItem(key));
      sessionStorage.setItem('wildYoungNavigationNotice', 'Tu cuenta y los datos asociados fueron eliminados correctamente.');
      window.location.href = 'index.html';
    });
  });

  document.querySelectorAll('a[href="login.html"]').forEach((link) => {
    if (link.textContent.toLowerCase().includes('sesion')) {
      link.addEventListener('click', () => localStorage.removeItem(STORAGE.user));
    }
  });
}

function renderOrders() {
  const section = document.querySelector('#pedidos');
  if (!section) return;

  const orders = readData(STORAGE.orders);
  let list = section.querySelector('.saved-orders');
  if (!list) {
    list = document.createElement('div');
    list.className = 'saved-orders';
    list.setAttribute('aria-live', 'polite');
    section.appendChild(list);
  }

  list.innerHTML = orders.length
    ? orders.map((order) => {
        const status = String(order.status || 'Pedido registrado');
        const normalizedStatus = status.toLowerCase();
        const canCancel = !['cancelado', 'entregado', 'completado'].some((term) => normalizedStatus.includes(term));
        const itemNames = Array.isArray(order.items)
          ? order.items.map((item) => `${escapeHTML(item.name || 'Producto')} × ${Number(item.quantity) || 1}`).join(', ')
          : 'Detalle no disponible';
        return `
          <article class="order-card">
            <div class="order-card-heading">
              <div>
                <span class="order-label">NÚMERO DE PEDIDO</span>
                <strong>${escapeHTML(order.code || 'Sin código')}</strong>
              </div>
              <span class="order-status ${canCancel ? 'is-active' : 'is-muted'}">${escapeHTML(status)}</span>
            </div>
            <p class="order-meta">Fecha: ${escapeHTML(order.date || 'No disponible')} · Total: <strong>${money(order.total || 0)}</strong></p>
            <p class="order-items">${itemNames}</p>
            ${canCancel ? `<button class="btn btn-light order-cancel-button" type="button" data-cancel-order="${escapeHTML(order.code || '')}">CANCELAR PEDIDO</button>` : ''}
          </article>`;
      }).join('')
    : '<p class="muted">Aún no tienes pedidos registrados. Tus compras aparecerán aquí.</p>';

  list.querySelectorAll('[data-cancel-order]').forEach((button) => {
    button.addEventListener('click', () => cancelOrder(button.dataset.cancelOrder));
  });
}

function cancelOrder(orderCode) {
  if (!orderCode) return;
  const confirmed = confirm(`¿Deseas cancelar el pedido ${orderCode}? Esta acción quedará registrada en tu historial.`);
  if (!confirmed) return;

  const orders = readData(STORAGE.orders);
  const order = orders.find((item) => item.code === orderCode);
  if (!order) return;

  const status = String(order.status || '').toLowerCase();
  if (['cancelado', 'entregado', 'completado'].some((term) => status.includes(term))) {
    alert('Este pedido ya no se puede cancelar.');
    return;
  }

  order.status = 'Cancelado por el cliente';
  order.cancelledAt = new Date().toLocaleString('es-PE');
  saveData(STORAGE.orders, orders);

  const lastOrder = readData(STORAGE.lastOrder, null);
  if (lastOrder?.code === orderCode) saveData(STORAGE.lastOrder, order);

  renderOrders();
  renderLastOrder();
  renderTrackingOrder();
}

// El paso de datos de entrega guarda la informacion y continua al metodo de pago.
function setupDeliveryForm() {
  const form = document.querySelector('#delivery-form');
  if (!form) return;
  const previous = readData('datosEntregaTienda', null);
  if (previous) {
    Object.entries(previous).forEach(([key, value]) => {
      const field = form.elements.namedItem(key);
      if (field) field.value = value;
    });
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const delivery = Object.fromEntries(new FormData(form).entries());
    saveData('datosEntregaTienda', delivery);
    window.location.href = 'pago.html';
  });
}

// Evita avanzar al checkout si el carrito no tiene productos.
function setupCheckoutNavigation() {
  document.querySelectorAll('a[href="datos-entrega.html"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!readData(STORAGE.cart).length) {
        event.preventDefault();
        alert('Tu carrito esta vacio. Agrega productos antes de continuar.');
      }
    });
  });
}

// Muestra en el inicio el resultado de acciones que redirigen desde otra pantalla.
function showNavigationNotice() {
  const message = sessionStorage.getItem('wildYoungNavigationNotice');
  const target = document.querySelector('.hero-content');
  if (!message || !target) return;
  const notice = document.createElement('p');
  notice.className = 'notice';
  notice.setAttribute('role', 'status');
  notice.textContent = message;
  target.prepend(notice);
  sessionStorage.removeItem('wildYoungNavigationNotice');
}

// Formularios de registro, acceso, contacto y pago (simulacion local).
function setupForms() {
  const registerForm = document.querySelector('form.form-panel');
  if (registerForm && document.title.toLowerCase().includes('crear cuenta')) {
    registerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const fields = registerForm.querySelectorAll('input');
      const user = { name: fields[0]?.value.trim(), email: fields[1]?.value.trim(), password: fields[2]?.value || '' };
      if (!user.name || !user.email) {
        alert('Completa tu nombre y correo para continuar.');
        return;
      }
      saveData(STORAGE.registeredUser, user);
      saveData(STORAGE.user, user);
      const confirmation = document.createElement('div');
      confirmation.className = 'account-success-overlay';
      confirmation.innerHTML = `<section class="account-success-card" role="alertdialog" aria-modal="true"><div class="success-mark">✓</div><h2>¡Cuenta creada!</h2><p>Tu registro se completó correctamente.</p><p class="muted">${escapeHTML(user.name)} · ${escapeHTML(user.email)}</p><button class="btn btn-primary" type="button">IR A MI CUENTA</button></section>`;
      document.body.appendChild(confirmation);
      confirmation.querySelector('button').addEventListener('click', () => window.location.href = 'cuenta.html');
    });
  }

  const loginForm = document.querySelector('form[onsubmit]');
  if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = loginForm.querySelector('input[type="email"]')?.value.trim();
      const password = loginForm.querySelector('input[type="password"]')?.value || '';
      const registered = readData(STORAGE.registeredUser, null);
      if (registered && registered.email === email && registered.password === password) {
        saveData(STORAGE.user, registered);
        alert('¡Bienvenido! Has iniciado sesión correctamente.');
        window.location.href = 'cuenta.html';
      } else {
        const message = document.querySelector('#login-alert');
        if (message) {
          message.textContent = 'No encontramos una cuenta con ese correo. Puedes crear una cuenta nueva.';
          message.classList.remove('hidden');
        }
      }
    });
  }

  document.querySelectorAll('form').forEach((form) => {
    if (form === registerForm || form === loginForm || form.id === 'user-test-form') return;
    if (form.closest('.form-panel') && (location.pathname.endsWith('tarjeta.html') || location.pathname.endsWith('yape.html'))) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        completePurchase();
      });
    } else if (form.classList.contains('form-panel')) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        alert('Gracias. Tu solicitud fue registrada en esta demostracion.');
        form.reset();
      });
    }
  });
}

function completePurchase() {
  const cart = readData(STORAGE.cart);
  if (!cart.length) {
    alert('Tu carrito esta vacio. Agrega productos antes de pagar.');
    window.location.href = 'carrito.html';
    return;
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    code: `TL-${Date.now().toString().slice(-6)}`,
    date: new Date().toLocaleDateString('es-PE'),
    total,
    status: 'Pago registrado (demostracion)',
    items: cart
  };
  const orders = readData(STORAGE.orders);
  orders.unshift(order);
  saveData(STORAGE.orders, orders);
  saveData(STORAGE.lastOrder, order);
  saveData(STORAGE.cart, []);
  window.location.href = 'compra-realizada.html';
}

// Ordenar productos por precio desde el selector de cada categoria.
function setupFilters() {
  const sortSelect = document.querySelector('#orden');
  const grid = document.querySelector('.layout-shop .product-grid');
  if (!sortSelect || !grid) return;
  sortSelect.addEventListener('change', () => {
    const cards = [...grid.querySelectorAll('.product-card')];
    const mode = sortSelect.value.toLowerCase();
    cards.sort((a, b) => {
      const priceA = Number((a.querySelector('.price')?.textContent || '').replace(/[^0-9.]/g, ''));
      const priceB = Number((b.querySelector('.price')?.textContent || '').replace(/[^0-9.]/g, ''));
      if (mode.includes('menor')) return priceA - priceB;
      if (mode.includes('mayor')) return priceB - priceA;
      return 0;
    });
    cards.forEach((card) => grid.appendChild(card));
  });
}

// Enlaces informativos: llevan a la seccion de contacto en lugar de quedarse en '#'.
function setupFooterLinks() {
  document.querySelectorAll('a[href="#"]').forEach((link) => {
    const label = link.textContent.trim().toLowerCase();
    if (label.includes('olvidaste')) {
      link.href = 'contacto.html';
      link.addEventListener('click', () => alert('Para recuperar el acceso, comunicate con nosotros desde Contacto.'));
    } else if (label) {
      link.href = 'contacto.html';
      link.title = 'Consultar esta informacion en Contacto';
    }
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}


function renderTrackingOrder() {
  const panel = document.querySelector('[data-tracking-order]');
  if (!panel) return;

  const order = readData(STORAGE.lastOrder, null);
  if (!order) {
    panel.innerHTML = '<p class="muted">Todavía no hay un pedido reciente para consultar. Cuando completes una compra de demostración, aparecerá aquí.</p>';
    return;
  }

  const status = String(order.status || 'Pedido registrado');
  const normalizedStatus = status.toLowerCase();
  const canCancel = !['cancelado', 'entregado', 'completado'].some((term) => normalizedStatus.includes(term));
  const items = Array.isArray(order.items)
    ? order.items.map((item) => `${escapeHTML(item.name || 'Producto')} × ${Number(item.quantity) || 1}`).join(', ')
    : 'Detalle no disponible';

  panel.innerHTML = `
    <div class="tracking-order-top">
      <div>
        <span class="order-label">RESUMEN DE TU COMPRA</span>
        <h2>Pedido ${escapeHTML(order.code || 'Sin código')}</h2>
      </div>
      <span class="order-status ${canCancel ? 'is-active' : 'is-muted'}">${escapeHTML(status)}</span>
    </div>
    <p class="order-meta">Fecha: ${escapeHTML(order.date || 'No disponible')} · Total: <strong>${money(order.total || 0)}</strong></p>
    <p class="order-items">${items}</p>
    ${canCancel ? `<button class="btn btn-light order-cancel-button" type="button" data-cancel-tracking-order="${escapeHTML(order.code || '')}">CANCELAR PEDIDO</button>` : ''}`;

  const cancelButton = panel.querySelector('[data-cancel-tracking-order]');
  if (cancelButton) cancelButton.addEventListener('click', () => cancelOrder(cancelButton.dataset.cancelTrackingOrder));
}

function renderLastOrder() {
  const panel = document.querySelector('[data-last-order]');
  if (!panel) return;
  const order = readData(STORAGE.lastOrder, null);
  if (!order) {
    panel.innerHTML = '<p class="muted">Esta es una pantalla de confirmacion de demostracion. Todavia no hay un pedido reciente.</p>';
    return;
  }
  panel.innerHTML = `<div class="notice"><strong>Pedido ${escapeHTML(order.code)}</strong><br>Fecha: ${escapeHTML(order.date)}<br>Total: ${money(order.total)}<br>Estado: ${escapeHTML(order.status)}</div>`;
}


// Encuesta de testeo: descarga las respuestas en un archivo de texto.
function setupUserTestForm() {
  const form = document.querySelector('#user-test-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const answers = [
      'TESTEO DE USUARIOS - TODO LICORES',
      `Fecha: ${new Date().toLocaleString('es-PE')}`,
      '',
      `1. Diseño visual: ${data.get('visual')}`,
      '',
      `2. Lo que más gustó: ${data.get('liked')}`,
      '',
      `3. Dificultades: ${data.get('difficulty') || 'No indicó.'}`,
      '',
      `4. Mejoras sugeridas: ${data.get('improvement') || 'No indicó.'}`,
      '',
      `5. Calificación: ${data.get('rating')}`
    ].join('\\n');

    const file = new Blob([answers], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `feedback-todo-licores-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    const success = document.querySelector('#test-success');
    if (success) success.classList.remove('hidden');
  });
}


// Buscador general: permite encontrar productos de todas las categorias.
const SEARCH_PRODUCTS = [
  {name:'Selección clásica',category:'Licores',price:'59.90',page:'licores.html'},
  {name:'Pack de celebración',category:'Licores',price:'89.90',page:'licores.html'},
  {name:'Opción premium',category:'Licores',price:'119.90',page:'licores.html'},
  {name:'Presentación especial',category:'Licores',price:'74.90',page:'licores.html'},
  {name:'Favorito de la tienda',category:'Licores',price:'49.90',page:'licores.html'},
  {name:'Edición especial',category:'Licores',price:'99.90',page:'licores.html'},
  {name:'Papas nativas',category:'Snacks',price:'12.00',page:'snacks.html'},
  {name:'Frutos secos',category:'Snacks',price:'15.00',page:'snacks.html'},
  {name:'Mix para compartir',category:'Snacks',price:'18.00',page:'snacks.html'},
  {name:'Snack salado',category:'Snacks',price:'9.90',page:'snacks.html'},
  {name:'Combo de snacks',category:'Snacks',price:'22.00',page:'snacks.html'},
  {name:'Dulces variados',category:'Snacks',price:'14.00',page:'snacks.html'},
  {name:'Mazo de preguntas',category:'Juegos',price:'25.00',page:'juegos.html'},
  {name:'Reto de amigos',category:'Juegos',price:'29.90',page:'juegos.html'},
  {name:'Cartas de conversación',category:'Juegos',price:'19.90',page:'juegos.html'},
  {name:'Juego de desafíos',category:'Juegos',price:'32.00',page:'juegos.html'},
  {name:'Trivia para grupos',category:'Juegos',price:'24.00',page:'juegos.html'},
  {name:'Juego sorpresa',category:'Juegos',price:'21.00',page:'juegos.html'},
  {name:'Pack Risas y Copas',category:'Packs',price:'50.00',page:'packs.html'},
  {name:'Pack para compartir',category:'Packs',price:'67.00',page:'packs.html'},
  {name:'Pack de celebración',category:'Packs',price:'79.90',page:'packs.html'},
  {name:'Pack de snacks',category:'Packs',price:'39.90',page:'packs.html'},
  {name:'Pack reunión',category:'Packs',price:'89.00',page:'packs.html'},
  {name:'Pack especial',category:'Packs',price:'99.90',page:'packs.html'}
];

function setupProductSearch() {
  const results = document.querySelector('#search-results');
  if (!results) return;
  const params = new URLSearchParams(window.location.search);
  const query = (params.get('q') || '').trim();
  const input = document.querySelector('#search-page-input');
  const summary = document.querySelector('#search-summary');
  const noResults = document.querySelector('#no-results');
  if (input) input.value = query;
  if (!query) {
    summary.textContent = 'Escribe el nombre de una bebida, snack, juego o pack.';
    results.innerHTML = '<p class="muted">Puedes buscar por nombre o categoría, por ejemplo: licores, papas o packs.</p>';
    return;
  }
  const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const term = normalize(query);
  const matches = SEARCH_PRODUCTS.filter((product) => normalize(`${product.name} ${product.category}`).includes(term));
  summary.textContent = `${matches.length} resultado${matches.length === 1 ? '' : 's'} para “${query}”.`;
  results.innerHTML = matches.map((product) => `
    <article class="product-card">
      <div class="product-placeholder">${escapeHTML(product.category.charAt(0))}</div>
      <div class="product-info">
        <small>${escapeHTML(product.category)}</small>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="muted">Producto disponible en nuestra tienda.</p>
        <p class="price">S/ ${product.price}</p>
        <button class="btn btn-primary" type="button" data-add="${escapeHTML(product.name)}" data-price="${product.price}">AÑADIR AL CARRITO</button>
        <a class="btn btn-light" href="${product.page}">VER CATEGORÍA</a>
      </div>
    </article>`).join('');
  if (noResults) noResults.classList.toggle('hidden', matches.length > 0);
  results.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => addToCart(button.dataset.add, button.dataset.price));
  });
  results.querySelectorAll('.product-card').forEach(addFavoriteControl);
  setupProductDetails();
}
