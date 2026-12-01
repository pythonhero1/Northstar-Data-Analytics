#!/usr/bin/env node
/**
 * Local TEST destination for the enquiry form. Not for production.
 * Runs the same validator as the browser (src/lib/enquiry.ts) server-side, so it
 * doubles as a reference for the production delivery adapter. Stores nothing.
 *
 *   node scripts/mock-enquiry-server.mjs            # listens on :4399
 *   POST /enquiry           -> 200 {ok} | 422 {errors} | 400 spam
 *   POST /__mode {"fail":n} -> next n enquiries return 500 (retry testing)
 *   GET  /__received        -> count of accepted enquiries (no payloads kept)
 */
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateEnquiry } from '../src/lib/enquiry.ts';

const PORT = Number(process.env.MOCK_PORT || 4399);
const root = fileURLToPath(new URL('..', import.meta.url));
const serviceIds = [...readFileSync(`${root}src/data/services.yaml`, 'utf8').matchAll(/^- id: (.+)$/gm)].map((m) => m[1].trim());
let failNext = 0;
let received = 0;

const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS' });
  res.end(JSON.stringify(body));
};
const readBody = (req) => new Promise((resolve) => { let b = ''; req.on('data', (c) => { b += c; if (b.length > 20000) req.destroy(); }); req.on('end', () => resolve(b)); });

createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.method === 'GET' && req.url === '/__received') return send(res, 200, { received });
  if (req.method === 'POST' && req.url === '/__mode') { const b = JSON.parse((await readBody(req)) || '{}'); failNext = Number(b.fail) || 0; received = b.reset ? 0 : received; return send(res, 200, { failNext }); }
  if (req.method === 'POST' && req.url === '/enquiry') {
    let input;
    try { input = JSON.parse(await readBody(req)); } catch { return send(res, 400, { error: 'invalid_json' }); }
    if (failNext > 0) { failNext--; return send(res, 500, { error: 'simulated_failure' }); }
    const r = validateEnquiry(input, serviceIds);
    if (!r.ok) return r.spam ? send(res, 400, { error: 'rejected' }) : send(res, 422, { errors: r.errors });
    received++;
    return send(res, 200, { ok: true });
  }
  send(res, 404, { error: 'not_found' });
}).listen(PORT, () => console.log(`Mock enquiry destination on http://localhost:${PORT}/enquiry (${serviceIds.length} services)`));
