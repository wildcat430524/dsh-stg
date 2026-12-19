<div align="center">

![STG Learning Workbench — 把 DeepSeek Harness 变成原生 StepsToGreat 学习工作台](.github/assets/hero-zh.png)

<h1>STG Learning Workbench</h1>

<p><strong>用 dsh-stg 在 DeepSeek Harness（DSH）里学 <a href="https://github.com/wildcat430524/StepsToGreat">StepsToGreat</a> 课程。读到哪里有疑问，就选中那句话问导师。</strong></p>

<p>
  <a href="https://github.com/wildcat430524/dsh-stg/releases/latest"><img src="https://img.shields.io/github/v/release/wildcat430524/dsh-stg?style=flat-square&label=release&color=148A80" alt="GitHub Release"></a>
  <a href="https://github.com/wildcat430524/dsh-stg/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/wildcat430524/dsh-stg/ci.yml?branch=main&style=flat-square&label=CI%20verify" alt="构建与测试"></a>
  <a href="https://github.com/wildcat430524/dsh-stg/releases"><img src="https://img.shields.io/github/downloads/wildcat430524/dsh-stg/total?style=flat-square&color=2563EB" alt="累计下载"></a>
  <img src="https://img.shields.io/badge/DSH-0.2.1%20%7C%200.2.2%20%7C%200.3.0--rc.2-0F766E?style=flat-square" alt="兼容 DSH 版本">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-4B5563?style=flat-square" alt="MIT 许可证"></a>
</p>

<p>
  <strong><a href="https://github.com/wildcat430524/dsh-stg/releases/latest">下载插件包 (.tgz)</a></strong> ·
  <a href="#安装并开始学习">安装开课</a> ·
  <a href="#原生学习闭环">一轮怎么学</a> ·
  <a href="#界面功能全景">界面截图</a> ·
  <a href="#文件保存在哪里">数据保存</a> ·
  <a href="#stepstogreat-开源生态">四种入口怎么选</a> ·
  <a href="#项目文档">项目文档</a>
</p>

<p><strong>简体中文</strong> | <a href="README.en.md">English</a></p>

</div>

---

打开「学习」，写下一个具体问题，比如「我知道 Python 的 `-2` 是倒数第二个，为什么 `items[-2:]` 会取出两个元素？」课程和导师对话并排显示。你可以边看例子边答题，改完再回看最初的想法。

> **0.5.27 换工具续学** 保存后，在学习空间复制目录路径，用 STG Desk 打开同一目录继续学习。

> **0.5.26 中英文工作台** 默认跟随 DSH。点学习空间或课程页面右上角的地球图标，可选择「简体中文」「English」或「跟随 DSH」。切换时保留当前草稿，不更改宿主设置、课程正文和文件名。英文课件支持 `Round 1`、`Question 1`、`My answer` 等英文模板标记。评估请求仍需本人确认发送。

---

## 原生学习闭环

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/workflow-zh-dark.png">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/workflow-zh-light.png">
    <img src=".github/assets/workflow-zh-light.png" alt="DSH 原生学习闭环">
  </picture>
</p>

1. **从一个问题开始。** 插件已内置导师 Skill。可以直接问一个概念，也可以请导师按你的目标安排练习。
2. **卡住就选中原文。** 选中一段文字或代码提问，输入框会带上引用和出处。想单独深挖时，可以另开支线，再从「理解地图」回到主线。
3. **先保存，再请导师评估。** 「保存作答」把答案写进本地 Markdown。修改后再保存会追加新尝试，保留原答。点「请导师评估」后，核对右侧输入框里的请求并亲自发送。
4. **回看反馈，试着自己讲。** 在「复习」里对照原题、作答和导师反馈。遇到教学图可以逐步查看、放大或收藏，下次从「思维模型」里找出来做闭卷复述。

---

## 界面功能全景

下方中文截图取自早期版本。另可查看 0.5.26 的[英文开课界面](docs/screenshots/english-start-0.5.26.png)、[导师草稿](docs/screenshots/english-tutor-0.5.26.png)、[课程阅读](docs/screenshots/english-course-0.5.26.png)和[已保存作答](docs/screenshots/english-saved-0.5.26.png)。

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-workbench-v0.5.17.png" alt="DSH 原生三栏学习工作台"><br>
      <sub><strong>原生学习工作台。</strong>顶部切换轮次、教学引导、学生回答、章节/总体进度与思维模型库；中间所见即所得阅读与逐题作答，右侧连接 DSH 导师边学边问、页内完成评估。</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-start-v0.5.17.png" alt="首次进入学习空间的开场界面"><br>
      <sub><strong>两种开场方式。</strong>有具体问题就从这个问题学起。还没想清楚学什么，可以让导师先帮你缩小范围。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/teacher-question.png" alt="划词引文直达导师输入框"><br>
      <sub><strong>划词引文直达导师。</strong>在教学正文选中任意段落点提问或开支线深挖，系统自动把引用原文、文件路径与轮次出处填入导师输入框，核对后直接发送。</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/reader-dark.png" alt="深色主题与代码高亮阅读"><br>
      <sub><strong>深浅主题自适应阅读与编辑。</strong>支持 KaTeX 公式、表格、本地图片（PNG/JPEG/GIF/WebP/AVIF 与安全 SVG）、正文内嵌交互图解及带复制按钮的语法高亮代码块。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/history-answer.png" alt="历史轮作答与导师反馈复盘"><br>
      <sub><strong>轮次切换与历轮复盘。</strong>左上角切换学习轮次，在「复习」标签集中回看当轮原题、已保存的原答与导师三维评估反馈；切回当前轮可接着编辑已保存的答案。</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/teacher-archive-restore.png" alt="导师对话移出归档与恢复"><br>
      <sub><strong>可恢复的导师会话归档。</strong>支持「继续原对话」「用新主题重新开始」，以及从导师菜单安全「移出」旧对话并在「已移出」中随时一键恢复，绝不误删历史或丢草稿。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-light-filter.png" alt="学习会话管理与筛选视图"><br>
      <sub><strong>学习会话管理页。</strong>按工作区聚合课程对话，支持「学习中 / 待复习 / 已结束」筛选、置顶与快速检索，还可一键跳转同目录下的 STG Desk。</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-narrow.png" alt="窄屏响应式学习会话面板"><br>
      <sub><strong>窄屏响应式适配。</strong>侧栏或小窗宽度下界面自动重组为单列卡片与紧凑工具栏，不遮挡主要学习入口。</sub>
    </td>
  </tr>
</table>

> 以上截图均来自隔离验收环境与示例课程，不包含真实用户学习记录或模型对话。

---

## 安装并开始学习

1. 从 [GitHub Releases](https://github.com/wildcat430524/dsh-stg/releases/latest) 下载 `dsh-stg-*.tgz`。打开 DSH 的「插件」页，从本地文件安装并启用。若提示重启，请先保存当前工作。
2. 从侧边栏进入「学习」。第一次用可选「新学习」，已有课程就选「导入已有 StepsToGreat 文件夹」，打开项目根目录。
3. 写下主题或具体问题，选择「按主题学」或「帮我理清目标」，点「和老师聊聊」。检查草稿后发送，等导师写好第一课。

<details>
<summary><strong>使用 DSH CLI 命令行安装</strong></summary>

```sh
dsh plugin --profile desktop add /absolute/path/dsh-stg-<version>.tgz
```

</details>

---

## 文件保存在哪里

| 内容 | 保存位置与恢复保障 |
| :--- | :--- |
| 教学引导、原答、评估与档案 | 你选定的学习目录内的 Markdown 文件，写入前检查版本 |
| 课程与会话关联、思维模型库、文档备份 | 学习目录下的 `.stg-desk/`（含 `mental-models.json`）；可在「文档历史」先预览再恢复（恢复前备份当前版本） |
| 未保存文档、作答草稿与阅读位置 | 当前 DSH 页面使用的本机浏览器存储（外部修改时保留草稿并提示对照） |
| 导师对话、模型与账户设置 | DSH 原生存储管理 |

> 支持 UTF-8 Markdown 和 TXT（单文件上限 8 MiB），支持公式、代码、表格、声明式交互图解/Mermaid 与本地 PNG/JPEG/GIF/WebP/AVIF 及安全 SVG 图片；PDF / Word 建议先转为 Markdown。

---

## StepsToGreat 开源生态

**已经在用 DSH？** 安装本插件即可新建学习空间，内置的导师 Skill 无需另装。想离线复习时，可以用 STG Desk 打开同一目录，查看之前的作答和收藏的教学图。

在「学习空间」找到原来的文件夹，展开「换工具续学」。点「复制路径」可以在 Desk 打开同一目录。点「复制续学提示」只复制给新导师的提问，里面不含电脑路径、原答或聊天记录。回到插件时用「导入已有」选择包含「我的学习」的文件夹。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/ecosystem-zh-dark.png">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/ecosystem-zh-light.png">
    <img src=".github/assets/ecosystem-zh-light.png" alt="StepsToGreat 开源生态全景">
  </picture>
</p>

| 入口 | 使用场景 | 第一步 |
| :--- | :--- | :--- |
| [StepsToGreat](https://github.com/wildcat430524/StepsToGreat) | 用能读写本地文件的 AI 直接开课 | [下载 ZIP](https://github.com/wildcat430524/StepsToGreat/archive/refs/heads/main.zip)，解压后用 AI 打开整个文件夹 |
| [Steps2Great-skill](https://github.com/wildcat430524/Steps2Great-skill) | 在支持 Agent Skills 的客户端里随时请教导师 | 在学习目录运行 `npx skills add wildcat430524/Steps2Great-skill` |
| [STG Desk](https://github.com/wildcat430524/STG-Desk) | 在 Windows 上离线读课、做题和复习 | [下载便携版](https://github.com/wildcat430524/STG-Desk/releases/latest)，打开学习文件夹或先试用演示 |
| **[dsh-stg](#安装并开始学习)** | 留在 DeepSeek Harness 里边读边问 | [下载插件包](https://github.com/wildcat430524/dsh-stg/releases/latest)，在 DSH 安装后进入「学习」 |

**换工具前先保存。** 用另一款工具打开同一学习目录，就能接着看 Markdown 里的课程、作答和已写入的反馈。复制文件夹不会带走未保存的草稿或 DSH 对话。

---

## 常见问题

<details>
<summary><strong>「保存作答」和「保存并请导师评估」有什么区别？</strong></summary>

**「保存作答」** 只写入本地回答文档。**「保存并请导师评估」** 会先保存，再把评估请求放进老师输入框。答案已保存时，按钮显示「请导师评估」。请检查并发送请求，评估结果以导师实际给出的反馈为准。

</details>

<details>
<summary><strong>新建空间后为什么提示「还没有课程」？</strong></summary>

新建空间先提供空白档案与学习框架。先点「和老师聊聊」沟通你想学的主题；发出第一句后会进入带引导画布的双栏工作台，导师发布第一课后左侧会自动切入对应课件。

</details>

<details>
<summary><strong>导入已有目录时应该选哪一层？</strong></summary>

请选择包含 `我的学习/00-学习档案.md` 以及导师协议或 `.steps2great.json` 标记的 **StepsToGreat 项目根目录**。在不支持系统目录弹窗的浏览器宿主中，也可通过左侧边栏「添加工作区」添加该文件夹后点「刷新」。

</details>

---

## 项目文档

| 文档 | 说明 |
| :--- | :--- |
| [学习空间说明](docs/LEARNING-SPACES.md) | 新建、导入、旧目录识别及学习目录组成 |
| [原生会话集成](docs/NATIVE.md) | 插件如何连接 DSH 原生导师会话、预填草稿与返回学习页 |
| [生态与内置 Skill](docs/ECOSYSTEM.md) | 各项目的职责、内置版本与学习目录的关系 |
| [宿主文件接口](docs/HOST.md) | 文件读写、版本校验与文档恢复契约 |
| [验收记录](VERIFICATION.md) | 已验证的 DSH 宿主版本、测试范围与验收命令 |

---

## 开发、测试与贡献

需要 **Node.js 24+**。在仓库根目录运行：

```sh
npm ci
npm run build
npm test
```

- 运行 `npm pack` 生成 `.tgz` 安装包；浏览器及原生宿主验收需设置本机 Electron 路径 `STG_ELECTRON_PATH` 后运行 `npm run test:browser` 或 `npm run test:native`。
- 提交 Bug 或建议时请附上插件版本、DSH 版本与脱敏复现步骤。[提交 Issue](https://github.com/wildcat430524/dsh-stg/issues/new) · 如果这个插件帮到了你，欢迎点一颗 ⭐ Star！

## 许可证

本插件代码采用 [MIT](LICENSE)。复用的 STG Desk 组件与打包依赖保留各自许可说明，详见 [第三方许可清单](THIRD-PARTY-NOTICES.md)。
