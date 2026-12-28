import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.NODE_ENV = 'test';
const { default: app } = await import('../src/app.js');

const request = (server, path, method = 'GET') =>
  new Promise((resolve, reject) => {
    const { port } = server.address();
    const req = http.request({ hostname: '127.0.0.1', port, path, method }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, json: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });

test('EMS API smoke tests', async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());

  await t.test('GET /api/health returns 200 OK', async () => {
    const res = await request(server, '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.success, true);
    assert.equal(res.json.service, 'EMS API');
  });

  await t.test('GET /api/employees requires authentication (401)', async () => {
    const res = await request(server, '/api/employees');
    assert.equal(res.status, 401);
    assert.equal(res.json.success, false);
  });

  await t.test('GET /api/unknown returns 404 JSON error', async () => {
    const res = await request(server, '/api/nonexistent-route');
    assert.equal(res.status, 404);
    assert.equal(res.json.success, false);
  });
});
