(() => {
  const prefersMotion = matchMedia('(prefers-reduced-motion: no-preference)');
  const directory = new URL('.', location.href);
  const catalog = new URL('catalog.html', directory).pathname;
  const here = location.pathname;
  const native = 'onpageswap' in window && 'onpagereveal' in window &&
    window.navigation && 'activation' in window.navigation && CSS.supports('view-transition-name', 'nut-photo');

  function photoFor(otherURL) {
    if (!otherURL) return null;
    const other = new URL(otherURL);
    if (other.origin !== location.origin || new URL('.', other).href !== directory.href || other.hash) return null;
    if (here === catalog) {
      const card = Array.from(document.querySelectorAll('.nut-card')).find(link => new URL(link.href).pathname === other.pathname);
      return card?.querySelector('.nut-card-art > img');
    }
    if (other.pathname === catalog && document.querySelector('.nut-gallery')?.dataset.view === 'nut') {
      return document.getElementById('nut-hero-photo');
    }
  }

  function visible(rect) {
    return rect && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight &&
      rect.right > 0 && rect.left < innerWidth;
  }

  if (native) {
    const optIn = document.createElement('style');
    optIn.media = '(prefers-reduced-motion: no-preference)';
    optIn.textContent = '@view-transition { navigation: auto; }';
    document.head.append(optIn);

    function capture(transition, otherURL) {
      if (!transition) return;
      const image = photoFor(otherURL);
      if (!prefersMotion.matches || !visible(image?.getBoundingClientRect())) {
        transition.skipTransition();
        return;
      }
      image.style.viewTransitionName = 'nut-photo';
      const card = image.closest('.nut-card');
      card?.setAttribute('data-photo-leaving', '');
      const reset = () => {
        image.style.viewTransitionName = '';
        card?.removeAttribute('data-photo-leaving');
      };
      transition.finished.then(reset, reset);
    }
    window.addEventListener('pageswap', event => capture(event.viewTransition, event.activation?.entry?.url));
    window.addEventListener('pagereveal', event => capture(event.viewTransition, window.navigation.activation?.from?.url));
    return;
  }

  // Carry only the rectangle across this navigation when native snapshots are unavailable.
  if (!Element.prototype.animate) return;
  const ticketKey = 'nut-flight:' + directory.pathname;
  if (here === catalog) {
    document.addEventListener('click', event => {
      const card = event.target.closest?.('a.nut-card');
      if (!card || !prefersMotion.matches || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || card.target || card.hasAttribute('download')) return;
      const rect = photoFor(card.href)?.getBoundingClientRect();
      if (!visible(rect)) return;
      try {
        sessionStorage.setItem(ticketKey, JSON.stringify({
          path: new URL(card.href).pathname, at: Date.now(), viewport: innerWidth,
          x: rect.x, y: rect.y, width: rect.width, height: rect.height
        }));
      } catch { /* The original link still opens the product. */ }
    });
    return;
  }

  let ticket;
  try {
    const stored = sessionStorage.getItem(ticketKey);
    if (stored) {
      sessionStorage.removeItem(ticketKey);
      ticket = JSON.parse(stored);
    }
  } catch { return; }
  if (!ticket || !prefersMotion.matches || ticket.path !== here || Date.now() - ticket.at > 12000 ||
      ticket.viewport !== innerWidth || !document.referrer || new URL(document.referrer).pathname !== catalog ||
      ['back_forward', 'reload'].includes(performance.getEntriesByType('navigation')[0]?.type)) return;

  const root = document.documentElement;
  root.classList.add('nut-photo-landing');
  const unmask = () => root.classList.remove('nut-photo-landing');
  window.addEventListener('pagehide', unmask, {once:true});
  document.addEventListener('DOMContentLoaded', async () => {
    const image = document.getElementById('nut-hero-photo');
    if (!image) { unmask(); return; }
    // Budget the wait for the bitmap itself, independently of HTML parsing and stylesheets.
    const paintDeadline = setTimeout(unmask, 450);
    try { await image.decode(); } catch { unmask(); return; }
    finally { clearTimeout(paintDeadline); }
    if (!root.classList.contains('nut-photo-landing')) return;
    unmask();
    window.removeEventListener('pagehide', unmask);
    if (!prefersMotion.matches || document.hidden) return;
    const destination = image.getBoundingClientRect();
    if (!visible(destination)) return;
    const floating = image.cloneNode(false);
    floating.removeAttribute('id');
    floating.setAttribute('aria-hidden', 'true');
    floating.dataset.flightPhoto = '';
    document.body.append(floating);
    const frame = rect => ({
      transform: 'translate3d(' + rect.x + 'px,' + rect.y + 'px,0)',
      width: rect.width + 'px', height: rect.height + 'px'
    });
    const flight = floating.animate([frame(ticket), frame(destination)], {
      duration: innerWidth <= 760 ? 430 : 550, easing: 'cubic-bezier(.36,.04,.16,1)', fill: 'both'
    });
    image.style.visibility = 'hidden';
    const cancel = () => flight.cancel();
    function restore() {
      floating.remove();
      image.style.visibility = '';
      window.removeEventListener('pagehide', cancel);
      window.removeEventListener('resize', cancel);
      window.removeEventListener('scroll', cancel);
      prefersMotion.removeEventListener?.('change', cancel);
    }
    window.addEventListener('pagehide', cancel);
    window.addEventListener('resize', cancel);
    window.addEventListener('scroll', cancel, {passive: true});
    prefersMotion.addEventListener?.('change', cancel);
    flight.finished.then(restore, restore);
  }, {once: true});
})();
