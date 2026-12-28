// Image loading and sprite drawing. A missing sprite never breaks the game.
(function () {
  const images = {};

  G.load = function (done) {
    const entries = Object.entries(window.ASSET_MANIFEST || {});
    let left = entries.length;
    if (!left) return done();
    const step = () => { if (--left === 0) done(); };
    for (const [name, src] of entries) {
      const img = new Image();
      img.onload = () => { images[name] = img; step(); };
      img.onerror = step;
      img.src = src;
    }
  };

  G.img = name => images[name];

  // Draws a sprite standing on (x, feetY) at the given height.
  G.sprite = function (name, x, feetY, h, opt = {}) {
    const ctx = G.ctx, img = images[name];
    ctx.save();
    ctx.translate(x, feetY);
    if (opt.rot) ctx.rotate(opt.rot);
    ctx.scale((opt.flip ? -1 : 1) * (opt.sx || 1), opt.sy || 1);
    if (img) {
      const w = h * img.width / img.height;
      ctx.drawImage(img, -w / 2, -h, w, h);
    } else {
      ctx.fillStyle = name.startsWith('him') ? '#33252f' : '#f59ac0';
      ctx.beginPath();
      ctx.ellipse(0, -h / 2, h * 0.28, h / 2, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  };

  // A full-body character in a given state, using walk frames when they exist.
  G.actor = function (who, state, x, feetY, h, opt = {}) {
    const o = Object.assign({}, opt);
    let name = `${who}_idle`;
    const frames = [1, 2, 3, 4].map(i => `${who}_walk${i}`).filter(n => images[n]);
    if (state === 'walk') {
      if (frames.length) name = frames[Math.floor(G.time * 8) % frames.length];
      else o.rot = Math.sin(G.time * 16) * 0.07;
      feetY -= Math.abs(Math.sin(G.time * 16)) * h * 0.04;
    } else {
      if (images[`${who}_${state}`]) name = `${who}_${state}`;
      if (state === 'celebrate' || state === 'wave') feetY -= Math.abs(Math.sin(G.time * 7)) * h * 0.1;
      if (state === 'sad') o.rot = Math.sin(G.time * 30) * 0.05;
      const breathe = Math.sin(G.time * 3) * 0.018;
      o.sy = 1 + breathe;
      o.sx = 1 - breathe;
    }
    G.sprite(name, x, feetY, h, o);
  };

  // Fills a rectangle with an image, cropping the overflow.
  G.cover = function (name, x, y, w, h) {
    const img = images[name];
    if (!img) return false;
    const s = Math.max(w / img.width, h / img.height);
    const sw = w / s, sh = h / s;
    G.ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
    return true;
  };
})();
