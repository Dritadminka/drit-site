import { initializeApp } from 'firebase/app';
import {
  getAuth, GoogleAuthProvider, RecaptchaVerifier,
  signInWithPhoneNumber, signInWithPopup, signOut, updateProfile, onAuthStateChanged
} from 'firebase/auth';
import { firebaseConfig } from './firebase-config.js';

(function () {
  const STORAGE_KEY = 'drit_user';
  const profileBtn = document.getElementById('profileBtn');
  if (!profileBtn) return;

  const getUser = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (e) { return null; } };
  const setUser = (u) => { try { u ? localStorage.setItem(STORAGE_KEY, JSON.stringify(u)) : localStorage.removeItem(STORAGE_KEY); } catch {} };
                                                                                                                                         
  const extraKey = (u) => 'drit_extra_' + ((u && (u.email || u.phone)) || '');
  const getExtra = (u) => { try { return JSON.parse(localStorage.getItem(extraKey(u))) || {}; } catch (e) { return {}; } };
  const setExtra = (u, extra) => { try { localStorage.setItem(extraKey(u), JSON.stringify(extra)); } catch {} };
  const nationalDigits = (v) => {
    let d = String(v || '').replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(3); else if (d.startsWith('0')) d = d.slice(1);
    return d.slice(0, 9);
  };
  const fmtNational = (d) => [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);

  const cfg = firebaseConfig;
  const fbConfigured = !!cfg.apiKey && !/^YOUR_/.test(cfg.apiKey) && !/^YOUR_/.test(cfg.projectId || '');
  let fbCache = null;
  function loadFirebase() {
    if (!fbCache) {
      const auth = getAuth(initializeApp(cfg));
      auth.languageCode = 'uk';
      fbCache = { auth, provider: new GoogleAuthProvider() };
    }
    return Promise.resolve(fbCache);
  }

  let currentUser = getUser();
  function fromFirebase(u) {
    if (!u) return null;
    const google = u.providerData.some((p) => p.providerId === 'google.com');
    const base = { provider: google ? 'google' : 'phone', name: u.displayName || '', email: u.email || '', phone: u.phoneNumber || '', photo: u.photoURL || '' };
    const extra = getExtra(base);
    return { ...base, phone: base.phone || extra.phone || '', address: extra.address || '' };
  }

  const modal = document.createElement('div');
  modal.className = 'auth';
  modal.hidden = true;
  modal.innerHTML = `
    <div class="auth__overlay" data-close></div>
    <div class="auth__box" role="dialog" aria-modal="true" aria-labelledby="authTitle">
      <button class="auth__close" type="button" aria-label="Закрити" data-close>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 2l14 14M16 2 2 16"/></svg>
      </button>

      <div class="auth__step" data-step="phone">
        <h2 class="auth__title" id="authTitle">Вхід або реєстрація</h2>
        <p class="auth__text">Введіть номер телефону — ми надішлемо код підтвердження</p>
        <form id="authPhoneForm" novalidate>
          <label class="auth__label" for="authPhone">Номер телефону</label>
          <div class="auth__field" id="authPhoneField">
            <span class="auth__prefix">+380</span>
            <input class="auth__input" id="authPhone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="__ ___ __ __" maxlength="12">
          </div>
          <p class="auth__error" id="authPhoneError" role="alert"></p>
          <button class="auth__btn auth__btn--primary" type="submit" id="authPhoneSubmit">Продовжити</button>
        </form>
        <div class="auth__or">або</div>
        <button class="auth__btn auth__btn--google" type="button" id="authGoogle">
          <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.5 5.8c4.4-4.1 6.8-10.1 6.8-17.2z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
          Увійти через Google
        </button>
        <p class="auth__error" id="authGoogleError" role="alert"></p>
      </div>

      <div class="auth__step" data-step="code" hidden>
        <h2 class="auth__title">Введіть код</h2>
        <p class="auth__text" id="authCodeText"></p>
        <form id="authCodeForm" novalidate>
          <div class="auth__field" id="authCodeField">
            <input class="auth__input auth__input--code" id="authCode" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="••••••" maxlength="6" aria-label="Код з SMS">
          </div>
          <p class="auth__error" id="authCodeError" role="alert"></p>
          <button class="auth__btn auth__btn--primary" type="submit" id="authCodeSubmit">Підтвердити</button>
        </form>
        <button class="auth__back" type="button" id="authResend" disabled>Надіслати код ще раз</button>
        <button class="auth__back" type="button" id="authBack">Змінити номер</button>
      </div>

      <p class="auth__policy">Продовжуючи, ви погоджуєтесь з умовами використання та політикою конфіденційності</p>
    </div>`;
  document.body.appendChild(modal);

  const settings = document.createElement('div');
  settings.className = 'auth';
  settings.hidden = true;
  settings.innerHTML = `
    <div class="auth__overlay" data-close></div>
    <div class="auth__box" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
      <button class="auth__close" type="button" aria-label="Закрити" data-close>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 2l14 14M16 2 2 16"/></svg>
      </button>
      <h2 class="auth__title" id="settingsTitle">Налаштування акаунту</h2>
      <div class="settings__who">
        <div class="settings__avatar" id="settingsAvatar"></div>
        <div class="settings__contact">
          <div class="settings__contact-main" id="settingsContact"></div>
          <div class="settings__contact-sub" id="settingsProvider"></div>
        </div>
      </div>
      <form id="settingsForm" novalidate>
        <label class="auth__label" for="settingsName">Ім’я</label>
        <div class="auth__field" id="settingsNameField">
          <input class="auth__input" id="settingsName" type="text" maxlength="40" autocomplete="name" placeholder="Як до вас звертатися" style="padding-left:1.8rem">
        </div>
        <label class="auth__label settings__lbl" for="settingsPhone">Номер телефону</label>
        <div class="auth__field" id="settingsPhoneField">
          <span class="auth__prefix">+380</span>
          <input class="auth__input" id="settingsPhone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="__ ___ __ __" maxlength="12">
        </div>
        <label class="auth__label settings__lbl" for="settingsAddress">Адреса <span class="auth__opt">необов’язково</span></label>
        <div class="auth__field" id="settingsAddressField">
          <input class="auth__input" id="settingsAddress" type="text" maxlength="120" autocomplete="street-address" placeholder="Місто, вулиця, будинок, квартира" style="padding-left:1.8rem">
        </div>
        <p class="auth__error" id="settingsMsg" role="alert"></p>
        <button class="auth__btn auth__btn--primary" type="submit" id="settingsSave">Зберегти</button>
      </form>
      <button class="auth__btn auth__btn--google" type="button" id="settingsOut" style="margin-top:2.4rem">Вийти з акаунту</button>
    </div>`;
  document.body.appendChild(settings);

  const recaptchaBox = document.createElement('div');
  recaptchaBox.id = 'authRecaptcha';
  document.body.appendChild(recaptchaBox);

  const phoneInput = $('authPhone'), phoneField = $('authPhoneField'), phoneError = $('authPhoneError'), phoneSubmit = $('authPhoneSubmit');
  const codeInput = $('authCode'), codeField = $('authCodeField'), codeError = $('authCodeError'), codeSubmit = $('authCodeSubmit');
  const googleBtn = $('authGoogle'), googleError = $('authGoogleError');
  const resendBtn = $('authResend');
  let phoneDigits = '';

  let lastFocus = null;
  function openDialog(el, focusEl) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.classList.add('auth-open');
    if (focusEl) focusEl.focus();
  }
  function closeDialog(el) {
    el.hidden = true;
    if (modal.hidden && settings.hidden) document.body.classList.remove('auth-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function showStep(name) {
    modal.querySelectorAll('.auth__step').forEach((s) => { s.hidden = s.dataset.step !== name; });
  }
  function openLogin() {
    googleError.textContent = ''; phoneError.textContent = ''; phoneField.classList.remove('is-error');
    showStep('phone');
    openDialog(modal, phoneInput);
  }

  let verifier = null, confirmation = null, cooldownTimer = null;
  const PHONE_ERRORS = {
    'auth/invalid-phone-number': 'Некоректний номер телефону.',
    'auth/missing-phone-number': 'Введіть номер телефону.',
    'auth/too-many-requests': 'Забагато спроб. Зачекайте кілька хвилин і спробуйте знову.',
    'auth/quota-exceeded': 'Ліміт SMS на сьогодні вичерпано. Спробуйте пізніше.',
    'auth/billing-not-enabled': 'Для реальних SMS потрібен тариф Blaze. Для тесту додайте номер у Firebase → Authentication → Sign-in method → Phone → Phone numbers for testing.',
    'auth/operation-not-allowed': 'Вхід за телефоном не увімкнено: Firebase → Authentication → Sign-in method → Phone.',
    'auth/captcha-check-failed': 'Перевірку reCAPTCHA не пройдено. Перезавантажте сторінку й спробуйте ще раз.',
    'auth/invalid-app-credential': 'Перевірку reCAPTCHA не пройдено. Перезавантажте сторінку й спробуйте ще раз.',
    'auth/unauthorized-domain': 'Цей домен не додано в Firebase → Authentication → Settings → Authorized domains.',
    'auth/network-request-failed': 'Немає з’єднання з мережею. Перевірте інтернет і спробуйте ще раз.'
  };
  const CODE_ERRORS = {
    'auth/invalid-verification-code': 'Невірний код. Перевірте SMS і спробуйте ще раз.',
    'auth/code-expired': 'Код застарів. Надішліть новий.',
    'auth/missing-verification-code': 'Введіть код з SMS.',
    'auth/network-request-failed': 'Немає з’єднання з мережею. Перевірте інтернет і спробуйте ще раз.'
  };

  function resetVerifier() {
    try { if (verifier) verifier.clear(); } catch {}
    verifier = null;
    recaptchaBox.innerHTML = '';
  }
  async function sendCode() {
    const fb = await loadFirebase();
    if (!verifier) verifier = new RecaptchaVerifier(fb.auth, recaptchaBox, { size: 'invisible' });
    confirmation = await signInWithPhoneNumber(fb.auth, '+380' + phoneDigits, verifier);
  }
  function startCooldown(sec) {
    clearInterval(cooldownTimer);
    let left = sec;
    resendBtn.disabled = true;
    const tick = () => {
      if (left <= 0) { clearInterval(cooldownTimer); resendBtn.disabled = false; resendBtn.textContent = 'Надіслати код ще раз'; return; }
      resendBtn.textContent = `Надіслати код ще раз (${left} с)`; left--;
    };
    tick(); cooldownTimer = setInterval(tick, 1000);
  }

  phoneInput.addEventListener('input', () => {
    let d = phoneInput.value.replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(3);
    else if (d.startsWith('0')) d = d.slice(1);
    d = d.slice(0, 9);
    phoneInput.value = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
    phoneField.classList.remove('is-error'); phoneError.textContent = '';
  });

  $('authPhoneForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = phoneInput.value.replace(/\D/g, '');
    if (d.length !== 9) {
      phoneField.classList.add('is-error');
      phoneError.textContent = 'Введіть повний номер: 9 цифр після +380';
      return;
    }
    if (!fbConfigured) { phoneError.textContent = 'Firebase не налаштовано: заповніть js/firebase-config.js'; return; }
    phoneDigits = d;
    phoneSubmit.disabled = true; phoneSubmit.textContent = 'Надсилаємо…';
    try {
      await sendCode();
      $('authCodeText').textContent = `Код надіслано на +380 ${phoneInput.value}`;
      codeInput.value = ''; codeError.textContent = ''; codeField.classList.remove('is-error');
      showStep('code'); startCooldown(30); codeInput.focus();
    } catch (err) {
      console.error('Phone auth error:', err && err.code, err && err.message);
      resetVerifier();
      phoneField.classList.add('is-error');
      phoneError.textContent = PHONE_ERRORS[err && err.code] || 'Не вдалося надіслати код. Спробуйте ще раз.';
    } finally { phoneSubmit.disabled = false; phoneSubmit.textContent = 'Продовжити'; }
  });

  codeInput.addEventListener('input', () => {
    codeInput.value = codeInput.value.replace(/\D/g, '').slice(0, 6);
    codeField.classList.remove('is-error'); codeError.textContent = '';
  });

  $('authCodeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (codeInput.value.length !== 6) {
      codeField.classList.add('is-error');
      codeError.textContent = 'Введіть 6 цифр з SMS';
      return;
    }
    if (!confirmation) { codeError.textContent = 'Спочатку надішліть код.'; return; }
    codeSubmit.disabled = true;
    try {
      await confirmation.confirm(codeInput.value);
      clearInterval(cooldownTimer);
      closeDialog(modal);
    } catch (err) {
      codeField.classList.add('is-error');
      codeError.textContent = CODE_ERRORS[err && err.code] || 'Не вдалося підтвердити код. Спробуйте ще раз.';
    } finally { codeSubmit.disabled = false; }
  });

  resendBtn.addEventListener('click', async () => {
    codeError.textContent = '';
    resendBtn.disabled = true;
    try { resetVerifier(); await sendCode(); startCooldown(30); }
    catch (err) { resetVerifier(); resendBtn.disabled = false; codeError.textContent = PHONE_ERRORS[err && err.code] || 'Не вдалося надіслати код. Спробуйте ще раз.'; }
  });
  $('authBack').addEventListener('click', () => { clearInterval(cooldownTimer); showStep('phone'); phoneInput.focus(); });

  const GOOGLE_ERRORS = {
    'auth/popup-blocked': 'Браузер заблокував спливаюче вікно. Дозвольте його й спробуйте ще раз.',
    'auth/unauthorized-domain': 'Цей домен не додано в Firebase → Authentication → Settings → Authorized domains.',
    'auth/operation-not-allowed': 'Вхід через Google не увімкнено в Firebase → Authentication → Sign-in method.',
    'auth/network-request-failed': 'Немає з’єднання з мережею. Перевірте інтернет і спробуйте ще раз.',
    'auth/operation-not-supported-in-this-environment': 'Відкрийте сайт через http://localhost або https, а не як файл.'
  };
  googleBtn.addEventListener('click', async () => {
    googleError.textContent = '';
    if (!fbConfigured) { googleError.textContent = 'Firebase не налаштовано: заповніть js/firebase-config.js'; return; }
    googleBtn.disabled = true;
    try {
      const fb = await loadFirebase();
      const result = await signInWithPopup(fb.auth, fb.provider);
      const idToken = await result.user.getIdToken();
      const response = await fetch('/api/auth/google/', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Помилка Django API: ${response.status}`);
      }
      closeDialog(modal);
    } catch (err) {
      const code = err && err.code;
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        googleError.textContent = GOOGLE_ERRORS[code] || err.message || 'Не вдалося увійти через Google. Спробуйте ще раз.';
      }
    } finally { googleBtn.disabled = false; }
  });

  const menu = document.createElement('div');
  menu.className = 'user-menu';
  menu.hidden = true;
  document.body.appendChild(menu);

                                                                                   
  const MENU_CLOSE_MS = 550;                                                              
  const menuReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let menuCloseTimer = null;
  const menuIsOpen = () => menu.classList.contains('is-open');
  function openMenu() {
    clearTimeout(menuCloseTimer);
    positionMenu();
    menu.hidden = false;
    void menu.offsetHeight;                                                       
    menu.classList.add('is-open');
  }
  function hideMenuNow() {
    clearTimeout(menuCloseTimer);
    menu.classList.remove('is-open');
    menu.hidden = true;
  }
  function closeMenu() {
    if (!menuIsOpen()) return;
    menu.classList.remove('is-open');
    clearTimeout(menuCloseTimer);
    if (menuReduceMotion.matches) menu.hidden = true;
    else menuCloseTimer = setTimeout(() => { menu.hidden = true; }, MENU_CLOSE_MS);
  }
  const avatar = document.createElement('img');
  avatar.className = 'icon-btn__avatar';
  avatar.alt = ''; avatar.referrerPolicy = 'no-referrer'; avatar.hidden = true;
  profileBtn.appendChild(avatar);
  const profileIconSvg = profileBtn.querySelector('svg');

  const contactOf = (u) => u.email || u.phone || '';

  const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const CABINET_ITEMS = [
    { id: 'orders',    label: 'Мої замовлення',                    icon: ico('<path d="M2 3h3l2.2 11h11.3L21 6H6"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17.5" cy="19.5" r="1.5"/>') },
    { id: 'wishlist',  label: 'Обрані товари / Очікувані товари',  icon: ico('<path d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9 2.2C21 15 12 20.5 12 20.5Z"/>') },
    { id: 'bonuses',   label: 'Історія бонусів',                   icon: ico('<circle cx="12" cy="12" r="9"/><path d="M15.5 9.2a4.5 4.5 0 1 0 0 5.6M12 6v12"/>') },
    { id: 'notifications', label: 'Повідомлення', icon: ico('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>') },
    { id: 'profile',   label: 'Персональні дані',                  icon: ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>') },
    { id: 'viewed',    label: 'Переглянуті товари',                icon: ico('<path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="3"/>') },
    { id: 'reviews',   label: 'Відгуки та питання',                icon: ico('<path d="M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17H10l-5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4Z"/>') }
  ];
  const SIGN_OUT_ICON = ico('<path d="M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M16 7l5 5-5 5M21 12H9"/>');

                                                             
  const CABINET_LINKS = { orders: 'orders.html', wishlist: 'wishlist.html', bonuses: '#', notifications: '#', viewed: '#', reviews: '#' };

  function cabinetHtml() {
    const rows = CABINET_ITEMS.map((it) =>
      `<li><a class="cabinet__item" href="${esc(CABINET_LINKS[it.id] || '#')}" data-cabinet="${it.id}">
         <span class="cabinet__icon">${it.icon}</span><span class="cabinet__label">${esc(it.label)}</span>
       </a></li>`).join('');
    return `<ul class="cabinet" aria-label="Кабінет">${rows}</ul>
      <div class="cabinet__sep"></div>
      <button type="button" class="cabinet__item cabinet__item--out" id="menuSignOut">
        <span class="cabinet__icon">${SIGN_OUT_ICON}</span><span class="cabinet__label">Вийти</span>
      </button>`;
  }


  function renderUser() {
    const u = currentUser;
    if (u && u.photo) { avatar.src = u.photo; avatar.hidden = false; profileIconSvg.style.display = 'none'; }
    else { avatar.hidden = true; profileIconSvg.style.display = ''; }
    profileBtn.classList.toggle('is-authed', !!u);
    profileBtn.setAttribute('aria-label', u ? 'Профіль: ' + (u.name || contactOf(u)) : 'Профіль');
    menu.innerHTML = u ? cabinetHtml() : '';
    menu.querySelectorAll('.cabinet__item, .cabinet__sep').forEach((n, i) => n.style.setProperty('--i', i));
    if (!u) { hideMenuNow(); if (!settings.hidden) closeDialog(settings); }
  }

  async function doSignOut() {
    hideMenuNow();
    if (!settings.hidden) closeDialog(settings);
    setUser(null); currentUser = null; renderUser();
    window.dispatchEvent(new CustomEvent('drit:auth-user-changed', { detail: { uid: null } }));
    if (fbConfigured) { try { const fb = await loadFirebase(); await signOut(fb.auth); } catch {} }
  }

  menu.addEventListener('click', (e) => {
    const item = e.target.closest('[data-cabinet]');
    if (item) {
      const id = item.dataset.cabinet;
      if (id === 'profile') { e.preventDefault(); closeMenu(); openSettings(); return; }
      if ((CABINET_LINKS[id] || '#') === '#') e.preventDefault();
      closeMenu();
    } else if (e.target.closest('#menuSignOut')) doSignOut();
  });
  document.addEventListener('click', (e) => { if (menuIsOpen() && !e.target.closest('.user-menu, #profileBtn')) closeMenu(); });

  function positionMenu() {
    const r = profileBtn.getBoundingClientRect();
    menu.style.top = (r.bottom + 12) + 'px';
    menu.style.right = Math.max(8, window.innerWidth - r.right - 20) + 'px';
  }
  window.addEventListener('resize', () => { if (menuIsOpen()) positionMenu(); });
  profileBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (currentUser) { if (menuIsOpen()) closeMenu(); else openMenu(); return; }
    openLogin();
  });

  const nameInput = $('settingsName'), nameField = $('settingsNameField'), settingsMsg = $('settingsMsg'), settingsSave = $('settingsSave');
  const sPhoneInput = $('settingsPhone'), sPhoneField = $('settingsPhoneField');
  const sAddressInput = $('settingsAddress'), sAddressField = $('settingsAddressField');

  function clearSettingsErrors() {
    settingsMsg.textContent = ''; settingsMsg.classList.remove('is-ok');
    [nameField, sPhoneField, sAddressField].forEach((f) => f.classList.remove('is-error'));
  }

  function renderSettings() {
    const u = currentUser; if (!u) return;
    $('settingsAvatar').innerHTML = u.photo
      ? `<img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">`
      : profileIconSvg.outerHTML;
    $('settingsContact').textContent = contactOf(u);
    $('settingsProvider').textContent = u.provider === 'google' ? 'Вхід через Google' : 'Вхід за номером телефону';
    nameInput.value = u.name || '';
    sPhoneInput.value = fmtNational(nationalDigits(u.phone));
                                                                                      
    const phoneLocked = u.provider === 'phone';
    sPhoneInput.readOnly = phoneLocked;
    sPhoneField.classList.toggle('is-readonly', phoneLocked);
    sAddressInput.value = u.address || '';
    clearSettingsErrors();
  }
  function openSettings() { renderSettings(); openDialog(settings, nameInput); }

  nameInput.addEventListener('input', clearSettingsErrors);
  sAddressInput.addEventListener('input', clearSettingsErrors);
  sPhoneInput.addEventListener('input', () => {
    sPhoneInput.value = fmtNational(nationalDigits(sPhoneInput.value));
    clearSettingsErrors();
  });

  $('settingsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const phoneD = nationalDigits(sPhoneInput.value);
    const address = sAddressInput.value.trim();
    const fail = (field, text) => { field.classList.add('is-error'); settingsMsg.classList.remove('is-ok'); settingsMsg.textContent = text; };
    if (!name) { fail(nameField, 'Введіть ім’я'); return; }
    if (phoneD.length !== 9) { fail(sPhoneField, 'Введіть повний номер: 9 цифр після +380'); return; }
    settingsSave.disabled = true;
    try {
      const fb = await loadFirebase();
      if (!fb.auth.currentUser) throw new Error('no-user');
      await updateProfile(fb.auth.currentUser, { displayName: name });
      const phone = currentUser.provider === 'phone' ? currentUser.phone : '+380' + phoneD;
      currentUser = { ...currentUser, name, phone, address };
      setUser(currentUser);
      setExtra(currentUser, { phone: currentUser.provider === 'phone' ? '' : phone, address });
      renderUser();
      settingsMsg.classList.add('is-ok'); settingsMsg.textContent = 'Збережено';
    } catch (err) {
      settingsMsg.classList.remove('is-ok');
      settingsMsg.textContent = 'Не вдалося зберегти. Спробуйте ще раз.';
    } finally { settingsSave.disabled = false; }
  });
  $('settingsOut').addEventListener('click', doSignOut);

  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDialog(modal); });
  settings.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDialog(settings); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!modal.hidden) closeDialog(modal);
    else if (!settings.hidden) closeDialog(settings);
    closeMenu();
  });

                                                                    
  window.getDritFirebaseIdToken = async () => {
    if (!fbConfigured) return null;
    const fb = await loadFirebase();
    await fb.auth.authStateReady();
    return fb.auth.currentUser ? fb.auth.currentUser.getIdToken() : null;
  };

  if (fbConfigured) {
    loadFirebase().then((fb) => {
      onAuthStateChanged(fb.auth, (u) => {
        currentUser = fromFirebase(u);
        setUser(currentUser);
        window.dispatchEvent(new CustomEvent('drit:auth-user-changed', { detail: { uid: u?.uid || null } }));
        renderUser();
      });
    }).catch(() => {});
  }
  renderUser();
})();
