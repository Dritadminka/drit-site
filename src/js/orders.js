(function () {
  const list = document.getElementById('ordersList');
  if (!list) return;

  const count = document.getElementById('ordersCount');
  const empty = document.getElementById('ordersEmpty');
  const errorBox = document.getElementById('ordersError');
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
  const money = (value) => `${Number(value || 0).toLocaleString('uk-UA')} ₴`;
  const imageSrc = (value) => {
    const url = String(value || '');
    return /^(https?:)?\//i.test(url) ? url : `/${url}`;
  };

  function render(orders) {
    list.innerHTML = orders.map((order) => {
      const products = (order.products || []).map((product) => `
        <div class="orders-product">
          ${product.image_url ? `<img class="orders-product__image" src="${esc(imageSrc(product.image_url))}" alt="" loading="lazy">` : '<span class="orders-product__image" aria-hidden="true"></span>'}
          <div><p class="orders-product__name">${esc(product.name)}</p><p class="orders-product__detail">${Number(product.quantity)} шт. × ${money(product.unit_price)} · артикул ${esc(product.article)}</p></div>
          <span class="orders-product__sum">${money(product.line_total)}</span>
        </div>`).join('');
      const date = order.created_at ? new Date(order.created_at).toLocaleString('uk-UA', { dateStyle: 'medium', timeStyle: 'short' }) : '';
      return `
        <article class="orders-card">
          <div class="orders-card__head"><div><h2 class="orders-card__number">Замовлення №${esc(order.order_number)}</h2><p class="orders-card__date">${esc(date)}</p></div><span class="orders-card__status">${esc(order.status)}</span></div>
          <div class="orders-card__products">${products || '<p>Склад замовлення не знайдено.</p>'}</div>
          <div class="orders-card__foot"><p class="orders-card__delivery">${esc(order.delivery_method)} · ${esc(order.delivery_address)}<br>Оплата: ${esc(order.payment_method)}</p><p class="orders-card__total">Разом: ${money(order.total_amount)}</p></div>
        </article>`;
    }).join('');
    count.textContent = `Усього замовлень: ${orders.length}`;
    empty.hidden = orders.length > 0;
  }

  async function loadOrders() {
    errorBox.hidden = true;
    count.textContent = 'Завантаження…';
    try {
      const token = await window.getDritFirebaseIdToken?.();
      if (!token) throw new Error('Увійдіть через Google, щоб переглянути свої замовлення. Натисніть на іконку профілю вгорі сторінки.');
      const response = await fetch('/api/orders/history/', { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || `Не вдалося завантажити замовлення (${response.status})`);
      render(Array.isArray(data?.items) ? data.items : []);
    } catch (error) {
      list.replaceChildren();
      empty.hidden = true;
      count.textContent = '';
      errorBox.textContent = error.message || 'Не вдалося завантажити замовлення.';
      errorBox.hidden = false;
    }
  }

  window.addEventListener('drit:auth-user-changed', loadOrders);
  void loadOrders();
})();
