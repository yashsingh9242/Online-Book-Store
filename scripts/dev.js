const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const serverDir = path.join(rootDir, 'server');
const clientDir = path.join(rootDir, 'client');

const COLORS = {
  reset: '\x1b[0m',
  backend: '\x1b[36m',
  frontend: '\x1b[35m',
  err: '\x1b[31m',
  info: '\x1b[32m',
};

function prefixStream(stream, label, color, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      target.write(`${color}[${label}]${COLORS.reset} ${line}\n`);
    }
  });
  stream.on('end', () => {
    if (buffer) {
      target.write(`${color}[${label}]${COLORS.reset} ${buffer}\n`);
    }
  });
}

function resolveServiceCommand(service) {
  if (service === 'backend') {
    const nodemonBin = path.join(serverDir, 'node_modules', 'nodemon', 'bin', 'nodemon.js');
    if (fs.existsSync(nodemonBin)) {
      return { cmd: process.execPath, args: [nodemonBin, 'server.js'], cwd: serverDir };
    }
    return { cmd: process.execPath, args: [path.join(serverDir, 'server.js')], cwd: serverDir };
  }

  const viteBin = path.join(clientDir, 'node_modules', 'vite', 'bin', 'vite.js');
  if (fs.existsSync(viteBin)) {
    return { cmd: process.execPath, args: [viteBin, '--port', '5173'], cwd: clientDir };
  }

  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  return { cmd: npmCmd, args: ['run', 'dev'], cwd: clientDir, shell: process.platform === 'win32' };
}

function terminateChild(child) {
  if (!child || child.killed || child.exitCode !== null) return;
  if (process.platform === 'win32') {
    try {
      execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' });
    } catch {
      // Child already exited
    }
  } else {
    child.kill('SIGTERM');
  }
}

console.log(`${COLORS.info}Starting BookNest Backend (port 5000) & Frontend (port 5173)...${COLORS.reset}`);

const backendSpec = resolveServiceCommand('backend');
const frontendSpec = resolveServiceCommand('frontend');

const backend = spawn(backendSpec.cmd, backendSpec.args, {
  cwd: backendSpec.cwd,
  stdio: ['inherit', 'pipe', 'pipe'],
  shell: Boolean(backendSpec.shell),
});

const frontend = spawn(frontendSpec.cmd, frontendSpec.args, {
  cwd: frontendSpec.cwd,
  stdio: ['inherit', 'pipe', 'pipe'],
  shell: Boolean(frontendSpec.shell),
});

prefixStream(backend.stdout, 'BACKEND ', COLORS.backend, process.stdout);
prefixStream(backend.stderr, 'BACKEND ', COLORS.err, process.stderr);
prefixStream(frontend.stdout, 'FRONTEND', COLORS.frontend, process.stdout);
prefixStream(frontend.stderr, 'FRONTEND', COLORS.err, process.stderr);

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  terminateChild(backend);
  terminateChild(frontend);
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

backend.on('exit', (code) => {
  if (!shuttingDown) {
    console.error(`${COLORS.err}[BACKEND ] exited with code ${code}. Stopping frontend...${COLORS.reset}`);
    shutdown(code ?? 1);
  }
});

frontend.on('exit', (code) => {
  if (!shuttingDown) {
    console.error(`${COLORS.err}[FRONTEND] exited with code ${code}. Stopping backend...${COLORS.reset}`);
    shutdown(code ?? 1);
  }
});
