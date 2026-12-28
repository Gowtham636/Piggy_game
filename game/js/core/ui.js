// Text, panels, buttons, hearts, stars and particles.
(function () {
  const FONT = '"Baloo 2", "Comic Sans MS", "Chalkboard SE", "Segoe UI", system-ui, sans-serif';
  const INK = G.INK = '#5a2a45';

  G.font = (size, weight = 700) => `${weight} ${size}px ${FONT}`;

  G.text = function (str, x, y, size, opt = {}) {
    const ctx = G.ctx;
    ctx.font = G.font(size, opt.weight);
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = 'middle';
    if (opt.stroke) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = size / 4;
      ctx.strokeStyle = opt.stroke;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = opt.color || INK;
    ctx.fillText(str, x, y);
  };

  G.wrap = function (str, maxW, size) {
    G.ctx.font = G.font(size);
    const lines = [''];
    for (const word of str.split(' ')) {
      const last = lines[lines.length - 1];
      const test = last ? last + ' ' + word : word;
      if (G.ctx.measureText(test).width > maxW && last) lines.push(word);
      else lines[lines.length - 1] = test;
    }
    return lines;
  };

  G.roundRect = function (x, y, w, h, r) {
    const ctx = G.ctx;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  G.panel = function (x, y, w, h, fill = '#fff3f8', r = 20, border = '#f59ac0') {
    const ctx = G.ctx;
    ctx.save();
    ctx.shadowColor = 'rgba(90,42,69,.25)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    G.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
    G.roundRect(x, y, w, h, r);
    ctx.lineWidth = 3;
    ctx.strokeStyle = border;
    ctx.stroke();
  };

  G.heart = function (x, y, s, color = '#ff5d96') {
    const ctx = G.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 20, s / 20);
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-14, -1, -9, -12, 0, -5);
    ctx.bezierCurveTo(9, -12, 14, -1, 0, 8);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  };

  G.star = function (x, y, r, on) {
    const ctx = G.ctx;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.48 : r;
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath();
    ctx.fillStyle = on ? '#ffc93c' : '#e8d3de';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = on ? '#e09a00' : '#cdb0c0';
    ctx.stroke();
  };

  // ---- buttons: declared while drawing, hit-tested on touch ----
  let buttons = [], previous = [], pressed = null;
  G.beginButtons = () => { previous = buttons; buttons = []; };

  const inside = b => {
    const p = G.pointer;
    return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
  };
  G.hotspot = (id, x, y, w, h, onTap) => buttons.push({ id, x, y, w, h, onTap });

  G.button = function (id, x, y, w, h, label, onTap, opt = {}) {
    const held = pressed === id && G.pointer.down;
    const dy = held ? 3 : 0;
    G.panel(x, y + dy, w, h, opt.fill || '#ff7fb0', h / 2, opt.border || '#c94d80');
    G.text(label, x + w / 2, y + h / 2 + dy + 1, opt.size || 22, { color: opt.color || '#fff' });
    G.hotspot(id, x, y, w, h, onTap);
  };

  G.buttonDown = function () {
    const hit = [...buttons].reverse().find(inside);
    pressed = hit ? hit.id : null;
    return !!hit;
  };
  G.buttonUp = function () {
    if (!pressed) return false;
    const hit = [...buttons, ...previous].find(b => b.id === pressed && inside(b));
    pressed = null;
    if (hit) { G.audio.play('tap'); hit.onTap(); }
    return true;
  };

  G.muteButton = function (x, y) {
    G.panel(x, y, 40, 40, '#fff3f8', 20);
    G.text('♪', x + 20, y + 21, 24);
    if (G.save.data.muted) {
      const ctx = G.ctx;
      ctx.beginPath();
      ctx.moveTo(x + 10, y + 30);
      ctx.lineTo(x + 30, y + 10);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#e0407a';
      ctx.stroke();
    }
    G.hotspot('mute', x, y, 40, 40, () => G.save.toggleMute());
  };

  // ---- particles and floating petals ----
  let parts = [];
  G.burst = function (x, y, n = 10, color) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.3, v = 40 + Math.random() * 130;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.7 + Math.random() * 0.5,
                   size: 6 + Math.random() * 10, color: color || ['#ff5d96', '#ff9ec4', '#ffc93c'][i % 3] });
    }
  };
  G.updateEffects = function (dt) {
    for (const p of parts) { p.life -= dt; p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    parts = parts.filter(p => p.life > 0);
  };
  G.drawEffects = function () {
    for (const p of parts) {
      G.ctx.globalAlpha = Math.min(1, p.life * 2);
      G.heart(p.x, p.y, p.size, p.color);
    }
    G.ctx.globalAlpha = 1;
  };
  G.petals = function (n = 18) {
    const ctx = G.ctx;
    ctx.fillStyle = 'rgba(255,150,190,.55)';
    for (let i = 0; i < n; i++) {
      const y = (G.time * (18 + i % 5 * 7) + i * 137) % (G.H + 40) - 20;
      const x = (i * 83 + Math.sin(G.time * 0.8 + i) * 28 + G.W) % G.W;
      ctx.beginPath();
      ctx.ellipse(x, y, 6, 3.5, G.time + i, 0, 7);
      ctx.fill();
    }
  };
  G.sky = function (top = '#d9c2f5', bottom = '#ffd3e4') {
    const g = G.ctx.createLinearGradient(0, 0, 0, G.H);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    G.ctx.fillStyle = g;
    G.ctx.fillRect(0, 0, G.W, G.H);
  };
})();

// ---- panels shared by every level ----
(function () {
  G.failPanel = function (title, onRetry) {
    const cx = G.W / 2, y = G.H / 2 - 120;
    G.panel(45, y + 40, G.W - 90, 200);
    G.text(title, cx, y + 85, 30, { color: '#ff5d96' });
    G.actor('piggy', 'sad', cx, y + 165, 66);
    G.button('retry', cx - 100, y + 175, 200, 50, 'Try again', onRetry);
  };

  G.winPanel = function (stars, picture) {
    const cx = G.W / 2, y = G.H / 2 - 120;
    G.ctx.fillStyle = 'rgba(60,20,55,.45)';
    G.ctx.fillRect(0, 0, G.W, G.H);
    G.panel(30, y - 40, G.W - 60, 330);
    G.text('Level complete!', cx, y + 2, 32, { color: '#ff5d96' });
    for (let i = 0; i < 3; i++) G.star(cx - 60 + i * 60, y + 55, i === 1 ? 30 : 24, i < stars);
    G.sprite(picture, cx, y + 190, 100);
    G.button('map', cx - 110, y + 210, 220, 54, 'Continue ♥', () => G.go('map'));
  };
})();
