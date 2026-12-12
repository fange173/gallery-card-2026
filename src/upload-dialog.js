import { html } from "lit-element/lit-element.js";
import dayjs from "dayjs";

const INVALID_FILENAME_CHARS_RE = /[/\\:*?"<>|]/g;

/**
 * Strip characters that are illegal in filenames across OSes.
 */
export function sanitizeNote(note) {
  return String(note || "").replace(INVALID_FILENAME_CHARS_RE, "_").trim();
}

/**
 * Infer a dayjs timestamp from a filename using configured format, common regexes, or file mtime.
 */
export function inferDateFromFile(file, fileNameFormat, lockedDate) {
  const rawName = String(file?.name || "");
  const dotIndex = rawName.lastIndexOf(".");
  const baseName = dotIndex > 0 ? rawName.slice(0, dotIndex) : rawName;

  let parsed;

  if (fileNameFormat) {
    const candidate = dayjs(baseName, fileNameFormat, true);

    if (candidate.isValid()) parsed = candidate;
  }

  if (!parsed) {
    const fullMatch = baseName.match(/(\d{4})[-_]?(\d{2})[-_]?(\d{2})[-_ T]?(\d{2})[-_:]?(\d{2})[-_:]?(\d{2})/);

    if (fullMatch) {
      const [, y, m, d, hh, mm, ss] = fullMatch;
      const candidate = dayjs(`${y}-${m}-${d} ${hh}:${mm}:${ss}`, "YYYY-MM-DD HH:mm:ss", true);

      if (candidate.isValid()) parsed = candidate;
    }
  }

  if (!parsed) {
    const dateMatch = baseName.match(/(\d{4})[-_]?(\d{2})[-_]?(\d{2})/);

    if (dateMatch) {
      const [, y, m, d] = dateMatch;
      const fallbackTime = file?.lastModified ? dayjs(file.lastModified) : dayjs();
      const candidate = dayjs(`${y}-${m}-${d} ${fallbackTime.format("HH:mm:ss")}`, "YYYY-MM-DD HH:mm:ss", true);

      if (candidate.isValid()) parsed = candidate;
    }
  }

  if (!parsed) {
    parsed = file?.lastModified ? dayjs(file.lastModified) : dayjs();
  }

  if (lockedDate) {
    const locked = dayjs(lockedDate);

    if (locked.isValid()) {
      parsed = locked
        .hour(parsed.hour())
        .minute(parsed.minute())
        .second(parsed.second());
    }
  }

  return parsed;
}

/** Choose a suffix rather than moving the recording timestamp (including across midnight). */
function uniqueName(name, names) {
  if (!names.has(name.toLowerCase())) return name;
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : "";
  let sequence = 1;
  let candidate;

  do {
    candidate = `${base}_${sequence++}${ext}`;
  } while (names.has(candidate.toLowerCase()));
  return candidate;
}

export function isUploadPending(item) {
  return Boolean(item && (!item.status || item.status === "pending" || item.status === "failed"));
}

export function uploadPath(directory, fileName) {
  const base = directory.replace(/^media-source:\/\/media_source\//, "").replace(/\/+$/, "");

  return base + " / " + fileName;
}

export function computeQueuePreview(items, uploadConfig) {
  const byDir = new Map();
  const base = String(uploadConfig?.target_path || "media-source://media_source/local").replace(/\/+$/, "");
  const namesIn = dir => {
    if (!byDir.has(dir)) byDir.set(dir, new Set());
    return byDir.get(dir);
  };

  // The HA directory listing may lag just after a successful upload.
  for (const item of items) {
    if (item.target && ["done", "checked", "unknown", "active"].includes(item.status)) {
      namesIn(item.target.dir).add(item.target.name.toLowerCase());
    }
  }
  return items.map((item, index) => {
    if (item.target && !isUploadPending(item)) {
      return { ...item, index, targetFileName: item.target.name, displayPath: uploadPath(item.target.dir, item.target.name) };
    }
    const dt = dayjs(`${item.dateStr} ${item.timeStr}`, ["YYYY-MM-DD HH:mm:ss", "YYYY-MM-DD HH:mm"], true);

    if (!dt.isValid()) {
      const invalidField = dayjs(item.dateStr, "YYYY-MM-DD", true).isValid() ? "time" : "date";
      return { ...item, index, invalid: true, invalidField, displayPath: invalidField === "time" ? "请填写有效时间" : "请填写有效日期" };
    }
    if (dt.isAfter(dayjs(), "day")) return { ...item, index, invalid: true, invalidField: "date", displayPath: "录像日期不能晚于今天" };
    const folderName = !item.forceRoot && uploadConfig?.folder_format ? dt.format(uploadConfig.folder_format) : "";
    const targetDir = folderName ? base + "/" + folderName : base;
    const name = item.file.name;
    const dot = name.lastIndexOf(".");
    const ext = dot > 0 ? name.slice(dot).toLowerCase() : "";
    const timestamp = dt.format(uploadConfig?.file_name_format || "YYYYMMDDHHmmss");
    const note = sanitizeNote(item.note);
    const used = namesIn(targetDir);
    const targetFileName = uniqueName(timestamp + (note ? "_" + note : "") + ext, used);

    used.add(targetFileName.toLowerCase());
    return { ...item, index, folderName, targetDir, targetFileName, displayPath: uploadPath(targetDir, targetFileName) };
  });
}

// HA WebSocket and auth methods have no AbortSignal parameter. Stop waiting immediately,
// without letting a late reply create a directory or dispatch an upload after cancellation.
async function preflight(signal, work) {
  if (!signal) return work();
  const stopped = () => new Error("已停止，未发送后续文件。");

  if (signal.aborted) throw stopped();
  let cancel;
  const halted = new Promise((_, reject) => { cancel = () => reject(stopped()); });

  signal.addEventListener("abort", cancel, { once: true });
  try {
    return await Promise.race([work(), halted]);
  } finally {
    signal.removeEventListener("abort", cancel);
  }
}

/**
 * Ensure target folder exists under target_path, calling mkdir_service if configured.
 */
export async function ensureTargetDirectory(hass, basePath, folderName, mkdirService, signal) {
  const normalizedBase = basePath.replace(/\/+$/, "");

  if (!folderName) return normalizedBase;

  const targetDir = `${normalizedBase}/${folderName}`;

  try {
    const rootListing = await preflight(signal, () => hass.callWS({
      type: "media_source/browse_media",
      media_content_id: normalizedBase
    }));
    if (!Array.isArray(rootListing?.children)) throw new Error("未返回目录清单");
    const exists = rootListing.children.some(
      child => child.media_class === "directory" && String(child.title || "").replace(/\/$/, "") === folderName
    );

    if (exists) return targetDir;
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new Error("无法核对上传目录，本次未上传。请检查连接或媒体源后重试。");
  }

  if (!mkdirService || !mkdirService.includes(".")) {
    const error = new Error(`目标日期目录「${folderName}」不存在，且未配置 upload.mkdir_service。请先在 HA 配置 shell_command，或点击下方「上传到根目录」。`);

    error.canFallbackToRoot = true;
    throw error;
  }

  const [domain, service] = mkdirService.split(".", 2);

  try {
    await preflight(signal, () => hass.callService(domain, service, { folder: folderName }));
    return targetDir;
  } catch (err) {
    if (signal?.aborted) throw err;
    const error = new Error(`创建目录「${folderName}」失败（${err?.message || "未知错误"}），可检查 shell_command 配置或改用根目录上传。`);

    error.canFallbackToRoot = true;
    throw error;
  }
}

/**
 * Check target directory via browse_media and avoid overwriting existing files on disk.
 */
export async function resolveUniqueFileName(hass, mediaContentId, desiredFileName, reserved = [], signal) {
  let listing;

  try {
    listing = await preflight(signal, () => hass.callWS({ type: "media_source/browse_media", media_content_id: mediaContentId }));
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new Error("无法核对目标目录的同名文件，本次未上传。请检查连接后重试。");
  }
  if (!Array.isArray(listing?.children)) throw new Error("目标目录未返回文件清单，本次未上传。");
  const existing = new Set(reserved.map(name => name.toLowerCase()));

  for (const child of listing.children) {
    if (child.title) existing.add(String(child.title).toLowerCase());
    // Some HA listings use an extensionless display title, but keep the filename in the ID.
    const basename = String(child.media_content_id || "").replace(/\/+$/, "").split("/").pop();

    if (basename) {
      existing.add(basename.toLowerCase());
      try { existing.add(decodeURIComponent(basename).toLowerCase()); } catch { /* Keep literal filename. */ }
    }
  }
  return uniqueName(desiredFileName, existing);
}

// Empty success bodies are supported for older HA versions. A nonempty body must explicitly acknowledge the upload.
function confirmedTarget(status, type, response, requested) {
  const unknown = message => Object.assign(new Error(message), { unconfirmed: true });
  if (![200, 201, 204].includes(status)) throw unknown("服务器未确认保存（HTTP " + status + "）");
  const text = String(response || "").trim();
  if (/text\/html/i.test(type) || text.startsWith("<")) throw unknown("服务器返回的是网页，而非上传回执");
  if (!text) return requested;
  let data;
  try { data = JSON.parse(text); } catch { throw unknown("服务器未返回可识别的上传回执"); }
  if (!data || typeof data !== "object" || Array.isArray(data) || data.success === false || data.error || data.detail)
    throw unknown("服务器没有确认保存成功");
  if (!Object.hasOwn(data, "media_content_id") && data.success === true) return requested;
  const id = data.media_content_id;
  const prefix = "media-source://media_source/";
  if (typeof id === "string" && id.startsWith(prefix)) {
    // HA may return the literal requested basename, including a percent sign, instead of an encoded URL.
    if (id === requested.dir + "/" + requested.name) return { ...requested, reported: true };
    try {
      const parts = id.slice(prefix.length).split("/").map(decodeURIComponent);
      if (parts.length >= 2 && parts.every(p => p && !/[\\/\r\n]/.test(p) && p !== "." && p !== ".."))
        return { dir: id.slice(0, id.lastIndexOf("/")), name: parts.at(-1), reported: true };
    } catch { /* An unrecognizable path is not a receipt. */ }
  }
  throw unknown("上传回执没有提供可核对的媒体路径");
}

/**
 * Upload a single file to Home Assistant local media_source using XHR with progress and token refresh.
 */
export async function uploadFileToHA({ hass, file, targetFileName, mediaContentId, onProgress, registerXhr, signal }) {
  if (hass?.auth?.expired && typeof hass.auth.refreshAccessToken === "function") {
    await preflight(signal, () => hass.auth.refreshAccessToken());
  }

  const token = hass?.auth?.data?.access_token;

  if (!token) {
    throw new Error("未获取到有效的 Home Assistant 登录凭据，请刷新页面重试。");
  }

  const renamedFile = new File([file], targetFileName, { type: file.type || "application/octet-stream" });
  const formData = new FormData();

  formData.append("media_content_id", mediaContentId);
  formData.append("file", renamedFile);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    if (registerXhr) registerXhr(xhr);
    xhr.open("POST", "/api/media_source/local_source/upload", true);
    xhr.timeout = 10 * 60 * 1000;
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    xhr.upload.onprogress = event => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(confirmedTarget(xhr.status, xhr.getResponseHeader?.("Content-Type") || "", xhr.responseText,
            { dir: mediaContentId, name: targetFileName }));
        } catch (error) { reject(error); }
        return;
      }
      if (xhr.status === 413) {
        reject(new Error("文件体积超出限制（HTTP 413）：Home Assistant 本地上传上限（20 MiB）或反向代理（Nginx client_max_body_size / Caddy request_body max_size）限制了上传大小。"));
        return;
      }

      let detail = xhr.statusText || `HTTP ${xhr.status}`;

      try {
        const parsed = JSON.parse(xhr.responseText);

        if (parsed?.message) detail = parsed.message;
      } catch {
        // Keep HTTP status text when response body is not JSON.
      }
      const error = new Error(`上传失败（HTTP ${xhr.status}）：${detail}`);

      error.unconfirmed = xhr.status >= 500 || xhr.status === 408 || xhr.status === 0;
      reject(error);
    };

    const uncertain = message => reject(Object.assign(new Error(message), { unconfirmed: true }));

    xhr.onerror = () => uncertain("网络中断，未收到上传回执");
    xhr.ontimeout = () => uncertain("等待上传回执超时");
    xhr.onabort = () => uncertain("已中止传输，未收到上传回执");
    xhr.send(formData);
  });
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function renderUploadPath(item) {
  if (!item.target && item.invalid) return html`<span>${item.displayPath}</span>`;
  const target = item.target || { dir: item.targetDir, name: item.targetFileName };
  const label = !item.target ? "预计目标：" : item.status === "checked" ? "手动确认：" :
    item.status !== "done" ? "尝试目标：" : target.reported ? "已保存到：" : "提交目标（未回传文件名）：";
  const dir = target.dir.replace(/^media-source:\/\/media_source\//, "");
  const dot = target.name.lastIndexOf(".");
  const shortExtension = dot > 0 && target.name.length - dot <= 12;

  return html`<span class="upload-path">${label}${dir} / <bdi class="upload-path-name">${shortExtension ?
    html`${target.name.slice(0, dot)}<span class="upload-extension">${target.name.slice(dot)}</span>` : target.name}</bdi></span>`;
}

const uploadStatus = {
  pending: "待上传", active: "上传中", done: "已上传", failed: "未完成", unknown: "结果待核对", checked: "已手动核对"
};

export function renderUploadDialog(card) {
  const state = card._uploadState;
  const cfg = card.config?.upload || {};
  const previews = state.open ? computeQueuePreview(state.items, cfg) : [];
  const sendable = previews.filter(isUploadPending).length;
  const confirmed = previews.filter(row => row.status === "done" || row.status === "checked").length;
  const uncertain = previews.filter(row => row.status === "unknown").length;
  const hasAttempts = previews.some(row => row.status && row.status !== "pending");
  const globalError = state.error && !previews.some(row => row.detail === state.error);
  const maxDate = dayjs().format("YYYY-MM-DD");

  return html`
    <dialog class="upload-dialog" aria-labelledby="gallery-upload-title"
      @close="${card._handleUploadDialogClosed}" @cancel="${card._handleUploadDialogCancel}">
      ${state.open ? html`
        <div class="dialog-header">
          <div class="dialog-title" id="gallery-upload-title">
            <ha-icon icon="mdi:cloud-upload-outline"></ha-icon>
            <span>补传漏录视频 / 图片</span>
          </div>
          <button type="button" class="icon-button" @click="${card._closeUploadDialog}" ?disabled=${state.uploading} aria-label="关闭" title="关闭">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>

        <div class="dialog-body">
          <div @dragover="${card._handleUploadDragOver}" @dragleave="${card._handleUploadDragLeave}" @drop="${card._handleUploadDrop}">
            <button type="button" class="dropzone ${state.dragOver ? "drag-over" : ""}" ?disabled=${state.uploading}
              @click="${() => card.shadowRoot?.querySelector(".upload-file-input")?.click()}">
              <ha-icon icon="mdi:file-video-outline"></ha-icon>
              <span class="dropzone-text">${state.uploading ? "上传期间不能追加文件" : "点击选择或拖拽视频 / 图片到此处"}</span>
              <span class="dropzone-hint">支持批量选择，上传前检查目标目录的同名文件</span>
            </button>
            <input type="file" class="upload-file-input" multiple accept="${cfg.accept || "video/*,image/*"}"
              ?disabled=${state.uploading} @change="${card._handleUploadFileSelect}" hidden>
          </div>

          ${previews.length ? html`
            <div class="upload-summary" role="status">
              <strong>${hasAttempts ? "补传结果清单" : "待上传清单"}</strong>
              <span>共 ${previews.length} 项 · 已确认 ${confirmed} 项${uncertain ? " · 待核对 " + uncertain + " 项" : ""}</span>
            </div>
            <div class="upload-queue">
              ${previews.map((item, idx) => html`
                <section class="upload-item" data-index="${idx}" data-status="${item.status || "pending"}">
                  <div class="upload-item-head">
                    <ha-icon icon="${item.file.type?.startsWith("image/") ? "mdi:image-outline" : "mdi:video-outline"}"></ha-icon>
                    <span class="upload-item-name" title="${item.file.name}">${item.file.name}</span>
                    <span class="upload-item-size">${formatFileSize(item.file.size)}</span>
                    ${!state.uploading && isUploadPending(item) ? html`
                      <button type="button" class="icon-button small" @click="${() => card._removeUploadItem(idx)}" aria-label="从待上传清单移除" title="从清单移除">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>` : ""}
                  </div>
                  <span class="upload-item-status">${uploadStatus[item.status] || uploadStatus.pending}</span>
                  ${isUploadPending(item) ? html`
                    <div class="upload-item-fields">
                      <label class="field-group">日期
                        <input type="date" aria-invalid="${item.invalidField === "date" ? "true" : "false"}" max="${maxDate}" .value="${item.dateStr}" ?disabled=${state.uploading}
                          @change="${e => card._updateUploadItem(idx, { dateStr: e.target.value })}">
                      </label>
                      <label class="field-group">时间
                        <input type="time" aria-invalid="${item.invalidField === "time" ? "true" : "false"}" step="1" .value="${item.timeStr}" ?disabled=${state.uploading}
                          @change="${e => card._updateUploadItem(idx, { timeStr: e.target.value })}">
                      </label>
                      <label class="field-group field-note">备注（选填）
                        <input type="text" maxlength="24" placeholder="如：快递" .value="${item.note}" ?disabled=${state.uploading}
                          @input="${e => card._updateUploadItem(idx, { note: e.target.value })}">
                      </label>
                    </div>` : ""}
                  <div class="upload-item-preview" role="${item.invalid ? "alert" : "presentation"}">
                    <ha-icon icon="mdi:folder-arrow-right-outline"></ha-icon>
                    ${item.invalid && item.detail && item.detail === state.error ? item.detail : renderUploadPath(item)}
                  </div>
                  ${item.detail && !item.invalid ? html`<div class="upload-error" role="alert">
                    <div class="upload-error-content">
                      <small class="upload-item-detail">${item.detail}</small>
                      ${state.canFallbackToRoot && item.detail === state.error ? html`
                        <button type="button" class="btn-secondary small" @click="${card._retryUploadToRoot}">剩余文件改传根目录</button>` : ""}
                    </div>
                  </div>` : ""}
                  ${item.status === "unknown" && !state.uploading ? html`
                    <div class="upload-reconcile">
                      ${item.target ? html`<button type="button" class="btn-secondary small" @click="${() => card._copyUploadTarget(item.target)}">复制目标路径</button>` : ""}
                      <button type="button" class="btn-secondary small" @click="${() => card._resolveUploadUncertainty(idx, true)}">已在目标找到，不重传</button>
                      <button type="button" class="btn-secondary small" @click="${() => card._resolveUploadUncertainty(idx, false)}">已核对未保存，重新排队</button>
                    </div>` : ""}
                </section>`)}
            </div>` : ""}

          ${state.uploading ? html`
            <div class="upload-progress-box">
              <div class="upload-progress-label">${state.cancelling ? "正在停止" : "本次上传"} (${state.attempt}/${state.attemptTotal})：${state.currentProgress}%</div>
              <div class="upload-progress-track"><div class="upload-progress-fill" style="width: ${state.currentProgress}%"></div></div>
            </div>` : ""}
          ${globalError ? html`<div class="upload-error" role="alert">${state.error}</div>` : ""}
          ${state.notice ? html`<p role="status">${state.notice}</p>` : ""}
        </div>

        <div class="dialog-footer">
          ${state.uploading ? html`
            <button type="button" class="btn-secondary" @click="${card._cancelActiveUpload}" ?disabled=${state.cancelling}>停止本次上传</button>
          ` : html`
            <button type="button" class="btn-secondary" @click="${card._closeUploadDialog}">${hasAttempts ? "关闭清单" : "取消"}</button>
            ${sendable ? html`<button type="button" class="btn-primary" @click="${card._startUpload}">
              ${hasAttempts ? "上传剩余项" : "开始上传"} (${sendable})
            </button>` : ""}
          `}
        </div>
      ` : ""}
    </dialog>
  `;
}
