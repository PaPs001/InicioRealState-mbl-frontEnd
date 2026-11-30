const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// Exercise the platform-independent queue without loading Expo's native runtime.
const source = fs.readFileSync(path.join(__dirname, "../property-image-download-queue.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const queueExports = {};
new Function("exports", compiled)(queueExports);
const { PropertyImageDownloadQueue, EMPTY_DOWNLOAD } = queueExports;
const images = [
  { key: "one", originalName: "one.jpg", contentType: "image/jpeg" },
  { key: "two", originalName: "two.jpg", contentType: "image/jpeg" },
];
const tick = () => new Promise(resolve => setImmediate(resolve));
function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

test("navigation subscriptions can disappear; jobs run FIFO without overlapping", async () => {
  const gates = [deferred(), deferred(), deferred()];
  const starts = [];
  let running = 0;
  let maxRunning = 0;
  const queue = new PropertyImageDownloadQueue(async (job, token, report) => {
    const index = starts.length;
    starts.push(job.propertyId);
    maxRunning = Math.max(maxRunning, ++running);
    await gates[index].promise;
    report({ progress: { ...queue.getSnapshot(job.propertyId).progress, saved: 2, processed: 2 } });
    running--;
  }, () => "token");
  const leaveScreen = queue.subscribe(() => {});
  queue.enqueue("A", images);
  leaveScreen();
  queue.enqueue("B", images);
  queue.enqueue("C", images);
  queue.enqueue("A", images); // Ignore repeated taps for an active property.
  assert.deepEqual(starts, ["A"]);
  assert.equal(queue.getSnapshot("B").queuePosition, 1);
  assert.equal(queue.getSnapshot("C").queuePosition, 2);
  assert.equal(queue.getSnapshot("B").progress.status, "queued");
  gates[0].resolve();
  await tick();
  assert.deepEqual(starts, ["A", "B"]);
  assert.equal(queue.getSnapshot("A").progress.saved, 2);
  assert.equal(queue.getSnapshot("A").progress.status, "completed");
  assert.equal(queue.getSnapshot("C").queuePosition, 1);
  gates[1].resolve();
  await tick();
  gates[2].resolve();
  await tick();
  assert.deepEqual(starts, ["A", "B", "C"]);
  assert.equal(maxRunning, 1);
  assert.equal(queue.getSnapshot("C").isDownloading, false);
});

test("removing a queued property leaves the active job untouched and updates positions", async () => {
  const gate = deferred();
  const starts = [];
  let activeSignal;
  const queue = new PropertyImageDownloadQueue(async job => {
    starts.push(job.propertyId);
    if (job.propertyId === "A") {
      activeSignal = job.controller.signal;
      await gate.promise;
    }
  }, () => "token");
  queue.enqueue("A", images);
  queue.enqueue("B", images);
  queue.enqueue("C", images);
  queue.enqueue("C", images);
  queue.cancel("B");
  assert.equal(activeSignal.aborted, false);
  assert.equal(queue.getSnapshot("B").progress.status, "cancelled");
  assert.equal(queue.getSnapshot("C").queuePosition, 1);
  gate.resolve();
  await tick();
  assert.deepEqual(starts, ["A", "C"]);
});

test("active cancellation waits for cleanup before starting the next job", async () => {
  const cleanup = deferred();
  const starts = [];
  const queue = new PropertyImageDownloadQueue(async (job, token, report) => {
    starts.push(job.propertyId);
    if (job.propertyId === "A") {
      await new Promise(resolve => job.controller.signal.addEventListener("abort", resolve, { once: true }));
      await cleanup.promise;
      report({ progress: { ...queue.getSnapshot("A").progress, saved: 1, processed: 1 } });
    }
  }, () => "token");
  queue.enqueue("A", images);
  queue.enqueue("B", images);
  queue.cancel("A");
  await tick();
  assert.deepEqual(starts, ["A"]);
  assert.equal(queue.getSnapshot("A").progress.status, "cancelling");
  cleanup.resolve();
  await tick();
  assert.deepEqual(starts, ["A", "B"]);
  assert.equal(queue.getSnapshot("A").progress.saved, 1);
  assert.equal(queue.getSnapshot("A").progress.status, "cancelled");
});

test("permissions can be accepted without a property screen mounted", async () => {
  let accepted;
  const queue = new PropertyImageDownloadQueue(async (job, token, report, explain) => {
    accepted = await explain("photos");
  }, () => "token");
  queue.enqueue("A", images);
  assert.equal(queue.getSnapshot("A").permissionExplanation, "photos");
  queue.confirmPermission("B");
  assert.equal(queue.getSnapshot("A").permissionExplanation, "photos");
  queue.confirmPermission("A");
  await tick();
  assert.equal(accepted, true);
  assert.equal(queue.getSnapshot("A").permissionExplanation, null);
});

test("cancelling while awaiting permission releases the queue", async () => {
  const starts = [];
  const queue = new PropertyImageDownloadQueue(async (job, token, report, explain) => {
    starts.push(job.propertyId);
    if (job.propertyId === "A") assert.equal(await explain("save"), false);
  }, () => "token");
  queue.enqueue("A", images);
  queue.enqueue("B", images);
  queue.cancel("A");
  await tick();
  assert.deepEqual(starts, ["A", "B"]);
});

test("a failed job does not block the next property, which uses the current token", async () => {
  const gate = deferred();
  let token = "old-token";
  let nextToken;
  const queue = new PropertyImageDownloadQueue(async (job, authToken) => {
    if (job.propertyId === "A") {
      await gate.promise;
      throw new Error("Download failed");
    }
    nextToken = authToken;
  }, () => token);
  queue.enqueue("A", images);
  queue.enqueue("B", images);
  token = "refreshed-token";
  gate.resolve();
  await tick();
  assert.equal(queue.getSnapshot("A").error, "Download failed");
  assert.equal(queue.getSnapshot("A").isDownloading, false);
  assert.equal(nextToken, "refreshed-token");
});

test("logout clears pending jobs and stale results cannot overwrite a new session", async () => {
  const cleanup = deferred();
  const nextJob = deferred();
  const starts = [];
  const queue = new PropertyImageDownloadQueue(async (job, token, report) => {
    starts.push(job.propertyId);
    if (starts.length === 1) {
      await cleanup.promise;
      report({ error: "Old session result" });
    } else {
      await nextJob.promise;
    }
  }, () => "token");
  queue.enqueue("A", images);
  queue.enqueue("B", images);
  queue.clear();
  assert.equal(queue.getSnapshot("A"), EMPTY_DOWNLOAD);
  assert.equal(queue.getSnapshot("B"), EMPTY_DOWNLOAD);
  queue.enqueue("A", images);
  assert.equal(queue.getSnapshot("A").progress.status, "queued");
  cleanup.resolve();
  await tick();
  assert.deepEqual(starts, ["A", "A"]);
  assert.equal(queue.getSnapshot("A").error, null);
  assert.equal(queue.getSnapshot("A").isDownloading, true);
  assert.equal(queue.getSnapshot("A").progress.status, "preparing");
  nextJob.resolve();
  await tick();
});

test("queued selections preserve original offsets and copy image metadata", async () => {
  const gate = deferred();
  const original = images.map(image => ({ ...image }));
  let selected;
  const queue = new PropertyImageDownloadQueue(async job => {
    if (job.propertyId === "A") await gate.promise;
    else selected = job;
  }, () => "token");
  queue.enqueue("A", images);
  queue.enqueue("B", original, ["two"]);
  original[1].key = "changed";
  gate.resolve();
  await tick();
  assert.equal(selected.selected, true);
  assert.equal(selected.items[0].offset, 1);
  assert.equal(selected.items[0].image.key, "two");
  queue.enqueue("C", images, ["missing"]);
  assert.equal(queue.getSnapshot("C").isDownloading, false);
  assert.ok(queue.getSnapshot("C").error);
});

test("Android executor preserves normalized names, reuses the album and cleans each property before the next", async () => {
  const workerSource = fs.readFileSync(path.join(__dirname, "../execute-property-image-download.ts"), "utf8");
  const workerCode = ts.transpileModule(workerSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const files = new Map();
  const events = [];
  const saved = [];
  let album = null;
  const firstResponse = deferred();
  const requests = [];
  const mockModules = {
    "react-native": { Platform: { OS: "android", Version: 35 } },
    "expo-file-system/legacy": {
      cacheDirectory: "file:///cache/", EncodingType: { Base64: "base64" },
      async makeDirectoryAsync(uri) { events.push(["mkdir", uri]); },
      async writeAsStringAsync(uri, base64) { files.set(uri, Buffer.from(base64, "base64")); },
      async deleteAsync(uri) { files.delete(uri); events.push(["delete", uri]); },
    },
    "expo-media-library/legacy": {
      async getPermissionsAsync() { return { granted: true, accessPrivileges: "all" }; },
      async getAlbumAsync() { return album; },
      async createAlbumAsync(name, asset, copyAsset, uri) {
        assert.equal(album, null);
        assert.equal(name, "inicio real state");
        assert.equal(files.get(uri).toString(), "jpeg-data");
        assert.match(uri.split("/").pop(), /^[a-zA-Z0-9._-]+\.jpg$/);
        saved.push(uri.split("/").pop());
        album = { id: "album-1" };
        return album;
      },
      async createAssetAsync(uri, targetAlbum) {
        assert.equal(targetAlbum.id, "album-1");
        assert.equal(files.get(uri).toString(), "jpeg-data");
        saved.push(uri.split("/").pop());
      },
    },
    "../api/property-images": {
      async downloadImages(propertyId, selector, token, signal) {
        requests.push({ propertyId, selector });
        if (requests.length === 1) await firstResponse.promise;
        assert.equal(signal.aborted, false);
        return { blob: { size: 9, type: "image/jpeg" }, filename: "Torre Pe\u00f1a 1.JPG" };
      },
    },
    "./property-image-download-queue": queueExports,
  };
  class MockFileReader {
    readAsDataURL() {
      this.result = "data:image/jpeg;base64," + Buffer.from("jpeg-data").toString("base64");
      this.onload();
    }
  }
  const workerExports = {};
  new Function("require", "exports", "FileReader", "console", workerCode)(name => {
    assert.ok(mockModules[name], `Unexpected dependency: ${name}`);
    return mockModules[name];
  }, workerExports, MockFileReader, { log() {} });
  const queue = new PropertyImageDownloadQueue(workerExports.executePropertyImageDownload, () => "token");
  const finished = deferred();
  queue.subscribe(() => {
    if (queue.getSnapshot("B").progress.status === "completed") finished.resolve();
  });
  queue.enqueue("A", images);
  queue.enqueue("B", images, ["two"]);
  await tick();
  assert.deepEqual(requests.map(request => request.propertyId), ["A"]);
  firstResponse.resolve();
  await finished.promise;
  assert.deepEqual(requests, [
    { propertyId: "A", selector: { offset: 0 } },
    { propertyId: "A", selector: { offset: 1 } },
    { propertyId: "B", selector: { imageKey: "two" } },
  ]);
  assert.deepEqual(saved, ["Torre_Pena_1.jpg", "Torre_Pena_1_2.jpg", "Torre_Pena_1.jpg"]);
  const directories = events.filter(([event]) => event === "mkdir").map(([, uri]) => uri);
  assert.equal(directories.length, 2);
  assert.ok(events.findIndex(([event, uri]) => event === "delete" && uri === directories[0])
    < events.findIndex(([event, uri]) => event === "mkdir" && uri === directories[1]));
  assert.equal(queue.getSnapshot("A").progress.saved, 2);
  assert.equal(queue.getSnapshot("B").progress.saved, 1);
  assert.equal(files.size, 0);
});
