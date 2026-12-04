import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import { createServer } from 'vite';

const PRIMARY = 'https://primary.invalid/api';
const SECONDARY = 'https://secondary.invalid/api';

async function fixture(run) {
  const values = new Map([
    ['token', 'test-token-a'],
    ['role', 'Admin'],
    ['fullName', 'Test User'],
  ]);

  const previous = new Map();

  function install(name, value) {
    previous.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value,
    });
  }

  install('localStorage', {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
    clear: () => values.clear(),
  });

  install('window', {
    location: { pathname: '/dashboard', href: '/dashboard' },
    dispatchEvent: () => true,
  });

  let server;

  try {
    server = await createServer({
      configFile: false,
      envDir: false,
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      define: {
        'import.meta.env.VITE_API_BASE_URL_PRIORITAS':
          JSON.stringify(PRIMARY),
        'import.meta.env.VITE_API_BASE_URL_SECOND':
          JSON.stringify(SECONDARY),
        'import.meta.env.VITE_API_BASE_URL':
          JSON.stringify('/api'),
      },
    });

    const module = await server.ssrLoadModule(
      '/src/shared/api/axios_instance.ts'
    );

    const api = module.default;

    api.defaults.adapter = async () => {
      throw new Error('Mock adapter not configured');
    };

    assert.equal(api.defaults.baseURL, PRIMARY);

    await run({
      api,
      getReferenceData: module.getReferenceData,
      values,
    });
  } finally {
    try {
      await server?.close();
    } finally {
      for (const [name, descriptor] of previous) {
        if (descriptor) {
          Object.defineProperty(globalThis, name, descriptor);
        } else {
          delete globalThis[name];
        }
      }
    }
  }
}

function success(config, data = { ok: true }) {
  return {
    config,
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
  };
}

function networkError(config) {
  return new axios.AxiosError(
    'Network Error', 'ERR_NETWORK', config
  );
}

function unauthorized(config) {
  return new axios.AxiosError(
    'Unauthorized',
    'ERR_BAD_REQUEST',
    config,
    undefined,
    {
      ...success(config),
      status: 401,
      statusText: 'Unauthorized',
    }
  );
}

test('GET failover preserves one timestamp', async () => {
  await fixture(async ({ api }) => {
    const calls = [];

    api.defaults.adapter = async config => {
      calls.push({
        baseURL: config.baseURL,
        url: config.url,
      });

      if (calls.length === 1) throw networkError(config);

      return success(config);
    };

    await api.get('/departments');

    assert.equal(calls.length, 2);
    assert.equal(calls[0].baseURL, PRIMARY);
    assert.equal(calls[1].baseURL, SECONDARY);
    assert.equal(calls[0].url, calls[1].url);
    assert.equal((calls[1].url.match(/_t=/g) || []).length, 1);
  });
});

test('mutations are not replayed', async () => {
  await fixture(async ({ api }) => {
    let calls = 0;

    api.defaults.adapter = async config => {
      calls++;
      throw networkError(config);
    };

    for (const method of ['post', 'put', 'patch', 'delete']) {
      await assert.rejects(
        api.request({ method, url: '/test' }),
        /Network Error/
      );
    }

    assert.equal(calls, 4);
    assert.equal(api.defaults.baseURL, PRIMARY);
  });
});

test('cancellation does not trigger failover', async () => {
  await fixture(async ({ api }) => {
    let calls = 0;

    api.defaults.adapter = async config => {
      calls++;
      throw new axios.CanceledError('Cancelled', config);
    };

    await assert.rejects(
      api.get('/departments'),
      error => axios.isCancel(error)
    );

    assert.equal(calls, 1);
    assert.equal(api.defaults.baseURL, PRIMARY);
  });
});

test('old session 401 preserves new session', async () => {
  await fixture(async ({ api, values }) => {
    api.defaults.adapter = async config => {
      values.set('token', 'test-token-b');
      throw unauthorized(config);
    };

    await assert.rejects(api.get('/departments'));

    assert.equal(values.get('token'), 'test-token-b');
    assert.equal(window.location.href, '/dashboard');
  });
});

test('current session 401 clears session', async () => {
  await fixture(async ({ api, values }) => {
    api.defaults.adapter = async config => {
      throw unauthorized(config);
    };

    await assert.rejects(api.get('/departments'));

    assert.equal(values.has('token'), false);
    assert.equal(values.has('role'), false);
    assert.equal(window.location.href, '/login');
  });
});

test('reference sharing preserves freshness and isolation', async () => {
  await fixture(async ({ api, getReferenceData }) => {
    let calls = 0;

    api.defaults.adapter = async config => {
      calls++;
      return success(config, [{ id: 1, name: 'Open' }]);
    };

    const [a, b] = await Promise.all([
      getReferenceData('/statuses'),
      getReferenceData('/statuses'),
    ]);

    assert.equal(calls, 1);
    assert.deepEqual(a, b);
    assert.notEqual(a, b);

    a[0].name = 'Changed';
    assert.equal(b[0].name, 'Open');

    await getReferenceData('/statuses');
    assert.equal(calls, 2);
  });
});

test('abortable requests remain independent', async () => {
  await fixture(async ({ api, getReferenceData }) => {
    let calls = 0;

    api.defaults.adapter = async config => {
      calls++;
      return success(config, []);
    };

    const a = new AbortController();
    const b = new AbortController();

    await Promise.all([
      getReferenceData('/statuses', a.signal),
      getReferenceData('/statuses', b.signal),
    ]);

    assert.equal(calls, 2);
  });
});

test('mutation invalidates pending reference sharing', async () => {
  await fixture(async ({ api, getReferenceData }) => {
    let calls = 0;
    let finishOld;
    let started;

    const ready = new Promise(resolve => {
      started = resolve;
    });

    api.defaults.adapter = async config => {
      if (config.method !== 'get') return success(config);

      calls++;

      if (calls === 1) {
        started();

        return new Promise(resolve => {
          finishOld = () => resolve(success(config, ['old']));
        });
      }

      return success(config, ['new']);
    };

    const old = getReferenceData('/statuses');

    await ready;

    try {
      await api.post('/statuses', { name: 'New' });

      const fresh = await getReferenceData('/statuses');

      assert.deepEqual(fresh, ['new']);
      assert.equal(calls, 2);
    } finally {
      finishOld();
      await old;
    }
  });
});
