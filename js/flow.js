/* Lattice Boltzmann (D2Q9, BGK) flow past a cylinder, drawn as vorticity.
   Starts from a developed state stored in flow-state.js. */
(function (root) {
  const W = 320, H = 100, R = 8, U = 0.1, RE = 110;
  const NU = U * 2 * R / RE, OMEGA = 1 / (3 * NU + 0.5);
  const CX = [0, 1, 0, -1, 0, 1, -1, -1, 1], CY = [0, 0, 1, 0, -1, 1, 1, -1, -1];
  const WT = [4/9, 1/9, 1/9, 1/9, 1/9, 1/36, 1/36, 1/36, 1/36];
  const OPP = [0, 3, 4, 1, 2, 7, 8, 5, 6];

  function create(cx, cy) {
    const N = W * H;
    let f = [], g = [];
    for (let k = 0; k < 9; k++) { f.push(new Float32Array(N)); g.push(new Float32Array(N)); }
    const ux = new Float32Array(N), uy = new Float32Array(N), solid = new Uint8Array(N);
    const s = { W, H, R, cx, cy, ux, uy, solid };
    const feq = (k, r, u, v) => { const c = 3 * (CX[k]*u + CY[k]*v); return WT[k] * r * (1 + c + c*c/2 - 1.5*(u*u + v*v)); };
    const mask = () => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      solid[y*W+x] = (x-s.cx)**2 + (y-s.cy)**2 <= R*R ? 1 : 0; };
    s.fill = () => { for (let i = 0; i < N; i++) for (let k = 0; k < 9; k++) f[k][i] = feq(k, 1, ux[i], uy[i]); };
    s.move = (x, y) => {
      const old = solid.slice(); s.cx = x; s.cy = y; mask();
      for (let i = 0; i < N; i++) if (solid[i] !== old[i]) { ux[i] = uy[i] = 0; for (let k = 0; k < 9; k++) f[k][i] = WT[k]; }
    };
    s.step = () => {
      for (let k = 0; k < 9; k++) {                       // stream; top and bottom are periodic
        const a = f[k], b = g[k], dx = CX[k], dy = CY[k];
        for (let y = 0; y < H; y++) {
          const src = ((y - dy + H) % H) * W, dst = y * W;
          for (let x = 1; x < W - 1; x++) b[dst + x] = a[src + x - dx];
          b[dst] = feq(k, 1, U, 0);
          b[dst + W - 1] = a[src + W - 2];
        }
      }
      const [g0,g1,g2,g3,g4,g5,g6,g7,g8] = g;
      for (let i = 0; i < N; i++) {
        if (solid[i]) {                                   // bounce back
          let t = g1[i]; g1[i] = g3[i]; g3[i] = t; t = g2[i]; g2[i] = g4[i]; g4[i] = t;
          t = g5[i]; g5[i] = g7[i]; g7[i] = t; t = g6[i]; g6[i] = g8[i]; g8[i] = t;
          ux[i] = uy[i] = 0; continue;
        }
        const r = g0[i]+g1[i]+g2[i]+g3[i]+g4[i]+g5[i]+g6[i]+g7[i]+g8[i];
        const u = (g1[i]+g5[i]+g8[i]-g3[i]-g6[i]-g7[i]) / r, v = (g2[i]+g5[i]+g6[i]-g4[i]-g7[i]-g8[i]) / r;
        ux[i] = u; uy[i] = v;
        const q = 1 - 1.5*(u*u + v*v), a = r/9, d = r/36, o = OMEGA;
        const p = u + v, m = u - v;
        g0[i] += o*(4*a*q - g0[i]);
        g1[i] += o*(a*(q + 3*u + 4.5*u*u) - g1[i]); g3[i] += o*(a*(q - 3*u + 4.5*u*u) - g3[i]);
        g2[i] += o*(a*(q + 3*v + 4.5*v*v) - g2[i]); g4[i] += o*(a*(q - 3*v + 4.5*v*v) - g4[i]);
        g5[i] += o*(d*(q + 3*p + 4.5*p*p) - g5[i]); g7[i] += o*(d*(q - 3*p + 4.5*p*p) - g7[i]);
        g8[i] += o*(d*(q + 3*m + 4.5*m*m) - g8[i]); g6[i] += o*(d*(q - 3*m + 4.5*m*m) - g6[i]);
      }
      const t = f; f = g; g = t;
    };
    mask();
    return s;
  }
  root.Flow = { create, W, H, R, U, RE };
})(typeof window === 'undefined' ? globalThis : window);
