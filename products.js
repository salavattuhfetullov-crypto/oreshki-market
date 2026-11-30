// Product details work as plain HTML. Remember the visited product only after consent.
(() => {
  const page = document.querySelector('[data-product-page]');
  if (!page) return;
  const gallery = page.querySelector('.nut-gallery');
  const controls = gallery.querySelector('.nut-photo-controls');
  const ingredient = gallery.querySelector('.nut-hero-art > img');
  const serving = gallery.querySelector('.nut-gallery-serving');
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const choice = event.target.closest('[data-view-choice]');
    if (!choice) return;
    const view = choice.dataset.viewChoice;
    gallery.dataset.view = view;
    ingredient.setAttribute('aria-hidden', String(view !== 'nut'));
    serving.setAttribute('aria-hidden', String(view !== 'serving'));
    for (const button of controls.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === choice));
    }
  });
  const remember = () => window.oreshkiCookies?.saveProduct(page.dataset.productPage);
  remember();
  window.addEventListener('oreshki:consentchange', event => {
    if (event.detail.allowsPreferences) remember();
  });
})();
