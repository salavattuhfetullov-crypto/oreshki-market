(() => {
  'use strict';

  // Both cookies belong to this project path, including on shared github.io hosts.
  const cookiePath = new URL('.', document.currentScript.src).pathname;
  const consentName = 'oreshki_consent';
  const productName = 'oreshki_product';
  const oneMonth = 30 * 24 * 60 * 60;
  const validChoice = value => value === 'essential' || value === 'preferences';

  function read(name) {
    try {
      const part = document.cookie.split(/;\s*/).find(item => item.startsWith(name + '='));
      return part ? decodeURIComponent(part.slice(name.length + 1)) : null;
    } catch {
      return null;
    }
  }

  function write(name, value, age) {
    try {
      const secure = location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = name + '=' + encodeURIComponent(value) + '; Max-Age=' +
        age + '; Path=' + cookiePath + '; SameSite=Lax' + secure;
    } catch {
      // Visitors can still use the whole shop when the browser blocks cookies.
    }
  }

  // Re-read consent for every optional operation so revocation in another tab applies.
  // Pass stable ASCII product IDs. Reads return null until the visitor opts in.
  window.oreshkiCookies = Object.freeze({
    get allowsPreferences() { return read(consentName) === 'preferences'; },
    getProduct() {
      return this.allowsPreferences ? read(productName) : null;
    },
    saveProduct(id) {
      if (!this.allowsPreferences || typeof id !== 'string' || !/^[a-z0-9_-]{1,64}$/i.test(id)) return false;
      write(productName, id, oneMonth);
      return read(productName) === id;
    }
  });

  function mount() {
    const banner = document.createElement('section');
    banner.className = 'cookie-panel';
    banner.id = 'oreshki-cookie-panel';
    banner.setAttribute('aria-labelledby', 'oreshki-cookie-title');
    banner.innerHTML = `
      <h2 id="oreshki-cookie-title">Настройки cookie</h2>
      <p>Обязательный cookie хранит ваш ответ. Разрешить запоминать выбранный орех на 30 дней?</p>
      <div class="cookie-actions">
        <button type="button" value="essential">Только обязательные</button>
        <button type="button" value="preferences">Разрешить</button>
      </div>`;
    const options = banner.querySelector('.cookie-actions');
    const previousChoice = read(consentName);
    let choice = validChoice(previousChoice) ? previousChoice : null;
    let opener = null;
    banner.hidden = choice !== null;
    document.body.append(banner);

    function updateState() {
      for (const button of options.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.value === choice));
      }
    }
    updateState();

    document.addEventListener('click', event => {
      const trigger = event.target.closest?.('[data-cookie-settings]');
      if (!trigger) return;
      event.preventDefault();
      opener = trigger;
      const stored = read(consentName);
      if (validChoice(stored)) choice = stored;
      updateState();
      banner.hidden = false;
      (options.querySelector('[aria-pressed="true"]') || options.querySelector('button')).focus({preventScroll:true});
    });

    function close() {
      banner.hidden = true;
      const focusTarget = opener || document.querySelector('header a');
      focusTarget?.focus({preventScroll:true});
      opener = null;
    }

    options.addEventListener('click', event => {
      const value = event.target.closest('button')?.value;
      if (!validChoice(value)) return;
      choice = value;
      write(consentName, choice, 6 * oneMonth);
      if (choice === 'essential') write(productName, '', 0);
      updateState();
      close();
      window.dispatchEvent(new CustomEvent('oreshki:consentchange', {
        detail: { allowsPreferences: window.oreshkiCookies.allowsPreferences }
      }));
    });

    banner.addEventListener('keydown', event => {
      if (opener && event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
