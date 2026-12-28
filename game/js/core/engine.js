// Canvas, scaling, input, scene switching and the main loop.
(function () {
  const G = window.G = { W: 390, H: 844, scenes: {}, time: 0 };
  const canvas = document.getElementById('game');
  const ctx = G.ctx = canvas.getContext('2d');
  let scale = 1, dpr = 1;

  G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    G.H = G.clamp(Math.round(G.W * vh / vw), 700, 860);
    scale = Math.min(vw / G.W, vh / G.H);
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.style.width = G.W * scale + 'px';
    canvas.style.height = G.H * scale + 'px';
    canvas.width = Math.round(G.W * scale * dpr);
    canvas.height = Math.round(G.H * scale * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- input ----
  const pointer = G.pointer = { x: 0, y: 0, down: false, startX: 0, startY: 0, id: null };
  const keys = G.keys = {};

  function locate(e) {
    const r = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - r.left) / r.width * G.W;
    pointer.y = (e.clientY - r.top) / r.height * G.H;
  }
  const emit = (name, arg) => {
    const s = G.scene;
    if (s && s[name] && !G.fade.busy) s[name](arg);
  };

  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (pointer.down) return;            // one finger at a time
    pointer.id = e.pointerId;
    locate(e);
    pointer.down = true;
    pointer.startX = pointer.x;
    pointer.startY = pointer.y;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
    G.audio.unlock();
    if (G.fade.busy) return;
    if (G.overlayDown()) return;
    if (G.buttonDown()) return;
    emit('down', pointer);
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== pointer.id) return;
    locate(e);
    if (pointer.down) emit('move', pointer);
  });
  function release(e) {
    if (e.pointerId !== pointer.id || !pointer.down) return;
    locate(e);
    pointer.down = false;
    if (G.buttonUp()) return;
    emit('up', pointer);
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  window.addEventListener('keydown', e => {
    keys[e.key] = true;
    G.audio.unlock();
    if (G.talking()) { if (e.key === 'Enter' || e.key === ' ') G.overlayDown(); return; }
    emit('key', e.key);
  });
  window.addEventListener('keyup', e => { keys[e.key] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  // ---- scenes ----
  G.fade = { a: 0, busy: false, next: null };
  G.go = function (name, params) {
    if (G.fade.busy) return;
    G.fade.busy = true;
    G.fade.next = { name, params };
  };
  function swap(name, params) {
    G.clearOverlays();
    G.scene = Object.create(G.scenes[name]);
    G.sceneName = name;
    if (G.scene.enter) G.scene.enter(params || {});
  }
  G.start = function (name, params) {
    swap(name, params);
    let last = performance.now();
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      G.time += dt;
      const f = G.fade;
      if (f.next) {
        f.a += dt * 5;
        if (f.a >= 1) { f.a = 1; const n = f.next; f.next = null; swap(n.name, n.params); }
      } else if (f.a > 0) {
        f.a = Math.max(0, f.a - dt * 4);
        if (f.a === 0) f.busy = false;
      }
      ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
      ctx.clearRect(0, 0, G.W, G.H);
      G.beginButtons();
      if (G.scene.update && !G.talking()) G.scene.update(dt);
      G.updateEffects(dt);
      G.scene.draw(ctx);
      G.drawEffects();
      G.drawOverlays(dt);
      if (f.a > 0) {
        ctx.fillStyle = `rgba(248,200,220,${f.a})`;
        ctx.fillRect(0, 0, G.W, G.H);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
})();
