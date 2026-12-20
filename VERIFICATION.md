# 0.5.28 工作台与宿主兼容性

2026-12-20，使用临时学习空间和独立的 DSH 配置验证。导师消息保留在草稿中，未发送真实模型请求。测试用例覆盖中英文课程、未保存编辑、历史轮次、导入与恢复。

| 范围 | 验收内容 |
| --- | --- |
| 构建与单元测试 | Node.js 24 下类型检查和构建通过，294 项单元测试通过。内置 Steps2Great-skill 1.3.2。 |
| 浏览器和轮次 | 48 项浏览器检查，9 项当前轮次与草稿恢复检查。 |
| 布局与图解 | 320 至 1420 像素的 6 种宽度，共 66 个页面状态。另测思维模型、本地图片及两种渲染方式下的 23 个图解。 |
| DSH 0.3.0 | rc.1、rc.2、rc.3、rc.4 分别使用对应版本的官方宿主与网页包。每版 45 项，另在 rc.4 检查 27 项会话与草稿行为。 |

0.2.1 和 0.2.2 的兼容声明沿用此前记录。本轮宿主检查集中在 0.3.0 的四个候选版本。可以通过 `STG_NATIVE_RUNTIME_ANCHOR` 指向待测版本的依赖目录中的 `package.json`，通过 `STG_NATIVE_PACKAGE_DIR` 指定已解包的插件，设置 `STG_ELECTRON_PATH` 后运行 `npm run test:native`。

The 0.3.0 matrix used four isolated official hosts with temporary courses. Checks cover starting a lesson, switching rounds, saving answers and returning from DSH chat with an unsent draft. Model replies and real learner data are outside this test.

# 0.5.26 中英文工作台候选版验收

2026-12-15，以公开版 0.5.25 为基础的双语候选包通过 281 项单元测试、41 项隔离浏览器检查、43 项 DSH 0.3.0-rc.2 隔离宿主检查及 6 项英文宿主专项检查。切换语言时，原编辑器、待保存正文和作答草稿均保留。英文启动、导师输入框、课程阅读、英文作答落盘和会话管理使用独立测试资料验证。未发送真实模型请求，未操作真实学习数据。

The English DSH profile opened the workbench in English. Tests covered a live language change with unsaved edits, a tutor draft ready for review, and an English answer saved to a temporary Markdown file. The tutor draft stayed unsent.

# 0.5.25 验收

2026-12-15 的发布候选通过 274 项单元测试、41 项隔离浏览器检查和 40 项 DSH 0.3.0-rc.2 隔离宿主检查。日间和夜间均断言主操作为 #D97757 底色、白字、600 字重。新建学习空间、切换课程和窗口尺寸、保存与草稿、导师面板均使用隔离目录验证，未向真实模型发送对话。内置学习框架的 231 个文件通过清单指纹核验。

# 0.5.24 验收

273 项单元测试通过，隔离浏览器验收通过 40 项检查，DSH `0.2.2-rc.4` 隔离宿主通过 40 项原生检查，并完成 DSH `0.2.2-rc.5` 桌面实装验收。本次新增覆盖本地安全 `.svg` 图片校验与 HTTP 响应头（`image/svg+xml; charset=utf-8` + `Content-Security-Policy: default-src 'none'; sandbox` + 恶意 SVG 拦截）以及快速模型宽容 `<!--stg-visual-->` 图解解析与渲染。测试均使用临时学习空间、独立 profile 与示例课程，不发送真实模型消息。

兼容声明覆盖 DSH `0.2.1-rc.1–rc.5` 与 `0.2.2-rc.1–rc.5`。公开包与本地安装验收包为同一份构建产物。

# 0.5.23 验收

265 项单元测试通过，隔离浏览器验收通过 40 项检查，DSH 0.2.2-rc.5 隔离宿主通过 40 项原生检查，覆盖页内评估草稿、阅读位置与轮次起点定位、作答回填与追加、空工作台引导、声明式交互图解与内置 Skill 实际注册路径。测试均使用临时学习空间、独立 profile 与示例课程，不发送真实模型消息。

兼容声明覆盖 DSH `0.2.1-rc.1–rc.5` 与 `0.2.2-rc.1–rc.5`。公开包的运行文件与本地验收包一致。

# 0.5.19 验收

241 项单元测试通过。DSH 0.2.2-rc.3 隔离宿主通过 40 项检查，覆盖导师草稿与原会话往返、旧课件兼容及内置 Skill 的实际注册路径。宿主检查使用示例课程和独立 profile。

内置 Steps2Great Skill 1.3.0 的 333 个文件按上游 Git blob 校验。公开包的运行文件与隔离验收包一致。

# 0.5.17 验收

239 项单元测试通过。DSH 0.2.2-rc.1 的隔离宿主通过 37 项学习工作台检查和 27 项导师会话检查。导师会话检查覆盖取消移出、移出其他对话时保留当前草稿，以及从「已移出」恢复。测试使用临时学习空间和独立 profile。

# 0.5.16 验收

隔离的 DSH 0.2.2-rc.1 宿主通过 37 项检查，覆盖轮次、直接编辑、保存与草稿、导师会话和旧版课程目录。验收使用独立的临时 profile 和示例学习文件，所有模型会话均保持空白。

25 项视觉检查覆盖浅色和深色配色、代码字体和对比度、窄窗、键盘焦点及减少动态效果。另用 Java 教学示例核对了 440px 窗口下的代码横向滚动。

本地验证命令

```text
npm ci
npm test
npm run build
npm run build:preview
npm run capture:reader
```

视觉检查需要本机 Chrome 或 Edge。浏览器和宿主交互检查还需设置本机 Electron 路径 `STG_ELECTRON_PATH`。可用 `STG_NATIVE_RUNTIME_ANCHOR` 指定宿主安装的包入口。
