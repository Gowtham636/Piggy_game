// Level 2: Chocolate Rush. He throws, she catches. Dodge the chilli and broccoli.
(function () {
  const WAVES = [
    { name: 'Sweet start', target: 12, fall: 2.5, every: 0.95, bad: 0.2 },
    { name: 'Sugar rush', target: 18, fall: 2.1, every: 0.78, bad: 0.3 },
    { name: 'Choco storm', target: 24, fall: 1.75, every: 0.64, bad: 0.36 }
  ];
  const HIM_Y = 252, CATCH = 46, SPEED = 620;

  G.scenes.level2 = {
    enter(params) {
      this.lost = 0;
      this.wave = G.clamp((params.stage || 1) - 1, 0, WAVES.length - 1);
      this.load();
      G.talk('l2_intro');
    },

    load() {
      this.cfg = WAVES[this.wave];
      this.items = [];
      this.score = 0;
      this.hearts = 3;
      this.combo = 0;
      this.missed = 0;
      this.spawn = 0.8;
      this.throwing = 0;
      this.hurt = 0;
      this.happy = 0;
      this.x = this.goal = G.W / 2;
      this.himX = G.W / 2;
      this.himGoal = G.W / 2;
      this.flip = false;
      this.moving = false;
      this.phase = 'play';
      this.phaseAge = 0;
      G.reactY = 62;
    },

    feet() { return G.H - 56; },
    mouth() { return this.feet() - 92; },

    throwItem() {
      const cfg = this.cfg, roll = Math.random();
      const bad = Math.random() < cfg.bad;
      const kind = bad ? (roll < 0.5 ? 'chilli' : 'broccoli') : (roll < 0.14 ? 'heartchoco' : 'choco');
      // Never aim a bad thing where a good one is landing at the same moment, or the other way round.
      let x, tries = 0;
      do {
        x = 40 + Math.random() * (G.W - 80);
      } while (++tries < 12 && this.items.some(i => i.bad !== bad && i.t < 0.4 && Math.abs(i.to - x) < 120));
      this.items.push({ kind, bad, from: this.himX, to: x, t: 0, spin: Math.random() * 6, x: this.himX, y: HIM_Y - 60 });
      this.throwing = 0.3;
      this.himGoal = 50 + Math.random() * (G.W - 100);
    },

    catchItem(item) {
      const y = this.mouth();
      if (item.bad) {
        this.hearts--;
        this.lost++;
        this.combo = 0;
        this.hurt = 0.8;
        G.audio.play('bad');
        G.burst(this.x, y, 8, '#8a6a9a');
        if (this.hearts <= 0) {
          this.phase = 'fail';
          G.react('splat', { force: true });
        } else G.react('yuck', { force: true });
        return;
      }
      const points = item.kind === 'heartchoco' ? 3 : 1;
      this.score = Math.min(this.cfg.target, this.score + points);
      this.combo++;
      this.missed = 0;
      this.happy = 0.4;
      G.audio.play('collect');
      G.burst(this.x, y, points * 3);
      if (this.score >= this.cfg.target) {
        this.phase = 'clear';
        this.phaseAge = 0;
        this.items = [];
        G.audio.play('win');
        G.burst(this.x, y, 30);
        G.react('stage', { force: true });
      } else if (points > 1) G.react('heartchoco');
      else if (this.combo % 5 === 0) G.react('choco');
    },

    next() {
      if (this.wave < WAVES.length - 1) {
        this.wave++;
        this.load();
        return;
      }
      this.stars = this.lost === 0 ? 3 : this.lost <= 2 ? 2 : 1;
      G.save.finish(2, this.stars);
      this.phase = 'outro';
      G.talk('l2_outro', () => { this.phase = 'done'; G.audio.play('win'); });
    },

    update(dt) {
      this.phaseAge += dt;
      this.throwing = Math.max(0, this.throwing - dt);
      this.hurt = Math.max(0, this.hurt - dt);
      this.happy = Math.max(0, this.happy - dt);
      this.himX += (this.himGoal - this.himX) * Math.min(1, dt * 4);
      if (this.phase === 'clear' && this.wave === WAVES.length - 1 && this.phaseAge > 1.4) this.next();
      if (this.phase !== 'play') return;

      const key = (G.keys.ArrowRight || G.keys.d ? 1 : 0) - (G.keys.ArrowLeft || G.keys.a ? 1 : 0);
      if (key) this.goal = this.x + key * 40;
      this.goal = G.clamp(this.goal, 34, G.W - 34);
      const move = G.clamp(this.goal - this.x, -SPEED * dt, SPEED * dt);
      this.x += move;
      this.moving = Math.abs(move) > 0.6;
      if (this.moving) this.flip = move < 0;

      this.spawn -= dt;
      if (this.spawn <= 0) {
        this.spawn = this.cfg.every * (0.8 + Math.random() * 0.4);
        this.throwItem();
      }

      const top = this.mouth() - 36, bottom = this.feet() - 30;
      for (const item of this.items) {
        item.t += dt / this.cfg.fall;
        item.x = item.from + (item.to - item.from) * Math.min(1, item.t * 1.8);
        item.y = HIM_Y - 60 + (this.feet() - HIM_Y + 60) * item.t - Math.max(0, 0.25 - item.t) * 160;
        if (!item.gone && item.y > top && item.y < bottom && Math.abs(item.x - this.x) < CATCH) {
          item.gone = true;
          this.catchItem(item);
          if (this.phase !== 'play') return;
        } else if (!item.gone && item.t >= 1) {
          item.gone = true;
          if (!item.bad) {
            this.combo = 0;
            G.burst(item.x, this.feet() - 8, 3, '#8b5a3c');
            if (++this.missed % 3 === 0) G.react('miss');
          }
        }
      }
      this.items = this.items.filter(i => !i.gone);
    },

    // ---- input: she follows the finger ----
    down(ptr) { this.goal = ptr.x; },
    move(ptr) { this.goal = ptr.x; },

    // ---- drawing ----
    draw(ctx) {
      if (!G.cover('bg_2', 0, 0, G.W, G.H)) this.drawShop(ctx);
      const feet = this.feet();

      // his counter
      G.actor('him', this.throwing > 0 ? (G.img('him_throw') ? 'throw' : 'wave') : this.phase === 'fail' ? 'tease' : 'idle',
              this.himX, HIM_Y, 100);
      G.panel(-20, HIM_Y - 14, G.W + 40, 30, '#a86b4c', 8, '#7d4a33');

      for (const item of this.items) this.drawItem(item);

      ctx.fillStyle = 'rgba(90,42,69,.18)';
      ctx.beginPath();
      ctx.ellipse(this.x, feet - 3, 42, 9, 0, 0, 7);
      ctx.fill();
      const state = this.phase === 'fail' || this.hurt > 0 ? 'sad'
        : this.phase !== 'play' || (this.happy > 0 && !this.moving) ? 'celebrate'
        : this.moving ? 'walk' : 'idle';
      G.actor('piggy', state, this.x, feet, 136, { flip: this.flip });

      this.drawHud();
      const cx = G.W / 2;
      if (this.phase === 'play' && this.score === 0 && this.hearts === 3) {
        G.text('◀  drag to move  ▶', cx, G.H - 26, 16, { stroke: '#fff' });
      }
      if (this.phase === 'clear' && this.phaseAge > 0.9 && this.wave < WAVES.length - 1) {
        G.button('next', cx - 110, G.H / 2, 220, 60, 'Next wave ▸', () => this.next());
      }
      if (this.phase === 'fail') G.failPanel('Yuck!', () => this.load());
      if (this.phase === 'done') G.winPanel(this.stars, 'couple_selfie');
    },

    drawShop(ctx) {
      G.sky('#f6d3e0', '#ffe9d6');
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      for (let x = 10; x < G.W; x += 56) ctx.fillRect(x, 0, 26, G.H - 50);
      const colours = ['#8b5a3c', '#ff8fb8', '#c9a0f0', '#e8b06a'];
      for (let row = 0; row < 2; row++) {
        const y = HIM_Y + 90 + row * 100;
        ctx.globalAlpha = 0.45;
        for (let i = 0; i < 6; i++) {
          G.roundRect(24 + i * 60, y - 34, 42, 34, 9);
          ctx.fillStyle = colours[(i + row) % colours.length];
          ctx.fill();
        }
        ctx.fillStyle = '#c98f6f';
        ctx.fillRect(12, y, G.W - 24, 10);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#e9b9a0';
      ctx.fillRect(0, G.H - 62, G.W, 62);
    },

    drawItem(item) {
      const ctx = G.ctx;
      ctx.save();
      ctx.translate(item.x, item.y);
      // a soft glow says good or bad at a glance
      ctx.fillStyle = item.bad ? 'rgba(120,70,170,.28)' : 'rgba(255,255,255,.75)';
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, 7);
      ctx.fill();
      ctx.rotate(Math.sin(G.time * 4 + item.spin) * 0.35);
      if (G.img(item.kind)) {
        ctx.restore();
        G.sprite(item.kind, item.x, item.y + 20, 40);
        return;
      }
      if (item.kind === 'choco') {
        G.roundRect(-16, -16, 32, 32, 6);
        ctx.fillStyle = '#7a4426';
        ctx.fill();
        ctx.strokeStyle = '#b4764f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -13); ctx.lineTo(0, 13);
        ctx.moveTo(-13, 0); ctx.lineTo(13, 0);
        ctx.stroke();
      } else if (item.kind === 'heartchoco') {
        G.heart(0, 2, 42, '#8b4a2b');
        G.heart(0, 1, 18, '#ff8fb8');
      } else if (item.kind === 'chilli') {
        ctx.fillStyle = '#e8344a';
        ctx.beginPath();
        ctx.moveTo(-8, -12);
        ctx.quadraticCurveTo(20, -10, 10, 20);
        ctx.quadraticCurveTo(4, 2, -12, -4);
        ctx.fill();
        ctx.strokeStyle = '#3f8f46';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-9, -9); ctx.lineTo(-15, -17);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#9ccc65';
        ctx.fillRect(-5, 0, 10, 18);
        ctx.fillStyle = '#3f9b4f';
        ctx.beginPath();
        ctx.arc(-10, -2, 10, 0, 7);
        ctx.arc(10, -2, 10, 0, 7);
        ctx.arc(0, -10, 12, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    },

    drawHud() {
      G.panel(10, 10, G.W - 20, 46, '#fff3f8', 23);
      G.button('back', 14, 14, 38, 38, '‹', () => G.go('map'), { size: 26 });
      G.text(`Wave ${this.wave + 1}/${WAVES.length}`, 100, 34, 18);
      this.drawItem({ kind: 'choco', x: 172, y: 33, spin: 0 });
      G.text(`${this.score}/${this.cfg.target}`, 222, 34, 18);
      for (let i = 0; i < 3; i++) G.heart(268 + i * 22, 33, 19, i < this.hearts ? '#ff5d96' : '#e3ccd8');
      G.muteButton(G.W - 52, 13);
    }
  };
})();
