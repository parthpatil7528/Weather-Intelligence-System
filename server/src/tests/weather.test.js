import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('Weather API endpoints', () => {
  it('rejects search without query', async () => {
    const res = await request(app).get('/api/weather/search');
    expect(res.status).toBe(400);
  });

  it('searches locations successfully', async () => {
    const res = await request(app).get('/api/weather/search?q=London');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('results');
    expect(Array.isArray(res.body.results)).toBe(true);
  });
});
