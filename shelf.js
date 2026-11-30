(() => {
  const shelf = document.getElementById('shelf');
  if (!shelf) return;

  const categories = [...shelf.querySelectorAll('[data-shelf-category]')];
  const options = [...shelf.querySelectorAll('[data-bin]')];
  const pointGroup = shelf.querySelector('.shelf-points');
  const title = shelf.querySelector('.shelf-category-title');
  const announcement = shelf.querySelector('.shelf-selection');
  const points = new Map();
  const lens = shelf.querySelector('.shelf-lens');
  const zoom = shelf.querySelector('.shelf-zoom');
  if (zoom && lens) {
    zoom.hidden = false;
    zoom.addEventListener('click', () => {
      lens.hidden = !lens.hidden;
      zoom.setAttribute('aria-pressed', String(!lens.hidden));
    });
  }
  const preferences = window.oreshkiCookies;
  let activeCategory;

  for (const option of options) {
    const point = document.createElement('button');
    const name = option.querySelector('strong').textContent;
    point.type = 'button';
    point.className = 'shelf-point';
    point.setAttribute('aria-label', 'Показать на витрине: ' + name);
    point.style.left = option.dataset.x + '%';
    point.style.top = option.dataset.y + '%';
    point.addEventListener('click', () => selectBin(option));
    option.addEventListener('click', () => selectBin(option));
    pointGroup.append(point);
    points.set(option, point);
  }

  function selectBin(selected) {
    for (const [option, point] of points) {
      const pressed = String(option === selected);
      option.setAttribute('aria-pressed', pressed);
      point.setAttribute('aria-pressed', pressed);
    }
    const marker = points.get(selected).textContent;
    const name = selected.querySelector('strong').textContent;
    if (lens) {
      lens.style.setProperty('--spot-x', selected.dataset.x + '%');
      lens.style.setProperty('--spot-y', selected.dataset.y + '%');
      lens.classList.toggle('on-right', Number(selected.dataset.x) < 50);
    }
    announcement.textContent = 'На фото отмечено отделение ' + marker + ' — ' + name.toLowerCase() + '.';
  }

  function selectCategory(product) {
    const category = categories.find(item => item.dataset.shelfCategory === product);
    if (!category) return;
    activeCategory = product;
    title.textContent = category.textContent;
    for (const tab of categories) tab.setAttribute('aria-pressed', String(tab === category));
    const matches = options.filter(option => option.dataset.group === product);
    for (const [option, point] of points) {
      const index = matches.indexOf(option);
      option.hidden = point.hidden = index < 0;
      if (index >= 0) {
        point.textContent = String(index + 1);
        option.dataset.marker = point.textContent;
      }
    }
    selectBin(matches[0]);
  }

  for (const button of categories) {
    button.addEventListener('click', () => {
      const product = button.dataset.shelfCategory;
      if (product === activeCategory) return;
      selectCategory(product);
      preferences?.saveProduct(product);
      const url = new URL(location.href);
      url.searchParams.set('product', product);
      history.replaceState(null, '', url.href);
      document.dispatchEvent(new CustomEvent('shelf:change', {detail: {product}}));
    });
  }
  const requested = new URLSearchParams(location.search).get('product');
  const isCategory = value => categories.some(button => button.dataset.shelfCategory === value);
  const startingCategory = [requested, preferences?.getProduct()].find(isCategory) || 'pistachio';
  selectCategory(startingCategory);
  if (isCategory(requested)) preferences?.saveProduct(startingCategory);
  shelf.querySelector('.shelf-categories').hidden = false;
  window.addEventListener('oreshki:consentchange', event => {
    if (event.detail.allowsPreferences) preferences?.saveProduct(activeCategory);
  });
  // Both document and window dispatch are supported, including bubbling DOM events.
  document.addEventListener('shelf:select', event => selectCategory(event.detail?.product));
  window.addEventListener('shelf:select', event => {
    if (event.target === window) selectCategory(event.detail?.product);
  });
})();
