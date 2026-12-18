import { animateHeight } from './anim.js';

(function () {
                           
  const tagsMore = document.getElementById('tagsMore');
  if (tagsMore) {
    tagsMore.addEventListener('click', () => {
      const open = tagsMore.dataset.open !== '1';
      animateHeight(document.getElementById('tags'), () => {
        tagsMore.dataset.open = open ? '1' : '0';
        tagsMore.textContent = open ? 'Сховати' : 'Показати всі';
        document.querySelectorAll('.tags__extra').forEach((li) => { li.hidden = !open; });
      });
    });
  }

           
  document.querySelectorAll('.review__more').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.parentElement.querySelector('.review__text');
      animateHeight(text, () => {
        const open = text.classList.toggle('is-clamped') === false;
        btn.textContent = open ? 'Згорнути' : 'Читати повністю';
      });
    });
  });

                                       
  const seo = document.getElementById('seo');
  const seoMore = document.getElementById('seoMore');
  if (seo && seoMore) {
    seoMore.addEventListener('click', () => {
      animateHeight(document.getElementById('seoBody'), () => {
        const open = seo.classList.toggle('is-open');
        seoMore.setAttribute('aria-expanded', String(open));
        seoMore.firstChild.textContent = open ? 'Згорнути ' : 'Читати повністю ';
      });
    });
  }

                     
  const news = document.getElementById('newsForm');
  if (news) news.addEventListener('submit', (e) => e.preventDefault());
})();
