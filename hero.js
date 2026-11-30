(() => {
  const scene = document.querySelector('[data-crack-hero]');
  if (!scene) return;

  const control = scene.querySelector('.crack-control');
  const label = control.querySelector('[data-crack-label]');
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
  let progress = 0;
  let isOpen = false;
  let frame = 0;
  let gesture;
  let suppressClickUntil = 0;

  function paint(value) {
    progress = Math.min(1, Math.max(0, value));
    scene.style.setProperty('--crack', progress);
  }

  function settle(open) {
    cancelAnimationFrame(frame);
    isOpen = open;
    const end = open ? 1 : 0;
    const start = progress;
    const text = open ? 'Закрыть фисташку' : 'Раскрыть фисташку';
    label.textContent = text;
    control.setAttribute('aria-label', text);
    if (prefersStill.matches || end === start) {
      paint(end);
      return;
    }
    const began = performance.now();
    const duration = Math.max(160, Math.abs(end-start)*660);
    function draw(time) {
      const position = Math.min(1, (time-began)/duration);
      const eased = position*position*(3-2*position);
      paint(start+(end-start)*eased);
      if (position < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }

  control.addEventListener('click', event => {
    if (event.detail && performance.now() < suppressClickUntil) return;
    settle(!isOpen);
  });
  control.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    settle(event.key === 'ArrowRight');
  });
  control.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    gesture = {id:event.pointerId,x:event.clientX,y:event.clientY,from:progress,drag:false};
  });
  control.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.drag) {
      if (Math.max(Math.abs(dx),Math.abs(dy)) < 7) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture = undefined;
        return;
      }
      gesture.drag = true;
      gesture.from = progress;
      control.setPointerCapture(event.pointerId);
      cancelAnimationFrame(frame);
    }
    const distance = Math.abs(dx)/Math.min(control.clientWidth*.38,180);
    if (!prefersStill.matches) paint(gesture.from + (isOpen ? -distance : distance));
  });
  function finish(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    if (gesture.drag) {
      suppressClickUntil = performance.now() + 400;
      const moved = Math.abs(event.clientX - gesture.x);
      const commit = event.type === 'pointerup' && moved > Math.min(control.clientWidth*.11,50);
      settle(commit ? !isOpen : isOpen);
    }
    gesture = undefined;
  }
  control.addEventListener('pointerup',finish);
  control.addEventListener('pointercancel',finish);
  control.addEventListener('lostpointercapture',finish);
  control.addEventListener('pointerleave', () => {
    if (gesture && !gesture.drag) gesture = undefined;
  });
  paint(0);
  control.hidden = false;
})();
