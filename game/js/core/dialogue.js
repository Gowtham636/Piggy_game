// Story scenes (tap to advance) and short pop-up reactions triggered by game events.
(function () {
  let talk = null, react = null, lastPick = {};
  const NAME = { piggy: 'Piggy', him: 'Me' };
  const face = (who, mood) => G.img(`${who}_face_${mood}`) || G.img(`${who}_face_${who === 'him' ? 'smile' : 'happy'}`);

  G.talk = function (key, done) {
    const lines = window.LINES[key];
    if (G.skipTalk || !lines) { if (done) done(); return; }
    react = null;
    talk = { lines, i: 0, shown: 0, age: 0, done };
  };
  G.talking = () => !!talk;

  G.react = function (event, opt = {}) {
    if (talk) return;
    if (react && react.age < 1.4 && !opt.force) return;   // do not spam
    const list = window.LINES[event];
    if (!list) return;
    let i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === lastPick[event]) i = (i + 1) % list.length;
    lastPick[event] = i;
    react = { line: list[i], age: 0, y: opt.y === undefined ? G.reactY : opt.y };
    G.audio.play('pop');
  };

  G.reactY = 70;
  G.clearOverlays = () => { talk = null; react = null; G.reactY = 70; };

  G.overlayDown = function () {
    if (!talk) return false;
    const line = talk.lines[talk.i];
    if (talk.age < 0.2) return true;
    if (talk.shown < line[2].length) { talk.shown = line[2].length; return true; }
    talk.i++;
    talk.shown = 0;
    talk.age = 0;
    G.audio.play('tap');
    if (talk.i >= talk.lines.length) {
      const done = talk.done;
      talk = null;
      if (done) done();
    }
    return true;
  };

  function portrait(img, x, bottom, size, flip) {
    if (!img) return;
    const ctx = G.ctx, s = size / Math.max(img.width, img.height);
    const w = img.width * s, h = img.height * s;
    ctx.save();
    ctx.translate(x, bottom);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  }

  function drawTalk(dt) {
    const ctx = G.ctx, [who, mood, text] = talk.lines[talk.i];
    talk.age += dt;
    talk.shown = Math.min(text.length, talk.shown + dt * 45);
    ctx.fillStyle = 'rgba(60,20,55,.45)';
    ctx.fillRect(0, 0, G.W, G.H);
    const boxY = G.H - 190;
    const slide = 1 - Math.pow(1 - Math.min(1, talk.age * 5), 3);
    const x = who === 'piggy' ? 120 : G.W - 120;
    portrait(face(who, mood), x + (who === 'piggy' ? -1 : 1) * (1 - slide) * 120, boxY + 8, 230);
    G.panel(16, boxY, G.W - 32, 150);
    const nx = who === 'piggy' ? 34 : G.W - 134;
    G.panel(nx, boxY - 16, 100, 34, who === 'piggy' ? '#ff7fb0' : '#4a3040', 17, '#fff');
    G.text(NAME[who], nx + 50, boxY + 2, 18, { color: '#fff' });
    // Wrap the full line first so words do not jump while typing.
    let left = Math.floor(talk.shown);
    G.wrap(text, G.W - 76, 20).forEach((line, i) => {
      G.text(line.slice(0, Math.max(0, left)), 38, boxY + 46 + i * 28, 20, { align: 'left' });
      left -= line.length + 1;
    });
    G.text('tap ▸', G.W - 50, boxY + 132, 14, { color: '#c94d80' });
  }

  function drawReact(dt) {
    const [who, mood, text] = react.line;
    react.age += dt;
    if (react.age > 2.6) { react = null; return; }
    const inT = Math.min(1, react.age * 6), outT = Math.max(0, (react.age - 2.3) / 0.3);
    const offset = (1 - inT + outT) * -G.W;
    const lines = G.wrap(text, G.W - 150, 17);
    const h = Math.max(56, lines.length * 22 + 20), y = react.y;
    const right = who === 'him';
    const bx = (right ? 14 : 112) + (right ? -offset : offset);
    G.panel(bx, y + (84 - h) / 2, G.W - 126, h, '#fff3f8', 18);
    lines.forEach((l, i) => G.text(l, bx + (G.W - 126) / 2, y + 42 + (i - (lines.length - 1) / 2) * 22, 17));
    const cx = right ? G.W - 58 - offset : 58 + offset;
    portrait(face(who, mood), cx, y + 88 + Math.sin(react.age * 9) * 3, 98);
  }

  G.drawOverlays = function (dt) {
    if (talk) drawTalk(dt);
    else if (react) drawReact(dt);
  };
})();
