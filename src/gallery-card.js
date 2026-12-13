import { LitElement, html, css } from "lit-element/lit-element.js";
import { repeat } from "lit-html/directives/repeat.js";
import dayjs from "dayjs";
import "dayjs/locale/zh-cn";
import customParseFormat from "dayjs/plugin/customParseFormat";
import relativeTime from "dayjs/plugin/relativeTime";
import {
  computeQueuePreview,
  ensureTargetDirectory,
  inferDateFromFile,
  isUploadPending,
  renderUploadDialog,
  resolveUniqueFileName,
  uploadFileToHA
} from "./upload-dialog.js";

const GalleryCardVersion = "2026.0.1";
const ValidMenuAlignments = new Set(["responsive", "right", "left", "bottom", "top", "hidden"]);
const sessionKey = hass => JSON.stringify([hass?.user?.id ?? null, Boolean(hass?.user?.is_admin)]);
const WeekdayNames = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

dayjs.extend(customParseFormat);
dayjs.extend(relativeTime);
dayjs.locale("zh-cn");

class GalleryCard extends LitElement {
  static get properties() {
    // hass is intentionally not reactive: HA sets it on every state change, and only camera
    // thumbnails depend on it, so `set hass` requests an update only when those cameras change.
    return {
      config: {},
      resources: { type: Array },
      currentResourceIndex: { type: Number },
      selectedDate: { type: Object },
      _itemsToShow: { type: Number },
      _isDateFiltered: { type: Boolean },
      _isLoading: { type: Boolean },
      _isModalOpen: { type: Boolean },
      _slideshowRunning: { type: Boolean },
      _mediaAspect: { type: Number },
      _previewErrorIndex: { type: Number },
      _uploadState: { type: Object },
      _deleteTarget: { type: Object },
      _isDeleting: { type: Boolean },
      _deleteError: { type: String },
      _deleteNeedsCheck: { type: Boolean },
      _deleteNotice: { type: String },
      _watchdogDismissedKey: { type: String },
      _watchdogClear: { type: Object },
      errors: { type: Array }
    };
  }

  constructor() {
    super();
    this.resources = undefined;
    this.currentResourceIndex = 0;
    this._itemsToShow = 10;
    this.selectedDate = null;
    this._isDateFiltered = false;
    this._isLoading = false;
    this._isModalOpen = false;
    this._slideshowRunning = false;
    this._previewErrorIndex = undefined;
    this.errors = [];
    this._hasKeyNavigationListener = false;
    this._keyNavigationHandler = event => this._keyNavigation(event);
    // touchstart only records the start point, so it can be passive; touchmove may cancel scrolling.
    this._touchStartListener = { handleEvent: event => this._handleTouchStart(event), passive: true };
    this._touchMoveListener = event => this._handleTouchMove(event);
    this._mediaResolveCache = new Map();
    this._mediaResolveInflight = new Map();
    this._queuedResolveIds = new Map();
    this._mediaResolveCacheMs = 2.5 * 60 * 60 * 1000;
    this._mediaBrowseCache = new Map();
    this._mediaBrowseInflight = new Map();
    this._browseCacheGeneration = 0;
    this._loadToken = 0;
    this._slideshowTimer = undefined;
    this._cameraEntityIds = [];
    this._videoDurations = new Map();
    this._uploadState = {
      open: false,
      items: [],
      dragOver: false,
      uploading: false,
      currentProgress: 0,
      attempt: 0,
      attemptTotal: 0,
      cancelling: false,
      notice: "",
      error: "",
      canFallbackToRoot: false,
      lockedDate: null
    };
    this._activeUploadXhr = null;
    this._uploadRun = null;
    this._deleteTarget = null;
    this._isDeleting = false;
    this._deleteError = "";
    this._deleteNeedsCheck = false;
    this._deleteChecks = new Map();
    this._deleteNotice = "";
    this._watchdogDismissedKey = "";
    this._viewerPointers = new Map();
    this._viewerGesture = undefined;
    this._zoom = { scale: 1, x: 0, y: 0 };
    this._lastViewerTap = 0;
    this._suppressViewerClickUntil = 0;
  }

  render() {
    if (!this.config) return html``;

    const resources = this.resources || [];
    const currentResource = resources.length > 0 ? this._currentResource() : undefined;
    const heightClass = this.config.height === "auto" ? "height-auto" : "height-fill";
    const mediaAspect = typeof this.config.aspect_ratio === "number" ? this.config.aspect_ratio : this._mediaAspect;
    const cardStyle = [
      this.config.height === "auto" || this.config.height === "viewport" ? "" : `--gallery-card-height: ${this.config.height};`,
      mediaAspect ? `--gallery-media-aspect: ${mediaAspect};` : ""
    ].join(" ");
    // The info bar lives in the timeline column so it never covers the picture; without a timeline it sits under the preview.
    const infoBarInStage = this.config.menu_alignment === "hidden";
    const sourceErrors = this.errors.length || this._deleteNotice ? html`<div class="error-list" role="status">
      ${this._deleteNotice ? html`<div class="operation-note"><span>${this._deleteNotice}</span><button type="button" class="icon-button small" aria-label="关闭操作提示" @click="${() => { this._deleteNotice = ""; }}">×</button></div>` : html`` }
      ${this.errors.length && resources.length && !this._staleListing ?
        html`<details class="partial-error"><summary>部分媒体未能读取</summary>${this.errors.map(error => html`<hui-warning>${error}</hui-warning>`)}</details>` :
        this.errors.map(error => html`<hui-warning>${error}</hui-warning>`)}
      ${this.errors.length && resources.length && !this.config.show_reload ? html`<button type="button" class="empty-action" @click="${this._reloadResources}">重试读取媒体</button>` : html``}
    </div>` : html``;

    return html`
      <ha-card class="menu-${this.config.menu_alignment} ${heightClass}" style="${cardStyle}">
        <section class="stage">
          ${this._renderStage(currentResource)}
          ${infoBarInStage ? this._renderInfoBar(currentResource) : html``}
          ${infoBarInStage ? this._renderDateChips() : html``}
          ${infoBarInStage ? this._renderWatchdogBanner() : html``}
          ${infoBarInStage ? sourceErrors : html``}
        </section>
        ${infoBarInStage ? html`` : html`<aside class="timeline">
          ${this._renderInfoBar(currentResource)}
          ${this._renderWatchdogBanner()}
          ${this._renderDateChips()}
          ${sourceErrors}
          <div class="resource-menu ${this._isTimelineGrouped(resources) ? "grouped" : ""}">
            ${this._isLoading ? this._renderMenuLoadingState() : resources.length === 0 ? html`<div class="menu-empty">${this.errors.length ? "媒体列表暂不可用" : this._isDateFiltered ? "这一天没有记录" : "暂无媒体"}</div>` : this._renderTimelineItems(resources)}
            ${!this._isLoading && this._itemsToShow < resources.length ?
        html`<button type="button" class="load-more" @click="${this._loadMore}">加载更多（还有 ${resources.length - this._itemsToShow} 项）</button>` :
        html``
      }
          </div>
        </aside>`}
        ${this._renderViewer(currentResource)}
        ${renderUploadDialog(this)}
        ${this._renderConfirmDialog()}
      </ha-card>
    `;
  }

  _renderStage(resource) {
    const resources = this.resources || [];
    const errorHint = "未能加载媒体，请检查媒体来源后重试";
    let content;

    if (this._isLoading) {
      content = this._renderLoadingState("正在加载媒体...");
    } else if (!resource) {
      const dateEmptyActions = html`<div class="empty-actions">
        <button type="button" class="empty-action" @click="${() => this._setDateFilter(null)}">查看全部</button>
        ${this._canUpload() ? html`<button type="button" class="empty-action primary" @click="${() => this._openUploadDialog(this.selectedDate)}">补传这一天的录像</button>` : html``}
      </div>`;

      content = this.errors.length > 0 ? this._renderEmptyState(errorHint, html`<button type="button" class="empty-action" @click="${this._reloadResources}">重试读取媒体</button>`) :
        this._isDateFiltered ? this._renderEmptyState("这一天没有记录", dateEmptyActions) :
          this._renderEmptyState("还没有图片或视频", this._canUpload() ? html`<button type="button" class="empty-action primary" @click="${() => this._openUploadDialog()}">补传录像</button>` : undefined);
    } else if (resource.resolveError || this._previewErrorIndex === this.currentResourceIndex) {
      content = this._renderErrorState("预览加载失败");
    } else if (resource.pendingAuth) {
      content = this._renderLoadingState("正在加载预览...");
    } else if (resource.isHass) {
      content = html`<hui-image @click="${() => this._popupCamera()}"
        .hass=${this._hass}
        .cameraImage=${resource.name}
        .cameraView=${"live"}
        .fitMode=${"contain"}
      ></hui-image>`;
    } else if (this._isImageResource(resource)) {
      content = html`<img class="preview-image" @click="${() => this._openViewer()}" @load="${event => this._updateMediaAspect(event.target.naturalWidth, event.target.naturalHeight)}" @error="${() => this._handlePreviewError(resource)}" src="${resource.url}" alt="${resource.caption || resource.name}"/>`;
    } else {
      content = html`<video controls ?loop=${this.config.video_loop} ?autoplay=${this.config.video_autoplay && !this._isModalOpen} .muted=${Boolean(this.config.video_muted)} data-resource-key="${this._getResourceKey(resource)}" src="${resource.url}#t=0.1" @error="${() => this._handlePreviewError(resource)}" @loadedmetadata="${event => this._videoMetadataLoaded(event)}" @canplay="${event => this._startVideo(event)}"
        @ended="${this._videoHasEnded}" preload="metadata" playsinline webkit-playsinline></video>`;
    }

    return html`
      <div class="resource-viewer" @touchstart=${this._touchStartListener} @touchmove=${this._touchMoveListener}>
        <figure>${content}</figure>
        ${!this._isLoading && resources.length > 1 ? html`<div class="viewer-nav">
          <button type="button" class="nav-icon-btn nav-left" @click="${() => this._selectResource(this.currentResourceIndex - 1)}" aria-label="上一个" title="上一个">
            <ha-icon icon="mdi:chevron-left"></ha-icon>
          </button>
          <button type="button" class="nav-icon-btn nav-right" @click="${() => this._selectResource(this.currentResourceIndex + 1)}" aria-label="下一个" title="下一个">
            <ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
        </div>` : html``}
      </div>
    `;
  }

  _renderInfoBar(resource) {
    const total = (this.resources || []).length;
    const hasMedia = !this._isLoading && Boolean(resource);
    const caption = hasMedia ? this._getResourceTitle(resource) : "";
    const tools = html`
          ${hasMedia ? this._renderDownloadButton(resource) : html``}
          ${hasMedia && this._canDelete(resource) ? html`<button type="button" class="icon-button danger" @click="${() => this._openDeleteConfirm(resource)}" aria-label="删除录像" title="删除录像">
            <ha-icon icon="mdi:delete-outline"></ha-icon>
          </button>` : html``}
          ${this._canUpload() ? html`<button type="button" class="icon-button" @click="${() => this._openUploadDialog()}" aria-label="补传录像" title="补传录像">
            <ha-icon icon="mdi:upload"></ha-icon>
          </button>` : html``}
    `;
    const relativeTime = hasMedia && resource.date ? this._formatRelativeTime(resource.date) : "";

    return html`
      <div class="info-bar">
        <div class="info-text ${caption ? "has-caption" : ""}">
          ${this.config.title ? html`<span class="info-title">${this.config.title}</span>` : html``}
          ${caption ? html`<span class="info-caption">${caption}</span>` : html``}
          ${relativeTime ? html`<span class="info-relative">${relativeTime}</span>` : html``}
        </div>
        <div class="info-actions">
          ${hasMedia && total > 1 ? html`<span class="info-counter">${this.currentResourceIndex + 1} / ${total}</span>` : html``}
          ${hasMedia && total > 1 && this._hasSlideshowTimer() ? html`<button type="button" class="icon-button" @click="${this._toggleSlideshow}" aria-pressed="${this._slideshowRunning ? "true" : "false"}" aria-label="${this._slideshowRunning ? "暂停幻灯片" : "继续幻灯片"}" title="${this._slideshowRunning ? "暂停幻灯片" : "继续幻灯片"}">
            <ha-icon icon="${this._slideshowRunning ? "mdi:pause-box-outline" : "mdi:play-box-multiple-outline"}"></ha-icon>
          </button>` : html``}
          <div class="media-tools">${tools}</div>
          ${this._canUpload() || (hasMedia && resource.url && !resource.isHass && !resource.pendingAuth) ? html`<details class="compact-tools" @keydown="${this._closeCompactTools}">
            <summary aria-label="更多操作"><ha-icon icon="mdi:dots-horizontal"></ha-icon></summary>
            <div @click="${{ capture: true, handleEvent: e => this._closeCompactTools(e) }}">${tools}</div>
          </details>` : ""}
          ${hasMedia ? html`<button type="button" class="icon-button" @click="${() => this._openViewer()}" aria-label="全屏查看" title="全屏查看">
            <ha-icon icon="mdi:fullscreen"></ha-icon>
          </button>` : html``}
          ${this.config.show_reload ? html`<button type="button" class="icon-button btn-reload" @click="${this._reloadResources}" ?disabled=${this._isLoading} aria-label="刷新媒体" title="刷新媒体">
            <ha-icon class="${this._isLoading ? "spinning" : ""}" icon="mdi:refresh"></ha-icon>
          </button>` : html``}
        </div>
      </div>
    `;
  }

  _closeCompactTools(event) {
    if (event.type === "keydown" && event.key !== "Escape") return;
    const tools = event.currentTarget.closest("details");

    if (!tools?.open) return;
    if (event.type === "keydown") {
      event.preventDefault();
      event.stopPropagation();
    }
    tools.open = false;
    // 弹窗关闭时，原操作按钮已收起，焦点应回到可见入口。
    tools.querySelector("summary").focus({ preventScroll: true });
  }

  _renderDownloadButton(resource) {
    if (resource.isHass || resource.pendingAuth || !resource.url) return html``;

    const fileName = resource.extension ? `${resource.name}.${resource.extension}` : resource.name;

    return html`<a class="icon-button" href="${resource.url}" download="${fileName}" target="_blank" rel="noopener" aria-label="下载" title="下载">
      <ha-icon icon="mdi:download"></ha-icon>
    </a>`;
  }

  _renderDateChips() {
    if (!this.config.enable_date_search) return html``;

    const today = dayjs().startOf("day");
    const selected = this._isDateFiltered && this.selectedDate ? dayjs(this.selectedDate) : undefined;
    const isToday = Boolean(selected?.isSame(today, "day"));
    const isYesterday = Boolean(selected?.isSame(today.subtract(1, "day"), "day"));
    const isCustom = Boolean(selected) && !isToday && !isYesterday;
    const chip = (label, active, date) => html`<button type="button" class="chip ${active ? "active" : ""}" aria-pressed="${active ? "true" : "false"}" @click="${() => this._setDateFilter(date)}">${label}</button>`;

    const maxDate = dayjs().format("YYYY-MM-DD");
    const formattedValue = this._formatDateForInput(this.selectedDate);

    return html`
      <div class="date-chips" role="toolbar" aria-label="按日期筛选">
        ${chip("全部", !selected, null)}
        ${chip("今天", isToday, today)}
        ${chip("昨天", isYesterday, today.subtract(1, "day"))}
        <label class="chip chip-date ${isCustom ? "active" : ""}">
          <ha-icon icon="mdi:calendar-month-outline"></ha-icon>
          <span>${isCustom ? this._formatMonthDay(selected) : "日期"}</span>
          <input type="date" class="date-picker" aria-label="选择日期" max="${maxDate}" .value="${formattedValue}" @click="${this._openDatePicker}" @change="${this._handleDateChange}">
        </label>
        <input type="date" class="date-picker-anchor" aria-hidden="true" tabindex="-1" max="${maxDate}" .value="${formattedValue}" @change="${this._handleDateChange}">
      </div>
    `;
  }

  // Random order would scatter days into many tiny groups, so only a dated, ordered list is grouped.
  _isTimelineGrouped(resources) {
    return !this._isLoading && !(this.config.random_sort ?? false) && resources.slice(0, this._itemsToShow).some(resource => resource.date);
  }

  _renderTimelineItems(resources) {
    const visibleResources = resources.slice(0, this._itemsToShow);
    const groupByDay = this._isTimelineGrouped(resources);
    const dayCounts = groupByDay ? this._countResourcesByDay(resources) : undefined;
    const items = [];
    let previousGroup;

    visibleResources.forEach((resource, index) => {
      if (groupByDay) {
        const group = this._getDayGroupKey(resource);

        if (group !== previousGroup) {
          items.push({ key: `day:${index}:${group}`, group, resource });
          previousGroup = group;
        }
      }
      // Keyed by position and identity so lazily assigned src values never leak onto another resource.
      items.push({ key: `${index}:${this._getResourceKey(resource)}`, resource, index });
    });

    return repeat(items, item => item.key, item => item.group ?
      this._renderDayHeader(item.group, item.resource, dayCounts) :
      this._renderThumbnail(item.resource, item.index, groupByDay));
  }

  _renderDayHeader(group, resource, dayCounts) {
    const [name, date] = group === "camera" ? ["摄像头", ""] : group === "other" ? ["其他", ""] : this._getDayLabelParts(resource.date);

    return html`
      <div class="day-header">
        <span class="day-label"><span class="day-name">${name}</span>${date ? html`<span class="day-date">${date}</span>` : html``}</span>
        <span class="day-count">${dayCounts.get(group)}</span>
      </div>
    `;
  }

  _renderThumbnail(resource, index, groupByDay) {
    const label = resource.caption || resource.name || `媒体 ${index + 1}`;
    const tooltip = this._getResourceTooltip(resource) || label;
    const isSelected = index === this.currentResourceIndex;
    const isVideo = !resource.isHass && !this._isImageResource(resource);
    const showDuration = isVideo && (this.config.show_duration ?? true);
    const duration = showDuration ? this._videoDurations.get(this._getResourceKey(resource)) : undefined;
    const minutesAgo = resource.date ? dayjs().diff(resource.date, "minute") : -1;
    // Day headers already carry the date, so grouped items only need their time.
    const thumbnailLabel = this.config.caption_format === " " ? "" :
      groupByDay && resource.date && !resource.isHass ? resource.date.format("HH:mm") : resource.caption;

    return html`
      <figure id="resource${index}" class="thumb ${isSelected ? "selected" : ""}" @click="${() => this._selectResource(index)}" @keydown="${event => this._handleResourceKeydown(event, index)}" tabindex="${isSelected ? 0 : -1}" role="button" aria-current="${isSelected ? "true" : "false"}" aria-label="${label}" title="${tooltip}">
        <div class="thumb-media">
          ${this._renderThumbnailMedia(resource, index)}
          ${isVideo ? html`<span class="video-badge"><ha-icon icon="mdi:play"></ha-icon>${showDuration ? html`<span class="duration">${duration || ""}</span>` : html``}</span>` : html``}
          ${minutesAgo >= 0 && minutesAgo < 60 ? html`<span class="new-dot" title="一小时内的新记录"></span>` : html``}
        </div>
        ${thumbnailLabel ? html`<figcaption>${thumbnailLabel}</figcaption>` : html``}
      </figure>
    `;
  }

  _renderThumbnailMedia(resource, index) {
    const isVideo = !resource.isHass && !this._isImageResource(resource);

    if (resource.pendingAuth) {
      return html`<div class="thumbnail-loading" data-resource-index="${index}">
        <div class="skeleton-media"></div>
      </div>`;
    }
    if (resource.resolveError || resource.thumbnailError) {
      return html`<div class="thumbnail-error">
        <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
        <span>加载失败</span>
      </div>`;
    }
    if (resource.isHass) {
      return html`<hui-image
        .hass=${this._hass}
        .cameraImage=${resource.name}
        .cameraView=${"auto"}
        .fitMode=${"cover"}
      ></hui-image>`;
    }
    if (!isVideo) {
      return html`<img class="lzy_img" data-src="${resource.url}" @error="${() => this._handleThumbnailError(resource)}" alt="" decoding="async" draggable="false"/>`;
    }
    if (this.config.video_preload ?? true) {
      return html`<video class="lzy_video" preload="metadata" data-resource-key="${this._getResourceKey(resource)}" data-src="${resource.url}#t=${(this.config.preview_video_at === undefined) ? 0.1 : this.config.preview_video_at}" @error="${() => this._handleThumbnailError(resource)}" @loadedmetadata="${event => this._videoMetadataLoaded(event)}" muted playsinline></video>`;
    }
    return html`<div class="video-placeholder"><ha-icon icon="mdi:movie-play-outline"></ha-icon></div>`;
  }

  _renderViewer(resource) {
    const resources = this.resources || [];
    const showContent = this._isModalOpen && resource;
    const relativeTime = showContent && resource.date ? this._formatRelativeTime(resource.date) : "";

    return html`
      <dialog class="viewer" @close="${this._handleModalClosed}" @cancel="${this._handleModalClosed}">
        ${showContent ? html`
          <div class="viewer-top">
            <button type="button" class="icon-button" @click="${this._closeViewer}" aria-label="关闭" title="关闭"><ha-icon icon="mdi:close"></ha-icon></button>
            <div class="viewer-title">
              <span class="info-caption">${this._getResourceTitle(resource)}</span>
              ${relativeTime ? html`<span class="info-relative">${relativeTime}</span>` : html``}
            </div>
            ${resources.length > 1 ? html`<span class="info-counter">${this.currentResourceIndex + 1} / ${resources.length}</span>` : html``}
            ${this._canDelete(resource) ? html`<button type="button" class="icon-button danger" @click="${() => this._openDeleteConfirm(resource)}" aria-label="删除录像" title="删除录像"><ha-icon icon="mdi:delete-outline"></ha-icon></button>` : html``}
            ${this._renderDownloadButton(resource)}
          </div>
          <div class="viewer-stage"
            @pointerdown="${this._handleViewerPointerDown}"
            @pointermove="${this._handleViewerPointerMove}"
            @pointerup="${this._handleViewerPointerUp}"
            @pointercancel="${this._handleViewerPointerUp}"
            @lostpointercapture="${this._handleViewerPointerUp}"
            @wheel="${this._handleViewerWheel}"
            @click="${this._handleViewerStageClick}">
            <div class="zoom-layer">${this._renderViewerMedia(resource)}</div>
            ${resources.length > 1 ? html`<div class="viewer-nav">
              <button type="button" class="nav-icon-btn" @click="${() => this._selectResource(this.currentResourceIndex - 1)}" aria-label="上一个" title="上一个"><ha-icon icon="mdi:chevron-left"></ha-icon></button>
              <button type="button" class="nav-icon-btn" @click="${() => this._selectResource(this.currentResourceIndex + 1)}" aria-label="下一个" title="下一个"><ha-icon icon="mdi:chevron-right"></ha-icon></button>
            </div>` : html``}
          </div>
          ${resources.length > 1 ? html`<div class="viewer-strip">${this._renderViewerStrip()}</div>
            <div class="strip-tooltip" role="tooltip" hidden></div>` : html``}
        ` : html``}
      </dialog>
    `;
  }

  _renderViewerMedia(resource) {
    if (resource.pendingAuth) return this._renderLoadingState("正在加载...");
    if (resource.resolveError || this._previewErrorIndex === this.currentResourceIndex) return this._renderErrorState("预览加载失败");
    if (resource.isHass) {
      return html`<hui-image class="viewer-media" .hass=${this._hass} .cameraImage=${resource.name} .cameraView=${"auto"} .fitMode=${"contain"}></hui-image>`;
    }
    if (this._isImageResource(resource)) {
      return html`<img class="viewer-media" src="${resource.url}" alt="${resource.caption || resource.name}" draggable="false" @error="${() => this._handlePreviewError(resource)}">`;
    }
    return html`<video class="viewer-media" controls autoplay .muted=${Boolean(this.config.video_muted)} ?loop=${this.config.video_loop} src="${resource.url}" @ended="${this._videoHasEnded}" @error="${() => this._handlePreviewError(resource)}" playsinline webkit-playsinline></video>`;
  }

  _renderViewerStrip() {
    const resources = this.resources || [];
    const current = this.currentResourceIndex;
    // Only a window around the current item: the strip must stay light for galleries with thousands of items.
    const showDays = !(this.config.random_sort ?? false) && resources.some(resource => resource.date);
    const entries = [];
    let previousGroup;

    for (let index = Math.max(0, current - 15); index < Math.min(resources.length, current + 16); index++) {
      const group = showDays ? this._getDayGroupKey(resources[index]) : undefined;

      // A day label starts the strip and marks every change of day.
      if (showDays && group !== previousGroup) {
        entries.push({ key: `day:${index}:${group}`, group, resource: resources[index] });
        previousGroup = group;
      }
      entries.push({ key: `${index}:${this._getResourceKey(resources[index])}`, index });
    }

    return repeat(entries, entry => entry.key, entry => entry.group ? this._renderStripDay(entry.group, entry.resource) : this._renderStripItem(entry.index));
  }

  _renderStripDay(group, resource) {
    const [name, date] = group === "camera" ? ["摄像头", ""] : group === "other" ? ["其他", ""] : [this._getDayLabelParts(resource.date)[0], resource.date.format("M/D")];

    return html`
      <div class="strip-day" aria-hidden="true">
        <span>${name}</span>
        ${date ? html`<span class="strip-day-date">${date}</span>` : html``}
      </div>
    `;
  }

  _renderStripItem(index) {
    const resources = this.resources;
    const current = this.currentResourceIndex;

    return html`
      <button type="button" id="strip${index}" tabindex="${index === current ? 0 : -1}" class="strip-item ${index === current ? "selected" : ""}"
        @click="${() => this._handleStripClick(index)}"
        @pointerenter="${event => this._handleStripPointerEnter(event, index)}"
        @pointerdown="${event => this._handleStripPointerDown(event, index)}"
        @pointerup="${this._handleStripPointerUp}"
        @pointerleave="${this._hideStripTooltip}"
        @pointercancel="${this._hideStripTooltip}"
        @contextmenu="${event => event.preventDefault()}"
        aria-label="${this._getResourceTooltip(resources[index]) || resources[index].caption || resources[index].name}" aria-current="${index === current ? "true" : "false"}">
        ${this._renderThumbnailMedia(resources[index], index)}
      </button>
    `;
  }

  _renderLoadingState(label) {
    return html`
      <div class="loading-state" role="status" aria-live="polite">
        <div class="loading-spinner"></div>
        <div class="loading-label">${label}</div>
      </div>
    `;
  }

  _renderEmptyState(label, action) {
    return html`
      <div class="empty-state">
        <ha-icon icon="mdi:image-off-outline"></ha-icon>
        <div class="empty-label">${label}</div>
        ${action || html``}
      </div>
    `;
  }

  _renderErrorState(label) {
    return html`
      <div class="empty-state error-state" role="alert">
        <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
        <div class="empty-label">${label}</div>
        <button type="button" class="empty-action" @click="${this._retryPreview}">重试预览</button>
      </div>
    `;
  }

  _renderMenuLoadingState() {
    const count = Math.min(this._itemsToShow || 10, 10);

    return Array.from({ length: count }, () => html`
      <figure class="thumb resource-skeleton" aria-hidden="true">
        <div class="thumb-media"><div class="skeleton-media"></div></div>
        <div class="skeleton-caption"></div>
      </figure>
    `);
  }

  // Full date and time (with relative time) for tooltips; falls back to the caption for undated items.
  _getResourceTooltip(resource) {
    if (!resource?.date) return resource?.caption || "";

    const relativeTime = this._formatRelativeTime(resource.date);

    return `${this._formatMonthDay(resource.date)} ${resource.date.format("HH:mm:ss")}${relativeTime ? ` · ${relativeTime}` : ""}`;
  }

  _getResourceTitle(resource) {
    if (resource.caption) return resource.caption;
    if (resource.date) return resource.date.format("M月D日 HH:mm:ss");
    return resource.name;
  }

  _getDayGroupKey(resource) {
    if (resource.isHass) return "camera";
    return resource.date ? resource.date.format("YYYY-MM-DD") : "other";
  }

  _countResourcesByDay(resources) {
    const counts = new Map();

    for (const resource of resources) {
      const group = this._getDayGroupKey(resource);

      counts.set(group, (counts.get(group) || 0) + 1);
    }
    return counts;
  }

  _formatMonthDay(date) {
    const day = dayjs(date);

    return day.year() === dayjs().year() ? day.format("M月D日") : day.format("YYYY年M月D日");
  }

  // [relative day or weekday, month and day], e.g. ["今天", "10月21日"] or ["周日", "10月19日"].
  _getDayLabelParts(date) {
    const day = dayjs(date).startOf("day");
    const daysAgo = dayjs().startOf("day").diff(day, "day");
    const name = daysAgo === 0 ? "今天" : daysAgo === 1 ? "昨天" : WeekdayNames[day.day()];

    return [name, this._formatMonthDay(day)];
  }

  _formatRelativeTime(date) {
    const now = dayjs();
    const minutes = now.diff(date, "minute");

    if (minutes < 0) return "";
    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes} 分钟前`;
    if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} 小时前`;

    const days = now.startOf("day").diff(dayjs(date).startOf("day"), "day");

    if (days === 1) return "昨天";
    if (days < 7) return `${days} 天前`;
    return "";
  }

  connectedCallback() {
    super.connectedCallback();
    this._createImageObserver();
    // Dashboards detach and re-attach cards when switching views; restore what disconnectedCallback tore down.
    if (this.resources !== undefined) this._addKeyNavigationListener();
    if (this.config) this._doSlideShow(true);
    // Keeps "3 分钟前" labels and new-item dots current while the page stays open.
    this._clockTimer ??= setInterval(() => {
      if (!document.hidden) this.requestUpdate();
    }, 60 * 1000);
    this.requestUpdate();
  }

  updated() {
    this._createImageObserver();
    const lazyElements = this.shadowRoot.querySelectorAll("img.lzy_img[data-src], video.lzy_video[data-src], .thumbnail-loading[data-resource-index]");

    for (const element of lazyElements) this.imageObserver.observe(element);

    // Re-observing after every update makes the observer report again, so a "load more" button that is
    // still visible after a page of thumbnails keeps loading until the list fills its scroll area.
    this._loadMoreObserver ??= new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) this._loadMore();
    });
    this._loadMoreObserver.disconnect();
    const loadMoreButton = this.shadowRoot.querySelector(".load-more");

    if (loadMoreButton) this._loadMoreObserver.observe(loadMoreButton);
  }

  _createImageObserver() {
    if (this.imageObserver) return;

    this.imageObserver = new IntersectionObserver((entries) => {
      const pendingResources = [];

      for (const entry of entries) {
        if (entry.isIntersecting) {
          const lazyMedia = entry.target;

          if (lazyMedia.dataset.resourceIndex !== undefined) {
            const resourceIndex = Number.parseInt(lazyMedia.dataset.resourceIndex);
            const resource = this.resources?.[resourceIndex];

            if (resource?.pendingAuth && resource.mediaContentId) pendingResources.push(resource);
          } else if (lazyMedia.dataset.src) {
            lazyMedia.src = lazyMedia.dataset.src;
            if (lazyMedia.tagName === 'VIDEO') {
              lazyMedia.load();
            }
            delete lazyMedia.dataset.src;
          }
          this.imageObserver.unobserve(lazyMedia);
        }
      }

      if (pendingResources.length > 0) {
        const pendingById = new Map(pendingResources.map(resource => [resource.mediaContentId, resource]));

        this._resolvePendingResourceBatch([...pendingById.values()], this._hass, this._loadToken);
      }
    });
  }

  setConfig(config) {
    if (!config || (!config.entity && !config.entities)) {
      throw new Error("Required configuration for entities is missing");
    }

    const configuredEntities = Array.isArray(config.entities) ? config.entities : (config.entities ? [config.entities] : []);
    const entities = configuredEntities.map(entity => typeof entity === "object" ? { ...entity } : entity);

    if (config.entity) entities.push(config.entity);
    if (entities.length === 0) throw new Error("At least one entity or media source is required");

    const menuAlignment = String(config.menu_alignment || "responsive").toLowerCase();
    const itemsPerPage = Number.parseInt(config.items_per_page);
    const browseCacheSeconds = Number(config.browse_cache_seconds);
    const mediaCacheSize = Number.parseInt(config.media_cache_size);
    const resolveConcurrency = Number.parseInt(config.resolve_concurrency);
    const dateSearchAdjacentDays = Number.parseInt(config.date_search_adjacent_days);
    const slideshowSeconds = Number.parseInt(config.slideshow_timer);
    const previousEntities = JSON.stringify(this.config?.entities || []);
    const configWithoutEntity = { ...config };

    delete configWithoutEntity.entity;

    const defaultUploadTarget = entities
      .map(entity => (typeof entity === "object" ? entity.path : entity))
      .find(path => typeof path === "string" && path.startsWith("media-source://media_source/local")) || "media-source://media_source/local";
    const uploadConfig = config.upload ? {
      enabled: Boolean(config.upload.enabled),
      allow_delete: config.upload.allow_delete !== false,
      target_path: String(config.upload.target_path || defaultUploadTarget).replace(/\/+$/, ""),
      folder_format: config.upload.folder_format !== undefined ?
        this._convertOldFormat(config.upload.folder_format) :
        (this._convertOldFormat(config.folder_format) || this._convertOldFormat(config.search_date_folder_format) || ""),
      file_name_format: this._convertOldFormat(config.upload.file_name_format || config.file_name_format) || "YYYYMMDDHHmmss",
      mkdir_service: String(config.upload.mkdir_service || "").trim(),
      accept: String(config.upload.accept || "video/*,image/*").trim()
    } : { enabled: false };
    const watchdogTimeout = Number(config.watchdog?.timeout_hours);
    const watchdogConfig = config.watchdog ? {
      enabled: Boolean(config.watchdog.enabled),
      timeout_hours: Number.isFinite(watchdogTimeout) && watchdogTimeout > 0 ? watchdogTimeout : 24,
      stale_entity: String(config.watchdog.stale_entity || "").trim(),
      mount_error_entity: String(config.watchdog.mount_error_entity || "").trim(),
      error_entity: String(config.watchdog.error_entity || "").trim(),
      toggle_entity: String(config.watchdog.toggle_entity || "").trim()
    } : { enabled: false };

    if (this._uploadState.open && !uploadConfig.enabled) {
      this._cancelActiveUpload();
      this._discardUploadDialog();
    } else if (this._uploadRun && JSON.stringify(uploadConfig) !== this._uploadRun.config) {
      this._cancelActiveUpload();
    }

    this.config = {
      ...configWithoutEntity,
      entities,
      upload: uploadConfig,
      watchdog: watchdogConfig,
      menu_alignment: ValidMenuAlignments.has(menuAlignment) ? menuAlignment : "responsive",
      items_per_page: Number.isFinite(itemsPerPage) && itemsPerPage > 0 ? itemsPerPage : 10,
      browse_cache_seconds: Number.isFinite(browseCacheSeconds) && browseCacheSeconds >= 0 ? browseCacheSeconds : 20,
      media_cache_size: Number.isFinite(mediaCacheSize) && mediaCacheSize > 0 ? mediaCacheSize : 500,
      resolve_concurrency: Number.isFinite(resolveConcurrency) && resolveConcurrency > 0 ? Math.min(resolveConcurrency, 8) : 4,
      date_search_adjacent_days: Number.isFinite(dateSearchAdjacentDays) && dateSearchAdjacentDays >= 0 ? Math.min(dateSearchAdjacentDays, 7) : 1,
      height: this._normalizeHeight(config.height),
      aspect_ratio: this._normalizeAspectRatio(config.aspect_ratio)
    };
    this._slideshowRunning = Number.isFinite(slideshowSeconds) && slideshowSeconds > 0;
    this._mediaAspect = this._readStoredMediaAspect();
    this._mediaAspectMeasured = false;
    if (previousEntities !== JSON.stringify(entities)) this._clearBrowseCache();
    this._watchdogClear = null;
    if (this._deleteTarget) this._discardDeleteConfirm();
    this._deleteNotice = "";
    if (!this.config.enable_date_search) { this.selectedDate = null; this._isDateFiltered = false; }
    this._itemsToShow = this.config.items_per_page;
    this._previewErrorIndex = undefined;

    if (this._hass !== undefined)
      this._loadResources(this._hass);

    this._doSlideShow(true);
  }

  // "viewport" (default) fills the screen below the header, as a dashboard page; "auto" sizes to content
  // for use as a regular card; anything else is a CSS length such as 600 or "80vh".
  _normalizeHeight(height) {
    if (typeof height === "number" && height > 0) return `${height}px`;

    const value = String(height ?? "").trim();

    if (!value || value.toLowerCase() === "viewport") return "viewport";
    if (value.toLowerCase() === "auto") return "auto";
    if (/^\d+(\.\d+)?$/.test(value)) return `${value}px`;
    return /^[\w\s().%+*/-]+$/.test(value) ? value : "viewport";
  }

  // "auto" (default) follows the current media; "4:3", "16/9" or a number fixes the preview ratio.
  _normalizeAspectRatio(aspectRatio) {
    const match = String(aspectRatio ?? "").trim().match(/^(\d+(?:\.\d+)?)\s*(?:[:/]\s*(\d+(?:\.\d+)?))?$/);
    const ratio = match ? Number(match[1]) / Number(match[2] || 1) : Number.NaN;

    return Number.isFinite(ratio) && ratio > 0 ? Math.min(Math.max(ratio, 0.5), 2.4) : "auto";
  }

  set hass(hass) {
    const previousHass = this._hass;

    this._hass = hass;
    if (this._uploadState.open && (!this._canUpload() || this._uploadState.owner !== hass?.user?.id)) {
      this._cancelActiveUpload();
      this._discardUploadDialog();
    }
    const nextIdentity = sessionKey(hass);
    if (previousHass && (this._identityKey ?? sessionKey(previousHass)) !== nextIdentity) {
      ++this._loadToken;
      this._discardDeleteConfirm();
      this._deleteChecks?.clear();
      this._closeViewer();
      this._clearResolveCache();
      this._clearBrowseCache();
      this._videoDurations?.clear();
      this._watchdogDismissedKey = this._deleteNotice = "";
      this._watchdogClear = null;
      this.resources = undefined;
      this.errors = [];
      this.currentResourceIndex = 0;
      this._isLoading = false;
      this.requestUpdate();
    }
    this._identityKey = nextIdentity;
    if (!this.config) return;
    const { mount_error_entity: mount, stale_entity: stale, error_entity: errorId } = this.config.watchdog || {};
    const errorText = String(hass?.states?.[errorId]?.state || "").trim();
    if (this._watchdogDismissedKey?.startsWith("err:") && this._watchdogDismissedKey !== "err:" + errorText) this._watchdogDismissedKey = "";
    if (this._watchdogDismissedKey === "stale:entity" && hass?.states?.[stale]?.state === "off") this._watchdogDismissedKey = "";
    if (this._watchdogDismissedKey === "mount:error" && mount && hass?.states?.[mount]?.state === "off") {
      this._watchdogDismissedKey = ""; // A later outage is a new incident.
    }

    if (this.resources === undefined)
      this._loadResources(hass);
    else if (this._fileListsChanged(previousHass, hass))
      this._loadResources(hass, true);
    else if (this._haveWatchedEntitiesChanged(previousHass, hass))
      this.requestUpdate();
  }

  get hass() {
    return this._hass;
  }

  _fileListsChanged(before, after) {
    const list = entity => entity?.attributes?.file_list ?? entity?.attributes?.fileList;
    return this.config.entities.some(entry => {
      const id = typeof entry === "string" ? entry : entry?.path;
      if (typeof id !== "string" || !id || id.startsWith("media-source://") || before?.states?.[id] === after?.states?.[id]) return false;
      const a = list(before?.states?.[id]), b = list(after?.states?.[id]);
      if (a === b || (!Array.isArray(a) && !Array.isArray(b))) return false;
      return !Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || a.some((v, i) => v !== b[i]);
    });
  }

  _haveWatchedEntitiesChanged(previousHass, hass) {
    if (this._cameraEntityIds.some(entityId => previousHass?.states[entityId] !== hass?.states[entityId])) {
      return true;
    }

    const watchdog = this.config?.watchdog;

    if (!watchdog?.enabled) return false;

    const watchedIds = [watchdog.stale_entity, watchdog.mount_error_entity, watchdog.error_entity, watchdog.toggle_entity].filter(Boolean);

    return watchedIds.some(entityId => previousHass?.states[entityId] !== hass?.states[entityId]);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.shadowRoot?.querySelector(".resource-viewer video")?.pause();
    this._cancelActiveUpload();
    this._discardDeleteConfirm();
    this._removeKeyNavigationListener();
    this._clearSlideshowTimer();
    this._closeViewer();
    clearInterval(this._clockTimer);
    this._clockTimer = undefined;
    this.imageObserver?.disconnect();
    this._loadMoreObserver?.disconnect();
  }

  getCardSize() {
    return 12;
  }

  getGridOptions() {
    return {
      columns: "full",
      min_columns: 6
    };
  }

  static getStubConfig() {
    return {
      entities: [{ path: "media-source://media_source/local", recursive: true }],
      menu_alignment: "responsive"
    };
  }

  _isImageExtension(extension) {
    return typeof extension === "string" && /^(?:jpeg|jpg|gif|png|tiff|bmp|webp|avif)$/i.test(extension);
  }

  _isImageResource(resource) {
    if (resource?.mediaType) return resource.mediaType === "image";
    return this._isImageExtension(resource?.extension);
  }

  _getResourceKey(resource) {
    return resource?.mediaContentId || resource?.url || "";
  }

  _patchResource(resource, changes) {
    const key = this._getResourceKey(resource);

    if (!key || !this.resources) return;
    this.resources = this.resources.map(item => this._getResourceKey(item) === key ? { ...item, ...changes } : item);
  }

  _doSlideShow(firstTime) {
    this._clearSlideshowTimer();
    if (!this._slideshowRunning) return;

    const inspecting = this._isModalOpen && (this._zoom.scale > 1 || this._viewerPointers.size > 0);
    if (!firstTime && !inspecting && !this._uploadState?.open && !this._deleteTarget && !this._isPreviewVideoPlaying())
      this._selectResource(this.currentResourceIndex + 1, true);

    if (this.isConnected && this._hasSlideshowTimer()) {
      this._slideshowTimer = setTimeout(() => { this._doSlideShow(); }, Number.parseInt(this.config.slideshow_timer) * 1000);
    }
  }

  // The slideshow control only appears when slideshow_timer is configured.
  _hasSlideshowTimer() {
    const seconds = Number.parseInt(this.config?.slideshow_timer);

    return Number.isFinite(seconds) && seconds > 0;
  }

  _toggleSlideshow() {
    this._slideshowRunning = !this._slideshowRunning;
    this._doSlideShow(true);
  }

  _isPreviewVideoPlaying() {
    if (!this.config.slideshow_video_end) return false;

    const video = this.shadowRoot?.querySelector(this._isModalOpen ? "dialog.viewer video" : ".resource-viewer video");

    return Boolean(video && !video.paused && !video.ended);
  }

  _clearSlideshowTimer() {
    if (!this._slideshowTimer) return;

    clearTimeout(this._slideshowTimer);
    this._slideshowTimer = undefined;
  }

  _loadMore() {
    if (!this.resources?.length) return;
    const step = this.config.items_per_page;

    this._itemsToShow = Math.min(this._itemsToShow + step, this.resources.length);
  }

  _selectResource(index, fromSlideshow) {
    if (!this.resources || this.resources.length === 0) return;

    let nextResourceIndex = Number.isFinite(index) ? index : 0;

    if (nextResourceIndex < 0)
      nextResourceIndex = this.resources.length - 1;
    else if (nextResourceIndex >= this.resources.length)
      nextResourceIndex = 0;

    // 如果选中的索引超出了当前显示范围，自动加载更多
    if (nextResourceIndex >= this._itemsToShow) {
      this._itemsToShow = Math.min(nextResourceIndex + this.config.items_per_page, this.resources.length);
    }

    this.currentResourceIndex = nextResourceIndex;
    this._previewErrorIndex = undefined;
    const selectedResource = this.resources[this.currentResourceIndex];
    this._pendingAutoplayKey = this.config.video_autoplay ? this._getResourceKey(selectedResource) : undefined;

    if ((selectedResource.resolveError || selectedResource.thumbnailError) && selectedResource.mediaContentId) {
      this._mediaResolveCache.delete(selectedResource.mediaContentId);
      this._patchResource(selectedResource, {
        pendingAuth: true,
        resolveError: false,
        thumbnailError: false
      });
    } else if (selectedResource.thumbnailError) {
      // Plain file URLs can't be re-resolved; just let the thumbnail try loading again.
      this._patchResource(selectedResource, { thumbnailError: false });
    }
    this._resolveResourceUrl(this.resources[this.currentResourceIndex]);
    // Resolve the neighbours too, so the next arrow press, swipe or slide shows without waiting.
    this._resolveResourceUrl(this.resources[(nextResourceIndex + 1) % this.resources.length]);
    this._resolveResourceUrl(this.resources[(nextResourceIndex - 1 + this.resources.length) % this.resources.length]);

    // Manual navigation restarts the countdown so the slideshow doesn't skip right after a user choice.
    if (!fromSlideshow && this._slideshowTimer) this._doSlideShow(true);

    const selectedIndex = this.currentResourceIndex;

    this._resetZoom();
    this.updateComplete.then(() => {
      this._scrollThumbnailIntoView(selectedIndex);
      this._scrollStripItemIntoView(selectedIndex);
    });
  }

  // Scrolls only the thumbnail list itself; Element.scrollIntoView would also scroll the dashboard,
  // which on mobile pushes the preview off-screen on every navigation.
  _scrollThumbnailIntoView(index) {
    if (index !== this.currentResourceIndex) return;
    this._scrollWithin(this.shadowRoot?.querySelector(".resource-menu"), this.shadowRoot?.querySelector(`#resource${index}`));
  }

  // Keeps the current item centered in the viewer's filmstrip.
  _scrollStripItemIntoView(index) {
    const strip = this.shadowRoot?.querySelector(".viewer-strip");
    const item = this.shadowRoot?.querySelector(`#strip${index}`);

    if (index !== this.currentResourceIndex || !this._isModalOpen || !strip || !item) return;

    const stripRect = strip.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const offset = itemRect.left + itemRect.width / 2 - (stripRect.left + stripRect.width / 2);

    if (Math.abs(offset) > 1) strip.scrollTo({ left: strip.scrollLeft + offset, behavior: "smooth" });
  }

  _scrollWithin(container, element) {
    if (!container || !element) return;

    const containerRect = container.getBoundingClientRect();
    const elementRect = element.getBoundingClientRect();
    // Leave room for the sticky day header (above the item in lists, left of it in filmstrips).
    const stickyHeader = container.querySelector(".day-header");
    const margin = 12;
    const topMargin = (stickyHeader?.offsetHeight ?? 0) + margin;
    const leftMargin = (stickyHeader?.offsetWidth ?? 0) + margin;
    let top = container.scrollTop;
    let left = container.scrollLeft;

    if (container.scrollHeight > container.clientHeight) {
      if (elementRect.top < containerRect.top + topMargin) top += elementRect.top - containerRect.top - topMargin;
      else if (elementRect.bottom > containerRect.bottom) top += elementRect.bottom - containerRect.bottom + margin;
    }
    if (container.scrollWidth > container.clientWidth) {
      if (elementRect.left < containerRect.left + leftMargin) left += elementRect.left - containerRect.left - leftMargin;
      else if (elementRect.right > containerRect.right) left += elementRect.right - containerRect.right + margin;
    }

    if (top !== container.scrollTop || left !== container.scrollLeft)
      container.scrollTo({ top, left, behavior: "smooth" });
  }

  _currentResource() {
    return this.resources?.[this.currentResourceIndex];
  }

  // The preview is sized from the first media measured after each config (at least 1:1), so mixed ratios
  // don't reflow on every item. The value is remembered per source so the next page load starts at the
  // right size instead of jumping once the video loads. A configured aspect_ratio takes precedence.
  _updateMediaAspect(width, height) {
    if (this._mediaAspectMeasured || !width || !height) return;

    const aspect = Math.round(Math.min(Math.max(width / height, 1), 2.4) * 1000) / 1000;

    this._mediaAspectMeasured = true;
    if (this._mediaAspect && Math.abs(this._mediaAspect - aspect) <= 0.01) return;

    this._mediaAspect = aspect;
    try {
      localStorage.setItem(this._getAspectStorageKey(), String(aspect));
    } catch {
      // Storage can be unavailable (private mode); the ratio is then measured on each load.
    }
  }

  _getAspectStorageKey() {
    return `gallery-card-aspect:${JSON.stringify(this.config.entities)}`;
  }

  _readStoredMediaAspect() {
    try {
      const aspect = Number(localStorage.getItem(this._getAspectStorageKey()));

      return aspect >= 1 && aspect <= 2.4 ? aspect : undefined;
    } catch {
      return undefined;
    }
  }

  _startVideo(event) {
    // canplay fires again after every seek or rebuffer; only play once for the intended selection.
    if (!this.config.video_autoplay || this._isModalOpen) return;

    const video = event.target;
    const resourceKey = video.dataset?.resourceKey || "";
    if (!this._pendingAutoplayKey || resourceKey !== this._pendingAutoplayKey) return;

    this._pendingAutoplayKey = undefined;
    video.muted = Boolean(this.config.video_muted);

    const playRequest = video.play();
    if (playRequest && typeof playRequest.catch === "function") {
      playRequest.catch(() => {
        // Browsers block unmuted autoplay before user interaction; retry muted so playback still starts.
        if (!video.muted) {
          video.muted = true;
          const retry = video.play();
          if (retry && typeof retry.catch === "function") retry.catch(() => {});
        }
      });
    }
  }

  _videoMetadataLoaded(event) {
    const video = event.target;
    const resourceKey = video.dataset?.resourceKey || this._getResourceKey(this._currentResource());

    if (video.closest(".resource-viewer"))
      this._updateMediaAspect(video.videoWidth, video.videoHeight);

    if (Number.isFinite(video.duration) && resourceKey) {
      const formatted = this._getFormattedVideoDuration(video.duration);

      if (this._videoDurations.get(resourceKey) !== formatted) {
        this._videoDurations.set(resourceKey, formatted);
        this.requestUpdate();
      }
    }

    if (this.config.video_muted)
      video.muted = true;
  }

  _videoHasEnded(event) {
    if (!this.config.slideshow_video_end || this._deleteTarget || this._uploadState?.open ||
        (this._hasSlideshowTimer() && !this._slideshowRunning)) return;
    if (event && Boolean(event.target.closest("dialog.viewer")) !== Boolean(this._isModalOpen)) return;

    this._selectResource(this.currentResourceIndex + 1, true);
    this._doSlideShow(true);
  }

  _popupCamera() {
    const event = new Event("hass-more-info", {
      bubbles: true,
      composed: true
    });

    event.detail = { entityId: this._currentResource()?.name };
    this.dispatchEvent(event);
  }

  // A modal <dialog> renders in the top layer, so it covers the whole dashboard even when an
  // ancestor (theme backdrop-filter, transforms, containment) would trap a position: fixed overlay.
  _openViewer() {
    const viewer = this.shadowRoot.querySelector("dialog.viewer");

    if (!viewer || viewer.open) return;

    this.shadowRoot.querySelector(".resource-viewer video")?.pause();
    this._resetZoom();
    this._isModalOpen = true;
    viewer.showModal();
    this.updateComplete.then(() => this._scrollStripItemIntoView(this.currentResourceIndex));
  }

  _closeViewer() {
    this._handleModalClosed();
    const viewer = this.shadowRoot?.querySelector("dialog.viewer");

    if (viewer?.open) viewer.close();
  }

  _clearViewerGesture(stage) {
    this._viewerPointers?.clear();
    this._viewerGesture = undefined;
    this._lastViewerTap = 0;
    stage?.classList.remove("gesturing");
  }

  _handleModalClosed() {
    this._hideStripTooltip();
    this._clearViewerGesture(this.shadowRoot?.querySelector(".viewer-stage"));
    this._isModalOpen = false;
  }

  _handleStripPointerEnter(event, index) {
    if (event.pointerType === "mouse") this._showStripTooltip(event.currentTarget, index);
  }

  // Touch has no hover: a long press shows the tooltip instead.
  _handleStripPointerDown(event, index) {
    this._stripLongPressed = false;
    if (event.pointerType === "mouse") return;

    const target = event.currentTarget;

    clearTimeout(this._stripPressTimer);
    this._stripPressTimer = setTimeout(() => {
      this._stripLongPressed = true;
      this._showStripTooltip(target, index);
    }, 400);
  }

  _handleStripPointerUp(event) {
    clearTimeout(this._stripPressTimer);
    if (event.pointerType !== "mouse") this._hideStripTooltip();
  }

  _handleStripClick(index) {
    // A long press only peeks at the date; releasing it must not switch items.
    if (this._stripLongPressed) {
      this._stripLongPressed = false;
      return;
    }
    this._selectResource(index);
  }

  _showStripTooltip(item, index) {
    const tooltip = this.shadowRoot.querySelector(".strip-tooltip");
    const viewer = this.shadowRoot.querySelector("dialog.viewer");
    const text = this._getResourceTooltip(this.resources?.[index]);

    if (!tooltip || !viewer || !text) return;

    tooltip.textContent = text;
    tooltip.hidden = false;

    const itemRect = item.getBoundingClientRect();
    const viewerRect = viewer.getBoundingClientRect();
    const halfWidth = tooltip.offsetWidth / 2;
    const center = itemRect.left + itemRect.width / 2 - viewerRect.left;

    tooltip.style.left = `${Math.min(Math.max(center, halfWidth + 8), viewerRect.width - halfWidth - 8)}px`;
    tooltip.style.top = `${itemRect.top - viewerRect.top - 8}px`;
  }

  _hideStripTooltip() {
    clearTimeout(this._stripPressTimer);

    const tooltip = this.shadowRoot?.querySelector(".strip-tooltip");

    if (tooltip) tooltip.hidden = true;
  }

  _handleViewerStageClick(event) {
    // The click that follows a drag, swipe or double tap is part of that gesture, not a tap.
    if (Date.now() < this._suppressViewerClickUntil) return;
    // A tap on the empty area around the media closes the viewer.
    if (event.target === event.currentTarget || event.target.classList.contains("zoom-layer")) this._closeViewer();
  }

  _handleViewerPointerDown(event) {
    if ((event.pointerType === "mouse" && event.button !== 0) || event.target.closest("button, video")) return;

    this._viewerPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Capture is only an optimization for drags that leave the stage.
    }
    event.currentTarget.classList.add("gesturing");

    if (this._viewerPointers.size === 1) {
      this._viewerGesture = { startX: event.clientX, startY: event.clientY, originX: this._zoom.x, originY: this._zoom.y, moved: false };
    } else if (this._viewerPointers.size === 2) {
      const [first, second] = [...this._viewerPointers.values()];

      this._viewerGesture = { pinch: true, startDistance: Math.hypot(first.x - second.x, first.y - second.y) || 1, startScale: this._zoom.scale, moved: true };
    }
  }

  _handleViewerPointerMove(event) {
    if (!this._viewerPointers.has(event.pointerId) || !this._viewerGesture) return;

    this._viewerPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const gesture = this._viewerGesture;

    if (gesture.pinch) {
      if (this._viewerPointers.size < 2) return;

      const [first, second] = [...this._viewerPointers.values()];
      const distance = Math.hypot(first.x - second.x, first.y - second.y);

      this._setZoom(gesture.startScale * distance / gesture.startDistance);
      return;
    }

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;

    if (Math.abs(deltaX) > 6 || Math.abs(deltaY) > 6) gesture.moved = true;
    if (this._zoom.scale > 1) {
      this._zoom.x = gesture.originX + deltaX;
      this._zoom.y = gesture.originY + deltaY;
      this._applyZoom();
    }
  }

  _handleViewerPointerUp(event) {
    if (!this._viewerPointers.has(event.pointerId)) return;

    if (event.type === "pointercancel" || event.type === "lostpointercapture") {
      this._clearViewerGesture(event.currentTarget);
      return;
    }
    this._viewerPointers.delete(event.pointerId);
    const gesture = this._viewerGesture;

    if (this._viewerPointers.size > 0) {
      // One finger lifted after a pinch: continue as a pan from the remaining finger.
      const [remaining] = [...this._viewerPointers.values()];

      this._viewerGesture = { panOnly: true, startX: remaining.x, startY: remaining.y, originX: this._zoom.x, originY: this._zoom.y, moved: true };
      return;
    }

    event.currentTarget.classList.remove("gesturing");
    this._viewerGesture = undefined;
    if (!gesture) return;

    if (gesture.moved) this._suppressViewerClickUntil = Date.now() + 400;
    if (gesture.pinch || gesture.panOnly) return;

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;

    if (!gesture.moved) {
      // Double tap (or double click) toggles zoom around the tapped point.
      const now = Date.now();

      if (now - this._lastViewerTap < 300) {
        this._lastViewerTap = 0;
        this._suppressViewerClickUntil = Date.now() + 400;
        this._toggleZoomAt(event.clientX, event.clientY, event.currentTarget);
      } else {
        this._lastViewerTap = now;
      }
      return;
    }

    if (this._zoom.scale > 1) return;
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY))
      this._selectResource(this.currentResourceIndex + (deltaX < 0 ? 1 : -1));
    else if (deltaY > 80 && deltaY > Math.abs(deltaX))
      this._closeViewer();
  }

  _handleViewerWheel(event) {
    if (!this._isImageResource(this._currentResource())) return;

    event.preventDefault();
    this._setZoom(this._zoom.scale * Math.exp(-event.deltaY * 0.0015));
  }

  _toggleZoomAt(clientX, clientY, stage) {
    if (!this._isImageResource(this._currentResource())) return;
    if (this._zoom.scale > 1) {
      this._resetZoom();
      return;
    }

    const rect = stage.getBoundingClientRect();
    const scale = 2.5;

    this._zoom = {
      scale,
      x: (rect.left + rect.width / 2 - clientX) * (scale - 1),
      y: (rect.top + rect.height / 2 - clientY) * (scale - 1)
    };
    this._applyZoom();
  }

  _setZoom(scale) {
    const nextScale = Math.min(Math.max(scale, 1), 5);

    if (!this._isImageResource(this._currentResource())) return;
    // Keep the visible point steady while scaling around the center.
    const ratio = nextScale / this._zoom.scale;

    this._zoom = { scale: nextScale, x: this._zoom.x * ratio, y: this._zoom.y * ratio };
    this._applyZoom();
  }

  _resetZoom() {
    this._zoom = { scale: 1, x: 0, y: 0 };
    this._applyZoom();
  }

  _applyZoom() {
    const layer = this.shadowRoot?.querySelector(".viewer .zoom-layer");

    if (!layer) return;

    // offsetWidth/Height are the untransformed size; the bounding rect would already include the scale.
    const maxX = (this._zoom.scale - 1) * layer.offsetWidth / 2;
    const maxY = (this._zoom.scale - 1) * layer.offsetHeight / 2;

    this._zoom.x = Math.min(Math.max(this._zoom.x, -maxX), maxX);
    this._zoom.y = Math.min(Math.max(this._zoom.y, -maxY), maxY);
    layer.style.transform = this._zoom.scale === 1 ? "" : `translate(${this._zoom.x}px, ${this._zoom.y}px) scale(${this._zoom.scale})`;
  }

  _clearResolveCache() {
    this._mediaResolveCache.clear();
    this._mediaResolveInflight?.clear();
    this._queuedResolveIds?.clear();
  }

  _reloadResources() {
    this._deleteNotice = "";
    this._clearResolveCache();
    this._clearBrowseCache();
    this._previewErrorIndex = undefined;
    return this._loadResources(this._hass, true);
  }

  _clearBrowseCache() {
    this._browseCacheGeneration++;
    this._mediaBrowseCache.clear();
    this._mediaBrowseInflight.clear();
  }

  _retryPreview() {
    const current = this._currentResource();
    if (!current) return;
    this._previewErrorIndex = undefined;
    if (current.mediaContentId) {
      this._mediaResolveCache.delete(current.mediaContentId);
      this._patchResource(current, { pendingAuth: true, resolveError: false, resolveRetried: true });
      this._resolveResourceUrl(this._currentResource());
    }
  }

  _handlePreviewError(failed = this._currentResource()) {
    const resource = this._currentResource();
    if (!resource || resource.pendingAuth || resource.resolveError ||
        this._getResourceKey(failed) !== this._getResourceKey(resource) || failed?.url !== resource.url) return;
    if (resource.mediaContentId && !resource.resolveRetried) {
      this._mediaResolveCache.delete(resource.mediaContentId);
      this._patchResource(resource, {
        pendingAuth: true,
        resolveError: false,
        resolveRetried: true
      });
      this._resolveResourceUrl(this._currentResource());
      return;
    }

    this._previewErrorIndex = this.currentResourceIndex;
  }

  _handleThumbnailError(resource) {
    // A thumbnail can outlive its signed URL; re-resolve once before showing the error tile.
    if (resource.mediaContentId && !resource.thumbnailRetried) {
      this._mediaResolveCache.delete(resource.mediaContentId);
      this._patchResource(resource, {
        pendingAuth: true,
        thumbnailRetried: true
      });
      // Resolve directly: the lazy-load queue may still hold this id until its whole batch finishes.
      this._resolveResourceUrl({ ...resource, pendingAuth: true });
      return;
    }

    this._patchResource(resource, { thumbnailError: true });
  }

  _handleResourceKeydown(event, index) {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    this._selectResource(index);
  }

  _getFormattedVideoDuration(duration) {
    const totalSeconds = Math.floor(duration);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds % 3600 / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");

    return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
  }

  _keyNavigation(event) {
    if (this._uploadState?.open || this._deleteTarget) return;

    const eventTarget = event.composedPath()[0];
    const isEditableTarget = eventTarget?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT", "VIDEO"].includes(eventTarget?.tagName);

    if (!this._isModalOpen && event.composedPath().some(node => node !== this && node?.localName === "gallery-card")) return;
    if (!this._isModalOpen && !this.shadowRoot.activeElement && ["ArrowUp", "ArrowDown"].includes(event.code)) return;
    if (event.defaultPrevented || isEditableTarget || (!this._isModalOpen && !this.matches(":hover") && !this.shadowRoot.activeElement)) return;

    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const move = delta => {
      event.preventDefault();
      this._selectResource(this.currentResourceIndex + delta);
      const prefix = eventTarget?.classList?.contains("strip-item") ? "strip" :
        eventTarget?.classList?.contains("thumb") ? "resource" : null;

      if (prefix)
        this.updateComplete.then(() => this.shadowRoot.getElementById(prefix + this.currentResourceIndex)?.focus({ preventScroll: true }));
    };

    switch (event.code) {
      case "ArrowDown":
      case "ArrowRight": {
        move(1);
        break;
      }
      case "ArrowUp":
      case "ArrowLeft": {
        move(-1);
        break;
      }
      default:
      // null
    }
  }

  _handleTouchStart(event) {
    const touch = event.touches.length === 1 ? event.touches[0] : null;
    this.xDown = touch?.clientX;
    this.yDown = touch?.clientY;
  }

  _handleTouchMove(event) {
    if (this.xDown === undefined || this.yDown === undefined) {
      return;
    }
    if (event.touches.length !== 1) {
      this.xDown = undefined;
      this.yDown = undefined;
      return;
    }
    const xUp = event.touches[0].clientX;
    const yUp = event.touches[0].clientY;
    const xDiff = this.xDown - xUp;
    const yDiff = this.yDown - yUp;
    let gestureHandled = false;

    if (Math.abs(xDiff) >= 40 && Math.abs(xDiff) > Math.abs(yDiff)) {/* most significant */
      if (xDiff > 0) {
        /* left swipe */
        this._selectResource(this.currentResourceIndex + 1);
        event.preventDefault();
      } else {
        /* right swipe */
        this._selectResource(this.currentResourceIndex - 1);
        event.preventDefault();
      }
      gestureHandled = true;
    } else if (Math.abs(yDiff) >= 40) {
      gestureHandled = true;
    }

    if (gestureHandled) {
      this.xDown = undefined;
      this.yDown = undefined;
    }
  }

  _handleDateChange(event) {
    this._setDateFilter(event.target.value ? dayjs(event.target.value) : null);
  }

  _openDatePicker(event) {
    // Anchor the picker inside .date-chips and shift left when near the right viewport edge.
    const container = this.shadowRoot?.querySelector(".date-chips");
    const chip = event.currentTarget.closest(".chip-date");
    const anchor = container?.querySelector(".date-picker-anchor");

    if (anchor && typeof anchor.showPicker === "function" && container && chip) {
      const containerRect = container.getBoundingClientRect();
      const chipRect = chip.getBoundingClientRect();
      const pickerWidth = 300;
      const margin = 12;
      const overflow = chipRect.left + pickerWidth - (window.innerWidth - margin);
      const targetViewportLeft = overflow > 0 ? Math.max(margin, chipRect.left - overflow) : chipRect.left;
      const relativeLeft = Math.max(0, targetViewportLeft - containerRect.left + container.scrollLeft);

      anchor.style.left = `${relativeLeft}px`;
      try {
        event.preventDefault();
        anchor.showPicker();
        return;
      } catch {
        // showPicker throws without user activation or in cross-origin frames; fall back to native input.
      }
    }
  }

  _setDateFilter(date) {
    this.selectedDate = date ? dayjs(date).startOf("day").toDate() : null;
    this._isDateFiltered = this.selectedDate !== null;
    this._loadResources(this._hass);
  }

  _convertOldFormat(format) {
    if (!format || typeof format !== "string") return format;
    return format
      .replace(/%YYY/g, "YYYY")
      .replace(/%Y/g, "YYYY")
      .replace(/%m/g, "MM")
      .replace(/%d/g, "DD")
      .replace(/%H/g, "HH")
      .replace(/%M/g, "mm")
      .replace(/%S/g, "ss");
  }

  async _loadResources(hass, preserveSelection = false) {
    if (!hass || !this.config) return;

    const loadToken = ++this._loadToken;
    const skippedFolders = new Set();

    const background = preserveSelection && !this._isLoading && Boolean(this.resources?.length);
    if (!background) {
      this._staleListing = false;
      this._isLoading = true;
      this.currentResourceIndex = undefined;
      this.resources = [];
      this.errors = [];
      this._previewErrorIndex = undefined;
      this._itemsToShow = this.config.items_per_page;
      this._cameraEntityIds = [];
    }

    const filterForDate = (this.config.enable_date_search ?? false) && this._isDateFiltered;

    const configuredMaximumFiles = Number(this.config.maximum_files);
    const maximumFilesRaw = Number.isFinite(configuredMaximumFiles) && configuredMaximumFiles > 0 ? Math.floor(configuredMaximumFiles) : undefined;

    const maximumFilesPerEntity = this.config.maximum_files_per_entity ?? true;
    const maximumFilesTotal = maximumFilesPerEntity ? undefined : maximumFilesRaw;

    const cardFolderFormat = this._convertOldFormat(this.config.folder_format);
    const cardFileNameFormat = this._convertOldFormat(this.config.file_name_format);
    const cardFileNameDateBegins = this.config.file_name_date_begins;
    const cardCaptionFormat = this._convertOldFormat(this.config.caption_format);
    const parsedDateSort = this.config.parsed_date_sort ?? false;
    const reverseSort = this.config.reverse_sort ?? true;
    const randomSort = this.config.random_sort ?? false;
    const orderBeforeLimit = Boolean(parsedDateSort || randomSort);
    const maximumFiles = orderBeforeLimit ? undefined : maximumFilesRaw;

    const fetchAll = () => {
      const entityCommands = [];

      for (const entity of this.config.entities) {
        let entityId;
        let recursive = false;
        let includeVideo = true;
        let includeImages = true;
        let folderFormat = cardFolderFormat;
        let fileNameFormat = cardFileNameFormat;
        let fileNameDateBegins = cardFileNameDateBegins;
        let captionFormat = cardCaptionFormat;

        if (entity && typeof entity === "object") {
          entityId = entity.path;
          if (entity.recursive) recursive = entity.recursive;
          if (entity.include_video !== undefined) includeVideo = entity.include_video;
          if (entity.include_images !== undefined) includeImages = entity.include_images;
          if (entity.folder_format) folderFormat = this._convertOldFormat(entity.folder_format);
          if (entity.file_name_format) fileNameFormat = this._convertOldFormat(entity.file_name_format);
          if (entity.file_name_date_begins) fileNameDateBegins = entity.file_name_date_begins;
          if (entity.caption_format) captionFormat = this._convertOldFormat(entity.caption_format);
        } else {
          entityId = entity;
        }

        if (typeof entityId !== "string" || !entityId.trim()) {
          entityCommands.push(Promise.resolve({
            error: true,
            entity: String(entityId || "未配置来源"),
            message: "Invalid media source"
          }));
        } else if (entityId.substring(0, 15).toLowerCase() === "media-source://") {
          entityCommands.push(this._loadMediaResource(hass, entityId, maximumFiles, folderFormat, fileNameFormat, fileNameDateBegins, captionFormat, recursive, reverseSort, includeVideo, includeImages, filterForDate, skippedFolders));
        } else {
          const entityState = hass.states[entityId];

          if (entityState === undefined) {
            entityCommands.push(Promise.resolve({
              error: true,
              entity: entityId,
              message: "Invalid Entity ID"
            }));
          } else {
            if (entityState.attributes.entity_picture !== undefined)
              entityCommands.push(this._loadCameraResource(entityId, entityState));

            const files = entityState.attributes.file_list ?? entityState.attributes.fileList;
            if (files !== undefined)
              entityCommands.push(this._loadFilesResources(files, maximumFiles, fileNameFormat, fileNameDateBegins, captionFormat, reverseSort, filterForDate));
          }
        }
      }
      return entityCommands;
    };

    try {
      const resources = await Promise.all(fetchAll());

      if (loadToken !== this._loadToken) return;

      const sourceOf = new Map();
      let flatResources = resources.filter(result => !result.error).flatMap((result, source) => {
        const items = Array.isArray(result) ? result.flat(Infinity) : [result];

        if (maximumFilesPerEntity && orderBeforeLimit && maximumFilesRaw !== undefined) {
          items.forEach(item => sourceOf.set(item, source));
        }
        return items;
      });

      if (filterForDate) flatResources = this._filterResourcesForSelectedDate(flatResources);

      if (parsedDateSort) {
        // Resources without a parseable date have date "" and sort as the oldest.
        const dateValue = resource => (resource.date ? resource.date.valueOf() : 0);
        const direction = reverseSort ? -1 : 1;

        flatResources.sort((x, y) => (dateValue(x) - dateValue(y)) * direction);
      }

      if (!parsedDateSort && !randomSort && maximumFilesTotal !== undefined) {
        flatResources.sort((a, b) => this._compareTitles(a, b) * (reverseSort ? -1 : 1));
      }

      if (randomSort) {
        for (let index = flatResources.length - 1; index > 0; index--) {
          const r = Math.floor(Math.random() * (index + 1));

          if (index !== r) {
            [flatResources[index], flatResources[r]] = [flatResources[r], flatResources[index]];
          }
        }
      }

      if (sourceOf.size) {
        const counts = new Map();

        flatResources = flatResources.filter(item => {
          if (item.isHass) return true;
          const source = sourceOf.get(item);
          const count = counts.get(source) || 0;

          counts.set(source, count + 1);
          return count < maximumFilesRaw;
        });
      }
      if (maximumFilesTotal !== undefined && maximumFilesTotal < flatResources.length) {
        // Cameras are always kept, but they still take up slots of the total limit.
        let fileCount = flatResources.filter(resource => resource.isHass).length;

        flatResources = flatResources.filter(resource => resource.isHass || fileCount++ < maximumFilesTotal);
      }

      if (background && resources.length && resources.every(row => row.transient && row.error)) {
        this._staleListing = true;
        this.errors = ["连接中断，暂时显示上次的录像。"];
        return;
      }
      this._staleListing = false;
      const previousKey = background ? this._getResourceKey(this._currentResource()) : "";
      const match = previousKey ? flatResources.findIndex(r => this._getResourceKey(r) === previousKey) : -1;
      const index = match >= 0 ? match : background && flatResources.length ?
        Math.min(this.currentResourceIndex ?? 0, flatResources.length - 1) : 0;
      const playing = this._currentResource();

      if (match >= 0 && playing?.url && flatResources[index].pendingAuth &&
          !playing.resolveError && this._previewErrorIndex === undefined &&
          this.shadowRoot?.querySelector("video[data-resource-key]:not(.lzy_video):not([hidden])")?.paused === false) {
        flatResources[index] = { ...flatResources[index], url: playing.url, pendingAuth: false };
      }
      this.resources = flatResources;
      this._cameraEntityIds = flatResources.filter(resource => resource.isHass).map(resource => resource.name);
      this.currentResourceIndex = index;
      this._itemsToShow = Math.max(this._itemsToShow, index + 1);
      const selected = this.resources[index];
      if (!previousKey || this._getResourceKey(selected) !== previousKey) {
        this._previewErrorIndex = undefined;
        this._pendingAutoplayKey = selected && this.config.video_autoplay ? this._getResourceKey(selected) : undefined;
      } else if (this._previewErrorIndex !== undefined) this._previewErrorIndex = index;
      this._resolveResourceUrl(selected);
      if (!selected && this._isModalOpen) this._closeViewer();
      this._addKeyNavigationListener();
      this.updateComplete.then(() => this._scrollThumbnailIntoView(index));

      const loadErrors = resources.filter(result => result.error).flat(Number.POSITIVE_INFINITY);

      const messages = loadErrors.map(error => error.message + " " + error.entity);

      if (skippedFolders.size) {
        const names = [...skippedFolders].slice(0, 3).map(id =>
          id.split(/[?#]/, 1)[0].replace(/\/+$/, "").split("/").pop() || "未命名目录");

        messages.push("未能读取 " + skippedFolders.size + " 个媒体目录：" + names.join("、") +
          (skippedFolders.size > names.length ? "等" : "") + "。请检查媒体源后刷新。");
      }
      this.errors = messages;
      for (const error of loadErrors) {
        // system_log.write is admin-only; a rejection for other users must not surface as an unhandled error.
        Promise.resolve(hass.callService("system_log", "write", {
          message: "Gallery Card Error:  " + error.message + "   " + error.entity
        })).catch(() => {});
      }
    } catch (error) {
      if (loadToken === this._loadToken) {
        this.resources = [];
        this.currentResourceIndex = 0;
        this.errors = [error?.message || "Unknown gallery loading error"];
      }
      console.error("Gallery Card failed to load resources", error);
    } finally {
      if (loadToken === this._loadToken) {
        this._isLoading = false;
      }
    }
  }

  _addKeyNavigationListener() {
    if (this._hasKeyNavigationListener || !this.isConnected || (this.parentNode && this.parentNode.tagName && this.parentNode.tagName.toLowerCase() === "hui-card-preview")) {
      return;
    }

    document.addEventListener("keydown", this._keyNavigationHandler);
    this._hasKeyNavigationListener = true;
  }

  _removeKeyNavigationListener() {
    if (!this._hasKeyNavigationListener) return;

    document.removeEventListener("keydown", this._keyNavigationHandler);
    this._hasKeyNavigationListener = false;
  }

  async _loadMediaResource(hass, contentId, maximumFiles, folderFormat, fileNameFormat, fileNameDateBegins, captionFormat, recursive, reverseSort, includeVideo, includeImages, filterForDate, skippedFolders) {
    let mediaPath = contentId;
    const basePath = contentId.replace(/\/+$/, "");
    const token = this._loadToken;
    const empty = id => ({ media_class: "directory", media_content_id: id, children: [] });
    const browse = async id => {
      if (token !== this._loadToken) return empty(id);
      try {
        const dir = await this._fetchMediaContents(hass, id);
        if (token !== this._loadToken) return empty(id);

        if (!Array.isArray(dir?.children)) throw new Error("媒体目录未返回文件清单");
        return dir;
      } catch (error) {
        if (token !== this._loadToken) return empty(id);
        // A failed root is a source error. For a missing child, keep its siblings and report a partial listing.
        if (!id || id.replace(/\/+$/, "") === basePath) throw error;
        skippedFolders?.add(id);
        return empty(id);
      }
    };

    try {
      let values = [];
      const needsExactDateFilter = filterForDate && Boolean(fileNameFormat);
      const includeAdjacentDateFolders = needsExactDateFilter && this.config.date_search_adjacent_days > 0;
      const browseLimit = needsExactDateFilter ? undefined : maximumFiles;

      if (recursive && !filterForDate && folderFormat && reverseSort && Number.isFinite(maximumFiles)) {
        const rootDirectory = await browse(basePath);
        const rootChildren = rootDirectory?.children || [];
        const rootFiles = rootChildren
          .filter(child => this._shouldIncludeMediaItem(this, child, false, includeVideo, includeImages, false, false))
          .map(child => ({
            ...child,
            pending_authentication: true
          }));
        const folders = rootChildren.filter(child => this._shouldIncludeMediaItem(this, child, true, false, false, false, false));
        const dateFolders = folders
          .map(child => {
            const folderTitle = String(child.title || "").replace(/\/$/, "");
            const parsedDate = dayjs(folderTitle, folderFormat, true);

            return parsedDate.isValid() && parsedDate.format(folderFormat) === folderTitle ?
              { child, timestamp: parsedDate.valueOf() } :
              null;
          })
          .filter(Boolean)
          .sort((a, b) => (b.timestamp - a.timestamp) || this._compareTitles(b.child, a.child));

        const descending = (a, b) => this._compareTitles(b, a);
        const merge = items => values.concat(items).sort(descending).slice(0, maximumFiles);
        const dated = new Set(dateFolders.map(({ child }) => child.media_content_id));
        let stopBefore = null;

        // A full root listing must never hide the latest dated recordings. Also check the
        // boundary's adjacent days: a recorder can file an after-midnight clip under yesterday.
        for (const { child, timestamp } of dateFolders) {
          if (stopBefore !== null && timestamp < stopBefore) break;
          mediaPath = child.media_content_id;
          values = merge(await this._collectMedia(browse, child, maximumFiles, true, true, includeVideo, includeImages, false, false));
          if (stopBefore === null && values.length === maximumFiles) {
            let boundary = timestamp;

            if (fileNameFormat) {
              for (const row of values) {
                const date = this._createFileResource(row.title || row.media_content_id, fileNameFormat, fileNameDateBegins)?.date;

                if (date) boundary = Math.min(boundary, date.valueOf());
              }
            }
            stopBefore = dayjs(boundary).startOf("day").subtract(this.config.date_search_adjacent_days ?? 1, "day").valueOf();
          }
        }

        values = merge(rootFiles);
        // Ordinary camera/category folders have no chronological bound.
        for (const child of folders) {
          if (dated.has(child.media_content_id)) continue;
          mediaPath = child.media_content_id;
          values = merge(await this._collectMedia(browse, child, maximumFiles, true, true, includeVideo, includeImages, false, false));
        }
      } else {
        const id = mediaPath.endsWith("/") || mediaPath === "media-source://media_source" ? mediaPath : mediaPath + "/";
        values = await this._collectMedia(browse, { media_content_id: id }, browseLimit, recursive, reverseSort,
          includeVideo, includeImages, filterForDate, includeAdjacentDateFolders);
      }

      let resources = [];

      for (const mediaItem of values) {
        const resource = mediaItem.pending_authentication ?
          this._createPendingMediaResource(mediaItem, fileNameFormat, fileNameDateBegins, captionFormat) :
          this._createFileResource(mediaItem.authenticated_path, fileNameFormat, fileNameDateBegins, captionFormat);

        if (resource !== undefined) {
          resource.mediaContentId = mediaItem.media_content_id;
          resources.push(resource);
        }
      }

      if (needsExactDateFilter) resources = this._filterResourcesForSelectedDate(resources);
      if (maximumFiles !== undefined && maximumFiles < resources.length) resources.length = maximumFiles;

      return resources;
    } catch (error) {
      console.error("Gallery Card failed to load media source", error);
      return {
        error: true,
        entity: mediaPath,
        transient: ["TimeoutError", "NetworkError"].includes(error?.name) ||
          ["connection_lost", "timeout"].includes(error?.code) || error?.status >= 500,
        message: error.message
      };
    }
  }

  // Directory names do not order their contents. Visit each eligible branch with bounded concurrency;
  // limited scans retain only the best N files between listings.
  async _collectMedia(browse, root, limit, recursive, reverseSort, includeVideo, includeImages, filterForDate, includeAdjacentDateFolders) {
    const waiting = [], seen = new Set();
    const enqueue = dir => {
      const key = String(dir.media_content_id || "").replace(/\/+$/, "") || dir;
      if (!seen.has(key) && (dir.media_content_id || Array.isArray(dir.children))) {
        seen.add(key);
        waiting.push(dir);
      }
    };
    const compare = (a, b) => this._compareTitles(a, b) * (reverseSort ? -1 : 1);
    const best = [];
    enqueue(root);
    while (waiting.length) {
      const batch = await Promise.all(waiting.splice(-4).map(dir => Array.isArray(dir.children) ? dir : browse(dir.media_content_id)));
      for (const dir of batch) {
        for (const row of dir.children) {
          if (!this._shouldIncludeMediaItem(this, row, recursive, includeVideo, includeImages, filterForDate, includeAdjacentDateFolders)) continue;
          if (row.media_class === "directory") enqueue(row);
          else best.push(row);
        }
        if (Number.isFinite(limit) && best.length > limit) {
          best.sort(compare);
          best.length = limit;
        }
      }
    }
    return best.sort(compare).map(row => ({ ...row, pending_authentication: true }));
  }

  _shouldIncludeMediaItem(reference, mediaItem, recursive, includeVideo, includeImages, filterForDate, includeAdjacentDateFolders) {
    if (!mediaItem || String(mediaItem.title || "").replace(/\/$/, "") === "@eaDir") return false;
    if (mediaItem.media_class === "video") return includeVideo;
    if (mediaItem.media_class === "image") return includeImages;
    if (!recursive || mediaItem.media_class !== "directory") return false;
    if (!filterForDate) return true;

    const folderFormat = reference.config.search_date_folder_format || "DD_MM_YYYY";
    const folderTitle = String(mediaItem.title || "").replace(/\/$/, "");
    const folderDate = dayjs(folderTitle, folderFormat, true);

    // Keep traversing source/category folders; only constrain folders that are actual dates.
    if (!folderDate.isValid() || folderDate.format(folderFormat) !== folderTitle) return true;

    const folderNames = reference._getDateSearchFolderNames(folderFormat, includeAdjacentDateFolders);

    return folderNames.has(folderTitle);
  }

  _fetchMediaContents(hass, contentId) {
    const cacheMs = this.config.browse_cache_seconds * 1000;
    const cached = this._mediaBrowseCache.get(contentId);

    if (cacheMs > 0 && cached?.expiresAt > Date.now()) {
      this._refreshCacheEntry(this._mediaBrowseCache, contentId, cached);
      return Promise.resolve(cached.value);
    }
    if (cached) this._mediaBrowseCache.delete(contentId);

    if (this._mediaBrowseInflight.has(contentId)) {
      return this._mediaBrowseInflight.get(contentId);
    }

    const cacheGeneration = this._browseCacheGeneration;
    const request = hass.callWS({
      type: "media_source/browse_media",
      media_content_id: contentId
    }).then(value => {
      if (cacheMs > 0 && cacheGeneration === this._browseCacheGeneration) {
        this._setLimitedCacheEntry(this._mediaBrowseCache, contentId, {
          value,
          expiresAt: Date.now() + cacheMs
        }, 100);
      }
      return value;
    }).finally(() => {
      if (this._mediaBrowseInflight.get(contentId) === request) {
        this._mediaBrowseInflight.delete(contentId);
      }
    });

    this._mediaBrowseInflight.set(contentId, request);
    return request;
  }

  _fetchMediaItem(hass, mediaItemPath) {
    return hass.callWS({
      type: "media_source/resolve_media",
      media_content_id: mediaItemPath,
      expires: (60 * 60 * 3)  // 3 hours
    });
  }

  _fetchMediaItemWithCache(hass, mediaItemPath) {
    const cached = this._mediaResolveCache.get(mediaItemPath);

    if (cached && cached.expiresAt > Date.now()) {
      this._refreshCacheEntry(this._mediaResolveCache, mediaItemPath, cached);
      return Promise.resolve({ url: cached.url });
    }
    if (cached) this._mediaResolveCache.delete(mediaItemPath);

    if (this._mediaResolveInflight.has(mediaItemPath)) {
      return this._mediaResolveInflight.get(mediaItemPath);
    }

    const request = this._fetchMediaItem(hass, mediaItemPath).then(auth => {
      if (!auth?.url) throw new Error("未收到媒体地址");
      if (this._mediaResolveInflight.get(mediaItemPath) !== request) return auth;
      this._setLimitedCacheEntry(this._mediaResolveCache, mediaItemPath, {
        url: auth.url,
        expiresAt: Date.now() + this._mediaResolveCacheMs
      }, this.config.media_cache_size);
      return auth;
    }).finally(() => {
      if (this._mediaResolveInflight.get(mediaItemPath) === request) this._mediaResolveInflight.delete(mediaItemPath);
    });

    this._mediaResolveInflight.set(mediaItemPath, request);
    return request;
  }

  _refreshCacheEntry(cache, key, value) {
    cache.delete(key);
    cache.set(key, value);
  }

  _setLimitedCacheEntry(cache, key, value, maximumSize) {
    this._refreshCacheEntry(cache, key, value);

    while (cache.size > maximumSize) {
      const oldestKey = cache.keys().next().value;

      cache.delete(oldestKey);
    }
  }

  _loadCameraResource(entityId, camera) {
    const resource = {
      url: camera.attributes.entity_picture,
      name: entityId,
      extension: "jpg",
      caption: camera.attributes.friendly_name ?? entityId,
      isHass: true
    };

    return Promise.resolve(resource);
  }

  _loadFilesResources(files, maximumFiles, fileNameFormat, fileNameDateBegins, captionFormat, reverseSort, filterForDate) {
    let resources = [];

    if (Array.isArray(files)) {
      files = [...files].filter(file => typeof file === "string" && !file.includes("@eaDir"));

      for (const file of files) {
        const filePath = file;
        let fileUrl;

        if (filePath.startsWith("/local/") || filePath.startsWith("http://") || filePath.startsWith("https://")) {
          fileUrl = filePath;
        } else if (filePath.includes("/config/www/")) {
          fileUrl = filePath.replace("/config/www/", "/local/");
        } else if (filePath.includes("/www/")) {
          fileUrl = "/local/" + filePath.slice(filePath.indexOf("/www/") + 5);
        } else if (!filePath.startsWith("/")) {
          fileUrl = "/local/" + filePath;
        } else {
          continue;
        }

        const resource = this._createFileResource(fileUrl, fileNameFormat, fileNameDateBegins, captionFormat);

        if (resource !== undefined) {
          resources.push(resource);
        }
      }

      if (filterForDate && fileNameFormat) resources = this._filterResourcesForSelectedDate(resources);
      resources.sort((a, b) => this._compareTitles(a, b) * (reverseSort ? -1 : 1));
      if (maximumFiles !== undefined && maximumFiles < resources.length) resources.length = maximumFiles;
    }

    return Promise.resolve(resources);
  }

  _createFileResource(fileRawUrl, fileNameFormat, fileNameDateBegins, captionFormat) {
    if (!fileRawUrl) return undefined;
    let resource;

    const fileUrl = fileRawUrl.split("?")[0];
    const arfilePath = fileUrl.split("/");
    let fileName = arfilePath.at(-1);
    let date = "";
    let fileCaption = "";

    if (fileName !== '@eaDir') {
      const extensionIndex = fileName.lastIndexOf(".");
      const extension = extensionIndex > 0 ? fileName.slice(extensionIndex + 1).toLowerCase() : "";

      if (extensionIndex > 0) fileName = fileName.slice(0, extensionIndex);
      try {
        fileName = decodeURIComponent(fileName);
      } catch {
        // Keep malformed percent-encoded filenames readable instead of dropping the resource.
      }

      if (captionFormat !== " ")
        fileCaption = fileName;

      let fileDatePart = fileName;

      if (fileNameDateBegins && !Number.isNaN(Number.parseInt(fileNameDateBegins)))
        fileDatePart = fileDatePart.slice(Math.max(0, Number.parseInt(fileNameDateBegins) - 1));
      if (fileNameFormat) {
        const parsedDate = dayjs(fileDatePart, fileNameFormat);

        // An unparseable name keeps its filename caption instead of showing "Invalid Date".
        if (parsedDate.isValid()) {
          // Keep suffixes such as _1, but reject dates normalized into another day.
          const stamp = parsedDate.format(fileNameFormat);

          if (fileDatePart.startsWith(stamp)) date = parsedDate;
        }
      }

      if (date && captionFormat) {
        if (captionFormat.toUpperCase().trim() === 'AGO')
          fileCaption = date.fromNow();
        else {
          fileCaption = date.format(captionFormat);
          fileCaption = fileCaption.replaceAll(/ago/gi, date.fromNow());
        }
      }

      resource = {
        url: fileRawUrl,
        base_url: fileUrl,
        name: fileName,
        extension,
        caption: fileCaption,
        index: -1,
        date,
        dateFilterable: Boolean(fileNameFormat)
      };
    }

    return resource;
  }

  _createPendingMediaResource(mediaItem, fileNameFormat, fileNameDateBegins, captionFormat) {
    const resource = this._createFileResource(mediaItem.title || mediaItem.media_content_id, fileNameFormat, fileNameDateBegins, captionFormat);

    if (!resource) return undefined;

    // Titles from some media sources carry no extension, so trust the browse metadata for the media type.
    const contentType = String(mediaItem.media_content_type || "");
    const mediaType = ["image", "video"].includes(mediaItem.media_class) ?
      mediaItem.media_class :
      contentType.startsWith("image/") ? "image" : contentType.startsWith("video/") ? "video" : undefined;

    return {
      ...resource,
      url: "",
      mediaContentId: mediaItem.media_content_id,
      title: mediaItem.title || undefined,
      mediaType,
      pendingAuth: true
    };
  }

  async _resolvePendingResourceBatch(resources, hass, loadToken) {
    const concurrency = this.config.resolve_concurrency;
    const pendingResources = resources.filter(resource => {
      if (this._queuedResolveIds.get(resource.mediaContentId) === loadToken) return false;

      this._queuedResolveIds.set(resource.mediaContentId, loadToken);
      return true;
    });

    try {
      for (let index = 0; index < pendingResources.length; index += concurrency) {
        if (loadToken !== this._loadToken) return;

        const batch = pendingResources.slice(index, index + concurrency);
        const results = await Promise.all(batch.map(async resource => {
          try {
            const auth = await this._fetchMediaItemWithCache(hass, resource.mediaContentId);

            return {
              mediaContentId: resource.mediaContentId,
              url: auth.url
            };
          } catch (error) {
            console.error("Gallery Card failed to resolve media URL", error);
            return {
              mediaContentId: resource.mediaContentId,
              error: true
            };
          }
        }));

        this._applyResourceResolutionResults(results, loadToken);
      }
    } finally {
      for (const resource of pendingResources) {
        if (this._queuedResolveIds.get(resource.mediaContentId) === loadToken) {
          this._queuedResolveIds.delete(resource.mediaContentId);
        }
      }
    }
  }

  _resolveResourceUrl(resource, hass = this._hass, loadToken = this._loadToken) {
    if (!resource || !resource.pendingAuth || !resource.mediaContentId) return Promise.resolve();

    return this._fetchMediaItemWithCache(hass, resource.mediaContentId).then(auth => {
      const resolvedItem = {
        mediaContentId: resource.mediaContentId,
        url: auth.url
      };

      this._applyResourceResolutionResults([resolvedItem], loadToken);

      return resolvedItem;
    }).catch(error => {
      this._applyResourceResolutionResults([{
        mediaContentId: resource.mediaContentId,
        error: true
      }], loadToken);
      console.error("Gallery Card failed to resolve media URL", error);
      return undefined;
    });
  }

  _applyResourceResolutionResults(results, loadToken) {
    if (loadToken !== this._loadToken || results.length === 0) return;

    const resultsById = new Map(results.map(item => [item.mediaContentId, item]));

    this.resources = (this.resources || []).map(item => {
      const result = resultsById.get(item.mediaContentId);

      if (!result) return item;
      if (result.error) {
        return {
          ...item,
          pendingAuth: false,
          resolveError: true
        };
      }

      return {
        ...item,
        url: result.url,
        pendingAuth: false,
        resolveError: false,
        thumbnailError: false
      };
    });
  }

  _getDateSearchFolderNames(folderFormat, includeAdjacentDateFolders) {
    const adjacentDays = includeAdjacentDateFolders ? this.config.date_search_adjacent_days : 0;
    const selectedDate = dayjs(this.selectedDate);
    const folderNames = new Set();

    for (let offset = -adjacentDays; offset <= adjacentDays; offset++) {
      folderNames.add(selectedDate.add(offset, "day").format(folderFormat));
    }

    return folderNames;
  }

  _filterResourcesForSelectedDate(resources) {
    const selectedDate = dayjs(this.selectedDate).format("YYYY-MM-DD");

    return resources.filter(resource => {
      if (!resource.dateFilterable) return true;
      if (!resource.date || !dayjs(resource.date).isValid()) return false;
      return dayjs(resource.date).format("YYYY-MM-DD") === selectedDate;
    });
  }

  _formatDateForInput(date) {
    if (!date) return "";
    return dayjs(date).format("YYYY-MM-DD");
  }

  _compareTitles(a, b) {
    const title = r => r.title || (r.name ? r.name + (r.extension ? "." + r.extension : "") : String(r.media_content_id || "").split("/").pop()) || "";
    const key = r => r.media_content_id || r.mediaContentId || r.url || "";
    return String(title(a)).localeCompare(String(title(b))) || String(key(a)).localeCompare(String(key(b)));
  }

  _canUpload() {
    return Boolean(this.config?.upload?.enabled && this._hass?.user?.is_admin);
  }

  _canDelete(resource) {
    return Boolean(
      this._canUpload() &&
      !this._staleListing && this.config?.upload?.allow_delete !== false &&
      resource &&
      !resource.isHass &&
      typeof resource.mediaContentId === "string" &&
      resource.mediaContentId.startsWith("media-source://media_source/local/") && !resource.mediaContentId.endsWith("/")
    );
  }

  _getWatchdogAlert() {
    const watchdog = this.config?.watchdog;

    if (!watchdog?.enabled) return null;
    if (watchdog.toggle_entity && this._hass?.states?.[watchdog.toggle_entity]?.state === "off") return null;

    const timeoutHours = watchdog.timeout_hours || 24;
    const isMountError = Boolean(watchdog.mount_error_entity && this._hass?.states?.[watchdog.mount_error_entity]?.state === "on");

    if (isMountError) {
      const alert = {
        key: "mount:error",
        severity: "error",
        message: "录像目录无法访问，请检查 NAS 挂载或路径配置",
        hasErrorEntity: false
      };

      return alert.key === this._watchdogDismissedKey ? null : alert;
    }

    const errorState = watchdog.error_entity ? String(this._hass?.states?.[watchdog.error_entity]?.state || "").trim() : "";

    if (errorState && errorState !== "unknown" && errorState !== "unavailable") {
      const alert = {
        key: `err:${errorState}`,
        severity: "error",
        message: `自动化异常：${errorState}`,
        hasErrorEntity: true
      };

      return alert.key === this._watchdogDismissedKey ? null : alert;
    }

    let latestDate = null;

    const sensor = watchdog.stale_entity ? this._hass?.states?.[watchdog.stale_entity]?.state : null;
    if (sensor === "off") return null;
    const incomplete = Boolean(this.errors?.length) || (this.config.maximum_files > 0 && (this.config.random_sort || this.config.reverse_sort === false));
    if (!this._isLoading && !this._isDateFiltered && !incomplete && Array.isArray(this.resources)) {
      for (const item of this.resources) {
        const video = item.mediaType === "video" || (!item.mediaType && /^(mp4|m4v|mov|mkv|webm|avi|mpeg|mpg|ts|m2ts|3gp|ogv)$/i.test(item.extension || ""));
        if (video && item.date && (!latestDate || item.date.valueOf() > latestDate.valueOf())) {
          latestDate = item.date;
        }
      }
    }

    const hoursSinceLatest = latestDate ? dayjs().diff(latestDate, "hour", true) : null;
    const isBackendStale = sensor === "on";
    const isFrontendStale = hoursSinceLatest !== null && hoursSinceLatest >= timeoutHours;

    if (isBackendStale || isFrontendStale) {
      const displayHours = hoursSinceLatest !== null && hoursSinceLatest >= 1 ? Math.floor(hoursSinceLatest) : timeoutHours;
      const alert = {
        key: isBackendStale ? "stale:entity" : `stale:local:${latestDate.valueOf()}`,
        severity: "warning",
        message: isBackendStale ? "后端监控报告录像超时，请检查录像来源" : `当前列表中已 ${displayHours} 小时未见新录像`,
        hasErrorEntity: false
      };

      return alert.key === this._watchdogDismissedKey ? null : alert;
    }

    return null;
  }

  _renderWatchdogBanner() {
    const alert = this._getWatchdogAlert();

    if (!alert) return html``;

    return html`
      <div class="watchdog-banner ${alert.severity}" role="status">
        <div class="watchdog-info">
          <ha-icon icon="${alert.severity === "error" ? "mdi:alert-octagon-outline" : "mdi:clock-alert-outline"}"></ha-icon>
          <span class="watchdog-text">${alert.message}${this._watchdogClear?.key === alert.key && this._watchdogClear.error ? html`<small class="watchdog-action-error" role="alert">${this._watchdogClear.error}</small>` : html``}</span>
        </div>
        <div class="watchdog-actions">
          ${this._canUpload() ? html`<button type="button" class="watchdog-btn primary" @click="${() => this._openUploadDialog()}">补传录像</button>` : html``}
          <button type="button" class="watchdog-btn" ?disabled=${this._watchdogClear?.key === alert.key && this._watchdogClear.busy} @click="${() => this._dismissWatchdogAlert(alert)}">${this._watchdogClear?.busy && this._watchdogClear.key === alert.key ? "正在清除…" : alert.hasErrorEntity && this._hass?.user?.is_admin ? "清除" : "忽略"}</button>
        </div>
      </div>
    `;
  }

  async _dismissWatchdogAlert(alert) {
    if (!alert || this._getWatchdogAlert()?.key !== alert.key) return;
    const entityId = this.config?.watchdog?.error_entity;
    if (!alert.hasErrorEntity || !entityId || !this._hass?.user?.is_admin) {
      this._watchdogDismissedKey = alert.key;
      return;
    }
    if (this._watchdogClear?.key === alert.key && this._watchdogClear.busy) return;
    const work = { key: alert.key, busy: true };
    this._watchdogClear = work;
    const hass = this._hass;
    try {
      await hass.callService("input_text", "set_value", { entity_id: entityId, value: "" });
    } catch {
      if (this._watchdogClear === work) this._watchdogClear = { key: alert.key, error: "未确认清除，请检查连接或权限后重试。" };
      return;
    }
    if (this._watchdogClear !== work) return;
    this._watchdogClear = null;
    const state = String(this._hass?.states?.[entityId]?.state || "").trim();
    if (state && "err:" + state !== alert.key) return;
    if (state) this._watchdogDismissedKey = alert.key;
    try { await hass.callService("persistent_notification", "dismiss", { notification_id: "door_lock_watchdog_error" }); }
    catch { /* The source was cleared; removing the secondary notification is best effort. */ }
  }

  _openUploadDialog(lockedDate = null) {
    if (!this._canUpload() || this._uploadRun || this._uploadState.open) return;

    this._uploadSession = {};
    this._uploadState = {
      open: true,
      owner: this._hass.user.id,
      items: [],
      dragOver: false,
      uploading: false,
      currentProgress: 0,
      attempt: 0,
      attemptTotal: 0,
      cancelling: false,
      notice: "",
      error: "",
      canFallbackToRoot: false,
      lockedDate: lockedDate ? dayjs(lockedDate).startOf("day").toDate() : null
    };
    this.updateComplete.then(() => {
      const dialog = this.shadowRoot?.querySelector("dialog.upload-dialog");

      if (this._uploadState.open && dialog && !dialog.open) dialog.showModal();
    });
  }

  _closeUploadDialog() {
    if (this._uploadState?.uploading) return;
    const uncertain = this._uploadState.items.filter(item => item.status === "unknown");

    if (uncertain.length && !window.confirm(`还有 ${uncertain.length} 项待核对。关闭会清空清单，建议先记下目标路径。仍要关闭吗？`)) return;
    this._discardUploadDialog();
  }

  _discardUploadDialog() {
    const dialog = this.shadowRoot?.querySelector("dialog.upload-dialog");

    if (dialog?.open) dialog.close();
    this._uploadState = { ...this._uploadState, open: false, items: [], error: "" };
  }

  _handleUploadDialogClosed(event) {
    if (event?.currentTarget?.open || !this._uploadState?.open) return;
    this._cancelActiveUpload();
    this._uploadState = { ...this._uploadState, open: false, items: [] };
  }

  _handleUploadDialogCancel(event) {
    event.preventDefault();
    this._closeUploadDialog();
  }

  _handleUploadDragOver(event) {
    event.preventDefault();
    if (!this._uploadState.uploading && !this._uploadState.dragOver) {
      this._uploadState = { ...this._uploadState, dragOver: true };
    }
  }

  _handleUploadDragLeave() {
    if (this._uploadState.dragOver) {
      this._uploadState = { ...this._uploadState, dragOver: false };
    }
  }

  _handleUploadDrop(event) {
    event.preventDefault();
    this._uploadState = { ...this._uploadState, dragOver: false };
    if (event.dataTransfer?.files?.length) {
      this._addUploadFiles(event.dataTransfer.files);
    }
  }

  _handleUploadFileSelect(event) {
    if (event.target?.files?.length) {
      this._addUploadFiles(event.target.files);
      event.target.value = "";
    }
  }

  _addUploadFiles(fileList) {
    if (!this._uploadState.open || this._uploadState.uploading) return;
    const fileNameFormat = this.config?.upload?.file_name_format || "YYYYMMDDHHmmss";
    const lockedDate = this._uploadState.lockedDate;
    const newItems = Array.from(fileList).map(file => {
      const inferred = inferDateFromFile(file, fileNameFormat, lockedDate);

      return {
        file,
        status: "pending",
        dateStr: inferred.format("YYYY-MM-DD"),
        timeStr: inferred.format("HH:mm:ss"),
        note: ""
      };
    });

    this._uploadState = {
      ...this._uploadState,
      items: [...this._uploadState.items, ...newItems],
      error: "",
      canFallbackToRoot: false
    };
  }

  _setUploadItem(index, patch) {
    const items = this._uploadState.items.map((item, idx) => idx === index ? { ...item, ...patch } : item);

    this._uploadState = { ...this._uploadState, items };
  }

  _removeUploadItem(index) {
    if (this._uploadState.uploading || !isUploadPending(this._uploadState.items[index])) return;
    const items = this._uploadState.items.filter((_, idx) => idx !== index);

    this._uploadState = { ...this._uploadState, items, error: "", canFallbackToRoot: false };
  }

  _updateUploadItem(index, patch) {
    const item = this._uploadState.items[index];

    if (this._uploadState.uploading || !item || !isUploadPending(item)) return;
    this._setUploadItem(index, { ...patch, status: "pending", target: null, detail: "" });
    this._uploadState = { ...this._uploadState, error: "", canFallbackToRoot: false };
  }

  async _copyUploadTarget(target) {
    const session = this._uploadSession;
    const path = target.dir.replace(/\/+$/, "") + "/" + target.name;
    let notice;

    try {
      await navigator.clipboard.writeText(path);
      notice = "已复制目标路径";
    } catch {
      notice = "请手动复制：" + path;
    }
    if (session === this._uploadSession && this._uploadState.open)
      this._uploadState = { ...this._uploadState, notice };
  }

  _resolveUploadUncertainty(index, foundOnServer) {
    const item = this._uploadState.items[index];

    if (this._uploadState.uploading || item?.status !== "unknown") return;
    this._setUploadItem(index, { status: foundOnServer ? "checked" : "pending",
      target: foundOnServer ? item.target : null, detail: "" });
    this._uploadState = { ...this._uploadState, error: "", canFallbackToRoot: false };
    if (foundOnServer && item.target) this._refreshUploadedTarget(item.target);
  }

  _retryUploadToRoot() {
    if (this._uploadState.uploading || !this._uploadState.canFallbackToRoot) return;
    const items = this._uploadState.items.map(item => isUploadPending(item)
      ? { ...item, forceRoot: true, status: "pending", target: null, detail: "" } : item);

    this._uploadState = { ...this._uploadState, items, error: "", canFallbackToRoot: false };
    return this._startUpload();
  }

  _cancelActiveUpload() {
    if (!this._uploadRun) return;
    this._uploadRun.controller.abort();
    this._uploadState = { ...this._uploadState, cancelling: true };
    this._activeUploadXhr?.abort();
  }

  async _startUpload() {
    const state = this._uploadState;

    if (!state.open || state.uploading || this._uploadRun || !this._canUpload()) return;
    const config = this.config.upload;
    const batch = computeQueuePreview(state.items, config).filter(isUploadPending);

    if (!batch.length) return;
    const invalid = batch.find(item => item.invalid);

    if (invalid) {
      const error = `第 ${invalid.index + 1} 项：${invalid.displayPath}。本次未上传。`;
      this._setUploadItem(invalid.index, { status: "failed", detail: error });
      this._uploadState = { ...this._uploadState, error, canFallbackToRoot: false };
      const field = this.shadowRoot?.querySelector(`.upload-item[data-index="${invalid.index}"] input[type=${invalid.invalidField}]`);

      field?.focus();
      field?.scrollIntoView({ block: "center" });
      return;
    }
    const run = { controller: new AbortController(), user: this._hass.user.id, config: JSON.stringify(config) };
    const signal = run.controller.signal;
    const check = () => {
      if (signal.aborted || !this._uploadState.open) throw new Error("已停止，未发送后续文件。");
      if (!this._canUpload() || run.user !== this._hass.user.id || JSON.stringify(this.config.upload) !== run.config) {
        throw new Error("管理员身份或上传配置已变更，请重新打开补传。");
      }
    };

    this._uploadRun = run;
    this._uploadState = { ...state, uploading: true, cancelling: false, dragOver: false,
      currentProgress: 0, attempt: 0, attemptTotal: batch.length, error: "", notice: "", canFallbackToRoot: false };
    let active = null;
    let lastTarget = null;

    try {
      for (const [step, item] of batch.entries()) {
        check();
        active = item;
        this._setUploadItem(item.index, { status: "active", detail: "", target: null });
        this._uploadState = { ...this._uploadState, attempt: step + 1, currentProgress: 0 };
        const dir = await ensureTargetDirectory(this._hass, config.target_path || "media-source://media_source/local", item.folderName, config.mkdir_service, signal);

        check();
        const reserved = this._uploadState.items
          .filter(row => row.target?.dir === dir && ["done", "checked", "unknown"].includes(row.status))
          .map(row => row.target.name);
        const name = await resolveUniqueFileName(this._hass, dir, item.targetFileName, reserved, signal);

        check();
        const target = { dir, name };

        this._setUploadItem(item.index, { target });
        lastTarget = await uploadFileToHA({
          signal,
          hass: this._hass, file: item.file, targetFileName: name, mediaContentId: dir,
          registerXhr: xhr => { check(); this._activeUploadXhr = xhr; },
          onProgress: percent => {
            if (this._uploadRun === run && !signal.aborted)
              this._uploadState = { ...this._uploadState, currentProgress: percent };
          }
        });
        this._activeUploadXhr = null;
        this._setUploadItem(item.index, { status: "done", target: lastTarget, detail: "" });
        active = null;
      }
    } catch (error) {
      const uncertain = Boolean(error?.unconfirmed);
      const detail = uncertain ? (error.message + "。请核对本项目标路径，再选择是否重传。") : (error?.message || "上传失败");

      if (active) this._setUploadItem(active.index, { status: uncertain ? "unknown" : (signal.aborted ? "pending" : "failed"), detail });
      this._uploadState = { ...this._uploadState, error: detail, canFallbackToRoot: Boolean(error?.canFallbackToRoot) };
    } finally {
      this._activeUploadXhr = null;
      this._uploadRun = null;
      this._uploadState = { ...this._uploadState, uploading: false, cancelling: false, currentProgress: 0 };
    }
    if (lastTarget && this._uploadState.open && this._canUpload() && run.user === this._hass.user.id)
      await this._refreshUploadedTarget(lastTarget);
  }

  async _refreshUploadedTarget(target) {
    if (!this.isConnected) return;
    const session = this._uploadSession;
    const current = () => this.isConnected && this._uploadState.open && this._uploadSession === session;
    this._clearResolveCache();
    this._clearBrowseCache();
    try {
      const work = this._loadResources(this._hass);
      const token = this._loadToken;

      await work;
      if (token !== this._loadToken || !current()) return;
      const ids = [target.dir + "/" + target.name, target.dir + "/" + encodeURIComponent(target.name)];
      const index = this.resources?.findIndex(row => ids.includes(row.mediaContentId)) ?? -1;

      if (index >= 0) this._selectResource(index);
      const notice = this.errors?.length ? "结果已保留；画廊未能完整读取，可稍后刷新。" :
        index < 0 ? "结果已保留；当前列表未显示该文件，请按清单目标核对日期、媒体源和数量限制。" : "";
      this._uploadState = { ...this._uploadState, notice };
    } catch {
      if (current()) this._uploadState = { ...this._uploadState, notice: "结果已保留；画廊刷新失败，可稍后手动刷新。" };
    }
  }

  _openDeleteConfirm(resource) {
    if (!this._canDelete(resource) || this._deleteTarget) return;
    const context = { id: resource.mediaContentId, owner: this._hass.user.id, load: this._loadToken };

    this._deleteContext = context;
    this._deleteTarget = resource;
    const prior = this._deleteChecks?.get(context.id);
    const checked = prior?.present && prior.load === this._loadToken;
    this._deleteNeedsCheck = Boolean(prior && !checked);
    this._isDeleting = false;
    this._deleteNotice = "";
    this._deleteError = checked ? "上次核对时目录中仍有同名文件，不能据此确定是原文件。请确认当前文件后再删除。" :
      this._deleteNeedsCheck ? "上次删除未获确认。请先核对目标目录，不会重发删除请求。" : "";
    this.updateComplete.then(() => {
      if (!this._deleteAllowed(context)) return;
      const dialog = this.shadowRoot?.querySelector("dialog.confirm-dialog");
      if (dialog && !dialog.open) dialog.showModal();
      dialog?.querySelector(".btn-cancel")?.focus();
    });
  }

  _deleteAllowed(context) {
    return Boolean(context && this._deleteContext === context && this.isConnected &&
      this._canDelete(this._deleteTarget) && this._deleteTarget.mediaContentId === context.id &&
      this._hass.user.id === context.owner);
  }

  _discardDeleteConfirm() {
    this._deleteContext = this._deleteTarget = null;
    this._isDeleting = this._deleteNeedsCheck = false;
    this._deleteError = "";
    const dialog = this.shadowRoot?.querySelector("dialog.confirm-dialog");
    if (dialog?.open) dialog.close();
  }

  _closeDeleteConfirm() {
    if (!this._isDeleting) this._discardDeleteConfirm();
  }

  async _deleteReply(command) {
    let timer;
    try {
      return await Promise.race([this._hass.callWS(command), new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("等待服务器回执超时")), 30000);
      })]);
    } finally { clearTimeout(timer); }
  }

  async _completeDelete(context, message) {
    if (!this._deleteAllowed(context)) return;
    this._deleteChecks?.delete(context.id);
    const selected = this._currentResource();
    const position = this.currentResourceIndex || 0;
    this.resources = (this.resources || []).filter(row => row.mediaContentId !== context.id);
    const kept = this.resources.indexOf(selected);
    this.currentResourceIndex = kept >= 0 ? kept : Math.max(0, Math.min(position, this.resources.length - 1));
    this._discardDeleteConfirm();
    this._deleteNotice = message;
    this._clearResolveCache();
    this._clearBrowseCache();
    // A top-N list may have additional entries outside its old window.
    await this._loadResources(this._hass, true);
  }

  async _confirmDelete() {
    const context = this._deleteContext;
    if (this._isDeleting || this._deleteNeedsCheck) return;
    if (!this._deleteAllowed(context)) { this._discardDeleteConfirm(); return; }
    if (context.load !== this._loadToken || !this.resources?.some(row => row.mediaContentId === context.id)) {
      this._discardDeleteConfirm();
      this._deleteNotice = "媒体清单已变化，未发送删除请求。请重新选择文件并确认。";
      return;
    }
    // Keep the guard outside the dialog: closing, detaching or a late reply must not authorize a resend.
    (this._deleteChecks ??= new Map()).set(context.id, { present: false });
    this._isDeleting = true;
    this._deleteError = "";
    try {
      await this._deleteReply({ type: "media_source/local_source/remove", media_content_id: context.id });
    } catch (error) {
      if (!this._deleteAllowed(context)) return;
      this._isDeleting = false;
      this._deleteNeedsCheck = true;
      this._deleteError = "未能确认是否删除，不会再次发送删除请求。请先核对目标目录。" + (error?.message || "");
      return;
    }
    await this._completeDelete(context, "Home Assistant 已确认删除该文件。");
  }

  async _checkDeleteTarget() {
    const context = this._deleteContext;
    if (this._isDeleting || !this._deleteNeedsCheck || !this._deleteAllowed(context)) return;
    const parent = context.id.slice(0, context.id.lastIndexOf("/"));
    this._isDeleting = true;
    try {
      // Read the parent directly, not the card's cached, limited or date-filtered results.
      const listing = await this._deleteReply({ type: "media_source/browse_media", media_content_id: parent });
      if (!this._deleteAllowed(context)) return;
      const directoryId = String(listing?.media_content_id || "").replace(/\/+$/, "").replace(/\/\.$/, "");
      if (directoryId !== parent || listing?.media_class !== "directory" || !Array.isArray(listing.children) ||
          listing.children.some(row => typeof row?.media_content_id !== "string" || !row.media_content_id.startsWith(parent + "/")))
        throw new Error("没有返回对应目录的完整文件清单");
      const leaf = id => {
        const value = id.slice(id.lastIndexOf("/") + 1);
        try { return decodeURIComponent(value); } catch { return value; }
      };
      if (listing.children.some(row => row.media_content_id === context.id || leaf(row.media_content_id) === leaf(context.id))) {
        this._deleteChecks.set(context.id, { present: true, load: this._loadToken });
        this._deleteError = "目录仍列有同名文件。请先核对是否为原文件；仍要删除时，关闭并重新选择确认。";
      } else await this._completeDelete(context, "已核对目标目录，清单中已没有该文件；未重发删除请求。");
    } catch (error) {
      if (this._deleteAllowed(context)) this._deleteError = "尚无法核对目标目录，未重发删除请求。" + (error?.message || "");
    } finally {
      if (this._deleteContext === context) this._isDeleting = false;
    }
  }

  _renderConfirmDialog() {
    const target = this._deleteTarget;
    const fileName = target ? (target.extension ? `${target.name}.${target.extension}` : target.name) : "";
    const captureTime = target?.date ? target.date.format("YYYY-MM-DD HH:mm:ss") : "未知";

    return html`
      <dialog class="confirm-dialog" aria-labelledby="gallery-delete-title" @close="${e => { if (!e.currentTarget.open && !this._isDeleting) this._discardDeleteConfirm(); }}" @cancel="${e => { if (this._isDeleting) e.preventDefault(); }}">
        ${target ? html`
          <div class="dialog-header">
            <div class="dialog-title danger">
              <ha-icon icon="mdi:alert-outline"></ha-icon>
              <span id="gallery-delete-title">${this._deleteNeedsCheck ? "核对删除结果" : "确认删除录像"}</span>
            </div>
          </div>
          <div class="dialog-body">
            <p class="confirm-warning">${this._deleteNeedsCheck ? "核对只读取目标目录，不会删除文件。" : html`此操作将永久删除本地文件，<strong>删除后不可恢复</strong>：`}</p>
            <div class="confirm-meta">
              <div><span>文件名：</span><code>${fileName}</code></div>
              <div><span>拍摄时间：</span><span>${captureTime}</span></div>
              <div><span>路径：</span><code>${target.mediaContentId}</code></div>
            </div>
            ${this._deleteError ? html`<div class="upload-error" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><div>${this._deleteError}</div></div>` : html``}
          </div>
          <div class="dialog-footer">
            <button type="button" class="btn-secondary btn-cancel" ?disabled=${this._isDeleting} @click="${this._closeDeleteConfirm}">${this._deleteNeedsCheck ? "关闭" : "取消"}</button>
            ${this._deleteNeedsCheck ? html`<button type="button" class="btn-secondary" ?disabled=${this._isDeleting} @click="${this._checkDeleteTarget}">
              ${this._isDeleting ? "正在核对…" : "核对目标目录"}
            </button>` : html`<button type="button" class="btn-danger" ?disabled=${this._isDeleting} @click="${this._confirmDelete}">
              ${this._isDeleting ? "正在删除…" : "确认删除"}
            </button>`}
          </div>
        ` : html``}
      </dialog>
    `;
  }




  static get styles() {
    return css`
      :host {
        --gallery-accent: var(--primary-color, #03a9f4);
        --gallery-accent-rgb: var(--rgb-primary-color, 3, 169, 244);
        --gallery-text: var(--primary-text-color, #212121);
        --gallery-text-secondary: var(--secondary-text-color, #727272);
        --gallery-surface: var(--card-background-color, #fff);
        --gallery-divider: var(--divider-color, rgba(0, 0, 0, 0.12));
        --gallery-placeholder: rgba(127, 127, 127, 0.14);
        --gallery-stage-bg: #0e0e0e;
        display: block;
        container: gallery-card / inline-size;
      }

      /* Card shell. Page mode (default) fills the viewport below the dashboard header and scrolls the
         timeline internally; .height-auto sizes to content for use as a regular card. */
      ha-card {
        height: var(--gallery-card-height, calc(100dvh - var(--header-height, 56px)));
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: var(--gallery-text);
        background: var(--gallery-surface);
        border-radius: var(--ha-card-border-radius, 12px);
        box-shadow: var(--ha-card-box-shadow, none);
        border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--gallery-divider));
        box-sizing: border-box;
      }
      ha-card.height-auto {
        height: auto;
      }
      button {
        font: inherit;
      }
      ha-icon {
        --mdc-icon-size: 22px;
      }

      /* Stage: preview plus info bar */
      .stage {
        position: relative;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
        background: var(--gallery-stage-bg);
      }
      .resource-viewer {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .resource-viewer figure {
        width: 100%;
        height: 100%;
        margin: 0;
      }
      img, video {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
      }
      hui-image {
        display: block;
        width: 100%;
        height: 100%;
      }
      .preview-image {
        cursor: zoom-in;
        animation: gallery-fade-in 0.25s ease;
      }
      .resource-viewer hui-image {
        cursor: pointer;
      }
      .loading-state,
      .empty-state {
        width: 100%;
        height: 100%;
        min-height: 140px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 16px;
        color: rgba(255, 255, 255, 0.82);
        text-align: center;
        box-sizing: border-box;
      }
      .loading-spinner {
        width: 32px;
        height: 32px;
        border: 3px solid rgba(255, 255, 255, 0.2);
        border-top-color: var(--gallery-accent);
        border-radius: 50%;
        animation: gallery-spin 0.8s linear infinite;
      }
      .loading-label,
      .empty-label {
        font-size: 14px;
      }
      .empty-state ha-icon {
        --mdc-icon-size: 40px;
        opacity: 0.7;
      }
      .error-state ha-icon {
        color: var(--error-color, #db4437);
      }
      .empty-action {
        padding: 6px 16px;
        border: 1px solid rgba(255, 255, 255, 0.4);
        border-radius: 999px;
        background: transparent;
        color: #fff;
        cursor: pointer;
      }
      .empty-action:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .viewer-nav {
        position: absolute;
        inset: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 12px;
        pointer-events: none;
      }
      .nav-icon-btn {
        pointer-events: auto;
        width: 44px;
        height: 44px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.45);
        color: #fff;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.2s ease, background 0.2s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .nav-icon-btn ha-icon {
        --mdc-icon-size: 28px;
      }
      .resource-viewer:hover .nav-icon-btn,
      .viewer-stage:hover .nav-icon-btn,
      .nav-icon-btn:focus-visible {
        opacity: 1;
      }
      .nav-icon-btn:hover {
        background: rgba(0, 0, 0, 0.7);
      }

      /* Info bar: heads the timeline column (or sits under the preview), never on top of the picture,
         since camera recordings often burn their timestamp into the top of the frame. */
      .info-bar {
        flex: none;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 2px 12px;
        padding: 8px 6px 8px 14px;
        color: var(--gallery-text);
        background: var(--gallery-surface);
        border-bottom: 1px solid var(--gallery-divider);
      }
      .stage .info-bar {
        border-top: 1px solid var(--gallery-divider);
        border-bottom: 0;
      }
      .info-text {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        align-items: baseline;
        gap: 10px;
        white-space: nowrap;
        overflow: hidden;
      }
      .info-title {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .info-caption {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 15px;
        font-variant-numeric: tabular-nums;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .info-title + .info-caption {
        font-size: 14px;
        color: var(--gallery-text-secondary);
      }
      .info-relative {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 13px;
        color: var(--gallery-text-secondary);
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .info-actions {
        flex: none;
        display: flex;
        align-items: center;
        gap: 2px;
      }
      .info-counter {
        margin-right: 6px;
        font-size: 13px;
        font-variant-numeric: tabular-nums;
        color: var(--gallery-text-secondary);
      }
      .viewer .info-relative,
      .viewer .info-counter {
        color: rgba(255, 255, 255, 0.7);
      }
      .icon-button ha-icon {
        --mdc-icon-size: 24px;
      }
      .spinning {
        animation: gallery-spin 0.9s linear infinite;
      }
      .icon-button {
        width: 40px;
        height: 40px;
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: inherit;
        cursor: pointer;
        text-decoration: none;
        -webkit-tap-highlight-color: transparent;
      }
      .icon-button:hover:not(:disabled) {
        background: rgba(127, 127, 127, 0.22);
      }
      .icon-button[aria-pressed="true"] {
        color: var(--gallery-accent);
      }
      .icon-button:disabled {
        cursor: default;
        opacity: 0.4;
      }
      .icon-button:focus-visible,
      .chip:focus-visible,
      .load-more:focus-visible,
      .empty-action:focus-visible,
      .strip-item:focus-visible {
        outline: 2px solid var(--gallery-accent);
        outline-offset: 2px;
      }

      /* Timeline */
      .timeline {
        container: gallery-menu / inline-size;
        flex: none;
        min-width: 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
        background: var(--gallery-surface);
      }
      .stage .date-chips { background: var(--gallery-surface); }
      .operation-note { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .date-chips {
        position: relative;
        flex: none;
        display: flex;
        gap: 6px;
        padding: 12px;
        overflow-x: auto;
        scrollbar-width: none;
        border-bottom: 1px solid var(--gallery-divider);
      }
      .date-chips::-webkit-scrollbar {
        display: none;
      }
      .chip {
        position: relative;
        flex: none;
        height: 32px;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 0 12px;
        border: 1px solid var(--gallery-divider);
        border-radius: 16px;
        background: transparent;
        color: var(--gallery-text);
        font-size: 13px;
        white-space: nowrap;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .chip:hover {
        background: var(--gallery-placeholder);
      }
      .chip.active {
        border-color: transparent;
        background: rgba(var(--gallery-accent-rgb), 0.16);
        color: var(--gallery-accent);
        font-weight: 500;
      }
      .chip-date ha-icon {
        --mdc-icon-size: 16px;
      }
      .chip-date:focus-within {
        outline: 2px solid var(--gallery-accent);
        outline-offset: 2px;
      }
      .date-picker {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        border: 0;
        opacity: 0;
        cursor: pointer;
      }
      .date-picker-anchor {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 1px;
        height: 1px;
        margin: 0;
        padding: 0;
        border: 0;
        opacity: 0;
        pointer-events: none;
      }
      .error-list .empty-action { color: var(--gallery-text); border-color: var(--gallery-divider); margin-top: 6px; }
      .error-list {
        background: var(--gallery-surface);
        overflow-wrap: anywhere;
        flex: none;
        max-height: 112px;
        padding: 8px 12px;
        overflow-y: auto;
        border-bottom: 1px solid var(--gallery-divider);
      }
      .resource-menu {
        flex: 1 1 auto;
        min-height: 0;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-auto-rows: max-content;
        align-content: start;
        gap: 12px 10px;
        padding: 12px 12px 16px;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        scrollbar-color: rgba(127, 127, 127, 0.4) transparent;
      }
      /* Grouped lists start with a sticky day header, which must stick flush under the chips. */
      .resource-menu.grouped {
        padding-top: 0;
      }
      @container gallery-menu (min-width: 480px) {
        .resource-menu {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      @container gallery-menu (min-width: 680px) {
        .resource-menu {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
      }
      @container gallery-menu (min-width: 900px) {
        .resource-menu {
          grid-template-columns: repeat(5, minmax(0, 1fr));
        }
      }
      .day-header {
        grid-column: 1 / -1;
        position: sticky;
        top: 0;
        z-index: 1;
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
        margin: 0 -12px;
        padding: 12px 12px 4px;
        background: var(--gallery-surface);
        font-size: 14px;
        font-weight: 600;
      }
      .day-date::before {
        content: " · ";
      }
      .day-count {
        font-size: 12px;
        font-weight: 400;
        color: var(--gallery-text-secondary);
        font-variant-numeric: tabular-nums;
      }
      .thumb {
        margin: 0;
        min-width: 0;
        cursor: pointer;
        outline: none;
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
        user-select: none;
      }
      .thumb-media {
        position: relative;
        aspect-ratio: var(--gallery-media-aspect, 16 / 9);
        overflow: hidden;
        border-radius: 8px;
        background: var(--gallery-placeholder);
        transition: box-shadow 0.15s ease;
      }
      .thumb-media img,
      .thumb-media video {
        object-fit: cover;
        transition: transform 0.3s ease, opacity 0.3s ease;
      }
      .thumb-media .lzy_img:not([src]),
      .thumb-media .lzy_video:not([src]) {
        opacity: 0;
      }
      @media (hover: hover) {
        .thumb:hover .thumb-media img,
        .thumb:hover .thumb-media video {
          transform: scale(1.05);
        }
      }
      .thumb.selected .thumb-media {
        box-shadow: 0 0 0 2px var(--gallery-surface), 0 0 0 4px var(--gallery-accent);
      }
      .thumb:focus-visible .thumb-media {
        box-shadow: 0 0 0 2px var(--gallery-surface), 0 0 0 4px var(--gallery-accent);
      }
      .thumb figcaption {
        margin-top: 6px;
        font-size: 12px;
        line-height: 1.3;
        color: var(--gallery-text-secondary);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .thumb.selected figcaption {
        color: var(--gallery-accent);
        font-weight: 600;
      }
      .video-badge {
        position: absolute;
        right: 6px;
        bottom: 6px;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 1px 6px 1px 3px;
        border-radius: 4px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
        font-size: 11px;
        line-height: 18px;
        font-variant-numeric: tabular-nums;
        pointer-events: none;
      }
      .video-badge ha-icon {
        --mdc-icon-size: 14px;
      }
      .new-dot {
        position: absolute;
        top: 6px;
        left: 6px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--gallery-accent);
        box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.3);
      }
      .thumbnail-loading,
      .thumbnail-error,
      .video-placeholder,
      .skeleton-media {
        width: 100%;
        height: 100%;
      }
      .thumbnail-error,
      .video-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        color: var(--gallery-text-secondary);
        font-size: 12px;
      }
      .skeleton-media {
        background: linear-gradient(90deg, var(--gallery-placeholder) 0%, rgba(127, 127, 127, 0.26) 45%, var(--gallery-placeholder) 90%);
        background-size: 220% 100%;
        animation: gallery-shimmer 1.2s ease-in-out infinite;
      }
      .resource-skeleton {
        pointer-events: none;
      }
      .skeleton-caption {
        width: 40%;
        height: 10px;
        margin-top: 8px;
        border-radius: 5px;
        background: var(--gallery-placeholder);
      }
      .menu-empty {
        grid-column: 1 / -1;
        padding: 32px 8px;
        color: var(--gallery-text-secondary);
        text-align: center;
        font-size: 14px;
      }
      .load-more {
        grid-column: 1 / -1;
        padding: 10px;
        border: 0;
        border-radius: 8px;
        background: var(--gallery-placeholder);
        color: var(--gallery-text-secondary);
        font-size: 13px;
        cursor: pointer;
      }
      .load-more:hover {
        color: var(--gallery-accent);
      }

      /* Wide layouts */
      .menu-responsive,
      .menu-right {
        flex-direction: row;
      }
      .menu-left {
        flex-direction: row-reverse;
      }
      .menu-top {
        flex-direction: column-reverse;
      }
      /* Side timeline: the preview takes the width its media needs at full height, and the timeline
         gets the rest (at least --gallery-card-sidebar-width), so the picture is never shrunk to make
         room for thumbnails while space is left over. */
      .menu-responsive .stage,
      .menu-right .stage,
      .menu-left .stage {
        flex: 0 1 auto;
        aspect-ratio: var(--gallery-media-aspect, 16 / 9);
      }
      .menu-responsive .timeline,
      .menu-right .timeline,
      .menu-left .timeline {
        flex: 1 0 var(--gallery-card-sidebar-width, 280px);
        min-width: var(--gallery-card-sidebar-width, 280px);
      }
      .menu-responsive .info-text,
      .menu-right .info-text,
      .menu-left .info-text {
        flex-basis: 100%;
      }
      .menu-responsive .info-actions,
      .menu-right .info-actions,
      .menu-left .info-actions {
        flex: 1 1 100%;
        margin-left: -8px;
      }
      .menu-responsive .info-counter,
      .menu-right .info-counter,
      .menu-left .info-counter {
        order: 1;
        margin-left: auto;
      }
      .menu-responsive .timeline,
      .menu-right .timeline {
        border-left: 1px solid var(--gallery-divider);
      }
      .menu-left .timeline {
        border-right: 1px solid var(--gallery-divider);
      }
      /* Filmstrip layouts (top/bottom): info bar and date chips share one row above the strip. */
      .menu-top .timeline,
      .menu-bottom .timeline {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
      }
      .menu-top .timeline > :not(.info-bar):not(.date-chips),
      .menu-bottom .timeline > :not(.info-bar):not(.date-chips) {
        grid-column: 1 / -1;
      }
      .menu-top .resource-menu,
      .menu-bottom .resource-menu {
        flex: none;
        display: flex;
        gap: 10px;
        padding: 12px;
        overflow-x: auto;
        overflow-y: hidden;
      }
      .menu-top .thumb,
      .menu-bottom .thumb {
        flex: 0 0 var(--gallery-card-strip-item-width, 150px);
        margin-top: 0;
      }
      .menu-top .day-header,
      .menu-bottom .day-header {
        flex: none;
        position: sticky;
        top: auto;
        left: -12px;
        margin: 0;
        padding: 0 10px;
        align-self: stretch;
        justify-content: center;
        align-items: center;
        border-radius: 8px;
        /* Opaque: the tab stays pinned while thumbnails scroll underneath it. */
        background: linear-gradient(var(--gallery-placeholder), var(--gallery-placeholder)), var(--gallery-surface);
        box-shadow: 6px 0 8px -6px rgba(0, 0, 0, 0.3);
      }
      .menu-top .day-label,
      .menu-bottom .day-label {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        white-space: nowrap;
      }
      .menu-top .day-date,
      .menu-bottom .day-date {
        font-size: 11px;
        font-weight: 400;
        color: var(--gallery-text-secondary);
      }
      .menu-top .day-date::before,
      .menu-bottom .day-date::before {
        content: none;
      }
      .menu-top .day-count,
      .menu-bottom .day-count {
        display: none;
      }
      .menu-top .load-more,
      .menu-bottom .load-more {
        flex: none;
        padding: 0 16px;
        white-space: nowrap;
      }
      .menu-top .timeline,
      .menu-bottom .timeline {
        border-top: 1px solid var(--gallery-divider);
      }

      /* Card mode on wide layouts: the preview sets the height and the timeline matches it. */
      ha-card.height-auto .stage {
        flex: 1 1 auto;
        aspect-ratio: var(--gallery-media-aspect, 16 / 9);
        max-height: 80vh;
      }
      ha-card.height-auto.menu-responsive .timeline,
      ha-card.height-auto.menu-right .timeline,
      ha-card.height-auto.menu-left .timeline {
        flex: 0 0 var(--gallery-card-sidebar-width, 280px);
        contain: size;
      }

      /* Narrow cards (phones): preview on top, info bar under it, scrolling timeline below.
         ha-card[class] outranks the per-layout rules above without !important. */
      @container gallery-card (max-width: 599px) {
        ha-card[class] {
          flex-direction: column;
        }
        ha-card[class] .stage {
          flex: none;
          aspect-ratio: auto;
          max-height: none;
        }
        ha-card[class] .resource-viewer {
          flex: none;
          aspect-ratio: var(--gallery-media-aspect, 16 / 9);
          max-height: 50dvh;
        }
        /* One row on phones: the text gives way (ellipsis) instead of pushing the buttons to a second row. */
        ha-card[class] .info-text {
          flex: 1 1 0;
        }
        ha-card[class] .info-bar {
          flex-wrap: nowrap;
          gap: 8px;
          padding: 4px 4px 4px 14px;
        }
        ha-card[class] .icon-button {
          width: 36px;
          height: 36px;
        }
        ha-card[class] .info-actions {
          flex: none;
          margin-left: 0;
        }
        /* The highlighted thumbnail already shows the position; the capture time must never be cut. */
        ha-card[class] .info-counter {
          display: none;
        }
        ha-card[class] .info-caption {
          flex: none;
          font-size: 15px;
          color: var(--gallery-text);
        }
        ha-card[class] .timeline {
          display: flex;
          flex: 1 1 auto;
          width: 100%;
          min-width: 0;
          contain: none;
          border: 0;
        }
        ha-card[class] .resource-menu {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px 6px;
          padding: 10px 10px 16px;
          overflow-x: hidden;
          overflow-y: auto;
        }
        ha-card[class] .resource-menu.grouped {
          padding-top: 0;
        }
        ha-card[class] .thumb {
          flex: initial;
        }
        ha-card[class] .thumb-media {
          border-radius: 6px;
        }
        ha-card[class] .day-header {
          position: sticky;
          top: 0;
          left: auto;
          align-self: auto;
          margin: 0 -10px;
          padding: 12px 10px 4px;
          justify-content: space-between;
          align-items: baseline;
          border-radius: 0;
          background: var(--gallery-surface);
        }
        ha-card[class] .day-label {
          display: inline;
        }
        ha-card[class] .day-date {
          font-size: inherit;
          font-weight: inherit;
          color: inherit;
        }
        ha-card[class] .day-date::before {
          content: " · ";
        }
        ha-card[class] .day-count {
          display: inline;
        }
        ha-card[class] .load-more {
          padding: 10px;
        }
        /* On phones the current item's time matters more than the page title. */
        .info-text.has-caption .info-title {
          display: none;
        }
        .nav-icon-btn {
          opacity: 0.85;
          width: 36px;
          height: 36px;
        }
        .date-chips {
          padding: 10px;
        }
        ha-card.height-auto .timeline {
          flex: none;
        }
        ha-card.menu-hidden[class]:not(.height-auto) .stage,
        ha-card.menu-hidden[class]:not(.height-auto) .resource-viewer {
          flex: 1 1 auto;
          max-height: none;
          aspect-ratio: auto;
        }
        ha-card.height-auto .resource-menu {
          overflow: visible;
        }
      }
      .media-tools { display: contents; }
      .compact-tools { display: none; }
      .partial-error summary { cursor: pointer; padding: 8px; color: var(--gallery-text-secondary); }
      .upload-item-preview[role="alert"] { color: var(--error-color, #ba3227); }
      @container gallery-card (max-width: 419px) {
        .media-tools { display: none; }
        .compact-tools { display: block; }
        .compact-tools summary {
          list-style: none; cursor: pointer; width: 36px; height: 38px;
          display: grid; place-items: center;
        }
        .compact-tools summary::-webkit-details-marker { display: none; }
        .compact-tools[open] > div {
          display: flex; justify-content: flex-end; gap: 8px;
          padding: 5px; border-radius: 12px; background: var(--gallery-surface);
        }
        .info-actions:has(.compact-tools[open]) { flex-wrap: wrap; }
        ha-card[class] .info-bar:has(.compact-tools[open]) { flex-wrap: wrap; }
        .compact-tools[open] { display: flex; align-items: center; }

        ha-card[class] .info-relative {
          display: none;
        }
        ha-card[class] .icon-button {
          width: 34px;
          height: 34px;
        }
      }
      @container gallery-card (max-width: 320px) {
        ha-card[class] .resource-menu {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (hover: none) {
        /* Touch screens have no hover to reveal the arrows. */
        .resource-viewer .nav-icon-btn {
          opacity: 0.85;
        }
      }

      /* Full-screen viewer */
      .viewer {
        inset: 0;
        width: 100%;
        height: 100%;
        max-width: none;
        max-height: none;
        margin: 0;
        padding: 0;
        border: 0;
        overflow: hidden;
        overscroll-behavior: contain;
        background: #000;
        color: #fff;
      }
      .viewer[open] {
        display: flex;
        flex-direction: column;
        animation: gallery-fade-in 0.2s ease;
      }
      .viewer::backdrop {
        background: #000;
      }
      .viewer-top {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: max(6px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) 6px max(8px, env(safe-area-inset-left));
      }
      .viewer-title {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        align-items: baseline;
        gap: 10px;
        white-space: nowrap;
        overflow: hidden;
      }
      .viewer-stage {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;
        touch-action: none;
        user-select: none;
      }
      .zoom-layer {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        transform-origin: center;
        transition: transform 0.2s ease;
      }
      .gesturing .zoom-layer {
        transition: none;
      }
      .viewer-media {
        max-width: 100%;
        max-height: 100%;
        width: auto;
        height: auto;
        object-fit: contain;
        animation: gallery-zoom-in 0.25s ease;
      }
      hui-image.viewer-media {
        width: 100%;
        height: 100%;
      }
      .viewer-strip {
        flex: none;
        display: flex;
        gap: 6px;
        justify-content: safe center;
        padding: 10px max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
        overflow-x: auto;
        scrollbar-width: none;
      }
      .viewer-strip::-webkit-scrollbar {
        display: none;
      }
      .strip-item {
        position: relative;
        flex: none;
        height: 44px;
        aspect-ratio: var(--gallery-media-aspect, 16 / 9);
        padding: 0;
        border: 0;
        border-radius: 6px;
        overflow: hidden;
        background: #222;
        opacity: 0.45;
        cursor: pointer;
        transition: opacity 0.15s ease, transform 0.15s ease;
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
        user-select: none;
      }
      /* Drawn above the media: an inset shadow on the button would be hidden under the image. */
      .strip-item::after {
        content: "";
        position: absolute;
        inset: 0;
        border: 2px solid transparent;
        border-radius: inherit;
        pointer-events: none;
      }
      .strip-item:hover {
        opacity: 0.8;
      }
      .strip-item.selected {
        opacity: 1;
        transform: scale(1.08);
      }
      .strip-item.selected::after {
        border-color: #fff;
      }
      .strip-day {
        flex: none;
        align-self: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 44px;
        padding: 0 2px 0 8px;
        border-left: 1px solid rgba(255, 255, 255, 0.28);
        color: rgba(255, 255, 255, 0.85);
        font-size: 11px;
        line-height: 1.35;
        white-space: nowrap;
      }
      .strip-day:first-child {
        padding-left: 0;
        border-left: 0;
      }
      .strip-day-date {
        color: rgba(255, 255, 255, 0.55);
        font-variant-numeric: tabular-nums;
      }
      .strip-tooltip {
        position: absolute;
        z-index: 3;
        transform: translate(-50%, -100%);
        padding: 4px 10px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.92);
        color: #111;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        pointer-events: none;
      }
      .strip-tooltip[hidden] {
        display: none;
      }
      .strip-item img,
      .strip-item video {
        object-fit: cover;
      }
      .strip-item .thumbnail-error,
      .strip-item .video-placeholder {
        color: rgba(255, 255, 255, 0.6);
        font-size: 0;
      }
      @media (hover: none) {
        .viewer .viewer-nav {
          display: none;
        }
      }

      .empty-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px;
        margin-top: 8px;
      }
      .empty-action.primary {
        border-color: var(--gallery-accent);
        background: var(--gallery-accent);
        color: #fff;
      }
      .icon-button.danger:hover {
        color: var(--error-color, #db4437);
      }

      /* Watchdog alert banner */
      .watchdog-banner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 12px;
        font-size: 13px;
        line-height: 1.4;
        border-bottom: 1px solid var(--gallery-divider);
        background: rgba(255, 152, 0, 0.14);
        color: var(--gallery-text);
        grid-column: 1 / -1;
      }
      .watchdog-banner.error {
        background: rgba(219, 68, 55, 0.14);
      }
      .watchdog-info {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1 1 220px;
      }
      .watchdog-action-error { display: block; margin-top: 4px; }
      .watchdog-banner.warning .watchdog-info ha-icon {
        color: var(--warning-color, #ffa600);
        flex: none;
      }
      .watchdog-banner.error .watchdog-info ha-icon {
        color: var(--error-color, #db4437);
        flex: none;
      }
      .watchdog-text {
        min-width: 0;
        white-space: normal;
        overflow-wrap: anywhere;
      }
      .watchdog-actions {
        margin-inline-start: auto;
        display: flex;
        align-items: center;
        gap: 6px;
        flex: none;
      }
      .watchdog-btn {
        border: 1px solid var(--gallery-divider);
        background: var(--gallery-surface);
        color: var(--gallery-text);
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 12px;
        cursor: pointer;
        white-space: nowrap;
      }
      .watchdog-btn.primary {
        border-color: var(--gallery-accent);
        background: var(--gallery-accent);
        color: #fff;
      }

      /* Upload & Delete confirmation dialogs */
      dialog.upload-dialog,
      dialog.confirm-dialog {
        width: min(560px, calc(100vw - 24px));
        max-height: calc(100dvh - 32px);
        padding: 0;
        border: 1px solid var(--gallery-divider);
        border-radius: 16px;
        background: var(--gallery-surface);
        color: var(--gallery-text);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
        overflow: hidden;
      }
      dialog.confirm-dialog {
        width: min(440px, calc(100vw - 24px));
      }
      dialog.upload-dialog[open],
      dialog.confirm-dialog[open] {
        display: flex;
        flex-direction: column;
      }
      dialog.upload-dialog::backdrop,
      dialog.confirm-dialog::backdrop {
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(2px);
      }
      .dialog-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px;
        border-bottom: 1px solid var(--gallery-divider);
      }
      .dialog-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 16px;
        font-weight: 600;
      }
      .dialog-title.danger ha-icon {
        color: var(--error-color, #db4437);
      }
      .dialog-body {
        flex: 1 1 auto;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .upload-dialog .dialog-header, .upload-dialog .dialog-footer, .upload-dialog .dialog-body > * {
        flex: 0 0 auto;
      }
      .upload-dialog .dialog-body { min-height: 0; overscroll-behavior: contain; }
      .dialog-footer {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 12px 16px;
        border-top: 1px solid var(--gallery-divider);
      }
      .dropzone {
        box-sizing: border-box;
        width: 100%;
        color: var(--gallery-text);
        font: inherit;
        background: var(--gallery-surface);
        border: 2px dashed var(--gallery-divider);
        border-radius: 12px;
        padding: 22px 16px;
        text-align: center;
        cursor: pointer;
        transition: border-color 0.2s, background 0.2s;
      }
      .dropzone:disabled { opacity: 0.65; pointer-events: none; }
      .dropzone:not(:disabled):hover,
      .dropzone.drag-over {
        border-color: var(--gallery-accent);
        background: rgba(var(--gallery-accent-rgb), 0.08);
      }
      .dropzone ha-icon {
        --mdc-icon-size: 36px;
        color: var(--gallery-accent);
      }
      .dropzone-text {
        display: block;
        margin-top: 8px;
        font-size: 14px;
        font-weight: 500;
      }
      .dropzone-hint {
        display: block;
        margin-top: 4px;
        font-size: 12px;
        color: var(--gallery-text-secondary);
      }
      .upload-queue {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .upload-item {
        border: 1px solid var(--gallery-divider);
        border-radius: 10px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .upload-summary, .upload-reconcile {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .upload-summary { justify-content: space-between; font-size: 13px; }
      .upload-summary span { color: var(--gallery-text-secondary); }
      .upload-item-detail { line-height: 1.45; overflow-wrap: anywhere; }
      .upload-item-status { align-self: flex-start; font-size: 12px; font-weight: 600; }
      .upload-item[data-status="done"] .upload-item-status,
      .upload-item[data-status="checked"] .upload-item-status { color: var(--success-color, var(--gallery-accent)); }
      .upload-item[data-status="unknown"] .upload-item-status,
      .upload-item[data-status="failed"] .upload-item-status { color: var(--error-color, #db4437); }
      .upload-item-head {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .upload-item-name {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 13px;
        font-weight: 500;
      }
      .upload-item-size {
        font-size: 12px;
        color: var(--gallery-text-secondary);
        flex: none;
      }
      .icon-button.small {
        width: 28px;
        height: 28px;
      }
      .upload-item-fields {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      @media (max-width: 520px) {
        .upload-item-fields {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .upload-item-fields .field-note {
          grid-column: 1 / -1;
        }
      }
      @media (max-width: 359px) {
        .upload-item-fields { grid-template-columns: minmax(0, 1fr); }
      }
      .field-group {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 12px;
        color: var(--gallery-text-secondary);
      }
      .field-group input {
        min-width: 0;
        min-height: 40px;
        box-sizing: border-box;
        width: 100%;
        padding: 6px 8px;
        border: 1px solid var(--gallery-divider);
        border-radius: 8px;
        background: var(--gallery-surface);
        color: var(--gallery-text);
        font: inherit;
        font-size: 13px;
      }
      .upload-item-preview {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: var(--gallery-text-secondary);
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .upload-path { min-width: 0; }
      .upload-path-name { display: inline-block; max-width: 100%; vertical-align: top; }
      .upload-extension { white-space: nowrap; }
      .upload-item-preview ha-icon {
        --mdc-icon-size: 16px;
        flex: none;
        color: var(--gallery-accent);
      }
      .upload-progress-box {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .upload-progress-label {
        font-size: 13px;
      }
      .upload-progress-track {
        height: 8px;
        border-radius: 999px;
        background: var(--gallery-placeholder);
        overflow: hidden;
      }
      .upload-progress-fill {
        height: 100%;
        background: var(--gallery-accent);
        transition: width 0.15s linear;
      }
      .upload-error {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(219, 68, 55, 0.12);
        color: var(--error-color, #db4437);
        font-size: 13px;
      }
      .upload-error-content {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .confirm-warning {
        margin: 0;
        font-size: 14px;
      }
      .confirm-meta {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 10px 12px;
        border-radius: 10px;
        background: var(--gallery-placeholder);
        font-size: 13px;
        word-break: break-all;
      }
      .confirm-meta code {
        font-family: monospace;
      }
      .btn-primary,
      .btn-secondary,
      .btn-danger {
        border-radius: 999px;
        padding: 8px 16px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        border: 1px solid transparent;
      }
      .btn-secondary {
        border-color: var(--gallery-divider);
        background: transparent;
        color: var(--gallery-text);
      }
      .btn-secondary.small {
        padding: 4px 10px;
        font-size: 12px;
        align-self: flex-start;
      }
      .btn-primary {
        background: var(--gallery-accent);
        color: #fff;
      }
      .btn-danger {
        background: var(--error-color, #db4437);
        color: #fff;
      }
      .btn-primary:disabled,
      .btn-secondary:disabled,
      .btn-danger:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      @keyframes gallery-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes gallery-zoom-in {
        from { transform: scale(0.96); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
      @keyframes gallery-spin {
        to { transform: rotate(360deg); }
      }
      @keyframes gallery-shimmer {
        0% { background-position: 100% 0; }
        100% { background-position: -100% 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          scroll-behavior: auto !important;
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
    `;
  }
}

// Guard against the resource being loaded twice (e.g. listed under two URLs), which would otherwise throw.
if (!customElements.get("gallery-card")) {
  customElements.define("gallery-card", GalleryCard);

  console.groupCollapsed(`%cGALLERY-CARD ${GalleryCardVersion} IS INSTALLED`, "color: green; font-weight: bold");
  console.log("Readme:", "https://github.com/fange173/gallery-card-2026");
  console.groupEnd();

  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "gallery-card",
    name: "Gallery Card 2026",
    preview: false, // Optional - defaults to false
    description: "Gallery Card 2026 displays images and videos from media sources, file-list sensors, and camera entities.", // Optional
    documentationURL: "https://github.com/fange173/gallery-card-2026"
  });
}
