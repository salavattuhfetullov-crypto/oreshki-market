(() => {
  const previousShopAnchors = ['#shelf', '#store', '#contacts'];
  if (previousShopAnchors.includes(location.hash)) {
    location.replace('shop.html' + location.hash);
    return;
  }
  const products = {
    pistachio: {
      name: 'Фисташки',
      linkText: 'О фисташках',
      kind: 'В скорлупе',
      description: 'Под тонкой солёной скорлупой — зелёное ядро с лёгкой сладостью. На нашей витрине рядом лежат фисташки из Ирана и США.',
      imageDescription: 'Фисташки в светлой скорлупе с зелёными ядрами'
    },
    hazelnut: {
      name: 'Фундук',
      linkText: 'О фундуке',
      kind: 'Обжаренный',
      description: 'У обжаренного фундука тёплый аромат и сладковатая сердцевина. В лавке его продают очищенным, так что можно сразу брать горсть.',
      imageDescription: 'Целые ядра фундука и половинки со светлой сердцевиной'
    },
    peanut: {
      name: 'Арахис',
      linkText: 'Об арахисе',
      kind: 'Очищенный',
      description: 'С красной кожицей или без, жареный, сырой или солёный. На полке легко сравнить все четыре вида и выбрать свой.',
      imageDescription: 'Арахис в скорлупе и очищенные ядра в красной кожице'
    }
  };
  const tabs = [...document.querySelectorAll('[data-choice]')];
  const panel = document.getElementById('choice-panel');
  const photo = document.getElementById('choice-photo');
  const preferences = window.oreshkiCookies;
  let selected = 'pistachio';

  function showProduct(id) {
    if (!Object.hasOwn(products, id)) return;
    selected = id;
    for (const tab of tabs) {
      const active = tab.dataset.choice === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    const product = products[id];
    panel.dataset.product = id;
    panel.setAttribute('aria-labelledby', 'choose-' + id);
    photo.src = 'assets/' + id + '.webp';
    photo.alt = product.imageDescription;
    document.getElementById('choice-name').textContent = product.name;
    document.getElementById('choice-kind').textContent = product.kind;
    document.getElementById('choice-desc').textContent = product.description;
    const link = document.getElementById('to-product');
    link.href = id + '.html';
    link.textContent = product.linkText;
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => {
      showProduct(tab.dataset.choice);
      preferences.saveProduct(selected);
    });
    tab.addEventListener('keydown', event => {
      const offsets = {ArrowLeft: -1, ArrowRight: 1, Home: -index, End: tabs.length - 1 - index};
      if (!Object.hasOwn(offsets, event.key)) return;
      event.preventDefault();
      const next = tabs[(index + offsets[event.key] + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });
  }
  window.addEventListener('oreshki:consentchange', event => {
    if (event.detail.allowsPreferences) preferences.saveProduct(selected);
  });

  showProduct(preferences.getProduct() || selected);
})();
