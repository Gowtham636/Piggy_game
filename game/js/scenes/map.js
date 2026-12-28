(function () {
  const NODES = [
    { name: 'The Lost Garden', scene: 'level1' },
    { name: 'Chocolate Rush', scene: 'level2' },
    { name: 'Pieces of Us', scene: 'level3' },
    { name: 'The Secret Room', scene: 'level4' },
    { name: 'Find Me', scene: 'level5' }
  ];

  G.scenes.map = {
    draw(ctx) {
      G.sky('#c9b3f0', '#ffd9e8');
      G.petals(12);
      const top = 110, gap = (G.H - top - 90) / (NODES.length - 1);
      const pos = i => [i % 2 ? G.W - 105 : 105, G.H - 90 - i * gap];

      ctx.setLineDash([2, 14]);
      ctx.lineCap = 'round';
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      NODES.forEach((n, i) => {
        const [x, y] = pos(i);
        i ? ctx.quadraticCurveTo(G.W / 2, y + gap, x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      G.text('Our little world', G.W / 2, 40, 30, { color: '#ff5d96', stroke: '#fff' });

      const unlocked = G.save.data.unlocked;
      NODES.forEach((node, i) => {
        const [x, y] = pos(i), level = i + 1, locked = level > unlocked;
        const current = level === Math.min(unlocked, NODES.length);
        const r = 34 + (current ? Math.sin(G.time * 5) * 3 : 0);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fillStyle = locked ? '#cdbfd3' : '#ff7fb0';
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#fff';
        ctx.stroke();
        G.text(locked ? '🔒' : String(level), x, y + 2, locked ? 24 : 30, { color: '#fff' });
        G.panel(x - 80, y + 38, 160, 28, '#fff3f8', 14);
        G.text(node.name, x, y + 53, 15);
        const stars = G.save.data.stars[level] || 0;
        if (stars) for (let s = 0; s < 3; s++) G.star(x - 22 + s * 22, y - 45, 10, s < stars);
        if (current) {
          const side = i % 2 ? -1 : 1;
          G.actor('piggy', 'idle', x + side * 62, y + 24, 76);
          G.actor('him', 'idle', x + side * 98, y + 24, 92);
        }
        G.hotspot('node' + level, x - 42, y - 42, 84, 110, () => {
          if (locked) G.audio.play('bump');
          else if (G.scenes[node.scene]) G.go(node.scene);
          else G.react('soon', { force: true, y: 66 });
        });
      });
      G.muteButton(G.W - 52, 12);
      G.button('home', 12, 12, 40, 40, '‹', () => G.go('title'), { size: 26 });
    }
  };
})();
