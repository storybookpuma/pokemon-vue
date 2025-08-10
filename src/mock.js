// Mock muy simple para desarrollo local sin backend real.
// Intercepta fetch a API_URL definido en config.js
import { API_URL } from '../config';

const state = {
  x: 10,
  y: 10,
  direction: 'south',
  pokedex: {}
};

function jsonResponse(data, init = {}) {
  const headers = new Headers(init.headers || {});
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  return new Response(JSON.stringify(data), { status: 200, ...init, headers });
}

async function handleRequest(input, init = {}) {
  const url = typeof input === 'string' ? input : input.url;
  if (!url.startsWith(API_URL)) return null;

  const path = url.substring(API_URL.length);
  const method = (init.method || 'GET').toUpperCase();

  // Rutas mockeadas
  if (path === '/initial_info' && method === 'GET') {
    return jsonResponse(state);
  }
  if (path === '/enter_grass' && method === 'GET') {
    // 30% de probabilidad de encuentro
    const happened = Math.random() < 0.3;
    return jsonResponse({ message: happened ? 'Encuentro salvaje ocurrió' : 'Nada ocurrió' });
  }
  if (path === '/leave_grass' && method === 'GET') {
    return jsonResponse({ ok: true });
  }
  if (path === '/capture' && method === 'GET') {
    return new Response(null, { status: 200 });
  }
  if (path === '/save' && method === 'POST') {
    try {
      const body = typeof input === 'string' ? init.body : await input.text();
      const parsed = body ? JSON.parse(body) : {};
      state.x = parsed.x ?? state.x;
      state.y = parsed.y ?? state.y;
      state.direction = parsed.direction ?? state.direction;
      state.pokedex = parsed.pokedex ?? state.pokedex;
    } catch {
      // ignore
    }
    return new Response(null, { status: 200 });
  }

  // Endpoint especial del proyecto
  if (path === '/my_status_code_is_unknown' && method === 'GET') {
    return new Response(null, { status: 201 });
  }

  return new Response('Not found', { status: 404 });
}

const originalFetch = window.fetch;
window.fetch = async function(input, init) {
  const mocked = await handleRequest(input, init);
  if (mocked) return mocked;
  return originalFetch(input, init);
};


