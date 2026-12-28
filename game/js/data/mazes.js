// Level 1 gardens. Each is generated from a fixed seed, so it is the same every time
// and always solvable. Change a seed to get a different garden.
(function () {
  const STAGES = [
    { name: 'The Little Garden', cols: 7, rows: 9, seed: 7, flowers: 3, bees: 0, braid: 0.3 },
    { name: 'The Busy Garden', cols: 9, rows: 11, seed: 21, flowers: 5, bees: 1, braid: 0.5 },
    { name: 'The Secret Garden', cols: 9, rows: 13, seed: 5, flowers: 6, bees: 2, braid: 0.6 }
  ];
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function rng(seed) {
    return function () {
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function distances(grid, from) {
    const dist = grid.map(row => row.map(() => -1));
    const queue = [from];
    dist[from[1]][from[0]] = 0;
    while (queue.length) {
      const [c, r] = queue.shift();
      for (const [dc, dr] of DIRS) {
        const x = c + dc, y = r + dr;
        if (grid[y] && grid[y][x] === 0 && dist[y][x] < 0) {
          dist[y][x] = dist[r][c] + 1;
          queue.push([x, y]);
        }
      }
    }
    return dist;
  }

  function build(index) {
    const cfg = STAGES[index], { cols, rows } = cfg, random = rng(cfg.seed);
    const pick = list => list[Math.floor(random() * list.length)];
    const grid = Array.from({ length: rows }, () => Array(cols).fill(1));   // 1 = hedge

    // Carve passages with a depth-first walk over the odd cells.
    const stack = [[1, rows - 2]];
    grid[rows - 2][1] = 0;
    while (stack.length) {
      const [c, r] = stack[stack.length - 1];
      const next = DIRS.map(([dc, dr]) => [c + dc * 2, r + dr * 2, c + dc, r + dr])
        .filter(([x, y]) => x > 0 && y > 0 && x < cols - 1 && y < rows - 1 && grid[y][x] === 1);
      if (!next.length) { stack.pop(); continue; }
      const [x, y, mx, my] = pick(next);
      grid[my][mx] = grid[y][x] = 0;
      stack.push([x, y]);
    }
    // Open some dead ends into loops so there is more than one way round.
    for (let r = 1; r < rows - 1; r += 2) {
      for (let c = 1; c < cols - 1; c += 2) {
        const walls = DIRS.filter(([dc, dr]) => grid[r + dr][c + dc] === 1);
        if (walls.length < 3 || random() > cfg.braid) continue;
        const options = walls.filter(([dc, dr]) => {
          const x = c + dc * 2, y = r + dr * 2;
          return x > 0 && y > 0 && x < cols - 1 && y < rows - 1;
        });
        if (options.length) { const [dc, dr] = pick(options); grid[r + dr][c + dc] = 0; }
      }
    }

    const start = [1, rows - 2];
    const gate = [cols - 2, 0];          // he waits here, above the top row
    grid[0][cols - 2] = 0;

    const open = [];
    for (let r = 1; r < rows - 1; r++) for (let c = 1; c < cols - 1; c++) if (!grid[r][c]) open.push([c, r]);

    // Spread the flowers as far from each other as possible.
    const flowers = [], taken = [start, gate];
    while (flowers.length < cfg.flowers) {
      const maps = taken.map(t => distances(grid, t));
      let best = null, bestScore = -1;
      for (const [c, r] of open) {
        const score = Math.min(...maps.map(m => m[r][c])) + random() * 0.5;
        if (score > bestScore) { best = [c, r]; bestScore = score; }
      }
      flowers.push(best);
      taken.push(best);
    }

    // Bees patrol straight corridors away from the start.
    const fromStart = distances(grid, start);
    const corridors = [];
    for (const [dc, dr] of [[1, 0], [0, 1]]) {
      for (const [c, r] of open) {
        if (grid[r - dr][c - dc] === 0 && r - dr > 0) continue;            // not the first cell
        const cells = [];
        for (let x = c, y = r; y < rows - 1 && x < cols - 1 && !grid[y][x]; x += dc, y += dr) cells.push([x, y]);
        if (cells.length >= 3 && cells.every(([x, y]) => fromStart[y][x] >= 4)) {
          corridors.push({ a: cells[0], b: cells[cells.length - 1] });
        }
      }
    }
    const bees = [];
    while (bees.length < cfg.bees && corridors.length) {
      const [bee] = corridors.splice(Math.floor(random() * corridors.length), 1);
      const far = bees.every(o => Math.abs(o.a[0] - bee.a[0]) + Math.abs(o.a[1] - bee.a[1]) >= 4);
      if (far) bees.push(bee);
    }

    return { name: cfg.name, cols, rows, grid, start, gate, flowers, bees };
  }

  window.MAZES = { count: STAGES.length, build, distances };
})();
