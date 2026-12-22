/**
 * Splits a skyline photo into the two layers the home page opening needs:
 *   src/assets/photos/hero-sky.jpg    the sky alone, filled in behind the buildings
 *   src/assets/photos/hero-city.webp  the buildings and ground, with the sky cut away
 *
 * Usage: npm run hero -- "path/to/photo.jpg" [horizon]
 * `horizon` is how far down the photo the sky can reach, from 0 to 1 (default 0.37).
 */
import sharp from 'sharp';

const [file, horizonArg] = process.argv.slice(2);
if (!file) { console.error('Usage: npm run hero -- "path/to/photo.jpg" [horizon]'); process.exit(1); }
const horizon = Number(horizonArg ?? 0.37);
const source = await sharp(file).metadata();
const W = source.width >= 1920 ? Math.min(source.width, 2560) : 1920;
const H = Math.round((W * 3) / 4); // the page expects 4:3
if (source.width < 1920) console.warn(`This photo is only ${source.width} px wide, so it will look soft. Use one at least 1920 px wide.`);

const base = sharp(file).resize(W, H, { fit: 'cover', position: 'top', kernel: 'lanczos3' }).removeAlpha();
const photo = await base.clone().sharpen({ sigma: 1.4, m1: 0.4, m2: 1.6 }).raw().toBuffer();
const calm = await base.clone().median(5).blur(1.2).raw().toBuffer();

// 1. Sky: grow down from the top edge while the colour changes only gradually, or stays strongly blue (cloud bands).
const N = W * H, limit = Math.round(H * horizon), sky = new Uint8Array(N), queue = new Int32Array(N);
let head = 0, tail = 0;
for (let x = 0; x < W; x++) { sky[x] = 1; queue[tail++] = x; }
const step = (a, b) => Math.abs(calm[a * 3] - calm[b * 3]) + Math.abs(calm[a * 3 + 1] - calm[b * 3 + 1]) + Math.abs(calm[a * 3 + 2] - calm[b * 3 + 2]);
const blue = (j) => calm[j * 3 + 2] - calm[j * 3] > 120;
while (head < tail) {
  const i = queue[head++], x = i % W, y = (i - x) / W;
  for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
    if (nx < 0 || nx >= W || ny < 0 || ny >= limit) continue;
    const j = ny * W + nx;
    if (!sky[j] && (step(i, j) <= 7 || blue(j))) { sky[j] = 1; queue[tail++] = j; }
  }
}

// 2. Fit a smooth colour surface to the sky, to fill in behind the buildings.
const basis = (x, y) => { const u = x / W - 0.5, v = y / limit; return [1, u, v, u * u, u * v, v * v, v * v * v, u * u * v, v ** 4]; };
const K = 9, A = Array.from({ length: K }, () => new Float64Array(K + 3));
for (let y = 0; y < limit; y += 4) for (let x = 0; x < W; x += 4) {
  const i = y * W + x;
  if (!sky[i]) continue;
  const b = basis(x, y);
  for (let r = 0; r < K; r++) { for (let c = 0; c < K; c++) A[r][c] += b[r] * b[c]; for (let c = 0; c < 3; c++) A[r][K + c] += b[r] * calm[i * 3 + c]; }
}
for (let p = 0; p < K; p++) {
  let best = p;
  for (let r = p + 1; r < K; r++) if (Math.abs(A[r][p]) > Math.abs(A[best][p])) best = r;
  [A[p], A[best]] = [A[best], A[p]];
  for (let r = 0; r < K; r++) { if (r === p) continue; const f = A[r][p] / A[p][p]; for (let c = p; c < K + 3; c++) A[r][c] -= f * A[p][c]; }
}
const fit = Array.from({ length: 3 }, (_, c) => A.map((row, r) => row[K + c] / row[r]));

// 3. Thin things the flood ran past, such as crane arms: anything clearly lighter than the sky, if it touches a building.
const skyAt = (x, y) => { const b = basis(x, Math.min(y, limit)); return fit.map((f) => f.reduce((sum, k, n) => sum + k * b[n], 0)); };
const odd = new Uint8Array(N);
for (let y = 0; y < limit; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (sky[i]) { const f = skyAt(x, y); odd[i] = photo[i * 3] - f[0] > 34 && Math.hypot(photo[i * 3] - f[0], photo[i * 3 + 1] - f[1], photo[i * 3 + 2] - f[2]) > 44 ? 1 : 0; } }
head = tail = 0;
for (let i = 0; i < limit * W; i++) if (!sky[i]) queue[tail++] = i;
while (head < tail) { const i = queue[head++]; for (const j of [i + 1, i - 1, i + W, i - W, i + 2, i - 2]) if (j >= 0 && j < limit * W && odd[j] && sky[j]) { sky[j] = 0; queue[tail++] = j; } }
// Specks that touch nothing are noise.
const seen = new Uint8Array(N); head = tail = 0;
for (let x = 0; x < W; x++) { const i = (H - 1) * W + x; seen[i] = 1; queue[tail++] = i; }
while (head < tail) { const i = queue[head++], x = i % W; for (const j of [x < W - 1 ? i + 1 : -1, x > 0 ? i - 1 : -1, i + W, i - W]) if (j >= 0 && j < N && !sky[j] && !seen[j]) { seen[j] = 1; queue[tail++] = j; } }
let roof = limit;
for (let i = 0; i < limit * W; i++) { if (!seen[i]) sky[i] = 1; else roof = Math.min(roof, Math.floor(i / W)); }

// 4. Soft-edged mask, pulled in slightly so no sky colour clings to the roofs.
const cityMask = Buffer.alloc(N);
for (let i = 0; i < N; i++) cityMask[i] = sky[i] ? 0 : 255;
const soft = (sigma) => sharp(cityMask, { raw: { width: W, height: H, channels: 1 } }).blur(sigma).toColourspace('b-w').raw().toBuffer();
const edge = await soft(1.4);

const city = Buffer.alloc(N * 4), plate = Buffer.alloc(N * 3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, f = skyAt(x, y);
  const keep = Math.max(0, Math.min(1, (roof * 0.92 - y) / (roof * 0.4))); // real sky up high, fitted sky from the rooftops down
  for (let c = 0; c < 3; c++) {
    city[i * 4 + c] = photo[i * 3 + c];
    plate[i * 3 + c] = Math.max(0, Math.min(255, calm[i * 3 + c] * keep + f[c] * (1 - keep)));
  }
  city[i * 4 + 3] = Math.max(0, Math.min(255, (edge[i] - 140) * 2.6));
}
await sharp(city, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile('src/assets/photos/hero-city.webp');
await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toFile('src/assets/photos/hero-sky.jpg');
console.log(`Made ${W} x ${H} sky and city layers.`);
