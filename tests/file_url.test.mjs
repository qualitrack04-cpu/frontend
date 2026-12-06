import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

async function fixture(base, run) {
  const server = await createServer({
    configFile: false,
    envDir: false,
    server: {
      middlewareMode: true,
      hmr: false,
      watch: null,
    },
    define: {
      'import.meta.env.VITE_API_BASE_URL':
        JSON.stringify(base),
    },
  });

  try {
    const { fileUrl } = await server.ssrLoadModule(
      '/src/shared/utils/file_url.ts'
    );

    await run(fileUrl);
  } finally {
    await server.close();
  }
}

test('production evidence uses API origin', async () => {
  await fixture('https://api.qualitrack.my.id/api', fileUrl => {
    assert.equal(
      fileUrl('/uploads/18/evidence.png'),
      'https://api.qualitrack.my.id/uploads/18/evidence.png'
    );

    assert.equal(
      fileUrl('uploads/report.pdf'),
      'https://api.qualitrack.my.id/uploads/report.pdf'
    );
  });
});

test('local proxy and default configuration remain valid', async () => {
  for (const base of ['/api', '']) {
    await fixture(base, fileUrl => {
      assert.equal(
        fileUrl('/uploads/evidence.png'),
        '/uploads/evidence.png'
      );
    });
  }
});

test('absolute, blob and data URLs remain unchanged', async () => {
  await fixture('https://api.qualitrack.my.id/api', fileUrl => {
    for (const url of [
      'https://example.invalid/file.pdf?signature=abc',
      'http://localhost:5146/uploads/image.png',
      'blob:http://localhost/test',
      'data:image/png;base64,abc',
    ]) {
      assert.equal(fileUrl(url), url);
    }

    assert.equal(fileUrl(null), undefined);
    assert.equal(fileUrl(undefined), undefined);
    assert.equal(fileUrl(''), undefined);
  });
});
