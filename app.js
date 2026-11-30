const products = {
  pistachio: {
    name: 'Фисташки',
    description: 'Раскройте светлую скорлупу — внутри зелёное ядро с мягким вкусом. На витрине есть солёные фисташки.',
    flavour: 'Солёный, с лёгкой сладостью'
  },
  hazelnut: {
    name: 'Фундук',
    description: 'Круглые очищенные ядра. Обжарка подчёркивает их сладость и даёт тёплый аромат. Хороши сами по себе и в паре с шоколадом.',
    flavour: 'Насыщенный, чуть сладковатый'
  },
  peanut: {
    name: 'Арахис',
    description: 'На витрине можно увидеть и ядра в красноватой кожице, и светлый бланшированный арахис. Выбирайте для перекуса или домашней ореховой пасты.',
    flavour: 'Мягкий, с бобовой нотой'
  }
};

const detail = document.getElementById('detail');
const detailImage = document.getElementById('detail-image');
document.querySelectorAll('[data-product]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.product;
    const product = products[id];
    detailImage.src = 'assets/' + id + '.webp';
    document.getElementById('detail-title').textContent = product.name;
    document.getElementById('detail-desc').textContent = product.description;
    document.getElementById('detail-flavour').textContent = product.flavour;
    detail.showModal();
  });
});
detail.querySelector('.close').addEventListener('click', () => detail.close());
detail.addEventListener('click', event => {
  if (event.target !== detail) return;
  const bounds = detail.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) detail.close();
});

const photo = document.getElementById('store-photo');
const choices = document.querySelectorAll('[data-photo]');
choices.forEach(button => {
  button.addEventListener('click', () => {
    const storefront = button.dataset.photo === 'shop';
    photo.src = storefront ? 'assets/shop.webp' : 'assets/bins.webp';
    photo.alt = storefront ? 'Вход в лавку под ярко-жёлтой вывеской «Орешки»' : 'Фисташки, фундук и несколько видов арахиса в деревянных секциях витрины';
    choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
  });
});
