# Gallery Card 2026

[English](README.md) | [中文](README.zh-CN.md)

用于 Home Assistant Lovelace 的自定义卡片，可浏览来自媒体源、文件列表传感器和相机实体的图片与视频。

本项目基于已有 Gallery Card fork 后适配，当前重点是画廊式布局、日期筛选、缩略图懒加载、加载状态和移动端导航体验。

## 预览

![Gallery Card 2026 预览图](docs/preview.png)

## 当前功能

- 以整页显示为主（默认填满仪表盘标题栏以下的屏幕），也可以通过 `height: auto` 作为普通卡片使用。
- 预览区按媒体比例自适应：宽屏下预览区取媒体在满高时所需的宽度，剩余空间给时间轴（屏幕越宽列数越多）；缩略图也使用同样比例，4:3 录像不会被裁切或压缩。
- 信息栏位于时间轴顶部（不会盖住画面），显示标题、拍摄时间、相对时间（如“3 分钟前”）、位置计数，以及下载、全屏和刷新按钮（配置了 `slideshow_timer` 时还有幻灯片暂停按钮）。
- 缩略图按天分组成时间轴，日期标题吸顶（如“今天 · 10月21日”）并显示当天数量；有日期的条目只显示时间。
- 用“全部 / 今天 / 昨天 / 选择日期”快捷按钮代替原生日期框。
- 全屏查看器支持图片、视频和摄像头，带底部缩略图条（鼠标悬停或长按可查看该条目的日期时间）；左右滑动切换、下滑关闭，支持双指、滚轮或双击缩放，放大后可拖动。
- 缩略图列表可显示在右侧、左侧、顶部、底部，也可隐藏或使用响应式布局；手机上预览区固定在顶部，下方时间轴单独滚动。
- 支持图片、视频、Home Assistant 相机实体、`media-source://` 路径和文件列表传感器属性。
- 缩略图懒加载，进入视野时才解析媒体 URL；滚动到底部时自动加载更多。
- 视频缩略图显示时长，一小时内的新记录带小圆点标记。
- 支持触摸滑动和键盘方向键切换，浅色和深色主题下都跟随 Home Assistant 主题。

## 安装

构建产物是项目根目录下的 `gallery-card.js`。将该文件放到 Home Assistant 可访问的位置，例如：

```text
/config/www/community/gallery-card/gallery-card.js
```

然后添加 Lovelace 资源：

```yaml
url: /local/community/gallery-card/gallery-card.js
type: module
```

卡片配置示例：

```yaml
type: custom:gallery-card
title: 门锁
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

## 本地开发

安装依赖：

```bash
npm ci --cache /tmp/gallery-card-2026-npm-cache
```

构建并测试实际发布包：

```bash
npm run build
npm test
```

监听源码变化：

```bash
npm run watch
```

开发时，将根目录生成的 `gallery-card.js` 复制到 Home Assistant 资源路径，然后强制刷新仪表盘页面。

## 配置

### 必填来源

使用 `entity` 或 `entities` 二选一。

| 名称 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `entity` | string | 无 | 单个来源，内部会转换成 `entities`。 |
| `entities` | list | 无 | 实体 ID 或媒体源对象列表。 |

来源可以是字符串：

```yaml
entities:
  - sensor.front_door_files
```

也可以是媒体源对象：

```yaml
entities:
  - path: media-source://media_source/local/camera
    recursive: true
    include_images: true
    include_video: true
```

媒体源对象支持字段：

| 名称 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `path` | string | 必填 | 媒体源路径。 |
| `recursive` | boolean | `false` | 是否浏览子目录。 |
| `include_images` | boolean | `true` | 是否包含图片媒体类型。 |
| `include_video` | boolean | `true` | 是否包含视频媒体类型。 |
| `folder_format` | string | 卡片配置值 | 覆盖卡片级文件夹格式。 |
| `file_name_format` | string | 卡片配置值 | 覆盖卡片级文件名日期格式。 |
| `file_name_date_begins` | number/string | 卡片配置值 | 从文件名第几个字符开始解析日期，按 1 开始计数。 |
| `caption_format` | string | 卡片配置值 | 覆盖卡片级标题格式。 |

### 布局

| 名称 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `title` | string | 无 | 显示在信息栏中的标题。手机上会让位给当前条目的时间。 |
| `aspect_ratio` | string/number | `auto` | 预览区和缩略图的比例。`auto` 使用第一个加载的媒体的比例（最窄为 1:1，竖屏内容两侧留黑边），并记在浏览器里，之后打开直接按该比例显示，只有首次打开会在加载后调整一次；设为 `"4:3"`、`"16:9"` 或数字可固定比例。 |
| `height` | string/number | `viewport` | `viewport` 填满仪表盘标题栏以下的屏幕（适合面板视图）；`auto` 按内容高度显示，适合作为普通卡片；也可以填写任意 CSS 长度（如 `600`、`"80vh"`）固定高度。 |
| `menu_alignment` | string | `responsive` | 可选 `responsive`、`right`、`left`、`bottom`、`top`、`hidden`。`top`、`bottom` 为横向缩略图条。窄卡片的时间轴默认堆叠在预览下方；设置为 `hidden` 时不占位。 |
| `items_per_page` | number | `10` | 每页加载的缩略图数量，滚动到底部时自动加载下一页。 |
| `show_reload` | boolean | `false` | 在信息栏中显示手动刷新按钮。 |

也可以通过 CSS 变量（例如 card-mod）调整尺寸：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `--gallery-card-height` | `calc(100dvh - var(--header-height))` | `height` 为 `viewport` 时的卡片高度。 |
| `--gallery-card-sidebar-width` | `280px` | `responsive`、`left`、`right` 布局的时间轴最小宽度；预览区用不到的宽度也会分给时间轴。 |
| `--gallery-card-strip-item-width` | `150px` | `top`、`bottom` 横向缩略图条中每个缩略图的宽度。 |

### 数量限制与排序

| 名称 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `maximum_files` | number | 不限制 | `0` 表示不限制。 |
| `maximum_files_per_entity` | boolean | `true` | 是否按每个来源分别应用 `maximum_files`，否则按总数限制。 |
| `reverse_sort` | boolean | `true` | 按文件名或媒体标题排序后反转顺序。 |
| `random_sort` | boolean | `false` | 加载后随机打乱资源。 |
| `parsed_date_sort` | boolean | `false` | 按 `file_name_format` 解析出的日期排序。 |

### 日期与标题解析

旧的 strftime 风格 token，例如 `%Y`、`%m`、`%d`、`%H`、`%M`、`%S`，会在内部转换为 Day.js 风格 token。

| 名称 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `enable_date_search` | boolean | `false` | 显示日期快捷按钮（全部 / 今天 / 昨天 / 选择日期），并按所选日期筛选。 |
| `search_date_folder_format` | string | `DD_MM_YYYY` | 递归筛选日期文件夹时使用的文件夹名称格式。 |
| `date_search_adjacent_days` | number | `1` | 同时检查所选日期前后最多几天的目录，再按文件名日期精确筛选。需配置 `file_name_format`，范围为 `0`-`7`。 |
| `folder_format` | string | 无 | 与 `maximum_files` 和倒序排序配合时，可启用最近文件夹定向搜索。 |
| `file_name_format` | string | 无 | 用于从文件名解析日期的格式。 |
| `file_name_date_begins` | number/string | 无 | 从文件名第几个字符开始解析日期，按 1 开始计数。 |
| `caption_format` | string | 文件名 | 标题显示格式。使用 `AGO` 显示相对时间；使用单个空格隐藏文件名标题。 |

### 视频与幻灯片

| 名称 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `video_loop` | boolean | `false` | 主预览视频是否循环播放。 |
| `video_autoplay` | boolean | `false` | 主预览视频是否自动播放。 |
| `video_muted` | boolean | `false` | 视频元数据加载后是否静音。 |
| `video_preload` | boolean | `true` | 缩略图中是否预加载视频 metadata。 |
| `preview_video_at` | number | `0.1` | 视频缩略图 metadata 使用的时间点。 |
| `show_duration` | boolean | `true` | 视频元数据加载后，在视频缩略图上显示时长。 |
| `slideshow_timer` | number/string | 无 | 幻灯片切换间隔（秒）。设置后会自动开始播放，信息栏会显示暂停/继续按钮。 |
| `slideshow_video_end` | boolean | `false` | 视频播放结束后是否自动切换到下一项。 |

### 性能

| 名称 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `browse_cache_seconds` | number | `20` | 短时间缓存媒体目录浏览结果；设为 `0` 可关闭。 |
| `media_cache_size` | number | `500` | LRU 缓存中最多保留的临时媒体 URL 数量。 |
| `resolve_concurrency` | number | `4` | 每批可见媒体 URL 的并发解析数，超过 `8` 会自动限制。 |

### 页面内补传与删除 (`upload`)

仅管理员账号可见，支持在画廊页面内直接补传漏录视频/图片，或删除本地 `media-source` 条目（含二次确认弹窗）：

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

| 名称 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `upload.enabled` | boolean | `false` | 是否启用页面内补传入口（仅 HA 管理员可见）。 |
| `upload.allow_delete` | boolean | `true` | 是否允许管理员删除本地 `media-source` 媒体文件（带不可恢复二次确认弹窗）。 |
| `upload.target_path` | string | 首个本地媒体源路径 | 上传目标根路径，默认取 `entities` 中第一个 `media-source://media_source/local` 路径。 |
| `upload.folder_format` | string | 继承 `folder_format` | 按日期创建/归档的子目录格式；留空则直接传至 `target_path` 根目录。 |
| `upload.file_name_format` | string | `YYYYMMDDHHmmss` | 自动重命名的时间格式（默认继承卡片的 `file_name_format`）。 |
| `upload.mkdir_service` | string | - | 当目标日期子目录不存在时调用的服务（如 `shell_command.gallery_card_mkdir`），接收参数 `folder`。 |
| `upload.accept` | string | `video/*,image/*` | 文件选择器允许的 MIME 类型。 |

删除回执丢失时，「核对目标目录」只读取父目录，不会再次删除。关闭后在同一卡片上重开同一路径，仍须先核对。目录里若还有同名文件，卡片无法判断是否被其他写入端替换，请人工核对后再重新选择确认。目录中不再列出该文件，不等同于收到删除成功回执。移除后会重新读取媒体，补回限量列表的下一项。

上传后弹窗会保留结果清单，逐项列出原名、状态和目标。HA返回有效媒体ID时显示实际保存路径；兼容的空成功回执、明确成功但未回传文件名的回执，只标为提交目标。代理网页、不认识的响应或HTTP 202即使是2xx也须人工核对。重试只发送未完成项。「剩余文件改传根目录」仅影响当时的剩余项，后来追加的文件仍按日期归档。上传期间不能追加或编辑。

断网、中止或代理返回网页时，可能出现「已发送、未收到回执」。先核对所列目标：已找到就标为已核对，未保存才重新排队。关闭清单不会删除已经上传的文件，但不会保留本次队列。同名时增加后缀，不改变拍摄时间。目录检查可避开已知重名，但不能锁住其他设备或录像程序的同时写入；多个写入端可能同名时，请使用独立补传目录。

> **反向代理大文件上传提示**：如果通过 Nginx / Caddy 等反向代理访问 Home Assistant 且上传大视频时遇到 `HTTP 413`，请分别核对当前HA版本的上传上限与代理配置（Nginx用 `client_max_body_size`，Caddy用 `request_body max_size`）。

### 漏录与异常监控 (`watchdog`)

配合后端 HA Package 24/7 检测漏录超时与自动化报错，并在异常时在卡片顶部展示告警横幅：

```yaml
watchdog:
  enabled: true
  timeout_hours: 24
  stale_entity: binary_sensor.door_lock_recording_stale
  mount_error_entity: binary_sensor.door_lock_recording_mount_error
  error_entity: input_text.door_lock_last_error
  toggle_entity: input_boolean.door_lock_watchdog_enabled
```

| 名称 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `watchdog.enabled` | boolean | `false` | 是否启用监控状态横幅。 |
| `watchdog.timeout_hours` | number | `24` | 前端兜底阈值（小时），按可解析日期的视频判断，不把图片当作新录像。配置的后端传感器返回on/off时，以后端为准。 |
| `watchdog.stale_entity` | string | - | 可选，关联后端漏录超时 `binary_sensor` 实体。 |
| `watchdog.mount_error_entity` | string | - | 可选，关联后端目录挂载异常 `binary_sensor` 实体。 |
| `watchdog.error_entity` | string | - | 可选，关联后端自动化报错摘要 `input_text` 实体。 |
| `watchdog.toggle_entity` | string | - | 可选，关联后端监控总开关 `input_boolean` 实体（关闭时自动隐藏告警）。 |

### 配套 Home Assistant 后端配置（24/7 推送 + 自动建目录）

仓库内提供了开箱即用的 [`docs/ha-watchdog-package.yaml`](docs/ha-watchdog-package.yaml) 与可视化配置页 [`docs/ha-watchdog-dashboard.yaml`](docs/ha-watchdog-dashboard.yaml)：

1. 在 Home Assistant `configuration.yaml` 的 `homeassistant:` 下启用 `packages: !include_dir_named packages`（如已有 `system_log:` 配置，请将 `fire_event: true` 合并到主配置）。
2. 将 `docs/ha-watchdog-package.yaml` 复制到 `/config/packages/door_lock_watchdog.yaml`，按文件内 `【按需修改】` 注释修改录像根目录路径（如 `/media` 或 `/media/doorbell`）后重启 HA。
3. 在仪表板导入 `docs/ha-watchdog-dashboard.yaml`，点击「填充默认参数」，即可在界面中自由勾选提醒事项（实时报错、漏录超时、目录挂载异常、恢复通知）及推送渠道（HA 站内通知、Bark、PushPlus、自定义 Webhook）并一键发送测试通知。
4. 同时提供安全的 `shell_command.gallery_card_mkdir` 目录创建服务。

## 说明

- `media-source://` 条目需要解析 `resolve_media` URL。卡片会优先解析主预览，之后仅在缩略图进入滚动视口或被选中时继续解析。
- 某个子目录不可读时，仍显示其他目录中的录像，并单独提示跳过的目录；媒体源恢复后刷新即可。
- 日期目录倒序时，先收集最新日期目录的候选，再与根目录补传文件一起截取上限。名额填满后仍检查边界前 `date_search_adjacent_days` 天的目录（默认1天），以免漏掉归在昨天目录的零点后录像。普通分组按文件名而不是遍历顺序比较；目录日期可能错位超过这个窗口时，配置 `file_name_format` 并启用 `parsed_date_sort: true` 进行全量比较。按解析日期或随机排序时先收集候选，再应用单来源或总数上限；大库在这些模式下可能需要多浏览一些目录。
- 如果采集程序把零点后的文件保存在前一天目录中，默认的相邻目录搜索仍会按文件名解析出的实际日期归类。
- 手动刷新会同时清除目录缓存和临时媒体 URL 缓存。
- 临时媒体 URL 的缓存时间短于 Home Assistant resolve 过期窗口。
- 文件列表传感器通过 `fileList` 或 `file_list` 提供文件；列表改变时会自动更新，当前选中项仍存在时保持不变。全局文件名限量会先比较不同来源的候选。
- 隐藏时间线时仍可按日期筛选；即使不显示常规刷新按钮，预览或媒体列表读取失败时也有重试入口。
- 如果媒体源条目的标题不含扩展名，会根据浏览元数据判断是图片还是视频。
- 缩略图的临时 URL 过期时，会先重新解析一次，仍失败才显示加载失败。
- 根目录的 `gallery-card.js` 由 `src/gallery-card.js` 构建生成。

## Credits

本项目 fork 自 [lukelalo/gallery-card](https://github.com/lukelalo/gallery-card)，其上游 fork 自 [TarheelGrad1998/gallery-card](https://github.com/TarheelGrad1998/gallery-card)。当前仓库保留原 MIT License，并基于本项目的 Home Assistant 使用场景做适配。
