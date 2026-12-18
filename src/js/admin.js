import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig, 'drit-admin');
const auth = getAuth(app);
auth.languageCode = 'uk';
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

const $ = (id) => document.getElementById(id);
const loginScreen = $('adminLogin');
const shell = $('adminShell');
const loginError = $('loginError');
const tableContent = $('tableContent');
const searchInput = $('tableSearch');
const productCategoryFilter = $('productCategoryFilter');
let currentView = 'orders';
let currentData = [];
let productCategories = [];
let editingProductId = null;
let orderFunnel = 'all';
let showingArchivedOrders = false;
let toastTimer;

const titles = {
  orders: ['Замовлення', 'Останні замовлення', 'Перегляд і зміна статусів замовлень'],
  clients: ['Клієнти', 'Клієнти магазину', 'Перегляд профілів і керування доступом'],
  products: ['Товари', 'Каталог товарів', 'Керування цінами та залишками на складі'],
};
const orderStatuses = ['Нове', 'Підтверджено', 'Виконується', 'Виконано', 'Скасовано'];

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const money = (value) => `${Number(value || 0).toLocaleString('uk-UA')} ₴`;
const date = (value) => value ? new Date(value).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' }) : '—';

function showToast(message, error = false) {
  const toast = $('toast');
  toast.textContent = message;
  toast.style.background = error ? '#a63e35' : '';
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

async function api(url, options = {}) {
  const user = auth.currentUser;
  if (!user) throw new Error('Увійдіть в адмін-панель');
  const token = await user.getIdToken();
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || `Помилка сервера: ${response.status}`);
  return data;
}

function showLogin(message = '') {
  shell.hidden = true;
  loginScreen.hidden = false;
  loginError.textContent = message;
}

function showAdmin(user) {
  loginScreen.hidden = true;
  shell.hidden = false;
  $('adminEmail').textContent = user.email || 'Google-акаунт';
}

async function startAdmin(user) {
  try {
    await api('/api/admin/overview/');
    showAdmin(user);
    await loadOverview();
    await loadView(currentView);
  } catch (error) {
    await signOut(auth);
    showLogin(error.message);
  }
}

onAuthStateChanged(auth, (user) => {
  if (user) startAdmin(user);
  else showLogin(loginError.textContent);
});

$('adminLoginButton').addEventListener('click', async () => {
  loginError.textContent = '';
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
      loginError.textContent = 'Не вдалося увійти через Google. Спробуйте ще раз.';
    }
  }
});
$('adminSignOut').addEventListener('click', () => signOut(auth));

async function loadOverview() {
  const overview = await api('/api/admin/overview/');
  $('statOrders').textContent = overview.orders;
  $('statNewOrders').textContent = overview.new_orders;
  $('statProducts').textContent = overview.products;
  $('statClients').textContent = overview.clients;
}

async function loadView(view) {
  const previousView = currentView;
  if (view === 'orders' && previousView !== 'orders') {
    orderFunnel = 'all';
    showingArchivedOrders = false;
  }
  currentView = view;
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('is-active', button.dataset.view === view));
  $('pageTitle').textContent = titles[view][0];
  $('tableTitle').textContent = titles[view][1];
  $('tableDescription').textContent = titles[view][2];
  $('newProductButton').hidden = view !== 'products';
  $('productCategoryFilterWrap').hidden = view !== 'products';
  searchInput.value = '';
  tableContent.innerHTML = '<div class="loading">Завантаження…</div>';
  try {
    const data = await api(view === 'orders'
      ? `/api/admin/orders/?archived=${showingArchivedOrders ? '1' : '0'}`
      : `/api/admin/${view}/`);
    if (view === 'products') {
      currentData = data.items || [];
      productCategories = data.categories || [];
      productCategoryFilter.innerHTML = '<option value="">Усі категорії</option>' + productCategories.map((category) => `<option value="${category.id}">${escapeHtml(category.name)}</option>`).join('');
    } else {
      currentData = data;
    }
    renderTable();
  } catch (error) {
    tableContent.innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
  }
}

function renderTable() {
  const query = searchInput.value.trim().toLocaleLowerCase('uk-UA');
  const selectedCategory = productCategoryFilter?.value || '';
  const rows = currentData.filter((item) =>
    JSON.stringify(item).toLocaleLowerCase('uk-UA').includes(query)
    && (!selectedCategory || String(item.category_id) === selectedCategory)
  );
  if (!rows.length && currentView !== 'orders') {
    tableContent.innerHTML = `<div class="empty-state">${query ? 'Нічого не знайдено' : 'У цьому розділі поки немає записів'}</div>`;
    return;
  }
  if (currentView === 'products') renderProducts(rows);
  if (currentView === 'clients') renderClients(rows);
  if (currentView === 'orders') renderOrders(rows);
}

function renderOrders(rows) {
                                                                           
                                                                       
  const funnelCounts = Object.fromEntries([['all', currentData.length], ...orderStatuses.map((status) => [status, currentData.filter((order) => order.status === status).length])]);
  const funnelButtons = showingArchivedOrders
    ? `<button class="funnel-button is-active" data-order-funnel="archive">Архів <span class="funnel-count">${rows.length}</span></button><button class="funnel-button" data-order-funnel="all">До замовлень</button>`
    : `<button class="funnel-button ${orderFunnel === 'all' ? 'is-active' : ''}" data-order-funnel="all">Усі <span class="funnel-count">${funnelCounts.all}</span></button>${orderStatuses.map((status) => `<button class="funnel-button ${orderFunnel === status ? 'is-active' : ''}" data-order-funnel="${escapeHtml(status)}">${escapeHtml(status)} <span class="funnel-count">${funnelCounts[status]}</span></button>`).join('')}<button class="funnel-button funnel-button--archive" data-order-funnel="archive">Архів</button>`;
  const selectedRows = showingArchivedOrders || orderFunnel === 'all' ? rows : rows.filter((order) => order.status === orderFunnel);
  const body = selectedRows.map((order) => {
    const options = orderStatuses.map((status) => `<option value="${escapeHtml(status)}"${order.status === status ? ' selected' : ''}>${escapeHtml(status)}</option>`).join('');
    const goods = (order.items || []).map((item) => `<li>${escapeHtml(item.name)} × ${item.quantity} <span>(${money(item.line_total)})</span></li>`).join('');
    return `<tr>
      <td><strong class="primary-cell">${escapeHtml(order.order_number)}</strong><span class="secondary-cell">${date(order.created_at)}</span></td>
      <td><strong>${escapeHtml(order.recipient_name)}</strong><span class="secondary-cell">${escapeHtml(order.email)}</span><span class="secondary-cell">${escapeHtml(order.recipient_phone)}</span></td>
      <td><details class="order-details"><summary>${order.items?.length || 0} товар(и)</summary><ul>${goods || '<li>Склад замовлення відсутній</li>'}</ul></details><span class="secondary-cell">${escapeHtml(order.delivery_method)} · ${escapeHtml(order.delivery_address)}</span></td>
      <td class="money">${money(order.total_amount)}</td>
      <td><div class="stock-control"><select class="status-select" data-order-status="${order.id}" aria-label="Статус замовлення ${escapeHtml(order.order_number)}">${options}</select>${showingArchivedOrders ? `<button class="small-action" data-order-archive="${order.id}" data-restore="true" type="button">Повернути</button><button class="small-action is-danger" data-order-delete="${order.id}" type="button">Видалити назавжди</button>` : `<button class="small-action is-danger" data-order-archive="${order.id}" data-restore="false" type="button">До архіву</button>`}</div></td>
    </tr>`;
  }).join('');
  const canArchiveList = !showingArchivedOrders && orderFunnel !== 'all' && funnelCounts[orderFunnel] > 0;
  const archiveAction = showingArchivedOrders && currentData.length
    ? `<div class="order-actions"><button class="archive-list-button" id="clearArchive" type="button">Видалити весь архів назавжди (${currentData.length})</button></div>`
    : canArchiveList
      ? `<div class="order-actions"><button class="archive-list-button" id="archiveOrderList" type="button">Очистити воронку «${escapeHtml(orderFunnel)}» — до архіву (${funnelCounts[orderFunnel]})</button></div>`
      : '';
  tableContent.innerHTML = `<div class="order-funnels">${funnelButtons}</div>${archiveAction}${selectedRows.length ? `<table class="admin-table"><thead><tr><th>ЗАМОВЛЕННЯ</th><th>КЛІЄНТ</th><th>ТОВАРИ / ДОСТАВКА</th><th>СУМА</th><th>СТАТУС / ДІЯ</th></tr></thead><tbody>${body}</tbody></table>` : '<div class="empty-state">У цій воронці поки немає замовлень</div>'}`;
  tableContent.querySelectorAll('[data-order-funnel]').forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.orderFunnel === 'archive') {
      showingArchivedOrders = true;
      orderFunnel = 'all';
    } else {
      showingArchivedOrders = false;
      orderFunnel = button.dataset.orderFunnel;
    }
    loadView('orders');
  }));
  tableContent.querySelectorAll('[data-order-status]').forEach((select) => select.addEventListener('change', async () => {
    const id = select.dataset.orderStatus;
    try {
      await api(`/api/admin/orders/${id}/status/`, { method: 'PATCH', body: JSON.stringify({ status: select.value }) });
      showToast('Статус замовлення збережено');
      await loadOverview();
      await loadView('orders');
    } catch (error) { showToast(error.message, true); await loadView('orders'); }
  }));
  tableContent.querySelectorAll('[data-order-archive]').forEach((button) => button.addEventListener('click', async () => {
    const restore = button.dataset.restore === 'true';
    if (!restore && !window.confirm('Перемістити замовлення до архіву? Воно залишиться в базі й його можна буде повернути.')) return;
    try {
      const endpoint = restore ? 'restore' : 'archive';
      await api(`/api/admin/orders/${button.dataset.orderArchive}/${endpoint}/`, { method: 'POST' });
      showToast(restore ? 'Замовлення повернуто з архіву' : 'Замовлення переміщено до архіву');
      await loadOverview();
      await loadView('orders');
    } catch (error) { showToast(error.message, true); }
  }));
  tableContent.querySelectorAll('[data-order-delete]').forEach((button) => button.addEventListener('click', async () => {
    const order = currentData.find((item) => Number(item.id) === Number(button.dataset.orderDelete));
    if (!order || !window.confirm(`Назавжди видалити замовлення ${order.order_number} разом із його товарами? Відновити його буде неможливо.`)) return;
    button.disabled = true;
    try {
      await api(`/api/admin/orders/${button.dataset.orderDelete}/delete/`, { method: 'DELETE' });
      showToast('Замовлення остаточно видалено');
      await loadOverview();
      await loadView('orders');
    } catch (error) {
      showToast(error.message, true);
      button.disabled = false;
    }
  }));
  const archiveListButton = $('archiveOrderList');
  if (archiveListButton) archiveListButton.addEventListener('click', async () => {
    if (!window.confirm(`Прибрати всі замовлення зі статусом «${orderFunnel}» у архів? Їх можна буде повернути; записи не видаляються.`)) return;
    try {
      const result = await api('/api/admin/orders/archive-list/', { method: 'POST', body: JSON.stringify({ status: orderFunnel }) });
      showToast(`До архіву переміщено: ${result.archived_count}`);
      await loadView('orders');
    } catch (error) { showToast(error.message, true); }
  });
  const clearArchiveButton = $('clearArchive');
  if (clearArchiveButton) clearArchiveButton.addEventListener('click', async () => {
    if (!window.confirm(`Назавжди видалити всі ${currentData.length} замовлень з архіву разом із їхнім складом? Відновити їх буде неможливо.`)) return;
    clearArchiveButton.disabled = true;
    try {
      const result = await api('/api/admin/orders/archive/clear/', { method: 'DELETE' });
      showToast(`Архів очищено. Видалено замовлень: ${result.deleted_count}`);
      await loadOverview();
      await loadView('orders');
    } catch (error) {
      showToast(error.message, true);
      clearArchiveButton.disabled = false;
    }
  });
}

function renderClients(rows) {
  const body = rows.map((client) => `<tr>
    <td><strong>${escapeHtml(client.name)}</strong><span class="secondary-cell">ID ${client.id}</span></td>
    <td>${escapeHtml(client.email || '—')}</td>
    <td>${escapeHtml(client.phone || '—')}</td>
    <td>${date(client.created_at)}</td>
    <td><span class="badge ${client.is_blocked ? 'badge--red' : 'badge--green'}">${client.is_blocked ? 'Заблокований' : 'Активний'}</span></td>
    <td><button class="small-action ${client.is_blocked ? '' : 'is-danger'}" data-client-block="${client.id}" data-next="${!client.is_blocked}">${client.is_blocked ? 'Розблокувати' : 'Заблокувати'}</button></td>
  </tr>`).join('');
  tableContent.innerHTML = `<table class="admin-table"><thead><tr><th>КЛІЄНТ</th><th>ПОШТА</th><th>ТЕЛЕФОН</th><th>РЕЄСТРАЦІЯ</th><th>СТАН</th><th>ДІЯ</th></tr></thead><tbody>${body}</tbody></table>`;
  tableContent.querySelectorAll('[data-client-block]').forEach((button) => button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      await api(`/api/admin/clients/${button.dataset.clientBlock}/block/`, { method: 'PATCH', body: JSON.stringify({ is_blocked: button.dataset.next === 'true' }) });
      showToast('Стан клієнта оновлено');
      await loadView('clients');
      await loadOverview();
    } catch (error) { showToast(error.message, true); button.disabled = false; }
  }));
}

function imageSrc(value) {
  const path = String(value || '');
  if (!path) return '';
  return path.startsWith('http') || path.startsWith('/') ? path : `/${path}`;
}

function renderProducts(rows) {
  const body = rows.map((product) => {
    const hasDatabaseCatalog = productCategories.some((category) => category.slug === product.category_slug);
    const available = product.is_active && Number(product.stock_quantity) > 0;
    const state = !product.is_active ? 'Прихований' : !available ? 'Не показується: залишок 0' : hasDatabaseCatalog ? 'На сайті' : 'Сторінки категорії ще немає';
    return `<tr>
    <td>${product.image_url ? `<img class="product-thumb" src="${escapeHtml(imageSrc(product.image_url))}" alt="">` : '<span class="product-thumb product-thumb--empty">—</span>'}</td>
    <td><strong class="primary-cell">${escapeHtml(product.name)}</strong><span class="secondary-cell">${escapeHtml(product.brand)} · ${escapeHtml(product.article)}</span></td>
    <td>${escapeHtml(product.category)}</td>
    <td class="money">${money(product.price)}</td>
    <td><div class="stock-control"><input class="stock-input" type="number" min="0" max="1000000" value="${product.stock_quantity}" data-stock="${product.id}" aria-label="Залишок: ${escapeHtml(product.name)}"><button class="small-action" data-save-stock="${product.id}" type="button">Зберегти</button></div></td>
    <td><span class="badge ${available && hasDatabaseCatalog ? 'badge--green' : 'badge--red'}">${state}</span></td>
    <td><div class="product-actions"><button class="small-action" data-edit-product="${product.id}" type="button">Редагувати</button><button class="small-action is-danger" data-delete-product="${product.id}" type="button">Видалити</button></div></td>
  </tr>`;
  }).join('');
  tableContent.innerHTML = `<table class="admin-table"><thead><tr><th>ФОТО</th><th>ТОВАР</th><th>КАТЕГОРІЯ</th><th>ЦІНА</th><th>ЗАЛИШОК</th><th>СТАН</th><th>ДІЯ</th></tr></thead><tbody>${body}</tbody></table>`;
  tableContent.querySelectorAll('[data-edit-product]').forEach((button) => button.addEventListener('click', () => {
    const product = currentData.find((item) => Number(item.id) === Number(button.dataset.editProduct));
    if (product) openProductEditModal(product);
  }));
  tableContent.querySelectorAll('[data-save-stock]').forEach((button) => button.addEventListener('click', async () => {
    const id = button.dataset.saveStock;
    const input = tableContent.querySelector(`[data-stock="${id}"]`);
    const quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 1_000_000) {
      showToast('Вкажіть цілу кількість від 0 до 1 000 000', true);
      return;
    }
    button.disabled = true;
    try {
      await api(`/api/admin/products/${id}/`, { method: 'PATCH', body: JSON.stringify({ stock_quantity: quantity }) });
      showToast('Залишок товару збережено');
      await loadView('products');
      await loadOverview();
    } catch (error) { showToast(error.message, true); button.disabled = false; }
  }));
  tableContent.querySelectorAll('[data-delete-product]').forEach((button) => button.addEventListener('click', async () => {
    const product = currentData.find((item) => Number(item.id) === Number(button.dataset.deleteProduct));
    if (!product || !window.confirm(`Видалити товар «${product.name}» остаточно? Він зникне з каталогу й кошиків. У минулих замовленнях збережуться назва та ціна.`)) return;
    button.disabled = true;
    try {
      await api(`/api/admin/products/${button.dataset.deleteProduct}/`, { method: 'DELETE' });
      showToast('Товар видалено');
      await loadOverview();
      await loadView('products');
    } catch (error) { showToast(error.message, true); button.disabled = false; }
  }));
}

function openProductModal() {
  editingProductId = null;
  const form = $('productForm');
  form.reset();
  $('productFormError').textContent = '';
  $('productCategory').innerHTML = '<option value="">Оберіть категорію</option>' + productCategories.map((category) => `<option value="${category.id}">${escapeHtml(category.name)}</option>`).join('');
  $('productModalTitle').textContent = 'Новий товар';
  $('saveProductButton').textContent = 'Створити товар';
  $('productImageInput').required = true;
  $('productImageHelp').textContent = 'Додайте фото: JPG, PNG або WebP, до 8 МБ';
  $('productModal').hidden = false;
}

function openProductEditModal(product) {
  editingProductId = Number(product.id);
  const form = $('productForm');
  form.reset();
  $('productFormError').textContent = '';
  $('productCategory').innerHTML = '<option value="">Оберіть категорію</option>' + productCategories.map((category) => `<option value="${category.id}">${escapeHtml(category.name)}</option>`).join('');
  form.elements.name.value = product.name || '';
  form.elements.brand.value = product.brand || '';
  form.elements.model.value = product.model || '';
  form.elements.article.value = product.article || '';
  form.elements.category_id.value = String(product.category_id || '');
  form.elements.price.value = product.price || '';
  form.elements.old_price.value = product.old_price || '';
  form.elements.stock_quantity.value = String(product.stock_quantity ?? 0);
  form.elements.description.value = product.description || '';
  $('productModalTitle').textContent = 'Редагувати товар';
  $('saveProductButton').textContent = 'Зберегти зміни';
  $('productImageInput').required = false;
  $('productImageHelp').textContent = product.image_url
    ? 'Залиште порожнім, щоб не змінювати фото. Нове фото: JPG, PNG або WebP, до 8 МБ.'
    : 'За бажанням додайте фото: JPG, PNG або WebP, до 8 МБ.';
  $('productModal').hidden = false;
}

function closeProductModal() {
  $('productModal').hidden = true;
  editingProductId = null;
}

$('newProductButton').addEventListener('click', openProductModal);
document.querySelectorAll('[data-close-product]').forEach((button) => button.addEventListener('click', closeProductModal));
$('productForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = $('saveProductButton');
  const errorNode = $('productFormError');
  errorNode.textContent = '';
  button.disabled = true;
  const stockQuantity = Number(form.elements.stock_quantity.value);
  try {
    const isEditing = editingProductId !== null;
    const endpoint = isEditing ? `/api/admin/products/${editingProductId}/` : '/api/admin/products/';
    await api(endpoint, { method: 'POST', body: new FormData(form) });
    closeProductModal();
    form.reset();
    showToast(isEditing
      ? (stockQuantity > 0 ? 'Зміни збережено. Товар показується в каталозі.' : 'Зміни збережено. Через нульовий залишок товар прихований у каталозі.')
      : (stockQuantity > 0 ? 'Товар створено. Він з’явиться на сторінці своєї категорії.' : 'Товар створено без залишку, тому він прихований у каталозі.'));
    await loadOverview();
    await loadView('products');
  } catch (error) {
    errorNode.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

document.querySelectorAll('.nav-item').forEach((button) => button.addEventListener('click', () => loadView(button.dataset.view)));
searchInput.addEventListener('input', renderTable);
productCategoryFilter?.addEventListener('change', renderTable);
$('refreshButton').addEventListener('click', async () => {
  await loadOverview();
  await loadView(currentView);
});
