(() => {
  const scene = document.querySelector('.poster');
  if (!scene) return;
  const stage = scene.querySelector('.poster-stage');
  const control = scene.querySelector('.crack-control');
  const label = control.querySelector('[data-crack-label]');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let progress = 0;
  let open = false;
  let frame = 0;
  let pointer = null;
  let ignoreClickUntil = 0;

  function draw(value) {
    progress = Math.min(1, Math.max(0, value));
    scene.style.setProperty('--split', progress);
  }
  function settle(next, instant = false) {
    cancelAnimationFrame(frame);
    open = next;
    const pistachio = stage.dataset.product === 'pistachio';
    const name = pistachio
      ? (open ? 'Закрыть фисташку' : 'Раскрыть фисташку')
      : (open ? 'Общий вид' : 'Рассмотреть ближе');
    label.textContent = name;
    control.querySelector('.grip-mark').textContent = open ? '−' : '＋';
    control.setAttribute('aria-label', name);
    control.setAttribute('aria-pressed', String(open));
    const target = Number(open);
    if (instant || still.matches || progress === target) {draw(target); return;}
    const start = performance.now();
    const from = progress;
    const duration = 620 * Math.abs(target - from);
    function tick(time) {
      const t = Math.min(1, (time - start) / duration);
      draw(from + (target - from) * t * t * (3 - 2 * t));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  control.addEventListener('click', event => {
    if (!event.detail || performance.now() > ignoreClickUntil) settle(!open);
  });
  control.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      settle(event.key === 'ArrowRight');
    }
  });
  control.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0)
      pointer = {id:event.pointerId, x:event.clientX, y:event.clientY, from:progress, dragging:false};
  });
  control.addEventListener('pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {pointer = null; return;}
      pointer.dragging = true;
      control.setPointerCapture(event.pointerId);
      cancelAnimationFrame(frame);
    }
    if (!still.matches) draw(pointer.from + (open ? -1 : 1) * Math.abs(dx) / Math.min(150,control.clientWidth * .4));
  });
  function finish(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (pointer.dragging) {
      ignoreClickUntil = performance.now() + 400;
      const commit = event.type === 'pointerup' && Math.abs(event.clientX - pointer.x) > Math.min(45,control.clientWidth * .14);
      settle(commit ? !open : open);
    }
    pointer = null;
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) control.addEventListener(type, finish);
  control.addEventListener('pointerleave', () => {if (!pointer?.dragging) pointer = null;});
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || pointer || still.matches) return;
    const bounds = stage.getBoundingClientRect();
    scene.style.setProperty('--tilt-x', ((event.clientX - bounds.left) / bounds.width - .5) * 21 + 'px');
    scene.style.setProperty('--tilt-y', ((event.clientY - bounds.top) / bounds.height - .5) * 15 + 'px');
  });
  stage.addEventListener('pointerleave', () => {
    scene.style.setProperty('--tilt-x','0px');
    scene.style.setProperty('--tilt-y','0px');
  });
  scene.addEventListener('poster:change', () => {pointer = null; settle(false,true);});
  control.hidden = false;
  settle(false,true);
})();
