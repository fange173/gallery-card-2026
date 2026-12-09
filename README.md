# Gallery Card 2026

[English](README.md) | [中文](README.zh-CN.md)

Home Assistant Lovelace custom card for browsing images and videos from media sources, file-list sensors, and camera entities.

This project is a fork adapted for a more gallery-like layout, date filtering, lazy thumbnails, loading states, and mobile-friendly navigation.

## Preview

![Gallery Card 2026 preview](docs/preview.png)

## Current Features

- Designed as a full dashboard page first (it fills the viewport below the header), and also works as a regular card with `height: auto`.
- The preview is sized to the media: on wide screens it takes the width the video or image needs at full height, and the timeline gets the rest (more columns on wide screens). Thumbnails use the same ratio, so 4:3 recordings are never cropped or squeezed.
- An info bar at the top of the timeline (never on top of the picture) shows the title, capture time, relative time ("3 分钟前"), position, and download, full-screen, and reload actions (plus a slideshow pause button when `slideshow_timer` is set).
- Timeline of thumbnails grouped by day with sticky day headers ("今天 · 10月21日") and per-day counts; dated items are labeled by time.
- Quick date chips (全部 / 今天 / 昨天 / pick a date) instead of a bare date input.
- Full-screen viewer for images, videos, and cameras with a thumbnail filmstrip (hover or long-press an item to see its date and time), swipe to navigate, swipe down to close, pinch, wheel, or double-tap zoom, and drag to pan.
- Thumbnail list on the right, left, top, bottom, hidden, or responsive layout. On phones the preview stays pinned at the top while the timeline scrolls below it.
- Supports images, videos, Home Assistant camera entities, `media-source://` paths, and file-list sensor attributes.
- Lazy thumbnail loading with media URLs resolved only when thumbnails enter view, and more items loaded automatically while scrolling.
- Video duration badges and a dot on items from the last hour.
- Touch swipe and keyboard arrow navigation; follows the Home Assistant theme in light and dark mode.

## Installation

Build output is `gallery-card.js` in the project root. Put that file where Home Assistant can serve it, for example:

```text
/config/www/community/gallery-card/gallery-card.js
```

Then add the Lovelace resource:

```yaml
url: /local/community/gallery-card/gallery-card.js
type: module
```

Use the card as:

```yaml
type: custom:gallery-card
title: Door Lock
entities:
  - path: media-source://media_source/local
    recursive: true
menu_alignment: right
items_per_page: 12
maximum_files: 100
enable_date_search: true
folder_format: YYYYMMDD
search_date_folder_format: YYYYMMDD
date_search_adjacent_days: 1
file_name_format: YYYYMMDDHHmmss
caption_format: MM/DD HH:mm
show_reload: true
```

## Local Development

Install dependencies:

```bash
npm ci --cache /tmp/gallery-card-2026-npm-cache
```

Build and test the generated module:

```bash
npm run build
npm test
```

Watch source changes:

```bash
npm run watch
```

During development, copy the generated root-level `gallery-card.js` to the Home Assistant resource path and hard-refresh the dashboard.

## Configuration

### Required Source

Use either `entity` or `entities`.

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `entity` | string | none | Single source. Converted internally to `entities`. |
| `entities` | list | none | List of entity ids or media-source objects. |

Entity entries can be strings:

```yaml
entities:
  - sensor.front_door_files
```

Or media-source objects:

```yaml
entities:
  - path: media-source://media_source/local/camera
    recursive: true
    include_images: true
    include_video: true
```

Supported object fields:

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `path` | string | required | Media source path. |
| `recursive` | boolean | `false` | Browse child directories. |
| `include_images` | boolean | `true` | Include image media classes. |
| `include_video` | boolean | `true` | Include video media classes. |
| `folder_format` | string | card value | Override card-level folder format. |
| `file_name_format` | string | card value | Override card-level filename date format. |
| `file_name_date_begins` | number/string | card value | Start position for parsing date from filename. |
| `caption_format` | string | card value | Override card-level caption format. |

### Layout

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `title` | string | none | Title shown in the info bar. On phones the current item's time takes its place. |
| `aspect_ratio` | string/number | `auto` | Preview and thumbnail ratio. `auto` uses the first loaded media (at least 1:1, so portrait items are pillarboxed) and remembers it in the browser, so later visits open at the right size; only the very first visit adjusts once after loading. Set `"4:3"`, `"16:9"`, or a number to fix it. |
| `height` | string/number | `viewport` | `viewport` fills the screen below the dashboard header (best in a panel view). `auto` sizes to content for use as a regular card. Any CSS length (`600`, `"80vh"`) sets a fixed height. |
| `menu_alignment` | string | `responsive` | `responsive`, `right`, `left`, `bottom`, `top`, or `hidden`. `top` and `bottom` show a horizontal filmstrip. On narrow cards a visible timeline is stacked below the preview; `hidden` omits it entirely. |
| `items_per_page` | number | `10` | Thumbnails loaded per page; more load automatically while scrolling. |
| `show_reload` | boolean | `false` | Show a manual media reload button in the info bar. |

The sizes can also be tuned with CSS variables, for example via card-mod:

| Variable | Default | Description |
|----------|---------|-------------|
| `--gallery-card-height` | `calc(100dvh - var(--header-height))` | Card height when `height` is `viewport`. |
| `--gallery-card-sidebar-width` | `280px` | Minimum timeline width for `responsive`, `left`, and `right`; the timeline also takes any width the preview doesn't need. |
| `--gallery-card-strip-item-width` | `150px` | Thumbnail width in the `top` and `bottom` filmstrips. |

### Limits And Sorting

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `maximum_files` | number | unlimited | `0` means unlimited. |
| `maximum_files_per_entity` | boolean | `true` | Apply `maximum_files` per entity instead of globally. |
| `reverse_sort` | boolean | `true` | Reverse filename/media-title order after sorting. |
| `random_sort` | boolean | `false` | Shuffle resources after loading. |
| `parsed_date_sort` | boolean | `false` | Sort by parsed date from `file_name_format`. |

### Date And Caption Parsing

Old strftime-like tokens such as `%Y`, `%m`, `%d`, `%H`, `%M`, `%S` are converted to Day.js-style tokens internally.

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `enable_date_search` | boolean | `false` | Show the date chips (全部 / 今天 / 昨天 / pick a date) and filter by the selected day. |
| `search_date_folder_format` | string | `DD_MM_YYYY` | Folder name format used when recursively filtering date folders. |
| `date_search_adjacent_days` | number | `1` | Also inspect up to this many folder dates before and after the selected date, then filter exactly by the filename date. Requires `file_name_format`; range: `0`-`7`. |
| `folder_format` | string | none | Enables targeted recent-folder searching when used with `maximum_files` and reverse sort. |
| `file_name_format` | string | none | Date format used to parse filenames. |
| `file_name_date_begins` | number/string | none | 1-based filename position where date parsing starts. |
| `caption_format` | string | filename | Day.js format for captions. Use `AGO` for relative time. Use a single space to hide filename captions. |

### Video And Slideshow

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `video_loop` | boolean | `false` | Loop the main video preview. |
| `video_autoplay` | boolean | `false` | Autoplay the main video preview. |
| `video_muted` | boolean | `false` | Mute videos after metadata loads. |
| `video_preload` | boolean | `true` | Preload video metadata in thumbnails. |
| `preview_video_at` | number | `0.1` | Timestamp used for video thumbnail preview metadata. |
| `show_duration` | boolean | `true` | Show the video length on video thumbnails once their metadata has loaded. |
| `slideshow_timer` | number/string | none | Seconds between slides. When set, the slideshow starts automatically and the info bar shows a button to pause or resume it. |
| `slideshow_video_end` | boolean | `false` | Advance slideshow when a video ends. |

### Performance

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `browse_cache_seconds` | number | `20` | Cache media directory browse results briefly. Set to `0` to disable. |
| `media_cache_size` | number | `500` | Maximum number of resolved temporary media URLs kept in the LRU cache. |
| `resolve_concurrency` | number | `4` | Concurrent URL resolutions per visible batch. Values above `8` are capped. |

### In-Page Upload & Delete (`upload`)

Admin-only controls to upload missed recordings directly from the card or delete local `media-source` items with a confirmation dialog:

```yaml
upload:
  enabled: true
  allow_delete: true
  target_path: media-source://media_source/local
  folder_format: YYYYMMDD
  file_name_format: YYYYMMDDHHmmss
  mkdir_service: shell_command.gallery_card_mkdir
  accept: "video/*,image/*"
```

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `upload.enabled` | boolean | `false` | Show upload entry points (visible only to HA admin users). |
| `upload.allow_delete` | boolean | `true` | Allow admins to delete local `media-source` files with a confirmation dialog. |
| `upload.target_path` | string | First local media-source path | Root upload directory. Defaults to the first `media-source://media_source/local` path in `entities`. |
| `upload.folder_format` | string | Inherited `folder_format` | Subfolder date format; leave empty to upload directly to `target_path`. |
| `upload.file_name_format` | string | `YYYYMMDDHHmmss` | Timestamp format used to rename uploaded files (defaults to card `file_name_format`). |
| `upload.mkdir_service` | string | - | Service called with `{ folder }` when a target date folder does not exist (e.g. `shell_command.gallery_card_mkdir`). |
| `upload.accept` | string | `video/*,image/*` | Accepted MIME types for the file picker. |

If a delete reply is lost, **Check target directory** only reads the parent directory. Reopening the dialog on the same card does not resend the deletion. If a same-name file remains, verify its identity before opening a new confirmation; the card cannot tell whether another writer replaced it. A missing entry is reported as a directory observation, not a server-confirmed deletion. After removal, limited galleries refill from the source.

The dialog stays open as a result list. Each original file has its own status and target. A valid HA media ID identifies the saved path. A supported empty success response or an explicit success acknowledgement without a filename labels the requested path only. A proxy page, unrecognized response, or HTTP 202 stays unconfirmed even if the HTTP request succeeded. Retry sends only outstanding files. Root fallback applies only to the remaining items selected at that time, not to future additions. While a batch is running, adding or editing files is disabled.

If the server may have received a file but the receipt is missing, check the indicated path. Mark it found to skip it, or explicitly queue it again if it is missing. Closing discards the local list, not uploaded files. Same-name files use a suffix without changing the recording timestamp. The directory check prevents known collisions; it is not an atomic reservation against another device or a recorder writing the same name. Use a dedicated directory when independent writers share a destination.

> **Reverse proxy note**: If large video uploads fail with `HTTP 413` behind Nginx/Caddy, check both your HA version’s upload limit and the proxy limit (Nginx `client_max_body_size`; Caddy `request_body max_size`).

### Missed-Recording & Error Watchdog (`watchdog`)

Pairs with the HA backend package to monitor recording gaps and automation errors 24/7, surfacing an inline alert banner when attention is needed:

```yaml
watchdog:
  enabled: true
  timeout_hours: 24
  stale_entity: binary_sensor.door_lock_recording_stale
  mount_error_entity: binary_sensor.door_lock_recording_mount_error
  error_entity: input_text.door_lock_last_error
  toggle_entity: input_boolean.door_lock_watchdog_enabled
```

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `watchdog.enabled` | boolean | `false` | Enable the watchdog status banner. |
| `watchdog.timeout_hours` | number | `24` | Frontend fallback threshold (hours) based on dated videos, not photos. The configured backend sensor takes precedence when it reports on/off. |
| `watchdog.stale_entity` | string | - | Optional backend `binary_sensor` indicating stale recordings. |
| `watchdog.mount_error_entity` | string | - | Optional mount-error sensor. An `on` transition shows the access warning immediately. |
| `watchdog.error_entity` | string | - | Optional `input_text` entity holding the latest automation error summary. |
| `watchdog.toggle_entity` | string | - | Optional `input_boolean` master switch entity (hides banner when `off`). |

### Home Assistant Backend Package

See [`docs/ha-watchdog-package.yaml`](docs/ha-watchdog-package.yaml) for a ready-to-use HA Package providing 24/7 stale-recording checks (with 12h cooldown, quiet hours, and recovery notifications), real-time `system_log_event` error alerts via Bark & HA `notify.*`, and a path-validated `shell_command.gallery_card_mkdir` service.

## Notes

- `media-source://` items need `resolve_media` URLs. The card resolves the main preview first, then resolves thumbnails only when they enter the scroll viewport or are selected.
- If a child directory is unavailable, the card still shows recordings from readable folders and names the skipped directories. Refresh after the media source recovers.
- For descending date-folder sources, the latest dated candidates compete with root-level fallback files before the display limit is applied. At the dated-folder cutoff, it also checks the preceding `date_search_adjacent_days` days (default: 1), so an after-midnight file in yesterday’s folder still competes. Non-date branches are checked by filename, not directory traversal order. If folder dates may be wrong by more than the configured window, set `parsed_date_sort: true` with an appropriate `file_name_format` for a full comparison. Parsed-date and random ordering collect candidates before applying per-source or total limits; on a large library these modes may browse more metadata.
- If a recorder stores after-midnight files in the previous day's folder, the default adjacent-folder search still assigns them to the date parsed from their filenames.
- The manual reload action clears both directory and temporary URL caches.
- Temporary media URLs are cached for less than the Home Assistant resolve expiration window.
- File-list sensors expose `fileList` or `file_list`. Changes update the gallery and retain the current selection if it is still listed. Global filename limits compare candidates from every source.
- Date controls remain available with a hidden timeline. A failed preview or source listing offers a retry even if the manual reload button is disabled.
- Media-source items whose titles have no file extension are classified as image or video from the browse metadata.
- A thumbnail whose temporary URL has expired is re-resolved once before it is shown as failed.
- The root `gallery-card.js` file is generated from `src/gallery-card.js`.

## Credits

Forked from [lukelalo/gallery-card](https://github.com/lukelalo/gallery-card), which is forked from [TarheelGrad1998/gallery-card](https://github.com/TarheelGrad1998/gallery-card). This repository keeps the original MIT license and adapts the card for this project's Home Assistant usage.
