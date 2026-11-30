(() => {
  const poster = document.querySelector('.poster');
  const market = document.querySelector('.market-intro');
  const printSlot = document.querySelector('.market-photo-slot');
  const fruit = document.querySelector('.fruit-gallery');
  const grid = fruit?.querySelector('.fruit-grid');
  if (!poster || !market || !printSlot || !grid) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const root = document.documentElement;
  let geometry;
  let frame = 0;
  let needsMeasure = true;

  // Use only boxes in normal flow. Animated children must not change their own timeline.
  function measure(y) {
    const height = root.clientHeight;
    const fruitGrid = grid.getBoundingClientRect();
    geometry = {
      height,
      end: Math.max(0, root.scrollHeight - height),
      posterTop: poster.getBoundingClientRect().top + y,
      posterHeight: poster.offsetHeight,
      marketTop: market.getBoundingClientRect().top + y,
      printTop: printSlot.getBoundingClientRect().top + y,
      fruitTop: fruit.getBoundingClientRect().top + y,
      gridTop: fruitGrid.top + y,
      gridHeight: fruitGrid.height
    };
    needsMeasure = false;
  }

  function progress(value, start, end) {
    if (end <= start) return Number(value >= end);
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  }

  function setProgress(element, key, value) {
    const next = String(Math.round(value * 10000) / 10000);
    if (element.style.getPropertyValue(key) !== next) element.style.setProperty(key, next);
  }

  function draw() {
    frame = 0;
    if (!motion.matches) return;
    const y = window.scrollY;
    if (needsMeasure) measure(y);
    const {height, end, posterTop, posterHeight, marketTop, printTop, fruitTop, gridTop, gridHeight} = geometry;
    setProgress(poster, '--poster-exit', progress(y, posterTop, posterTop + posterHeight * .82));
    setProgress(market, '--market-p', progress(y, marketTop - height * .92, marketTop - height * .40));
    setProgress(market, '--print-p', progress(y, printTop - height * .96, printTop - height * .43));

    // At the foot of the page, the last frame must be reachable even on tall screens.
    const gridEnd = Math.min(end, gridTop - Math.max(height * .42, height * .88 - gridHeight));
    const gridStart = Math.min(gridTop - height * .96, gridEnd - height * .24);
    const fruitRange = gridEnd - gridStart;
    setProgress(fruit, '--fruit-heading', progress(y, fruitTop - height * .97, Math.min(gridEnd, fruitTop - height * .70)));
    for (let i = 0; i < 3; i++) {
      const start = gridStart + fruitRange * i * .12;
      setProgress(fruit, '--fruit-p' + i, progress(y, start, start + fruitRange * .76));
    }
    root.classList.add('scroll-motion');
  }

  function schedule() {
    if (motion.matches && !frame) frame = requestAnimationFrame(draw);
  }
  function layoutChanged() {
    needsMeasure = true;
    schedule();
  }
  function preferenceChanged() {
    root.classList.remove('scroll-motion');
    if (motion.matches) layoutChanged();
  }

  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', layoutChanged);
  window.addEventListener('pageshow', layoutChanged);
  motion.addEventListener('change', preferenceChanged);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(layoutChanged);
    for (const section of [document.body, market, printSlot, grid]) observer.observe(section);
  }
  document.fonts?.ready.then(layoutChanged);
  draw();
})();
