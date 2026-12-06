// Open-model load test: requests arrive at a fixed rate whether or not the
// server keeps up, like real users. A closed model (fixed VUs looping) slows
// down when the server slows down and hides your latency (coordinated omission).
//
// Run from lab-kit/:
//   docker compose --profile load run --rm k6 run /scripts/redirects.js
//   docker compose --profile load run --rm -e RATE=2000 k6 run /scripts/redirects.js
import http from 'k6/http';
import { check } from 'k6';

const BASE = __ENV.BASE_URL || 'http://localhost:8080';
const RATE = Number(__ENV.RATE || 500);          // requests per second at the plateau
const CODES = (__ENV.CODES || 'abc123,xyz789,hello1').split(',');

export const options = {
  scenarios: {
    redirects: {
      executor: 'ramping-arrival-rate',
      startRate: Math.max(1, Math.floor(RATE / 10)),
      timeUnit: '1s',
      preAllocatedVUs: 100,
      maxVUs: 2000,                               // if this runs out, k6 reports dropped_iterations
      stages: [
        { target: RATE, duration: '1m' },         // ramp
        { target: RATE, duration: '3m' },         // plateau: read your numbers here
        { target: 0, duration: '30s' },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.001'],
    'http_req_duration{name:redirect}': ['p(99)<50'],
    dropped_iterations: ['count<1'],
  },
  summaryTrendStats: ['p(50)', 'p(95)', 'p(99)', 'max'],
};

export default function () {
  // Skewed access: most traffic goes to a few hot codes, like real links.
  const code = Math.random() < 0.8 ? CODES[0] : CODES[Math.floor(Math.random() * CODES.length)];
  const res = http.get(`${BASE}/r/${code}`, {
    redirects: 0,
    tags: { name: 'redirect' },                   // one tag value, not one per code: keep cardinality low
  });
  check(res, { 'is redirect': (r) => r.status === 301 || r.status === 302 });
}
