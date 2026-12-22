import { spawn } from 'node:child_process';

const api = spawn(process.execPath, ['server/index.js'], {
  env: { ...process.env, PORT: '8787' },
  stdio: 'inherit',
});

const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const vite = spawn(npx, ['vite'], { stdio: 'inherit', shell: process.platform === 'win32' });

function stop() {
  api.kill();
  vite.kill();
  process.exit(0);
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);
api.on('exit', stop);
vite.on('exit', stop);
