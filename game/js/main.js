// Boot. Testing shortcuts: ?level=1&stage=3&skip=1
(function () {
  const q = new URLSearchParams(location.search);
  G.skipTalk = q.has('skip');
  G.audio.muted = G.save.data.muted;

  G.scenes.loading = {
    draw() {
      G.sky();
      G.heart(G.W / 2, G.H / 2, 60 + Math.sin(G.time * 6) * 6);
    }
  };
  let ready = false;
  G.start('loading');
  G.load(() => {
    if (ready) return;
    ready = true;
    const level = 'level' + q.get('level');
    if (G.scenes[level]) G.go(level, { stage: Number(q.get('stage')) || 1 });
    else G.go('title');
  });
})();
