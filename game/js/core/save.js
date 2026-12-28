// Progress kept on the phone. Works (without saving) if storage is blocked.
(function () {
  const KEY = 'piggy-quest-v1';
  let data = { unlocked: 1, stars: {}, muted: false };
  try { Object.assign(data, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* ignore */ }

  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ } };

  G.save = {
    get data() { return data; },
    finish(level, stars) {
      data.stars[level] = Math.max(stars, data.stars[level] || 0);
      data.unlocked = Math.max(data.unlocked, level + 1);
      write();
    },
    toggleMute() {
      data.muted = !data.muted;
      G.audio.setMuted(data.muted);
      write();
    }
  };
})();
