(() => {
  const shelf = document.getElementById('shelf');
  if (!shelf) return;

  const categories = [...shelf.querySelectorAll('[data-shelf-category]')];
  const options = [...shelf.querySelectorAll('[data-bin]')];
  const pointGroup = shelf.querySelector('.shelf-points');
  const title = shelf.querySelector('.shelf-category-title');
  const announcement = shelf.querySelector('.shelf-selection');
  const points = new Map();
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
      document.dispatchEvent(new CustomEvent('shelf:change', {detail: {product}}));
    });
  }
  shelf.querySelector('.shelf-categories').hidden = false;
  selectCategory('pistachio');
  // Both document and window dispatch are supported, including bubbling DOM events.
  document.addEventListener('shelf:select', event => selectCategory(event.detail?.product));
  window.addEventListener('shelf:select', event => {
    if (event.target === window) selectCategory(event.detail?.product);
  });
})();
