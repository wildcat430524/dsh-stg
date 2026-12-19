<div align="center">

![STG Learning Workbench — Native StepsToGreat Study Workspace Inside DeepSeek Harness](.github/assets/hero-en.png)

<h1>STG Learning Workbench</h1>

<p><strong>Study <a href="https://github.com/wildcat430524/StepsToGreat/blob/main/README.en.md">StepsToGreat</a> lessons inside DeepSeek Harness (DSH) with dsh-stg. Select a sentence to ask your tutor about it.</strong></p>

<p>
  <a href="https://github.com/wildcat430524/dsh-stg/releases/latest"><img src="https://img.shields.io/github/v/release/wildcat430524/dsh-stg?style=flat-square&label=release&color=148A80" alt="GitHub Release"></a>
  <a href="https://github.com/wildcat430524/dsh-stg/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/wildcat430524/dsh-stg/ci.yml?branch=main&style=flat-square&label=CI%20verify" alt="CI verify"></a>
  <a href="https://github.com/wildcat430524/dsh-stg/releases"><img src="https://img.shields.io/github/downloads/wildcat430524/dsh-stg/total?style=flat-square&color=2563EB" alt="Downloads"></a>
  <img src="https://img.shields.io/badge/DSH-0.2.1%20%7C%200.2.2%20%7C%200.3.0--rc.2-0F766E?style=flat-square" alt="DSH Compatibility">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-4B5563?style=flat-square" alt="MIT License"></a>
</p>

<p>
  <strong><a href="https://github.com/wildcat430524/dsh-stg/releases/latest">Download plugin (.tgz)</a></strong> ·
  <a href="#install-and-start-learning">Install</a> ·
  <a href="#native-study-flow">How it works</a> ·
  <a href="#feature-gallery">Screenshots</a> ·
  <a href="#where-your-files-live">Storage</a> ·
  <a href="#stepstogreat-ecosystem">Compare tools</a> ·
  <a href="#documentation">Docs</a>
</p>

<p><a href="README.md">简体中文</a> | <strong>English</strong></p>

</div>

---

Open **Learn** and start with a question like “If `-2` means second from the end in Python, why does `items[-2:]` give me two items?” The lesson opens beside your DSH conversation. Work through an example, write your answer and compare later revisions with your first attempt.

> **Continue in another tool with 0.5.27** Save your answers, copy the folder path in Learning Spaces and open that folder in STG Desk.

> **English and Chinese in 0.5.26** · The workbench follows DSH by default. Open the globe next to the palette in the top right and choose **English**, **简体中文** or **Match DSH**. The choice is local to STG. Switching preserves your drafts and leaves your documents in their original language.

---

## Native Study Flow

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/workflow-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/workflow-en-light.png">
    <img src=".github/assets/workflow-en-light.png" alt="DSH Native Study Workflow">
  </picture>
</p>

1. **Start with a question.** The plugin includes the tutoring Skill. Ask about a concept or have the tutor build exercises around your goal.
2. **Point to the part that trips you up.** Select text or code to put the passage and its source in the message box. Start a separate discussion if you like, then use the Inquiry Map to return to the main thread.
3. **Save, then request feedback.** **Save answers** writes your work to a local Markdown file. A revision adds a new attempt and keeps the original. Choose **Ask tutor to review**, check the draft in the tutor panel and send it yourself.
4. **Review and recall.** Compare the questions, your answers and the tutor’s feedback. Step through a diagram, zoom in or bookmark it in Mental Models. Try explaining it from memory the next time you study.

---

## Feature Gallery

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/english-start-0.5.26.png" alt="Setting a learning goal for Python"><br>
      <sub><strong>Start with a goal.</strong> Enter a question or describe what you want to do. The tutor can help narrow it down one question at a time.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/english-tutor-0.5.26.png" alt="Unsent English tutor draft in the DSH composer"><br>
      <sub><strong>Check the draft.</strong> Read and edit the message in DSH before you send it.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/english-course-0.5.26.png" alt="English study guide on Python list slicing with a code sample"><br>
      <sub><strong>Read the lesson.</strong> Follow the example, copy code or select a passage to discuss with the tutor.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/english-saved-0.5.26.png" alt="A saved answer in the first round of Python exercises"><br>
      <sub><strong>Save your answers.</strong> Each save adds an attempt to the answer sheet. Previous attempts and tutor feedback stay in the file.</sub>
    </td>
  </tr>
</table>

<details>
<summary>More features in the Chinese interface · earlier versions</summary>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-workbench-v0.5.17.png" alt="Native DSH learning workbench"><br>
      <sub><strong>Native Learning Workbench.</strong> Switch rounds, Teaching Guide, Student Answers, Chapter/Overall Progress, and Mental Models from the top bar while chatting and evaluating with your tutor beside the lesson.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-start-v0.5.17.png" alt="Guided study kickoff screen"><br>
      <sub><strong>Two Guided Kickoff Modes.</strong> Choose <em>Direct Start</em> when you already have a topic or question, or <em>Help Clarify Goal</em> to pin down your starting point one question at a time.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/teacher-question.png" alt="Highlight text to quote into the tutor composer"><br>
      <sub><strong>Highlight-to-Quote & Branching.</strong> Select any sentence or code block in the lesson to ask your tutor or spin off a deep-dive branch—the exact excerpt, file path, and round context are drafted into the DSH input box.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/reader-dark.png" alt="Dark theme reader with syntax highlighting"><br>
      <sub><strong>Light & Dark Reader + WYSIWYG Editing.</strong> Supports KaTeX formulas, tables, local images (PNG/JPEG/GIF/WebP/AVIF & safe SVG), inline interactive diagrams, and syntax-highlighted code blocks with copy buttons.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/history-answer.png" alt="Reviewing past round answers and feedback"><br>
      <sub><strong>Round Switching & History Review.</strong> Switch rounds from the upper-left selector to inspect past prompts, saved answers, and tutor feedback; return to the active round to continue refining your saved answer.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/teacher-archive-restore.png" alt="Recoverable tutor session archive and restore"><br>
      <sub><strong>Recoverable Session Archive.</strong> Continue existing threads, start fresh on a new topic, or archive and restore tutor conversations anytime without losing current input drafts.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-light-filter.png" alt="Learning sessions management page"><br>
      <sub><strong>Learning Sessions Organizer.</strong> Filter threads across workspaces by status (Studying / Pending Review / Completed), pin key sessions, or jump straight to STG Desk.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/learning-narrow.png" alt="Responsive narrow pane layout"><br>
      <sub><strong>Responsive Narrow Layout.</strong> Adapts cleanly to narrow sidebars and compact windows without hiding primary study actions.</sub>
    </td>
  </tr>
</table>

</details>

The screenshots use sample lessons and isolated DSH profiles.

---

## Install and Start Learning

1. [Download the plugin package](https://github.com/wildcat430524/dsh-stg/releases/latest) (`dsh-stg-*.tgz`). In DSH, open **Plugins**, install from a local file and enable the plugin. If DSH asks you to restart, save your work first.
2. Choose **Learn** in the sidebar. Select **New learning space** to create a folder or **Import a StepsToGreat folder** to continue an existing course.
3. Enter a topic or question. Choose **Teach this topic** or **Help me set a goal**, then **Talk to tutor**. Review the draft and send it when you are ready.

English courses can use `## Round 1`, `### Question 1` and `**My answer**` in the answer sheet. **Save answers** appends a new attempt. **Ask tutor to review** puts a draft in the DSH composer. Keep the standard folder and file names, including `我的学习`, `01_教学引导.md` and `01_学生回答.md`, so the workbench can locate your materials. The English protocol is linked from `AGENTS.en.md` in a new space.

<details>
<summary><strong>Install via DSH CLI</strong></summary>

```sh
dsh plugin --profile desktop add /absolute/path/dsh-stg-<version>.tgz
```

</details>

---

## Where Your Files Live

| Data | Storage & Recovery |
| :--- | :--- |
| Teaching, raw answers & profile | Local Markdown files in your chosen folder, version-checked before writes |
| Session links, mental models & doc backups | `.stg-desk/` inside your folder (including `mental-models.json`); preview and restore older versions in Document History |
| Unsaved edits, answer drafts & reading positions | Local browser storage used by DSH (external edits alert you and preserve your draft) |
| Tutor threads, models & accounts | Managed natively by DeepSeek Harness |

> Supports UTF-8 Markdown & TXT up to 8 MiB per file, including KaTeX math, code, tables, declarative interactive diagrams/Mermaid, and local PNG/JPEG/GIF/WebP/AVIF & safe SVG images. Convert PDF/Word files to Markdown first.

---

## StepsToGreat Ecosystem

**Already using DSH?** Install this plugin to create a learning space. The tutoring Skill comes with it. For offline review, open the same folder in STG Desk to see your saved answers and bookmarked diagrams.

Under **Learning spaces**, expand **Continue elsewhere** next to your folder. **Copy path** gives you the folder to open in Desk. **Copy prompt** copies a question for your next tutor without your computer’s path, answers or chat history. When you return, use **Import existing** and select the folder containing `我的学习/`.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/ecosystem-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/ecosystem-en-light.png">
    <img src=".github/assets/ecosystem-en-light.png" alt="StepsToGreat Ecosystem Overview">
  </picture>
</p>

| Entry point | Choose it if you want to… | First step |
| :--- | :--- | :--- |
| [StepsToGreat](https://github.com/wildcat430524/StepsToGreat/blob/main/README.en.md) | Study with an AI client that can read and write local files | [Download the ZIP](https://github.com/wildcat430524/StepsToGreat/archive/refs/heads/main.zip), unzip it and open the folder in your client. |
| [Steps2Great-skill](https://github.com/wildcat430524/Steps2Great-skill/blob/main/README.en.md) | Use a tutor in a client that supports Agent Skills | Run `npx skills add wildcat430524/Steps2Great-skill` in your study folder. |
| [STG Desk](https://github.com/wildcat430524/STG-Desk/blob/main/README.en.md) | Read, write answers and review offline on Windows | [Download the portable app](https://github.com/wildcat430524/STG-Desk/releases/latest) and open a folder or try the demo. |
| **[dsh-stg](#install-and-start-learning)** | Ask questions beside the lesson inside DeepSeek Harness | [Download the plugin](https://github.com/wildcat430524/dsh-stg/releases/latest), install it in DSH and open **Learn**. |

**Save before switching tools.** Open the same study folder to pick up your lessons, answers and feedback saved in Markdown. Unsaved drafts and DSH conversations stay outside the folder.

---

## FAQ

<details>
<summary><strong>What’s the difference between “Save answers” and “Save and request review”?</strong></summary>

**Save answers** writes your work to the local answer sheet. **Save and request review** also prepares a message for the tutor. If your answers are already saved, the button reads **Ask tutor to review**. Check and send the draft to request feedback. The tutor’s reply provides the assessment.

</details>

<details>
<summary><strong>Why does a newly created space show "No lessons yet"?</strong></summary>

New spaces start with an empty profile and protocol scaffold. Start chatting with your tutor about what you want to learn—after your first message you enter the guided dual-pane workbench, and once the tutor publishes Lesson 1 it loads automatically.

</details>

<details>
<summary><strong>Which folder should I pick when importing?</strong></summary>

Choose the **StepsToGreat root directory** that contains `我的学习/00-学习档案.md` along with the tutor protocol or `.steps2great.json` marker. In browser hosts without a native OS folder picker, add the folder via the sidebar's "Add workspace" button and click Refresh.

</details>

---

## Documentation

| Guide | Contents |
| :--- | :--- |
| [LEARNING-SPACES.md](docs/LEARNING-SPACES.md) | Creating, importing, legacy directory detection & folder anatomy |
| [NATIVE.md](docs/NATIVE.md) | Native DSH tutor session wiring, draft prefill & navigation |
| [ECOSYSTEM.md](docs/ECOSYSTEM.md) | Project roles and how the bundled Skill works with a study folder (Chinese) |
| [HOST.md](docs/HOST.md) | Host file read/write, version checks & document recovery contract |
| [VERIFICATION.md](VERIFICATION.md) | Verified DSH versions, test commands & coverage |

---

## Development & Contributing

Requires **Node.js 24+**. From the repository root:

```sh
npm ci
npm run build
npm test
```

- Run `npm pack` to build the `.tgz` plugin archive. Browser and native host suites require setting `STG_ELECTRON_PATH` before running `npm run test:browser` or `npm run test:native`.
- Please include plugin version, DSH version, and sanitized reproduction steps when reporting issues. [New Issue](https://github.com/wildcat430524/dsh-stg/issues/new) · If this plugin helps your studies, consider leaving a ⭐ Star!

## License

Plugin code is licensed under [MIT](LICENSE). Reused STG Desk components and bundled dependencies retain their respective licenses; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
