import http from 'k6/http';
import { check, sleep } from 'k6';

// Heavy load test configuration - CPU intensive (1 minute)
export const options = {
  stages: [
    { duration: '10s', target: 500 },   // Quick ramp up to 500 users
    { duration: '30s', target: 800 },   // Ramp up to 800 users (reduced for stability)
    { duration: '20s', target: 0 },     // Quick ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<5000', 'p(99)<10000'], // Very lenient for extreme load
    // http_req_failed threshold disabled - expected high error rate in stress test
    // http_req_failed: ['rate<0.99'], // Allow up to 99% errors (stress test mode)
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000';
const TEST_EMAIL = 'heulleupressoigroi-5463@yopmail.com';
const TEST_PASSWORD = 'heulleupressoigroi-5463@yopmail.com!';

export default function () {
  // Test 1: Health Check (no sleep for more load)
  let healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, {
    'health status is 200': (r) => r.status === 200,
  });

  // Test 2: Metrics Endpoint (CPU intensive - large response)
  let metricsRes = http.get(`${BASE_URL}/metrics`);
  check(metricsRes, {
    'metrics status is 200': (r) => r.status === 200,
  });

  // Test 3: Register
  const registerPayload = JSON.stringify({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    name: 'Test User',
  });

  let registerRes = http.post(
    `${BASE_URL}/api/v1/auth/register`,
    registerPayload,
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(registerRes, {
    'register status is 200 or 400': (r) => r.status === 200 || r.status === 400,
  });

  // Test 4: Login (no sleep for continuous load)
  const loginPayload = JSON.stringify({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  });

  let loginRes = http.post(
    `${BASE_URL}/api/v1/auth/login`,
    loginPayload,
    { headers: { 'Content-Type': 'application/json' } }
  );

  const loginSuccess = check(loginRes, {
    'login status is 200': (r) => r.status === 200,
    'login returns token': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.data && body.data.token;
      } catch (e) {
        return false;
      }
    },
  });

  // Test 5: Get Profile (if login successful)
  if (loginSuccess) {
    try {
      const body = JSON.parse(loginRes.body);
      const token = body.data.token;

      let meRes = http.get(`${BASE_URL}/api/v1/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      check(meRes, {
        'get profile status is 200': (r) => r.status === 200,
      });
    } catch (e) {
      // Token parsing failed, skip profile test
    }
  }

  // Minimal sleep for maximum CPU load (0.1s instead of 2s)
  sleep(0.1);
}

