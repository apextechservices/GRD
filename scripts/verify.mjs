// Runs unit tests, the type check and the production build side by side.
import { spawn } from 'node:child_process';

const jobs = {
  test: ['node_modules/vitest/vitest.mjs', 'run'],
  check: ['node_modules/astro/bin/astro.mjs', 'check'],
  build: ['node_modules/astro/bin/astro.mjs', 'build'],
};

const run = ([name, args]) =>
  new Promise((done) => {
    const start = Date.now();
    let out = '';
    const p = spawn(process.execPath, args, { env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', NO_COLOR: '1' } });
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => done({ name, code, out, s: ((Date.now() - start) / 1000).toFixed(1) }));
  });

const results = await Promise.all(Object.entries(jobs).map(run));
for (const r of results) {
  const lines = r.out.trim().split('\n').filter((l) => !/\.(avif|webp|jpg|jpeg|png) /.test(l));
  console.log(`\n== ${r.name}: ${r.code === 0 ? 'passed' : 'FAILED'} in ${r.s}s`);
  console.log(lines.slice(r.code === 0 ? -8 : -60).join('\n'));
}
process.exit(results.some((r) => r.code) ? 1 : 0);
