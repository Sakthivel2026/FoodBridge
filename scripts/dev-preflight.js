const fs = require('fs');
const net = require('net');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const VITE_LOCK_DIR = path.join(
  ROOT_DIR,
  'my-react-app',
  'node_modules',
  '.vite',
  'lock'
);
const FRONTEND_PORT = 5173;
const BACKEND_PORT = Number(process.env.PORT) || readBackendEnvPort() || 5000;

function readBackendEnvPort() {
  for (const envFile of [
    path.join(ROOT_DIR, 'backend', '.env'),
    path.join(ROOT_DIR, '.env'),
  ]) {
    if (!fs.existsSync(envFile)) continue;
    const content = fs.readFileSync(envFile, 'utf8');
    const match = content.match(/^PORT\s*=\s*(\d+)/m);
    if (match) return Number(match[1]);
  }
  return null;
}

function checkBind(port, host) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', (err) => {
      if (err.code === 'EADDRNOTAVAIL') return resolve(true);
      resolve(false);
    });
    server.once('listening', () => {
      server.close(() => resolve(true));
    });
    server.listen(host ? { port, host } : port);
  });
}

async function isPortAvailable(port) {
  const [wildcardFree, ipv4Free, ipv6Free] = await Promise.all([
    checkBind(port),
    checkBind(port, '127.0.0.1'),
    checkBind(port, '::1'),
  ]);
  return wildcardFree && ipv4Free && ipv6Free;
}

function getProcessName(pid) {
  try {
    if (process.platform === 'win32') {
      const out = execFileSync(
        'tasklist',
        ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'],
        {
          encoding: 'utf8',
          windowsHide: true,
          stdio: ['ignore', 'pipe', 'ignore'],
        }
      ).trim();
      if (!out || out.startsWith('INFO:')) return null;
      const firstCol = out.split(',')[0] || '';
      return firstCol.replace(/"/g, '').trim().toLowerCase();
    }
    const out = execFileSync('ps', ['-p', String(pid), '-o', 'comm='], {
      encoding: 'utf8',
    }).trim();
    return out ? out.toLowerCase() : null;
  } catch {
    return null;
  }
}

async function main() {
  const frontendPortFree = await isPortAvailable(FRONTEND_PORT);
  const backendPortFree = await isPortAvailable(BACKEND_PORT);

  if (fs.existsSync(VITE_LOCK_DIR)) {
    const files = fs
      .readdirSync(VITE_LOCK_DIR)
      .filter((file) => file.endsWith('.json'));

    for (const file of files) {
      const lockPath = path.join(VITE_LOCK_DIR, file);
      let record;
      try {
        record = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      } catch {
        fs.unlinkSync(lockPath);
        continue;
      }

      const pid = record?.pid;
      const procName = pid ? getProcessName(pid) : null;
      const isNodeProcess =
        procName && (procName === 'node.exe' || procName === 'node');

      if (!isNodeProcess || frontendPortFree) {
        fs.unlinkSync(lockPath);
        console.log(
          `[preflight] Removed stale Vite lock (${file}, old PID ${pid}${
            procName ? ` is ${procName}` : ' is not running'
          }).`
        );
      } else {
        console.error(
          `[preflight] Another Vite dev server appears to be running on port ${FRONTEND_PORT} (PID ${pid}). Stop that terminal before running npm run dev.`
        );
        process.exit(1);
      }
    }
  }

  if (!frontendPortFree) {
    console.error(
      `[preflight] Port ${FRONTEND_PORT} is already in use. Stop the process using port ${FRONTEND_PORT} and retry.`
    );
    process.exit(1);
  }

  if (!backendPortFree) {
    console.error(
      `[preflight] Port ${BACKEND_PORT} is already in use. Stop the process using port ${BACKEND_PORT} and retry.`
    );
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('[preflight] Startup check failed:', err.message);
  process.exit(1);
});
