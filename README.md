<div align="center">

<h1>STG 学习工作台</h1>

<p>在 DeepSeek Harness 里读讲义、问导师、做练习。课程和作答保存在你自己的 Markdown 文件里。</p>

<p>
  <a href="https://github.com/wildcat430524/dsh-stg/releases/latest"><img alt="最新版本" src="https://img.shields.io/github/v/release/wildcat430524/dsh-stg?style=flat-square&amp;label=release&amp;color=18766b"></a>
  <a href="https://github.com/wildcat430524/dsh-stg/actions/workflows/ci.yml"><img alt="构建与测试" src="https://img.shields.io/github/actions/workflow/status/wildcat430524/dsh-stg/ci.yml?branch=main&amp;style=flat-square&amp;label=CI"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-475569?style=flat-square"></a>
</p>

<p>
  <strong><a href="https://github.com/wildcat430524/dsh-stg/releases/download/v0.5.31/dsh-stg-0.5.31.tgz">下载 dsh-stg 0.5.31 (.tgz)</a></strong> ·
  <a href="#安装与升级">安装与升级</a> ·
  <a href="#跟着一节课试试">使用示例</a> ·
  <a href="docs/releases/v0.5.31.md">更新说明</a> ·
  <a href="README.en.md" lang="en">English</a>
</p>

</div>

![在 DSH 读 Python 切片讲义，右侧导师输入框带有选中的原文和出处](docs/screenshots/0.5.28/ask-zh.png)

**为什么 `fruits[1:3]` 只取出两个元素？** 选中讲义里看不懂的那句话，点「在旁边问老师」。右侧 DSH 对话会带上原文、文件位置和轮次。你可以补上自己的猜测，再按发送。

**v0.5.31** 新增 53 种图解，共 380 种。拖动角度，看单位圆上的点如何画出正弦曲线，也可以用同一组数据对照两张图。

## 安装与升级

1. 下载 [dsh-stg-0.5.31.tgz](https://github.com/wildcat430524/dsh-stg/releases/download/v0.5.31/dsh-stg-0.5.31.tgz)，保留压缩包原样。需要校验时可对照 [SHA256SUMS.txt](https://github.com/wildcat430524/dsh-stg/releases/download/v0.5.31/SHA256SUMS.txt)。
2. 打开 DSH 的「插件」页，从本地文件安装并启用。插件已内置 Steps2Great 导师 Skill。要和导师对话，请先在 DSH 中配置可用的模型。
3. 从左侧进入「学习」，按你的情况选择入口。

| 现在想做什么 | 操作 |
| --- | --- |
| 从一个问题开始 | 点「新学习」，取名并选保存位置。写下问题，选「按主题学」或「帮我理清目标」，点「和老师聊聊」。检查并发送草稿，导师写好第一课后就能开始阅读。 |
| 接着学已有课程 | 点「导入已有」，选**包含** `我的学习/00-学习档案.md` 的项目根目录。再次打开时可点「继续学习」，空间多时支持按名称和路径搜索。 |
| 升级旧版插件 | 先保存作答和文档，再安装新版。若 DSH 提示重启，请保存其他工作后重启。原学习文件夹可以继续用，无需迁移。 |

**在工作台里更新**　使用 v0.5.28 或更早版本时，先按上面的方法安装一次 v0.5.31。打开「学习空间」或课程，点击顶部语言菜单旁的下载图标。工作台会向 GitHub 检查正式版，找到新版后显示更新说明。点「下载更新」后可继续学习，文件通过 SHA-256 校验后，再保存作答并点「安装插件」。由当前 DSH 宿主安装，需要重启时会提示你。若宿主不支持直接安装，可从发布页下载 `.tgz`，按上面的步骤安装。检查和下载不会向 GitHub 发送学习内容。

**宿主兼容性**　新增支持 DSH `0.3.0-rc.5` 和 `0.4.0-alpha.1`。继续支持 `0.2.1` 与 `0.2.2` 各自的 `rc.1` 至 `rc.5`，以及 `0.3.0-rc.1` 至 `rc.4`。若侧栏没有「学习」，请检查插件是否启用，并[核对完整版本号](src/compat.js)。

<details>
<summary>用命令行安装到桌面配置</summary>

将下面的路径换成下载文件的绝对路径。

```sh
dsh plugin --profile desktop add /absolute/path/dsh-stg-0.5.31.tgz
```

</details>

## 跟着一节课试试

用 Python 切片做个小练习。先猜一猜，`fruits[0:2]` 取出的水果和上图一样吗？

1. **读到有疑问的地方。** 用「跳到小节」找到例子。选中原文就能提问，也可以点「分支深挖」，稍后从「理解地图」回到主线。
2. **试着自己答。** 在讲义末尾点「查看本轮题目」。点题号可以来回跳，「去未答题」会定位到第一道空题。在答题框按 <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>Enter</kbd> 前进，最后一题只会把焦点移到保存区。
3. **决定何时请导师看。** 「保存作答」把回答写入文件，改写再保存会追加一次尝试，原答和点评都保留。「保存并请导师评估」还会准备一条请求。已经保存时直接点「请导师评估」，检查草稿后自己发送。
4. **合上讲义再讲一遍。** 在「复习」里对照已写入的反馈，点「试着复述一遍」用自己的话解释右边界。暂时关掉弹窗，本轮还能接着写。复述同样由你确认发送。

**练实际技能也可以从一句话开始。** 比如「下周要用英语汇报，帮我练怎么接住听众的追问」。导师可以扮演听众，每次等你回应。作答区的 **练习怎么记？** 会提示怎样留下对话原话、作品片段或操作前后的结果。作答框只保存文字，写文件名不会附上录音。只有文字时，发音和语调留待核实。

| [开始一课](docs/screenshots/0.5.28/start-zh.png) | [跳到未答题](docs/screenshots/0.5.28/answers-zh.png) | [闭卷复述](docs/screenshots/0.5.28/recall-zh.png) |
| --- | --- | --- |
| ![输入主题，选择老师的引导方式](docs/screenshots/0.5.28/start-zh.png) | ![只填写了一题，另一题可以直接跳转](docs/screenshots/0.5.28/answers-zh.png) | ![隐藏原文后复述切片规则](docs/screenshots/0.5.28/recall-zh.png) |

<sub>截图来自 DSH 0.3.0-rc.4 隔离环境中的示例课。点击标题可查看大图。示例请求均未发送。</sub>

阅读、作答、复习、进度和思维模型共用顶部导航。焦点在导航栏时可用左右方向键切换。查看历史轮次时作答只读，回到当前轮可继续写。**「已填写」只统计答题情况**，掌握状态以学习档案中的评估为准。

## 保存与换工具续学

想在 [STG Desk](https://github.com/wildcat430524/STG-Desk/releases/latest) 离线复习？先保存，再回到「学习空间」，点「换工具续学」→「复制路径」，在 Desk 打开同一个文件夹。换 AI 客户端时可用「复制续学提示」，里面不包含电脑路径、答案或聊天记录。

| 内容 | 保存在哪里 |
| --- | --- |
| 讲义、作答、已写入的评估与进度 | 学习文件夹内的 Markdown 文件。保存前会检查文件版本。 |
| 课程与会话的关联、收藏的思维模型、文档备份 | 学习文件夹里的 `.stg-desk/`。可在「文档历史」中先预览，再确认恢复。 |
| 未保存的文档、作答草稿、阅读位置 | 当前设备的本地存储。闭卷复述仅在当前工作台按空间、课程、轮次和文档暂存，退出前请另存想保留的内容。 |
| 导师对话、模型和账号设置 | 由 DSH 管理。换工具时，聊天记录与未保存的草稿留在原客户端。 |

<details>
<summary>界面语言、配色与文件格式</summary>

默认跟随 DSH。点右上角的地球图标切换简体中文或 English，旁边可以选 DSH、暖纸或经典配色。切换语言会保留编辑草稿，课文和文件名保持原样。支持窄窗口和减少动态效果。

支持 UTF-8 Markdown 和 TXT，单文件上限 8 MiB。可阅读公式、代码、表格、交互图解和本地图片。PDF 和 Word 建议先转为 Markdown。

</details>

## 相关工具与文档

- [StepsToGreat](https://github.com/wildcat430524/StepsToGreat) 提供完整学习项目，适合用能读写本地文件的 AI 直接开课。
- [Steps2Great-skill](https://github.com/wildcat430524/Steps2Great-skill) 可单独安装到支持 Agent Skills 的其他客户端。本插件已内置 1.3.2。
- [STG Desk](https://github.com/wildcat430524/STG-Desk) 是 Windows 独立工作台，能打开同一份课程和作答。

[学习空间](docs/LEARNING-SPACES.md) · [原生会话](docs/NATIVE.md) · [生态与内置 Skill](docs/ECOSYSTEM.md) · [文件接口](docs/HOST.md) · [验收记录](VERIFICATION.md)

<details>
<summary>本地开发与测试</summary>

使用 Node.js 24 或更高版本，在仓库根目录运行以下命令。

```sh
npm ci
npm run typecheck
npm run build
npm test
npm pack
```

将 `STG_ELECTRON_PATH` 指向本机 Electron 可执行文件后，可运行 `npm run test:browser` 和 `npm run test:native`。[反馈问题](https://github.com/wildcat430524/dsh-stg/issues/new)时请附插件版本、完整 DSH 版本和脱敏后的复现步骤。

</details>

插件代码采用 [MIT 许可](LICENSE)。内置教学材料与依赖的授权见[第三方许可说明](THIRD-PARTY-NOTICES.md)。
