G.scenes.title = {
  draw() {
    if (!G.cover('bg_title', 0, 0, G.W, G.H)) G.sky();
    G.petals();
    const cx = G.W / 2;
    G.text("Piggy's", cx, 82, 50, { color: '#ff5d96', stroke: '#fff' });
    G.text('Memory Quest', cx, 132, 40, { color: '#ff5d96', stroke: '#fff' });
    G.text('A little game with a big love', cx, 172, 18, { color: '#7a3d62' });
    const h = Math.min(470, G.H - 330);
    G.sprite('title_couple', cx, 196 + h + Math.sin(G.time * 2) * 4, h);
    for (let i = 0; i < 5; i++) {
      const t = (G.time * 0.35 + i / 5) % 1;
      G.ctx.globalAlpha = Math.sin(t * Math.PI);
      G.heart(60 + i * 68, G.H - 260 - t * 200, 14);
      G.ctx.globalAlpha = 1;
    }
    G.button('play', cx - 100, G.H - 112, 200, 62, 'Play ♥', () => G.go('map'), { size: 28 });
    G.muteButton(G.W - 52, 12);
  }
};
