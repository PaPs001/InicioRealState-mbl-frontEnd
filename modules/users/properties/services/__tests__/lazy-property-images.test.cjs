const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function load(relativePath, dependencies = {}) {
  const source = fs.readFileSync(path.resolve(__dirname, relativePath), 'utf8');
  const compiled = ts.transpileModule(source, {
    fileName: path.resolve(__dirname, relativePath),
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  new Function('exports', 'require', compiled)(exports, name => {
    assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
    return dependencies[name];
  });
  return exports;
}
const queueModule = load('../image-request-queue.ts');
const sources = load('../property-image-source.ts', {
  '@/lib/api/client': { API_URLS: { CORE: 'https://api.example' } },
});
const tick = () => new Promise(resolve => setImmediate(resolve));
function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

test('automatic image downloads share three slots and deduplicate concurrent requests', async () => {
  const queue = new queueModule.ImageRequestQueue(3);
  const gates = Array.from({ length: 5 }, deferred);
  const starts = [];
  let running = 0;
  let maximum = 0;
  const tasks = gates.map((gate, index) => queue.load(String(index), async () => {
    starts.push(index);
    maximum = Math.max(maximum, ++running);
    await gate.promise;
    running--;
    return `file://${index}`;
  }));
  const duplicate = queue.load('0', () => { throw new Error('duplicate'); });
  assert.equal(duplicate, tasks[0]);
  await tick();
  assert.deepEqual(starts, [0, 1, 2]);
  gates[1].resolve();
  await tick();
  assert.deepEqual(starts, [0, 1, 2, 3]);
  gates.forEach(gate => gate.resolve());
  assert.deepEqual(await Promise.all(tasks), ['file://0', 'file://1', 'file://2', 'file://3', 'file://4']);
  assert.equal(maximum, 3);
});

test('a failed preview releases its slot and can be retried', async () => {
  const queue = new queueModule.ImageRequestQueue(1);
  const failed = queue.load('bad', async () => { throw new Error('offline'); });
  const next = queue.load('next', async () => 'next image');
  await assert.rejects(failed, /offline/);
  assert.equal(await next, 'next image');
  assert.equal(await queue.load('bad', async () => 'recovered'), 'recovered');
});

test('lazy protected previews resolve their original key with authentication and local cache', async () => {
  const calls = [];
  const service = load('../image-cache.ts', {
    'expo-file-system/legacy': {},
    'react-native': { Platform: { OS: 'web' } },
    '@/lib/services/uploaded-file-cache': {
      cacheUploadedFile: async options => { calls.push(options); return 'file://cached'; },
    },
    './property-image-source': sources,
    './image-request-queue': queueModule,
  });
  const key = 'properties/área común/a+b.png';
  const uri = sources.getPropertyImageUri({ key, url: 'https://expired-url' });
  assert.equal(sources.getPropertyImageKey(uri), key);
  assert.equal(calls.length, 0); // Building gallery metadata downloads nothing.
  const [first, second] = await Promise.all([
    service.getCachedPropertyImage(uri, 'token'), service.getCachedPropertyImage(uri, 'token'),
  ]);
  assert.equal(first, 'file://cached');
  assert.equal(second, first);
  assert.deepEqual(calls, [{ storageKey: key, token: 'token', namespace: 'property-images' }]);
  await assert.rejects(service.getCachedPropertyImage(uri, null), /sesión/);
  assert.equal(await service.getCachedPropertyImage('file://cached', 'token'), 'file://cached');
});

test('property data includes gallery, rooms, amenities and download selections before images exist on disk', () => {
  const mapper = load('../../mappers/catalog.map.ts', {
    '../constants/propertyConstants': { roullete: ['sala'] },
    '../services/property-image-source': sources,
    '@/lib/utils/property-catalog': {
      formattedBed: () => ({ bedrooms: 2 }),
      extractAmenities: () => ({ amenities: [] }),
      formatText: value => value || '',
      containText: () => ({ namePropertie: 'Casa' }),
      parseCount: () => 1,
      extractBoolean: () => false,
      normalizeText: value => value.toLowerCase(),
    },
  });
  const images = [
    { key: 'one.jpg', zone: 'Sala', originalName: 'one.jpg' },
    { key: 'two.jpg', zone: 'Sala', originalName: 'two.jpg' },
    { key: 'pool.jpg', zone: 'Amenidades - Alberca', originalName: 'pool.jpg' },
  ];
  const property = mapper.mapSelectedProperty({ name: 'Casa', images, urlImage: 'https://cover' });
  assert.equal(property.images.length, 4);
  assert.equal(property.rooms.length, 1);
  assert.equal(property.rooms[0].images.length, 2);
  assert.equal(property.amenitiesImages[0].name, 'Alberca');
  assert.deepEqual(property.downloadableImages.map(image => image.key), images.map(image => image.key));
  assert.equal(property.downloadableImages[0].previewUri, property.images[1]);
  assert.equal(property.previewImages[0], 'https://cover');
});

test('selecting a property publishes its data without requesting image files', async () => {
  const states = [];
  const effects = [];
  const data = { images: Array.from({ length: 50 }, (_, index) => ({ key: `${index}.jpg` })) };
  const mapped = { title: 'Ready', images: data.images };
  const hook = load('../../hooks/useSelectedProperty.ts', {
    '../services/properties.service': {
      getCachedSelectedProperty: () => null,
      getSelectedProperty: async () => data,
    },
    'react': {
      useState: initial => {
        const index = states.length;
        states.push(initial);
        return [initial, next => { states[index] = next; }];
      },
      useEffect: effect => effects.push(effect),
    },
    '@/contexts/AuthContext': { useAuth: () => ({ authToken: 'token' }) },
    '../mappers/catalog.map': { mapSelectedProperty: item => {
      assert.equal(item, data);
      return mapped;
    } },
  });
  hook.useSelectedProperty('property');
  const cleanup = effects[0]();
  await tick();
  assert.equal(states[0], mapped);
  assert.equal(states[1], false); // Loading ends with the detail response alone.
  cleanup();
});

const jsxRuntime = {
  jsx: (type, props) => ({ type, props }),
  jsxs: (type, props) => ({ type, props }),
};

test('offscreen PropertyImage components make no requests until enabled', async () => {
  const effects = [];
  const requests = [];
  const { PropertyImage } = load('../../components/selectedProperties/PropertyImage.tsx', {
    'react/jsx-runtime': jsxRuntime,
    'react': {
      useState: value => [value, () => {}],
      useEffect: effect => effects.push(effect),
    },
    'react-native': { ActivityIndicator: 'Spinner', Image: 'Image', Text: 'Text', View: 'View' },
    '@/contexts/auth/use-session-domain': { useSessionDomain: () => ({ authToken: 'token' }) },
    '../../services/image-cache': { getCachedPropertyImage: async (...args) => {
      requests.push(args);
      return 'file://image';
    } },
  });
  PropertyImage({ uri: 'https://image', enabled: false });
  effects.shift()();
  assert.equal(requests.length, 0);
  PropertyImage({ uri: 'https://image', enabled: true });
  const cleanup = effects.shift()();
  assert.deepEqual(requests, [['https://image', 'token']]);
  await tick();
  cleanup();
});

test('the first screen mounts the cover and four thumbnails on both wide and narrow screens', () => {
  let width = 0;
  const imageType = 'PropertyImage';
  const { ImagesRoulette } = load('../../components/selectedProperties/ImagesRoulette.tsx', {
    'react/jsx-runtime': jsxRuntime,
    'react': { useState: () => [width, () => {}] },
    'react-native': { View: 'View', Text: 'Text', Pressable: 'Pressable', ActivityIndicator: 'Spinner' },
    './PropertyImage': { PropertyImage: imageType },
    './styles/ImagesRoulette.style': { styles: {} },
    '@/modules/users/main/utils/dashboard-formatters': { capitalizeFirstLetter: text => text },
    '@/assets': { icons: { ArrowRight: 'Back', Send: 'Share', Heart: 'Heart' } },
    '@/lib/utils': { removeEmojis: text => text },
    'lucide-react-native': { Download: 'Download' },
  });
  function imageUris(node) {
    if (!node || typeof node !== 'object') return [];
    if (Array.isArray(node)) return node.flatMap(imageUris);
    if (node.type === imageType) return [node.props.uri];
    return imageUris(node.props?.children);
  }
  const props = { images: Array.from({ length: 50 }, (_, index) => `image-${index}`), status: '' };
  assert.deepEqual(imageUris(ImagesRoulette(props)), ['image-0']);
  width = 360;
  assert.deepEqual(imageUris(ImagesRoulette(props)), ['image-0', 'image-1', 'image-2', 'image-3', 'image-4']);
  width = 220;
  assert.deepEqual(imageUris(ImagesRoulette(props)), ['image-0', 'image-1', 'image-2', 'image-3', 'image-4']);
  assert.deepEqual(imageUris(ImagesRoulette({ ...props, images: ['cover', 'one', 'two'] })), ['cover', 'one', 'two']);
});
