// Product details work as plain HTML. Remember the visited product only after consent.
(() => {
  const page = document.querySelector('[data-product-page]');
  if (!page || !window.oreshkiCookies) return;
  const remember = () => window.oreshkiCookies.saveProduct(page.dataset.productPage);
  remember();
  window.addEventListener('oreshki:consentchange', event => {
    if (event.detail.allowsPreferences) remember();
  });
})();
