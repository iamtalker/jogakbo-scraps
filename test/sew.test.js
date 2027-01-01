// 그림의 자리는 보지 않고, 인쇄되는 '자를 크기'와 '잇는 차례'만으로 꿰매 본다
const test = require('node:test'), A = require('node:assert'), P = require('../piece.js');
test('적힌 대로 잘라 차례로 이으면 적힌 크기의 보가 된다', () => {
  const r = P.rng(2027), key = v => [...v].sort((x, y) => x - y).join();
  for (let n = 0; n < 200; n++) {
    const S = Array.from({ length: 3 + Math.floor(r() * 14) }, () => [60 + Math.round(r() * 240), 50 + Math.round(r() * 180)]), seam = [0, 5, 7, 10][Math.floor(r() * 4)];
    const M = P.make(S, { seam, square: r() < .6, seed: n + 1, tries: 60 }), G = new Map(M.cut.map(c => [String(c.id), [[c.w, c.h], [c.h, c.w]]])); // 놓는 방향은 모르므로 둘 다
    for (const c of M.cut) A.ok(c.w <= S[c.id][0] + 1e-9 && c.h <= S[c.id][1] + 1e-9);
    let last = String(M.cut[0].id);
    for (const [a, b] of M.st) {
      const out = new Map(), x = G.get(key(a)), y = G.get(key(b)); A.ok(x && y, '앞에서 이은 덩이만 쓴다');
      for (const [w, h] of x) for (const [v, k] of y) if (Math.abs(h - k) < 1e-6) { const s = w + v - 2 * seam; out.set(s + ',' + h, [s, h]); out.set(h + ',' + s, [h, s]); }
      A.ok(out.size, '맞댄 변의 길이가 같다'); G.delete(key(a)); G.delete(key(b)); last = key([...a, ...b]); G.set(last, [...out.values()]);
    }
    A.equal(G.size, 1); A.ok(G.get(last).some(([w, h]) => Math.abs(w - 2 * seam - M.w) < 1e-6 && Math.abs(h - 2 * seam - M.h) < 1e-6), '끝 크기');
  }
});
