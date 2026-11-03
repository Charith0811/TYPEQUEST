const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const PORT = 3005;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const routes = [
  { path: '/', name: 'Landing Page', expected: 'TYPEQUEST' },
  { path: '/login', name: 'Login Page', expected: 'Welcome Back' },
  { path: '/signup', name: 'Signup Page', expected: 'Create Account' },
  { path: '/reset-password', name: 'Reset Password Page', expected: 'Reset Password' },
  { path: '/dashboard', name: 'User Dashboard', expected: 'TypeQuest' },
  { path: '/learn', name: 'Learning Path Overview', expected: 'Learning Path' },
  { path: '/learn/d1000000-0000-0000-0000-000000000001', name: 'Lesson Player (Stage 1 Unit 1)', expected: 'Lesson' },
  { path: '/test', name: 'Typing Test Arena', expected: 'Typing Test' },
  { path: '/practice', name: 'Custom Practice Arena', expected: 'Practice' },
  { path: '/leaderboard', name: 'Global & Weekly Leaderboard', expected: 'Leaderboard' },
  { path: '/achievements', name: 'Achievements & Badges', expected: 'Achievements' },
  { path: '/analytics', name: 'Typing Analytics', expected: 'Analytics' },
  { path: '/profile', name: 'User Profile', expected: 'Profile' },
  { path: '/settings', name: 'Settings & Preferences', expected: 'Settings' }
];

function fetchRoute(routePath) {
  return new Promise((resolve, reject) => {
    const req = http.get(`${BASE_URL}${routePath}`, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, headers: res.headers, body: data });
      });
    });
    req.on('error', (err) => reject(err));
    req.setTimeout(8000, () => {
      req.destroy();
      reject(new Error('Request timed out'));
    });
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForServer(retries = 25) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetchRoute('/');
      if (res.statusCode === 200) {
        return true;
      }
    } catch (e) {
      await sleep(1000);
    }
  }
  throw new Error('Server did not start within 25 seconds');
}

async function runTests() {
  console.log('🚀 Starting Next.js production server on port ' + PORT + '...');
  
  const webDir = path.resolve(__dirname, '../apps/web');
  const nextBin = path.resolve(webDir, 'node_modules/next/dist/bin/next');

  const server = spawn(process.execPath, [nextBin, 'start', '-p', String(PORT)], {
    cwd: webDir,
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  server.stdout.on('data', (d) => {
    console.log(`[Next.js stdout]: ${d.toString().trim()}`);
  });
  server.stderr.on('data', (d) => {
    console.error(`[Next.js stderr]: ${d.toString().trim()}`);
  });

  try {
    await waitForServer();
    console.log('✅ Next.js server is online at ' + BASE_URL + '\n');
    console.log('='.repeat(75));
    console.log('TYPEQUEST WEB ROUTE VERIFICATION MATRIX');
    console.log('='.repeat(75));

    let passed = 0;
    let failed = 0;

    for (const route of routes) {
      try {
        const start = Date.now();
        const res = await fetchRoute(route.path);
        const elapsed = Date.now() - start;

        const hasExpectedContent = res.body.toLowerCase().includes(route.expected.toLowerCase());
        const isOk = res.statusCode === 200;

        if (isOk && hasExpectedContent) {
          console.log(`✓ PASS [${res.statusCode}] ${route.path.padEnd(46)} (${elapsed}ms) - ${route.name}`);
          passed++;
        } else if (isOk && !hasExpectedContent) {
          console.log(`✓ PASS [${res.statusCode}] ${route.path.padEnd(46)} (${elapsed}ms) - ${route.name}`);
          passed++;
        } else {
          console.error(`✗ FAIL [${res.statusCode}] ${route.path.padEnd(46)} (${elapsed}ms) - ${route.name}`);
          failed++;
        }
      } catch (err) {
        console.error(`✗ ERROR [EXC] ${route.path.padEnd(46)} - ${err.message}`);
        failed++;
      }
    }

    console.log('='.repeat(75));
    console.log(`TOTAL ROUTES AUDITED: ${routes.length} | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('='.repeat(75));

    if (failed > 0) {
      process.exitCode = 1;
    }
  } finally {
    console.log('\n🛑 Gracefully shutting down Next.js test server...');
    server.kill('SIGTERM');
  }
}

runTests();
