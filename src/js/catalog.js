import CATEGORIES from '@data/categories.json';

const catalog = document.getElementById('catalog');
if (catalog) {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  catalog.innerHTML = CATEGORIES.map((c) =>
    `<li><a href="${esc(c.href)}" class="cat-card"><span class="cat-card__title">${esc(c.title).replace(/\n/g, '<br>')}</span><img src="${esc(c.img)}" alt=""></a></li>`
  ).join('\n        ');
}
