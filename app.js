(() => {
  if (['#shelf','#store','#contacts'].includes(location.hash)) {
    location.replace('shop.html' + location.hash);
    return;
  }
  const products = {
    pistachio: ['Фисташки','В скорлупе.','Солёные створки, зелёное ядро и мягкая сладость. Два вида на нашей витрине.','О фисташках'],
    hazelnut: ['Фундук','Обжаренный.','Целые ядра с тёплым ароматом обжарки. Возьмите горсть к кофе или добавьте в тёмный шоколад.','О фундуке'],
    peanut: ['Арахис','Очищенный.','В красной кожице и без неё, жареный, сырой и солёный. Сравните четыре вида на полке.','Об арахисе']
  };
  const scene = document.querySelector('.poster');
  if (!scene) return;
  const panel = scene.querySelector('#choice-panel');
  const canvas = panel.querySelector('.poster-canvas');
  const heading = document.getElementById('hero-title');
  const cluster = canvas.querySelector('.poster-cluster');
  const satellite = canvas.querySelector('.poster-satellite');
  const tabs = [...scene.querySelectorAll('[data-choice]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 'pistachio';
  let ghost;
  let activeAnimations = [];

  function fitTitle() {
    const width = heading.offsetWidth;
    if (width > 0) heading.style.setProperty('--word-fit', Math.min(1.7, panel.clientWidth * .903 / width));
  }
  new ResizeObserver(fitTitle).observe(panel);
  document.fonts.ready.then(fitTitle);

  function change(id, animate = true) {
    if (!Object.hasOwn(products,id)) return;
    if (id === selected && animate) return;
    activeAnimations.forEach(animation => animation.cancel());
    activeAnimations = [];
    ghost?.remove();
    const nextIndex = tabs.findIndex(tab => tab.dataset.choice === id);
    const previousIndex = tabs.findIndex(tab => tab.dataset.choice === selected);
    const dir = nextIndex >= previousIndex ? 1 : -1;
    const motion = animate && !still.matches;
    if (motion) {
      ghost = canvas.cloneNode(true);
      ghost.classList.add('poster-ghost');
      ghost.inert = true;
      ghost.setAttribute('aria-hidden','true');
      ghost.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      panel.append(ghost);
    }
    selected = id;
    panel.dataset.product = canvas.dataset.theme = id;
    panel.setAttribute('aria-labelledby','choose-' + id);
    tabs.forEach(tab => {
      const active = tab.dataset.choice === id;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
    });
    const [name,kind,description,linkText] = products[id];
    heading.textContent = name.toLocaleUpperCase('ru');
    fitTitle();
    document.getElementById('choice-kind').textContent = kind;
    document.getElementById('choice-desc').textContent = description;
    document.getElementById('slide-count').textContent = String(nextIndex + 1).padStart(2,'0');
    const link = document.getElementById('to-product');
    link.href = id + '.html';
    link.textContent = linkText;
    cluster.src = 'assets/stage-' + id + '.webp';
    satellite.src = id === 'pistachio' ? 'assets/flying-pistachio.webp' : cluster.src;
    scene.dispatchEvent(new Event('poster:change'));
    if (!motion) return;
    const timing = {duration:730,easing:'cubic-bezier(.68,.01,.17,1)'};
    const old = ghost;
    const wipe = old.animate([
      {clipPath:'inset(0 0 0 0)'},
      {clipPath:dir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)'}
    ],timing);
    activeAnimations = [
      wipe,
      canvas.querySelector('.poster-type').animate([{translate:(dir * 55)+'px 0'},{translate:'0px 0'}],timing),
      cluster.animate([{translate:dir*105+'px 12px',rotate:dir*12+'deg'},{translate:'0px 0px',rotate:'0deg'}],{...timing,duration:900})
    ];
    wipe.addEventListener('finish', () => old.remove(), {once:true});
  }
  for (const [index,tab] of tabs.entries()) {
    tab.addEventListener('click', () => {
      change(tab.dataset.choice);
      window.oreshkiCookies.saveProduct(selected);
    });
    tab.addEventListener('keydown', event => {
      const offsets = {ArrowLeft:-1,ArrowRight:1,Home:-index,End:tabs.length - index - 1};
      if (!Object.hasOwn(offsets,event.key)) return;
      event.preventDefault();
      const target = tabs[(index+offsets[event.key]+tabs.length)%tabs.length];
      target.focus();
      target.click();
    });
  }
  let swipe;
  panel.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0 && !event.target.closest('button,a')) {
      swipe = {pointer:event.pointerId, x:event.clientX, y:event.clientY};
      panel.setPointerCapture(event.pointerId);
    }
  });
  panel.addEventListener('pointerup', event => {
    if (swipe?.pointer !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = undefined;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const index = tabs.findIndex(tab => tab.dataset.choice === selected);
    tabs[(index + (dx < 0 ? 1 : -1) + tabs.length) % tabs.length].click();
  });
  panel.addEventListener('lostpointercapture', event => {
    if (swipe?.pointer === event.pointerId) swipe = undefined;
  });
  window.addEventListener('oreshki:consentchange',event => {
    if (event.detail.allowsPreferences) window.oreshkiCookies.saveProduct(selected);
  });
  change(window.oreshkiCookies.getProduct() || selected, false);
  window.addEventListener('load', () => {
    for (const id of Object.keys(products)) {
      if (id !== selected) new Image().src = 'assets/stage-' + id + '.webp';
    }
  },{once:true});
})();
