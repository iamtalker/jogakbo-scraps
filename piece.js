// 자투리 천을 곧은 솔기로만 이어 네모난 보를 짠다. 길이는 mm.
(function (root) {
  'use strict';
  function rng(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // 덩이: {w, h, ps: [{id, x, y, w, h, turn}], st: 잇는 차례}. st 하나는 [앞 덩이의 천들, 뒤 덩이의 천들]
  const turn = b => ({ w: b.h, h: b.w, st: b.st, ps: b.ps.map(p => ({ id: p.id, x: p.y, y: p.x, w: p.h, h: p.w, turn: !p.turn })) });
  // 높이를 H로 줄인다. low면 위쪽을, 아니면 아래쪽을 자른다. 조각이 min보다 얇아지면 못 한다
  function trim(b, H, min, low) {
    if (b.h - H < 1e-9) return b;
    const a = low ? b.h - H : 0, z = a + H, ps = [];
    for (const p of b.ps) { const y = Math.max(p.y, a), e = Math.min(p.y + p.h, z); if (e - y < min) return null; ps.push({ ...p, y: y - a, h: e - y }); }
    return { w: b.w, h: H, ps, st: b.st };
  }
  function join(a, b, min, r) {   // 옆으로 잇는다
    const H = Math.min(a.h, b.h), p = trim(a, H, min, r() < 0.5), q = trim(b, H, min, r() < 0.5); if (!p || !q) return null;
    return { w: a.w + b.w, h: H, ps: p.ps.concat(q.ps.map(k => ({ ...k, x: k.x + a.w }))), st: a.st.concat(b.st, [[a.ps.map(k => k.id), b.ps.map(k => k.id)]]) };
  }
  // 마지막에 모양을 맞춘다. square면 정사각형으로 자른다
  function finish(b, square, min, r) {
    if (!square) return b; const s = Math.min(b.w, b.h); let c = trim(b, s, min, r() < 0.5); if (!c) return null; c = trim(turn(c), s, min, r() < 0.5); return c && turn(c);
  }
  const area = b => b.w * b.h;
  /* scraps: [[가로, 세로]] 자르지 않은 천의 크기. seam: 시접. 잘린 천은 완성 크기 + 시접*2.
     두 덩이를 골라 긴 쪽을 짧은 쪽에 맞추어 잘라 잇기를 되풀이한다. 버리는 것이 적은 짝을 고르되 조금씩 흔들어 여러 번 해 보고 가장 넓은 것을 남긴다. */
  function make(scraps, o) {
    const { seam = 7, min = 15, square = true, seed = 1, tries = 300, slim = 1.7 } = o || {}, base = [];
    scraps.forEach(([w, h], id) => { const a = w - 2 * seam, b = h - 2 * seam; if (a >= min && b >= min) base.push({ w: a, h: b, st: [], ps: [{ id, x: 0, y: 0, w: a, h: b, turn: false }] }); });
    const total = base.reduce((s, b) => s + area(b), 0); let best = null;
    const see = (b, r) => { const f = finish(b, square, min, r); if (!f) return; const shape = Math.max(f.w / f.h, f.h / f.w), v = area(f) / (shape > slim ? shape / slim : 1); if (!best || v > best.v + 1e-6) best = { ...f, v }; };
    for (let t = 0; t < tries; t++) {
      const r = rng(seed * 7919 + t), wild = t % 5 * 0.12; let L = base.slice(); L.forEach(b => see(b, r));
      while (L.length > 1) {
        let pick = null, bs = Infinity;
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (let k = 0; k < 4; k++) {
          const a = L[i], b = L[j], ah = k & 1 ? a.w : a.h, aw = k & 1 ? a.h : a.w, bh = k & 2 ? b.w : b.h, bw = k & 2 ? b.h : b.w, H = Math.min(ah, bh), W = aw + bw;
          const waste = (ah - H) * aw + (bh - H) * bw, long = Math.max(W / H, H / W), big = W * H;
          const s = waste / (big + waste) + 0.05 * Math.max(0, long - 1.8) + 0.25 * big / total + wild * r();
          if (s < bs) { bs = s; pick = [i, j, k]; }
        }
        const [i, j, k] = pick, a = k & 1 ? turn(L[i]) : L[i], b = k & 2 ? turn(L[j]) : L[j], c = join(a, b, min, r);
        if (!c) { L.splice(area(L[i]) < area(L[j]) ? i : j, 1); continue; }   // 얇아져서 못 이으면 작은 쪽을 남겨 둔다
        L = L.filter((_, n) => n !== i && n !== j); L.push(c); see(c, r);
      }
    }
    if (!best) return null;
    const used = new Set(best.ps.map(p => p.id));
    return { w: best.w, h: best.h, ps: best.ps, st: best.st, seam, total, use: area(best) / total, left: scraps.map((_, i) => i).filter(i => !used.has(i)),
      cut: best.ps.map(p => ({ id: p.id, w: (p.turn ? p.h : p.w) + 2 * seam, h: (p.turn ? p.w : p.h) + 2 * seam })) };
  }
  const api = { make, rng, trim, turn, join };
  if (typeof module !== 'undefined') module.exports = api; else root.Piece = api;
})(this);
