// Level 1: The Lost Garden. Walk the maze, collect flowers, dodge the bees, reach him.
(function () {
  const STEP = 0.14, FLY = 2.6, NAP = 2.4, WAKE = 0.6;
  const KEYS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1],
                 d: [1, 0], a: [-1, 0], s: [0, 1], w: [0, -1] };
  const ARROWS = [[0, -1], [-1, 0], [1, 0], [0, 1]];

  G.scenes.level1 = {
    enter(params) {
      this.stings = 0;
      this.stage = G.clamp((params.stage || 1) - 1, 0, MAZES.count - 1);
      this.load();
      G.talk('l1_intro');
    },

    load() {
      const m = this.maze = MAZES.build(this.stage);
      this.flowers = m.flowers.map(([c, r]) => ({ c, r, got: false }));
      this.bees = m.bees.map((b, i) => ({ a: b.a, b: b.b, t: i * 0.7, clock: i * 1.3, c: b.a[0], r: b.a[1] }));
      this.hearts = 3;
      this.phase = 'play';
      this.phaseAge = 0;
      this.place();
      this.invuln = 0;
      this.bumps = 0;
      this.layout();
    },

    place() {
      const [c, r] = this.maze.start;
      this.p = { c, r, fromC: c, fromR: r, t: 1, run: null, flip: false };
      this.idle = 0;
      this.bumpT = 0;
      this.held = null;
      this.swiping = false;
    },

    layout() {
      const m = this.maze;
      const top = 160, bottom = G.H - 168;
      this.tile = Math.floor(Math.min((G.W - 12) / m.cols, (bottom - top) / m.rows, 46));
      this.ox = (G.W - this.tile * m.cols) / 2;
      this.oy = top + (bottom - top - this.tile * m.rows) / 2;
      G.reactY = 62;
    },

    open(c, r) {
      const m = this.maze;
      if (c === m.gate[0] && r === m.gate[1]) return this.gateOpen();
      return !!m.grid[r] && m.grid[r][c] === 0;
    },
    gateOpen() { return this.flowers.every(f => f.got); },

    // Start one step. Returns false when a hedge is in the way.
    tryStep(dir) {
      const p = this.p;
      if (p.t < 1 || this.phase !== 'play') return false;
      const c = p.c + dir[0], r = p.r + dir[1];
      this.idle = 0;
      if (dir[0]) p.flip = dir[0] < 0;
      if (!this.open(c, r)) {
        if (this.bumpT <= 0) {
          this.bumpT = 0.3;
          this.bumpDir = dir;
          G.audio.play('bump');
          if (++this.bumps % 5 === 0) G.react('bump');
        }
        return false;
      }
      Object.assign(p, { fromC: p.c, fromR: p.r, c, r, t: 0 });
      G.audio.play('step');
      return true;
    },

    arrive() {
      const p = this.p;
      for (const f of this.flowers) {
        if (!f.got && f.c === p.c && f.r === p.r) {
          f.got = true;
          G.burst(this.cx(f.c), this.cy(f.r), 10);
          G.audio.play('collect');
          if (this.gateOpen()) { G.audio.play('gate'); G.react('gate', { force: true }); p.run = null; }
          else G.react('flower');
        }
      }
      if (p.c === this.maze.gate[0] && p.r === this.maze.gate[1]) this.clear();
      // A swipe keeps her walking until a turn-off or a hedge.
      if (p.run) {
        const [dc, dr] = p.run;
        const sides = [[dr, dc], [-dr, -dc]].filter(([x, y]) => this.open(p.c + x, p.r + y));
        if (sides.length || !this.open(p.c + dc, p.r + dr)) p.run = null;
      }
    },

    clear() {
      this.phase = 'clear';
      this.phaseAge = 0;
      this.p.run = null;
      G.audio.play('win');
      G.burst(this.cx(this.p.c), this.cy(this.p.r) + 10, 30);
      G.react('stage', { force: true });
    },

    next() {
      if (this.stage < MAZES.count - 1) {
        this.stage++;
        this.load();
        return;
      }
      this.stars = this.stings === 0 ? 3 : this.stings <= 2 ? 2 : 1;
      G.save.finish(1, this.stars);
      this.phase = 'outro';
      G.talk('l1_outro', () => { this.phase = 'done'; G.audio.play('win'); });
    },

    sting() {
      this.hearts--;
      this.stings++;
      this.invuln = 1.8;
      G.audio.play('bad');
      G.burst(this.cx(this.p.c), this.cy(this.p.r), 8, '#8a6a9a');
      if (this.hearts <= 0) {
        this.phase = 'fail';
        G.react('fail', { force: true });
      } else {
        G.react('sting', { force: true });
        this.place();
      }
    },

    cx(c) { return this.ox + (c + 0.5) * this.tile; },
    cy(r) { return this.oy + (r + 0.5) * this.tile; },

    // Where she is on screen right now, in tile units.
    pos() {
      const p = this.p, t = Math.min(1, p.t);
      return [p.fromC + (p.c - p.fromC) * t, p.fromR + (p.r - p.fromR) * t];
    },

    update(dt) {
      this.phaseAge += dt;
      this.invuln = Math.max(0, this.invuln - dt);
      this.bumpT = Math.max(0, this.bumpT - dt);

      for (const b of this.bees) {
        b.clock += dt;
        const phase = b.clock % (FLY + NAP);
        b.asleep = phase > FLY;
        b.waking = phase > FLY + NAP - WAKE;
        if (!b.asleep) b.t += dt;
        const len = Math.abs(b.b[0] - b.a[0]) + Math.abs(b.b[1] - b.a[1]);
        const u = (b.t * 1.5) % (len * 2);
        const k = (u < len ? u : len * 2 - u) / len;
        b.c = b.a[0] + (b.b[0] - b.a[0]) * k;
        b.r = b.a[1] + (b.b[1] - b.a[1]) * k;
      }

      if (this.phase === 'clear' && this.stage === MAZES.count - 1 && this.phaseAge > 1.4) this.next();
      if (this.phase !== 'play') return;
      const p = this.p;
      if (p.t < 1) {
        p.t += dt / STEP;
        if (p.t >= 1) { p.t = 1; this.arrive(); }
      }
      if (this.phase !== 'play') return;

      if (p.t >= 1) {
        const key = Object.keys(KEYS).find(k => G.keys[k]);
        const dir = this.held && this.held.time > 0.22 ? this.held.dir : key ? KEYS[key] : null;
        if (dir) this.tryStep(dir);
        else if (p.run && !this.tryStep(p.run)) p.run = null;
      }
      if (this.held) this.held.time += dt;

      this.idle += dt;
      if (this.idle > 9) { this.idle = 0; G.react('idle'); }

      const [c, r] = this.pos();
      if (this.invuln <= 0 && this.bees.some(b => !b.asleep && Math.hypot(b.c - c, b.r - r) < 0.65)) this.sting();
    },

    // ---- input ----
    padCentre() { return [G.W / 2, G.H - 84]; },

    down(ptr) {
      if (this.phase !== 'play') return;
      const [px, py] = this.padCentre();
      for (const dir of ARROWS) {
        const x = px + dir[0] * 72, y = py + dir[1] * 48;
        if (Math.abs(ptr.x - x) < 36 && Math.abs(ptr.y - y) < 27) {
          this.p.run = null;
          this.held = { dir, time: 0 };
          this.tryStep(dir);
          return;
        }
      }
      this.swiping = true;
    },

    move(ptr) {
      if (!this.swiping) return;
      const dx = ptr.x - ptr.startX, dy = ptr.y - ptr.startY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      const dir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
      this.p.run = dir;
      this.tryStep(dir);
      ptr.startX = ptr.x;                   // keep dragging to turn again
      ptr.startY = ptr.y;
    },

    up() { this.held = null; this.swiping = false; },

    key(k) {
      if (KEYS[k]) { this.p.run = null; this.tryStep(KEYS[k]); }
    },

    // ---- drawing ----
    draw(ctx) {
      const m = this.maze, t = this.tile;
      if (!G.cover('bg_1', 0, 0, G.W, G.H)) G.sky('#bfe3d0', '#ffd9e8');
      G.petals(10);

      G.panel(this.ox - 4, this.oy - 4, t * m.cols + 8, t * m.rows + 8, '#fbe9d0', 14, '#7fae72');
      for (let r = 0; r < m.rows; r++) {
        for (let c = 0; c < m.cols; c++) {
          if (!m.grid[r][c]) continue;
          const x = this.ox + c * t, y = this.oy + r * t;
          G.roundRect(x, y, t, t, t * 0.28);
          ctx.fillStyle = (c + r) % 2 ? '#86bd78' : '#7cb370';
          ctx.fill();
          if ((c * 7 + r * 13) % 5 === 0) {
            ctx.fillStyle = '#ffb7d2';
            ctx.beginPath();
            ctx.arc(x + t * 0.35, y + t * 0.4, t * 0.1, 0, 7);
            ctx.arc(x + t * 0.68, y + t * 0.66, t * 0.07, 0, 7);
            ctx.fill();
          }
        }
      }

      for (const f of this.flowers) if (!f.got) this.drawFlower(this.cx(f.c), this.cy(f.r), t);

      // gate and him
      const [gc, gr] = m.gate;
      const gx = this.cx(gc) - (this.reached ? t * 0.55 : 0), feet = this.cy(gr) + t * 0.45;
      G.actor('him', this.reached ? 'celebrate' : this.gateOpen() ? 'wave' : 'idle', gx, feet, t * 1.9);
      if (!this.gateOpen()) {
        ctx.strokeStyle = '#b4764f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 4; i++) {
          const x = gx - t * 0.45 + i * t * 0.225;
          ctx.moveTo(x, this.oy + t * 0.3);
          ctx.lineTo(x, this.oy + t);
        }
        ctx.moveTo(gx - t / 2, this.oy + t * 0.55);
        ctx.lineTo(gx + t / 2, this.oy + t * 0.55);
        ctx.stroke();
      }

      // Piggy
      const [pc, pr] = this.pos();
      let x = this.cx(pc), y = this.cy(pr) + t * 0.45;
      if (this.bumpT > 0) {
        const push = Math.sin(this.bumpT / 0.3 * Math.PI) * t * 0.18;
        x += this.bumpDir[0] * push;
        y += this.bumpDir[1] * push;
      }
      const state = this.reached ? 'celebrate' : this.phase === 'fail' ? 'sad' : this.p.t < 1 ? 'walk' : 'idle';
      ctx.fillStyle = 'rgba(90,42,69,.2)';
      ctx.beginPath();
      ctx.ellipse(x, y - 2, t * 0.42, t * 0.13, 0, 0, 7);
      ctx.fill();
      if (this.invuln <= 0 || Math.floor(this.invuln * 10) % 2) {
        G.actor('piggy', state, x, y, t * 1.55, { flip: this.p.flip });
      }

      for (const b of this.bees) this.drawBee(this.cx(b.c), this.cy(b.r), t, b);

      this.drawHud();
      if (this.phase === 'play') this.drawPad();
      this.drawResult();
    },

    drawFlower(x, y, t) {
      const ctx = G.ctx, s = t * (1 + Math.sin(G.time * 4 + x) * 0.07);
      if (G.img('flower')) return G.sprite('flower', x, y + s * 0.35, s * 0.7);
      ctx.fillStyle = '#ff6fa5';
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4 + G.time;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * s * 0.17, y + Math.sin(a) * s * 0.17, s * 0.14, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath();
      ctx.arc(x, y, s * 0.11, 0, 7);
      ctx.fill();
    },

    drawBee(x, y, t, b) {
      const ctx = G.ctx;
      x += b.waking ? Math.sin(G.time * 50) * 2 : 0;
      y += b.asleep ? 0 : Math.sin(G.time * 10 + x) * 3;
      ctx.globalAlpha = b.asleep && !b.waking ? 0.7 : 1;
      if (G.img('bee')) G.sprite('bee', x, y + t * 0.35, t * 0.7);
      else {
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        const flap = b.asleep ? 0.6 : Math.sin(G.time * 40) * 0.5 + 0.8;
        ctx.beginPath();
        ctx.ellipse(x - t * 0.1, y - t * 0.22, t * 0.14, t * 0.18 * flap, -0.4, 0, 7);
        ctx.ellipse(x + t * 0.14, y - t * 0.22, t * 0.14, t * 0.18 * flap, 0.4, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#ffd34d';
        ctx.beginPath();
        ctx.ellipse(x, y, t * 0.32, t * 0.25, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#4a3040';
        ctx.fillRect(x - t * 0.08, y - t * 0.23, t * 0.08, t * 0.46);
        ctx.fillRect(x + t * 0.09, y - t * 0.21, t * 0.08, t * 0.42);
        ctx.beginPath();
        ctx.arc(x - t * 0.19, y - t * 0.04, t * 0.045, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (b.asleep) G.text(b.waking ? '!' : 'z', x + t * 0.3, y - t * 0.4, t * 0.45, { color: '#7a4fa0', stroke: '#fff' });
    },

    drawHud() {
      G.panel(10, 10, G.W - 20, 46, '#fff3f8', 23);
      G.button('back', 14, 14, 38, 38, '‹', () => G.go('map'), { size: 26 });
      G.text(`Garden ${this.stage + 1}/${MAZES.count}`, 108, 34, 18);
      const got = this.flowers.filter(f => f.got).length;
      this.drawFlower(190, 33, 34);
      G.text(`${got}/${this.flowers.length}`, 224, 34, 18);
      for (let i = 0; i < 3; i++) G.heart(268 + i * 22, 33, 19, i < this.hearts ? '#ff5d96' : '#e3ccd8');
      G.muteButton(G.W - 52, 13);
    },

    drawPad() {
      const [px, py] = this.padCentre();
      const glyph = ['▲', '◀', '▶', '▼'];
      ARROWS.forEach((dir, i) => {
        const x = px + dir[0] * 72, y = py + dir[1] * 48;
        const on = this.held && this.held.dir === dir;
        G.panel(x - 34, y - 23, 68, 46, on ? '#ff7fb0' : 'rgba(255,243,248,.92)', 18);
        G.text(glyph[i], x, y + 1, 20, { color: on ? '#fff' : '#c94d80' });
      });
      if (this.stage === 0 && this.flowers.every(f => !f.got)) {
        G.text('Swipe or use the arrows', G.W / 2, G.H - 158, 15, { stroke: '#fff' });
      }
    },

    get reached() { return ['clear', 'outro', 'done'].includes(this.phase); },

    drawResult() {
      const cx = G.W / 2;
      if (this.phase === 'clear' && this.phaseAge > 0.9 && this.stage < MAZES.count - 1) {
        G.button('next', cx - 110, G.H - 110, 220, 60, 'Next garden ▸', () => this.next());
      }
      if (this.phase === 'fail') G.failPanel('Buzzed out!', () => this.load());
      if (this.phase === 'done') G.winPanel(this.stars, 'couple_hug');
    }
  };
})();
