const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function loadService(file, dependencies) {
  const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const exports = {};
  new Function('exports', 'require', compiled)(exports, name => {
    assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
    return dependencies[name];
  });
  return exports;
}

function setup(getPhoto = async () => ({ url: 'https://photo', key: 'photo.jpg' })) {
  const calls = [];
  const cache = loadService('profile-photo-cache.ts', {
    '@/lib/api/client': {
      API_URLS: { CORE: 'https://api' },
      fetchWithAuthRetry: async (...args) => {
        calls.push(args);
        return new Response('image bytes', { headers: { 'content-type': 'image/jpeg' } });
      },
    },
    '@/lib/api/endpoints/auth': { getUploadedProfileImage: getPhoto },
  });
  return { cache, calls };
}

test('concurrent screens share one download; returning to a screen reuses only memory', async () => {
  let lookups = 0;
  const { cache, calls } = setup(async () => {
    lookups++;
    return { url: 'https://photo', key: 'photo.jpg' };
  });
  const [first, second] = await Promise.all([
    cache.loadProfilePhoto('user', 'token'), cache.loadProfilePhoto('user', 'token'),
  ]);
  assert.equal(first, `data:image/jpeg;base64,${btoa('image bytes')}`);
  assert.equal(first, second);
  assert.equal(await cache.loadProfilePhoto('user', 'token'), first);
  assert.equal(lookups, 1);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][2].cache, 'no-store');
  cache.clearProfilePhotoCache();
  await cache.loadProfilePhoto('user', 'token');
  assert.equal(lookups, 2);
  // A fresh process/module has no saved image.
  assert.equal(setup().cache.getCachedProfilePhoto('user'), null);
});

test('no photo is cached during this session; failed lookups can retry', async () => {
  let lookups = 0;
  const { cache } = setup(async () => {
    if (++lookups === 1) throw new Error('offline');
    return null;
  });
  await assert.rejects(cache.loadProfilePhoto('user', 'token'), /offline/);
  assert.equal(await cache.loadProfilePhoto('user', 'token'), null);
  assert.equal(await cache.loadProfilePhoto('user', 'token'), null);
  assert.equal(lookups, 2);
});

test('an upload wins over a pending lookup and updates all subscribed screens', async () => {
  let resolve;
  const { cache } = setup(() => new Promise(done => { resolve = done; }));
  const oldRequest = cache.loadProfilePhoto('user', 'token');
  let notifications = 0;
  const unsubscribe = cache.subscribeProfilePhotos(() => notifications++);
  const uploaded = await cache.updateProfilePhotoCache('user', { key: 'new.jpg', url: 'https://photo' }, 'token');
  resolve(null);
  await oldRequest;
  assert.equal(cache.getCachedProfilePhoto('user'), uploaded);
  assert.equal(notifications, 1);
  unsubscribe();
});

test('logout prevents a pending request from restoring an old photo', async () => {
  let resolve;
  const { cache } = setup(() => new Promise(done => { resolve = done; }));
  const request = cache.loadProfilePhoto('user', 'token');
  cache.clearProfilePhotoCache();
  resolve({ key: 'old.jpg', url: 'https://photo' });
  await request;
  assert.equal(cache.getCachedProfilePhoto('user'), null);
});

test('session persistence strips photo metadata and migrates existing users and files', async () => {
  const stored = new Map();
  const deleted = [];
  const session = loadService('auth-session.ts', {
    '@react-native-async-storage/async-storage': {
      setItem: async (key, value) => stored.set(key, value),
      getItem: async key => stored.get(key) ?? null,
    },
    'react-native-keychain': {
      setGenericPassword: async () => {},
      resetGenericPassword: async () => {},
      getGenericPassword: async () => false,
    },
    'expo-file-system/legacy': {
      cacheDirectory: 'cache/', documentDirectory: 'documents/',
      deleteAsync: async uri => deleted.push(uri),
    },
  });
  const user = { id: 'user', name: 'Ana', avatar: 'old-url', profilePhotoKey: 'old-key', agentPresentationKey: 'pdf-key' };
  await session.persistAuthSession(user, 'token');
  const persisted = JSON.parse(stored.get('authUser'));
  assert.equal(persisted.avatar, undefined);
  assert.equal(persisted.profilePhotoKey, undefined);
  assert.equal(persisted.agentPresentationKey, 'pdf-key');
  assert.equal(user.avatar, 'old-url');
  stored.set('authUser', JSON.stringify(user));
  const restored = await session.loadPersistedAuthSession();
  assert.equal(restored.user.avatar, undefined);
  assert.equal(JSON.parse(stored.get('authUser')).profilePhotoKey, undefined);
  assert.deepEqual(deleted, ['cache/profile-photos/', 'documents/profile-photos/']);
});
