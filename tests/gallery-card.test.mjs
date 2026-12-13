import assert from "node:assert/strict";
import test from "node:test";
import { File as NodeFile } from "node:buffer";

// Exercise the shipped Lovelace module, without contacting a Home Assistant instance.
globalThis.window = globalThis;
globalThis.File ??= NodeFile;
globalThis.HTMLElement = class {};
globalThis.Document = class {};
globalThis.CSSStyleSheet = class {};
globalThis.document = { createTreeWalker: () => ({}), createComment: () => ({}), createElement: () => ({}) };
const registry = new Map();
globalThis.customElements = { get: id => registry.get(id), define: (id, cls) => registry.set(id, cls) };
await import("../gallery-card.js");
const proto = registry.get("gallery-card").prototype;
const methods = Object.fromEntries(Object.entries(Object.getOwnPropertyDescriptors(proto))
  .filter(([key, d]) => key !== "constructor" && typeof d.value === "function").map(([key, d]) => [key, d.value]));
const base = "media-source://media_source/local";
const file = (name, day = 9, seconds = 0) => new File(["fixture"], name, {
  type: "image/jpeg", lastModified: new Date(2024, 11, day, 12, 0, seconds).getTime()
});
function defer() {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return { promise, resolve };
}

function fixture(t, extra = {}) {
  const directories = new Map([[base, []]]);
  const sent = [], visited = [], responses = [];
  const add = (dir, name, kind = "image", title = name) => {
    const id = dir + "/" + name;
    directories.get(dir).push({ title, media_content_id: id, media_class: kind });
    if (kind === "directory") directories.set(id, []);
    return id;
  };
  const serve = (xhr, req, result = {}) => {
    if (result.network) {
      if (result.stored) add(req.dir, req.name);
      xhr.onerror();
      return;
    }
    xhr.status = result.status ?? 200;
    xhr.responseText = result.body ?? "{}";
    xhr.getResponseHeader = () => result.type ?? "application/json";
    if (xhr.status < 300 && !result.type) {
      const name = result.savedAs || req.name;
      add(req.dir, name);
      xhr.responseText = JSON.stringify({ media_content_id: req.dir + "/" + encodeURIComponent(name) });
    }
    xhr.onload();
  };
  const oldXHR = globalThis.XMLHttpRequest;
  globalThis.XMLHttpRequest = class {
    upload = {};
    open(method, path) { assert.equal(method, "POST"); assert.equal(path, "/api/media_source/local_source/upload"); }
    setRequestHeader() {}
    abort() { this.onabort?.(); }
    send(body) {
      const req = { dir: body.get("media_content_id"), name: body.get("file").name };
      sent.push(req);
      const response = responses.shift();
      if (typeof response === "function") response(this, req);
      else serve(this, req, response);
    }
  };
  t.after(() => { if (oldXHR === undefined) delete globalThis.XMLHttpRequest; else globalThis.XMLHttpRequest = oldXHR; });

  const hass = {
    user: { id: "sample-user", is_admin: true }, auth: { data: { access_token: crypto.randomUUID() } },
    states: { "sensor.fixture": { attributes: { file_list: [] } } },
    callService: async () => {},
    async callWS({ type, media_content_id }) {
      assert.equal(type, "media_source/browse_media");
      const id = media_content_id.replace(/\/+$/, "");
      visited.push(id);
      if (!directories.has(id)) throw Error("directory unavailable");
      return { media_class: "directory", media_content_id: id, children: [...directories.get(id)] };
    }
  };
  const c = {
    ...methods, isConnected: true, _cameraEntityIds: [], resources: [], updates: 0, _loadToken: 0,
    _uploadState: { open: false, uploading: false, items: [] }, updateComplete: Promise.resolve(),
    _mediaResolveCache: new Map(), _clearBrowseCache() {}, _doSlideShow() {}, _readStoredMediaAspect() {},
    _scrollThumbnailIntoView() {}, _resolveResourceUrl() {}, _addKeyNavigationListener() {},
    _selectResource() {}, requestUpdate() { this.updates++; }
  };
  c.setConfig({ entity: "sensor.fixture", ...extra, upload: { enabled: true, target_path: base, ...extra.upload } });
  c._hass = hass;
  c._openUploadDialog();
  return { c, hass, visited, directories, responses, sent, serve, add };
}

test("挂载传感器立即更新；忽略本次故障不屏蔽恢复后的下一次", t => {
  const id = "binary_sensor.mount";
  const { c, hass } = fixture(t, { watchdog: { enabled: true, mount_error_entity: " " + id + " " } });
  const setHass = Object.getOwnPropertyDescriptor(proto, "hass").set;
  const state = value => ({ ...hass, states: { ...hass.states, [id]: { state: value } } });
  setHass.call(c, state("off"));
  assert.equal(c._getWatchdogAlert(), null);
  const count = c.updates;
  setHass.call(c, state("on"));
  assert.equal(c.updates, count + 1);
  assert.equal(c._getWatchdogAlert().key, "mount:error");
  c._dismissWatchdogAlert(c._getWatchdogAlert());
  assert.equal(c._getWatchdogAlert(), null);
  setHass.call(c, state("off"));
  setHass.call(c, state("on"));
  assert.equal(c._getWatchdogAlert().severity, "error");
});

test("根目录旧录像不会占满名额；根目录确实较新时仍能入选", async t => {
  const { c, hass, add, visited } = fixture(t);
  const oldDay = add(base, "20241207", "directory");
  const newDay = add(base, "20241209", "directory");
  add(base, "20230101080000.mp4", "video");
  add(oldDay, "20241207080000.mp4", "video");
  const latest = add(newDay, "20241209080000.mp4", "video");
  c._fetchMediaContents = (_, id) => hass.callWS({ type: "media_source/browse_media", media_content_id: id });
  const load = recursive => c._loadMediaResource(hass, base, 1, "YYYYMMDD", "YYYYMMDDHHmmss", 1, null, recursive, true, true, true, false);
  assert.deepEqual((await load(true)).map(r => r.mediaContentId), [latest]);
  assert.deepEqual(visited, [base, newDay]);
  const rootNew = add(base, "20241211160000.mp4", "video");
  assert.deepEqual((await load(true)).map(r => r.mediaContentId), [rootNew]);
  visited.length = 0;
  assert.deepEqual((await load(false)).map(r => r.mediaContentId), [rootNew]);
  assert.deepEqual(visited, [base]);
});

test("精确日期排序先比较所有候选，再按来源或全局截取", async t => {
  const { c, hass } = fixture(t, { entities: ["sensor.one", "sensor.two"], parsed_date_sort: true,
    file_name_format: "YYYYMMDD", maximum_files: 1 });
  hass.states["sensor.one"] = { attributes: { file_list: ["/local/20241209.jpg", "/local/20240101.jpg"] } };
  hass.states["sensor.two"] = { attributes: { file_list: ["/local/20241208.jpg", "/local/20240201.jpg"] } };
  await c._loadResources(hass);
  assert.deepEqual(c.resources.map(r => r.name), ["20241209", "20241208"]);
  c.config.maximum_files_per_entity = false;
  await c._loadResources(hass);
  assert.deepEqual(c.resources.map(r => r.name), ["20241209"]);
});

test("第二个文件失败后只重试剩余项，并保留服务器回报的目标名", async t => {
  const { c, responses, sent } = fixture(t);
  c._addUploadFiles([file("original-a.jpg"), file("original-b.jpg", 9, 5)]);
  responses.push({ savedAs: "实际 A.jpg" }, { status: 413 });
  await c._startUpload();
  assert.deepEqual(c._uploadState.items.map(x => x.status), ["done", "failed"]);
  assert.equal(c._uploadState.items[0].target.name, "实际 A.jpg");
  assert.equal(c._uploadState.open, true);
  await c._startUpload();
  assert.deepEqual(c._uploadState.items.map(x => x.status), ["done", "done"]);
  assert.deepEqual(sent.map(x => x.name), ["20241209120000.jpg", "20241209120005.jpg", "20241209120005.jpg"]);
  await c._startUpload();
  assert.equal(sent.length, 3);
  assert.equal(c._uploadState.items[0].file.name, "original-a.jpg");
});

test("根目录回退只作用于剩余项，已确认的日期目录回执不改写", async t => {
  const { c, sent, add } = fixture(t, { upload: { folder_format: "YYYYMMDD" } });
  const dated = add(base, "20241209", "directory");
  c._addUploadFiles([file("one.jpg"), file("two.jpg", 10)]);
  await c._startUpload();
  assert.equal(c._uploadState.canFallbackToRoot, true);
  await c._retryUploadToRoot();
  assert.deepEqual(sent.map(req => req.dir), [dated, base]);
  assert.deepEqual(c._uploadState.items.map(it => it.target.dir), [dated, base]);
  c._addUploadFiles([file("three.jpg", 11)]);
  assert.ok(!c._uploadState.items.at(-1).forceRoot);
});

test("扩展名不在显示标题中也能避开重名；无法核查清单时不发送", async t => {
  const { c, hass, add, sent } = fixture(t);
  add(base, "20241209120000.JPG", "image", "20241209120000");
  c._addUploadFiles([file("photo.jpg")]);
  const callWS = hass.callWS;
  hass.callWS = async () => ({});
  await c._startUpload();
  assert.equal(sent.length, 0);
  assert.match(c._uploadState.error, /清单/);
  hass.callWS = callWS;
  await c._startUpload();
  assert.equal(sent[0].name, "20241209120000_1.jpg");
  assert.equal(c._uploadState.items[0].target.name, sent[0].name);
});

test("丢失回执的文件不能静默重发，可以核对后跳过", async t => {
  const { c, sent, responses } = fixture(t);
  c._addUploadFiles([file("a.jpg"), file("b.jpg", 9, 1)]);
  responses.push({ network: true, stored: true });
  await c._startUpload();
  assert.deepEqual(c._uploadState.items.map(it => it.status), ["unknown", "pending"]);
  await c._startUpload();
  assert.deepEqual(sent.map(x => x.name), ["20241209120000.jpg", "20241209120001.jpg"]);
  c._resolveUploadUncertainty(0, true);
  assert.deepEqual(c._uploadState.items.map(it => it.status), ["checked", "done"]);
  await c._startUpload();
  assert.equal(sent.length, 2);
});

test("代理返回HTML不能认作成功，只有人工核对后才能重新排队", async t => {
  const { c, responses, sent } = fixture(t);
  responses.push({ type: "text/html", body: "<html>login</html>" });
  c._addUploadFiles([file("p.jpg")]);
  await c._startUpload();
  assert.equal(c._uploadState.items[0].status, "unknown");
  await c._startUpload();
  assert.equal(sent.length, 1);
  c._resolveUploadUncertainty(0, false);
  await c._startUpload();
  assert.equal(c._uploadState.items[0].status, "done");
  assert.equal(sent.length, 2);
});

test("传输期间拖入、选择、编辑或再次启动都不会改变当前批次", async t => {
  const { c, sent, responses, serve } = fixture(t);
  const started = defer();
  responses.push((xhr, req) => started.resolve(() => serve(xhr, req)));
  c._addUploadFiles([file("first.jpg")]);
  const running = c._startUpload();
  const finish = await started.promise;
  c._handleUploadDrop({ preventDefault() {}, dataTransfer: { files: [file("extra.jpg")] } });
  c._handleUploadFileSelect({ target: { files: [file("extra2.jpg")], value: "fixture" } });
  c._updateUploadItem(0, { note: "changed" });
  c._removeUploadItem(0);
  await c._startUpload();
  assert.equal(c._uploadState.items.length, 1);
  assert.equal(c._uploadState.items[0].note, "");
  finish();
  await running;
  assert.equal(sent.length, 1);
  assert.equal(c._uploadState.items[0].status, "done");
});

test("挂起的目录读取可即时取消，晚到回复不会创建目录或补发", { timeout: 2000 }, async t => {
  const { c, hass, sent } = fixture(t, { upload: { folder_format: "YYYYMMDD", mkdir_service: "test.mkdir" } });
  const wait = defer();
  let mkdir = 0;
  hass.callWS = () => wait.promise;
  hass.callService = async () => { mkdir++; };
  c._addUploadFiles([file("p.jpg")]);
  const work = c._startUpload();
  c._cancelActiveUpload();
  await work;
  assert.deepEqual([c._uploadState.uploading, c._uploadState.items[0].status], [false, "pending"]);
  wait.resolve({ children: [] });
  await Promise.resolve();
  assert.equal(mkdir, 0);
  assert.equal(sent.length, 0);
});

test("开始发送后中止需核对回执，不触碰后续文件", async t => {
  const { c, responses, sent } = fixture(t);
  const started = defer();
  responses.push(() => started.resolve());
  c._addUploadFiles([file("p.jpg"), file("q.jpg", 10)]);
  const work = c._startUpload();
  await started.promise;
  c._cancelActiveUpload();
  await work;
  assert.deepEqual(c._uploadState.items.map(row => row.status), ["unknown", "pending"]);
  assert.equal(sent.length, 1);
});

test("批量同秒文件的归档日期不跨午夜，保留原始文件名与时间", async t => {
  const { c, sent, add } = fixture(t, { upload: { folder_format: "YYYYMMDD" } });
  const dated = add(base, "20241209", "directory");
  c._addUploadFiles([file("a.jpg"), file("b.jpg")]);
  for (let i = 0; i < 2; i++) c._updateUploadItem(i, { timeStr: "23:59:59" });
  await c._startUpload();
  assert.deepEqual(sent, [{ dir: dated, name: "20241209235959.jpg" }, { dir: dated, name: "20241209235959_1.jpg" }]);
  assert.deepEqual(c._uploadState.items.map(row => row.file.name), ["a.jpg", "b.jpg"]);
});

test("缺日期和非管理员不会发送上传", async t => {
  const { c, hass, sent } = fixture(t);
  c._addUploadFiles([file("p.jpg")]);
  c._updateUploadItem(0, { dateStr: "" });
  await c._startUpload();
  assert.equal(c._uploadState.items[0].status, "failed");
  assert.match(c._uploadState.error, /日期/);
  c._updateUploadItem(0, { dateStr: "2024-12-09" });
  hass.user.is_admin = false;
  await c._startUpload();
  assert.equal(sent.length, 0);
});

test("普通分组目录参与最终排序，系统缩略图目录仍被忽略", async t => {
  const { c, hass, add, visited } = fixture(t);
  const dated = add(base, "20241209", "directory");
  const camera = add(base, "camera", "directory");
  const ignored = add(base, "@eaDir", "directory");
  add(dated, "20241209120000.jpg");
  const newest = add(camera, "20241210120000.jpg");
  add(ignored, "20991231121212.jpg");
  c._fetchMediaContents = (_, id) => hass.callWS({ type: "media_source/browse_media", media_content_id: id });
  const files = await c._loadMediaResource(hass, base, 1, "YYYYMMDD", "YYYYMMDDHHmmss", 1, null, true, true, true, true, false);
  assert.deepEqual(files.map(row => row.mediaContentId), [newest]);
  assert.ok(!visited.includes(ignored));
});

test("根目录回退中再次失败，也不能把后来追加的文件改传根目录", async t => {
  const { c, responses, add, sent } = fixture(t, { upload: { folder_format: "YYYYMMDD" } });
  const dated = add(base, "20241211", "directory");
  c._addUploadFiles([file("one.jpg", 9)]);
  await c._startUpload();
  responses.push({ status: 413 });
  await c._retryUploadToRoot();
  assert.equal(c._uploadState.items[0].status, "failed");
  c._addUploadFiles([file("after.jpg", 11)]);
  await c._startUpload();
  assert.deepEqual(sent.map(req => req.dir), [base, base, dated]);
  assert.deepEqual(c._uploadState.items.map(it => it.target.dir), [base, dated]);
});

test("切换管理员时收起旧清单，未发出的文件不属于新会话", { timeout: 2000 }, async t => {
  const { c, hass, sent } = fixture(t);
  const started = defer(), listing = defer();
  hass.callWS = () => { started.resolve(); return listing.promise; };
  c._addUploadFiles([file("private.jpg")]);
  const upload = c._startUpload();
  await started.promise;
  Object.getOwnPropertyDescriptor(proto, "hass").set.call(c, { ...hass, user: { id: "next-admin", is_admin: true } });
  await upload;
  listing.resolve({ children: [] });
  assert.equal(c._uploadState.open, false);
  assert.deepEqual(c._uploadState.items, []);
  c._openUploadDialog();
  await c._startUpload();
  assert.equal(c._uploadState.owner, "next-admin");
  assert.equal(sent.length, 0);
});

test("令牌刷新挂起时停止也不会稍后补发", { timeout: 2000 }, async t => {
  const { c, hass, sent } = fixture(t);
  const started = defer(), refresh = defer();
  hass.auth.expired = true;
  hass.auth.refreshAccessToken = () => { started.resolve(); return refresh.promise; };
  c._addUploadFiles([file("waiting.jpg")]);
  const job = c._startUpload();
  await started.promise;
  c._cancelActiveUpload();
  await job;
  refresh.resolve();
  await Promise.resolve();
  assert.equal(sent.length, 0);
  assert.equal(c._uploadState.items[0].status, "pending");
});

test("手动刷新失败不撤销上传回执，也不让已保存的文件再次发送", async t => {
  const { c, sent } = fixture(t);
  c._loadResources = async () => { throw Error("unavailable"); };
  c._addUploadFiles([file("one.jpg")]);
  await c._startUpload();
  assert.equal(c._uploadState.items[0].status, "done");
  assert.match(c._uploadState.notice, /刷新失败/);
  await c._startUpload();
  assert.equal(sent.length, 1);
});

test("202、异常JSON和拒绝回执都留待核对，不把请求受理当作落盘", async t => {
  const { c, responses, sent } = fixture(t);
  c._addUploadFiles([file("sample.jpg")]);
  for (const reply of [{ status: 202, type: "application/json", body: "{}" },
    { type: "application/json", body: '{"media_content_id":' },
    { type: "application/json", body: '{"success":false}' }]) {
    responses.push(reply);
    await c._startUpload();
    assert.equal(c._uploadState.items[0].status, "unknown");
    const count = sent.length;
    await c._startUpload();
    assert.equal(sent.length, count);
    c._resolveUploadUncertainty(0, false);
  }
});

test("采用HA回报的目录和文件名，空成功回执只承诺提交目标", async t => {
  const { c, responses } = fixture(t);
  const finalDir = base + "/rerouted";
  responses.push({ type: "application/json", body: JSON.stringify({ media_content_id: finalDir + "/renamed.jpg" }) },
    { type: "application/json", status: 204, body: "" });
  c._addUploadFiles([file("first.jpg"), file("second.jpg", 9, 3)]);
  await c._startUpload();
  assert.deepEqual(c._uploadState.items[0].target, { dir: finalDir, name: "renamed.jpg", reported: true });
  assert.deepEqual(c._uploadState.items[1].target, { dir: base, name: "20241209120003.jpg" });
  assert.equal(c._uploadState.items[1].status, "done");
});

test("latest-N includes after-midnight recordings in the previous day's folder", async t => {
  const { c, hass, add, visited } = fixture(t);
  add(base, "20230101080000.mp4", "video");
  const today = add(base, "20241209", "directory");
  const yesterday = add(base, "20241208", "directory");
  const earlier = add(base, "20241207", "directory");
  const todayClip = add(today, "20241209001000.mp4", "video");
  const afterMidnight = add(yesterday, "20241209003200.mp4", "video");
  add(earlier, "20241207080000.mp4", "video");
  c._fetchMediaContents = (_, id) => hass.callWS({ type: "media_source/browse_media", media_content_id: id });
  const load = async () => (await c._loadMediaResource(hass, base, 1, "YYYYMMDD", "YYYYMMDDHHmmss", 1,
    null, true, true, true, true, false)).map(row => row.mediaContentId);
  assert.deepEqual(await load(), [afterMidnight]);
  assert.deepEqual(visited, [base, today, yesterday]);
  c.config.date_search_adjacent_days = 0;
  visited.length = 0;
  assert.deepEqual(await load(), [todayClip]);
  assert.deepEqual(visited, [base, today]);
});

test("a nested directory name cannot displace a newer filename in another branch", async t => {
  const { c, hass, add } = fixture(t);
  const day = add(base, "20241209", "directory");
  const z = add(day, "z-camera", "directory");
  const a = add(day, "a-camera", "directory");
  add(z, "20241209090000.mp4", "video");
  const recent = add(a, "20241209210000.mp4", "video");
  c._fetchMediaContents = (_, id) => hass.callWS({ type: "media_source/browse_media", media_content_id: id });
  const rows = await c._loadMediaResource(hass, base, 1, "YYYYMMDD", "YYYYMMDDHHmmss", 1, null,
    true, true, true, true, false);
  assert.deepEqual(rows.map(row => row.mediaContentId), [recent]);
});

for (const mode of [
  { name: "date-folder top-N", options: { folder_format: "YYYYMMDD", maximum_files: 4 } },
  { name: "limited recursive browse", options: { maximum_files: 10 } },
  { name: "full recursive browse", options: { parsed_date_sort: true, maximum_files: 4 } }
]) {
  test(mode.name + ": an unreadable folder does not hide healthy siblings; a later refresh clears the warning", async t => {
    const { c, hass, directories, add } = fixture(t, {
      entities: [{ path: base, recursive: true }], file_name_format: "YYYYMMDDHHmmss", ...mode.options
    });
    const dated = add(base, "20241209", "directory");
    const datedFile = add(dated, "20241209210000.mp4", "video");
    const broken = add(base, "offline-camera", "directory");
    const group = add(base, "camera", "directory");
    const healthy = add(group, "reachable", "directory");
    const siblingFile = add(healthy, "20241209120000.jpg");
    const nested = add(group, "offline-archive", "directory");
    directories.delete(broken);
    directories.delete(nested);
    c._fetchMediaContents = (_, id) => hass.callWS({ type: "media_source/browse_media", media_content_id: id });
    await c._loadResources(hass);
    assert.deepEqual(new Set(c.resources.map(r => r.mediaContentId)), new Set([datedFile, siblingFile]));
    assert.equal(c.errors.length, 1, "one warning for incomplete results");
    assert.match(c.errors[0], /offline-camera/);
    assert.match(c.errors[0], /offline-archive/);

    directories.set(broken, []);
    directories.set(nested, []);
    const restored = add(nested, "20241209223000.jpg");
    await c._loadResources(hass);
    assert.deepEqual(c.errors, []);
    assert.deepEqual(new Set(c.resources.map(r => r.mediaContentId)), new Set([restored, datedFile, siblingFile]));
  });
}

for (const reverse of [false, true]) {
  test("普通目录按文件而非分组名截取 " + (reverse ? "倒序" : "正序"), async t => {
    const { c, hass, add } = fixture(t, { entities: [{ path: base, recursive: true }], maximum_files: 1, reverse_sort: reverse });
    const front = add(base, "a-camera", "directory");
    const rear = add(base, "z-camera", "directory");
    const recent = add(front, "20241209235500.mp4", "video");
    const old = add(rear, "20241209070100.mp4", "video");
    c._fetchMediaContents = (_, id) => hass.callWS({type:"media_source/browse_media",media_content_id:id});
    await c._loadResources(hass);
    assert.deepEqual(c.resources.map(row => row.mediaContentId), [reverse ? recent : old]);
  });
}

test("全局文件名上限跨来源，传感器按可展示文件排序后再截取", async t => {
  const { c, hass } = fixture(t, {entities:["sensor.one", "sensor.two"], maximum_files:1, maximum_files_per_entity:false});
  hass.states['sensor.one'] = {attributes:{file_list:['/local/20241208080000.jpg']}};
  hass.states['sensor.two'] = {attributes:{file_list:['/local/20241210080000.jpg','/local/20241207080000.jpg','/unmapped/ignore.jpg']}};
  await c._loadResources(hass);
  assert.deepEqual(c.resources.map(row=>row.name), ['20241210080000']);
  c.config.reverse_sort = false;
  await c._loadResources(hass);
  assert.deepEqual(c.resources.map(row=>row.name), ['20241207080000']);
});

test("不明确的2xx响应保留已尝试路径，不能自动重发", async t => {
  const { c, responses, sent } = fixture(t);
  c._addUploadFiles([file('receipt.jpg')]);
  for (const [status,type,body] of [[200,'text/plain','upstream unavailable'], [200,'application/json','null'],
    [200,'application/json','{}'],[200,'application/json','{"message":"queued"}'],
    [206,'application/json','{"success":true}'],[200,'application/json','{"media_content_id":"invalid"}']]) {
    responses.push({status,type,body});
    await c._startUpload();
    assert.equal(c._uploadState.items[0].status,'unknown');
    assert.equal(c._uploadState.items[0].target.name,'20241209120000.jpg');
    const count = sent.length;
    await c._startUpload();
    assert.equal(sent.length, count);
    c._resolveUploadUncertainty(0,false);
  }
});

test("切换账号或者关闭删除功能时，旧的确认框不再有效", async t => {
  const {c,hass} = fixture(t);
  const row = {name:'clip',extension:'mp4',mediaContentId:base+'/clip.mp4'};
  c.resources=[row]; c.currentResourceIndex=0;
  c._openDeleteConfirm(row);
  const other = {...hass,user:{id:'sample-other',is_admin:true}};
  Object.getOwnPropertyDescriptor(proto,'hass').set.call(c,other);
  assert.equal(c._deleteTarget,null);
  c.resources=[row]; c._openDeleteConfirm(row);
  c.setConfig({entity:'sensor.fixture',upload:{enabled:true,allow_delete:false,target_path:base}});
  assert.equal(c._deleteTarget,null);
});

test("目录重读失败不撤销回执，给出可执行的刷新提示", async t => {
  const {c,hass,responses,sent}=fixture(t,{entities:[{path:base,recursive:true}]});
  c._fetchMediaContents=async()=>{throw Error('样例源暂不可读');};
  responses.push({savedAs:'stored.jpg'});
  c._addUploadFiles([file('ok.jpg')]);
  await c._startUpload();
  assert.equal(c._uploadState.items[0].status,'done');
  assert.match(c._uploadState.notice,/刷新失败|未能完整读取/);
  await c._startUpload(); assert.equal(sent.length,1);
  assert.ok(hass.user);
});

test("删除回执丢失只读核对，目录仍有同名项时绝不自动再删", async t => {
  const { c, hass, directories, add } = fixture(t, { entities: [{path:base,recursive:true}], maximum_files:1 });
  const old = add(base, "20241208010000.jpg");
  const selected = add(base, "20241209010000.jpg");
  const browse = hass.callWS.bind(hass);
  let deletes = 0, reads = 0, invalid = false;
  hass.callWS = async req => {
    if (req.type === "media_source/local_source/remove") { deletes++; throw Error("模拟连接中断"); }
    reads++;
    const listing = await browse(req);
    return invalid ? {...listing,media_content_id:base+"/unrelated"} : {...listing,media_content_id:base+"/."};
  };
  c._fetchMediaContents = (_,id) => hass.callWS({type:"media_source/browse_media",media_content_id:id});
  await c._loadResources(hass);
  c._openDeleteConfirm(c.resources[0]);
  await c._confirmDelete(); await c._confirmDelete();
  assert.equal(deletes,1); assert.ok(c._deleteNeedsCheck);
  invalid=true; await c._checkDeleteTarget();
  assert.match(c._deleteError,/尚无法核对/); assert.equal(c.resources[0].mediaContentId, selected);
  invalid=false; await c._checkDeleteTarget();
  assert.match(c._deleteError,/仍列有同名/);
  directories.set(base,directories.get(base).filter(row=>row.media_content_id!==selected));
  await c._checkDeleteTarget();
  assert.equal(c._deleteTarget,null); assert.equal(deletes,1); assert.ok(reads>=4);
  assert.deepEqual(c.resources.map(r=>r.mediaContentId),[old]);
  assert.match(c._deleteNotice,/未重发/);
});

test("确认删除成功会补回限量窗口的下一项；过期清单不发送删除", async t => {
  const {c,hass,directories,add}=fixture(t,{entities:[{path:base,recursive:true}],maximum_files:1});
  const next=add(base,"a.jpg"); const removed=add(base,"z.jpg"); const browse=hass.callWS.bind(hass);
  let removes=0; hass.callWS=async req=>{
    if(req.type!=="media_source/local_source/remove")return browse(req);
    removes++; directories.set(base,directories.get(base).filter(x=>x.media_content_id!==req.media_content_id));
  };
  c._fetchMediaContents=(_,id)=>hass.callWS({type:"media_source/browse_media",media_content_id:id});
  await c._loadResources(hass); c._openDeleteConfirm(c.resources[0]); await c._loadResources(hass);
  await c._confirmDelete(); assert.equal(removes,0); assert.equal(c._deleteTarget,null);
  assert.equal(c.resources[0].mediaContentId,removed);
  c._openDeleteConfirm(c.resources[0]); await c._confirmDelete();
  assert.equal(removes,1); assert.equal(c.resources[0].mediaContentId,next); assert.match(c._deleteNotice,/已确认/);
});

test("旧会话的迟到删除回执、签名地址都不能改变新会话", async t => {
  const {c,hass}=fixture(t); const old=defer(), current=defer(), rm=defer();
  c._mediaResolveInflight=new Map(); c._queuedResolveIds=new Map();
  const row={mediaContentId:base+"/one.jpg",name:"one",extension:"jpg"};
  c.resources=[row]; c.currentResourceIndex=0;
  c._fetchMediaItem=(who)=>who.user.id===hass.user.id?old.promise:current.promise;
  const oldURL=c._fetchMediaItemWithCache(hass,row.mediaContentId);
  hass.callWS=()=>rm.promise;
  c._openDeleteConfirm(row); const deletion=c._confirmDelete();
  const replacement={...hass,user:{id:"sample-next",is_admin:true}};
  Object.getOwnPropertyDescriptor(proto,"hass").set.call(c,replacement);
  const pendingURL=c._fetchMediaItemWithCache(replacement,row.mediaContentId);
  old.resolve({url:"old-fixture.jpg"}); await oldURL;
  assert.ok(c._mediaResolveInflight.has(row.mediaContentId)); assert.equal(c._mediaResolveCache.has(row.mediaContentId),false);
  current.resolve({url:"current-fixture.jpg"}); await pendingURL;
  await Promise.resolve(); c.resources=[row];
  rm.resolve(); await deletion;
  assert.deepEqual(c.resources,[row]); assert.equal(c._deleteNotice,"");
  assert.equal(c._mediaResolveCache.get(row.mediaContentId).url,"current-fixture.jpg");
});

test("文件传感器变化时自动更新并保留选中项，不为同内容的状态广播重载", async t => {
  const {c,hass}=fixture(t);const id="sensor.fixture";
  hass.states[id]={attributes:{file_list:["/local/z.jpg","/local/b.jpg"]}};
  await c._loadResources(hass); c.currentResourceIndex=1;
  const set=Object.getOwnPropertyDescriptor(proto,"hass").set;let work,loads=0;
  const load=c._loadResources.bind(c); c._loadResources=(...args)=>{loads++;return work=load(...args);};
  const changed={...hass,states:{[id]:{attributes:{fileList:["/local/zz.jpg","/local/z.jpg","/local/b.jpg"]}}}};
  set.call(c,changed);await work;
  assert.equal(loads,1);assert.equal(c.resources.length,3);assert.equal(c._currentResource().name,"b");
  set.call(c,{...changed,states:{[id]:{attributes:{fileList:[...changed.states[id].attributes.fileList]}}}});
  assert.equal(loads,1);
});

test("暂停幻灯片后视频结束也不跳项，全屏不误用后台预览的结束事件", t => {
  const {c}=fixture(t,{slideshow_timer:3,slideshow_video_end:true});c._uploadState.open=false;
  let steps=0; c._selectResource=()=>steps++;
  c._slideshowRunning=false; c._videoHasEnded(); assert.equal(steps,0);
  c._slideshowRunning=true; c._isModalOpen=true;
  c._videoHasEnded({target:{closest:()=>null}}); assert.equal(steps,0);
  c._videoHasEnded({target:{closest:()=>({})}}); assert.equal(steps,1);
});

test("录像超时尊重后端off，不把新图片当作新录像，忽略本次后端告警直到恢复", t => {
  const id="binary_sensor.stale"; const {c,hass}=fixture(t,{watchdog:{enabled:true,stale_entity:id,timeout_hours:24}});
  const old=Date.now()-48*3600000;
  c.resources=[{date:new Date(old),mediaType:"video"},{date:new Date(),mediaType:"image"}];
  const set=Object.getOwnPropertyDescriptor(proto,"hass").set;
  const update=value=>set.call(c,{...hass,states:{...hass.states,[id]:{state:value}}});
  update("off"); assert.equal(c._getWatchdogAlert(),null);
  update("unavailable"); assert.match(c._getWatchdogAlert().key,/^stale:local/);
  update("on"); c._dismissWatchdogAlert(c._getWatchdogAlert());
  c.resources[0].date=new Date(old-3600000); assert.equal(c._getWatchdogAlert(),null);
  update("off");update("on");assert.equal(c._getWatchdogAlert().key,"stale:entity");
});

test("清除HA错误失败时保留告警，重试成功后同文案的新事件仍可显示", async t => {
  const id="input_text.fixture_error"; const {c,hass}=fixture(t,{watchdog:{enabled:true,error_entity:id}});
  hass.states[id]={state:"合成错误"}; const calls=[];
  hass.callService=async(domain)=>{calls.push(domain);throw Error("暂不可用");};
  await c._dismissWatchdogAlert(c._getWatchdogAlert());
  assert.match(c._watchdogClear.error,/未确认清除/);
  assert.equal(c._getWatchdogAlert().key,"err:合成错误"); assert.deepEqual(calls,["input_text"]);
  hass.callService=async(domain)=>{calls.push(domain);};
  await c._dismissWatchdogAlert(c._getWatchdogAlert());
  assert.equal(c._getWatchdogAlert(),null);
  const set=Object.getOwnPropertyDescriptor(proto,"hass").set;
  set.call(c,{...hass,states:{...hass.states,[id]:{state:""}}});set.call(c,hass);
  assert.equal(c._getWatchdogAlert().key,"err:合成错误");assert.deepEqual(calls,["input_text","input_text","persistent_notification"]);
});

test("未核对便关闭清单时，重新打开同一路径仍只允许读目录", async t => {
  const { c, hass, add } = fixture(t);
  const id = add(base, "same.jpg"), row = { name:"same", extension:"jpg", mediaContentId:id };
  c.resources = [row]; c.currentResourceIndex = 0;
  let removes = 0, reads = 0;
  const listing = hass.callWS.bind(hass);
  hass.callWS = async req => {
    if (req.type === "media_source/local_source/remove") { removes++; throw Error("模拟回执丢失"); }
    reads++; return listing(req);
  };
  c._openDeleteConfirm(row); await c._confirmDelete(); c._closeDeleteConfirm();
  c._openDeleteConfirm(row); assert.equal(c._deleteNeedsCheck, true);
  await c._confirmDelete(); assert.equal(removes, 1);
  await c._checkDeleteTarget(); assert.equal(reads, 1); assert.match(c._deleteError, /同名/);
  await c._confirmDelete(); assert.equal(removes, 1);
  c._closeDeleteConfirm(); c._openDeleteConfirm(row);
  assert.equal(c._deleteNeedsCheck, false); assert.match(c._deleteError,/同名/);
  c._closeDeleteConfirm(); assert.equal(removes, 1);
});

test("切换来源后，已过期的目录读取不会继续枚举子目录", async t => {
  const {c,hass,add} = fixture(t, {entities: [{path:base,recursive:true}]});
  const group = add(base,"sample-folder","directory"); add(group,"one.jpg");
  const response = await hass.callWS({type:"media_source/browse_media",media_content_id:base});
  const waiting = defer(); const visits = [];
  c._fetchMediaContents = (_,id) => {visits.push(id); return waiting.promise;};
  const old = c._loadResources(hass);
  c.config.entities = ["sensor.fixture"];
  await c._loadResources(hass); waiting.resolve(response); await old;
  assert.equal(visits.length,1); assert.deepEqual(c.resources,[]);
});

test("隐藏时间线不创建缩略图；日期筛选始终只呈现一组", t => {
  const {c}=fixture(t,{menu_alignment:"hidden",enable_date_search:true});
  c.resources=[{name:"sample",url:"/local/sample.jpg",extension:"jpg"}];
  c.currentResourceIndex=0; c.errors=[]; let dates=0, timelines=0;
  c._renderDateChips=()=>{dates++;}; c._renderTimelineItems=()=>{timelines++;};
  c.render(); assert.deepEqual([dates,timelines],[1,0]);
  c.config.menu_alignment="right"; c.render(); assert.deepEqual([dates,timelines],[2,1]);
});

test("拒绝日期溢出，保留同秒后缀", t => {
  const { c } = fixture(t);
  const parse = name => c._createFileResource(name, "YYYYMMDDHHmmss").date;
  assert.equal(parse("20260230000000.mp4"), "");
  assert.equal(parse("20261211240000.mp4"), "");
  assert.equal(parse("20261212000000_1.mp4").format("YYYY-MM-DD"), "2026-12-12");
});

test("上传超时后必须核对", async t => {
  const { c, responses } = fixture(t);
  responses.push(xhr => { assert.ok(xhr.timeout > 0); xhr.ontimeout(); });
  c._addUploadFiles([file("photo.jpg")]);
  await c._startUpload();
  assert.equal(c._uploadState.items[0].status, "unknown");
});

test("未来日期在发送整批之前拦下，备注不能修正非法时间", async t => {
  const {c,sent} = fixture(t);
  c._addUploadFiles([file("first.jpg"),file("20990101010000.jpg")]);
  await c._startUpload();
  assert.equal(sent.length,0);
  assert.match(c._uploadState.error,/第 2 项/);
  assert.equal(c._uploadState.items[1].detail,c._uploadState.error);
  c._updateUploadItem(1,{dateStr:"2024-03-01",timeStr:""});
  await c._startUpload();
  assert.match(c._uploadState.error,/请填写有效时间/);
  assert.equal(sent.length,0);
  assert.equal(c._createFileResource("20260230000000_20260302000000.mp4","YYYYMMDDHHmmss").date,"");
  assert.ok(c._createFileResource("cam_20240301000000_1.mp4","YYYYMMDDHHmmss",5).date);
});

test("刷新时留在当前录像，移除后就近选择", async t => {
  const { c, hass } = fixture(t, { reverse_sort:true });
  const attrs = hass.states["sensor.fixture"].attributes;
  attrs.file_list = ["a.jpg","b.jpg","c.jpg"];
  await c._loadResources(hass);
  c.currentResourceIndex = 1;
  assert.equal(c._currentResource().name, "b");
  attrs.file_list.push("d.jpg");
  c._clearResolveCache = () => {};
  await c._reloadResources();
  assert.equal(c._currentResource().name, "b");
  attrs.file_list = ["a.jpg","c.jpg","d.jpg"];
  await c._reloadResources();
  assert.equal(c.currentResourceIndex, 2);
});

test("仅临时故障可保留旧清单，不能据此删除", async t => {
  const { c, hass } = fixture(t, { entity:base });
  const old = { mediaContentId:base+"/clip.mp4",name:"clip" };
  c.resources = [old];
  c.currentResourceIndex = 0;
  c._loadMediaResource = async () => ({error:true,transient:true});
  await c._loadResources(hass,true);
  assert.equal(c._currentResource(),old);
  assert.equal(c._canDelete(old),false);
  c._loadMediaResource = async () => ({error:true, message:"不可用",entity:base});
  await c._loadResources(hass,true);
  assert.deepEqual(c.resources,[]);
});

test("系统取消全屏拖动时保留当前项，并清除未完成的手势", t => {
  const { c } = fixture(t);
  const stage = { classList: { remove() {}, add() {} }, setPointerCapture() {} };
  const event = { currentTarget:stage, target:{ closest: () => null }, pointerId:1, clientX:200, clientY:100 };
  c._viewerPointers = new Map();
  c._zoom = { scale:1, x:0, y:0 };
  c._lastViewerTap = Date.now();
  c._selectResource = () => assert.fail("取消拖动不应切换录像");
  c._handleViewerPointerDown(event);
  event.clientX = 20;
  c._handleViewerPointerMove(event);
  c._handleViewerPointerUp({ ...event, type:"pointercancel" });
  assert.equal(c._viewerPointers.size, 0);
  assert.equal(c._lastViewerTap, 0);
  c._handleViewerPointerDown(event);
  c._handleModalClosed();
  assert.equal(c._viewerPointers.size, 0);
  assert.equal(c._viewerGesture, undefined);
});

test("全屏放大和触摸检查期间暂停自动切换，恢复原比例后继续", t => {
  const {c} = fixture(t, { slideshow_timer:3 });
  c._uploadState.open = false;
  c._slideshowRunning = true;
  c._isModalOpen = true;
  c.isConnected = false;
  let steps = 0;
  c._selectResource = () => steps++;
  c._zoom = { scale:2 };
  methods._doSlideShow.call(c);
  assert.equal(steps, 0);
  c._zoom.scale = 1;
  c._viewerPointers = new Map([[1, {}]]);
  methods._doSlideShow.call(c);
  assert.equal(steps, 0);
  c._viewerPointers.clear();
  methods._doSlideShow.call(c);
  assert.equal(steps, 1);
});

test("窄卡工具只在执行操作或按Escape时收起，焦点返回可见入口", () => {
  let focused = 0;
  const tools = { open:true, querySelector: () => ({ focus: () => focused++ }) };
  const event = { currentTarget:{ closest: () => tools }, preventDefault() {}, stopPropagation() {} };

  methods._closeCompactTools({ ...event, type:"keydown", key:"Tab" });
  assert.equal(tools.open, true);
  methods._closeCompactTools({ ...event, type:"keydown", key:"Escape" });
  assert.equal(tools.open, false);
  assert.equal(focused, 1);
  tools.open = true;
  methods._closeCompactTools({ ...event, type:"click" });
  assert.equal(tools.open, false);
  assert.equal(focused, 2);
});

test("时间线方向键切换时焦点跟随选择，回车不会跳回旧录像", async () => {
  const c = { ...methods, updateComplete: Promise.resolve() };
  const thumb = { classList:{ contains: name => name === "thumb" } };
  let focused;
  c.currentResourceIndex = 0;
  c.matches = () => false;
  c.shadowRoot = { activeElement:thumb, getElementById:id => ({ focus:() => { focused = id; } }) };
  c._selectResource = index => { c.currentResourceIndex = index; };
  c._keyNavigation({ composedPath:() => [thumb,c], code:"ArrowRight", preventDefault() {} });
  await c.updateComplete;
  assert.equal(focused, "resource1");
  c._handleResourceKeydown({ key:"Enter", preventDefault() {} }, Number(focused.slice(8)));
  assert.equal(c.currentResourceIndex, 1);
});

test("双指缩放后抬起一指不触发预览翻页，新单指滑动仍然有效", () => {
  const c = { ...methods, currentResourceIndex:0, _selectResource(i) { this.currentResourceIndex = i; } };
  const touch = (...xs) => ({ touches:xs.map(clientX => ({clientX, clientY:100})), preventDefault() {} });
  c._handleTouchStart(touch(240));
  c._handleTouchStart(touch(240, 90));
  c._handleTouchMove(touch(180, 120));
  c._handleTouchMove(touch(100));
  assert.equal(c.currentResourceIndex, 0);
  c._handleTouchStart(touch(240));
  c._handleTouchMove(touch(100));
  assert.equal(c.currentResourceIndex, 1);
});

test("全屏缩回原图后剩余手指滑动不翻页，意外丢失捕获不阻塞下次手势", t => {
  const { c } = fixture(t);
  const stage = { classList: { remove() {}, add() {} }, setPointerCapture() {} };
  const point = (pointerId, clientX) => ({ currentTarget:stage, target:{ closest: () => null }, pointerId, clientX, clientY:120 });
  c._viewerPointers = new Map();
  c._zoom = { scale:1, x:0, y:0 };
  let changes = 0;
  c._selectResource = () => changes++;
  c._handleViewerPointerDown(point(1, 250));
  c._handleViewerPointerDown(point(2, 30));
  c._handleViewerPointerUp(point(2, 30));
  c._handleViewerPointerMove(point(1, 100));
  c._handleViewerPointerUp(point(1, 100));
  assert.equal(changes, 0);
  for (const type of ["lostpointercapture", "pointerup"]) {
    c._handleViewerPointerDown(point(1, 250));
    c._handleViewerPointerMove(point(1, 100));
    c._handleViewerPointerUp({ ...point(1, 100), type });
    assert.equal(c._viewerPointers.size, 0);
    assert.equal(changes, type === "pointerup" ? 1 : 0);
  }
});
