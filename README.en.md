<div align="center">

<h1>STG Learning Workbench</h1>

<p>Read a lesson, ask your tutor and work through exercises in DeepSeek Harness.<br>Lessons and answers stay in your own Markdown files.</p>

<p>
  <a href="https://github.com/wildcat430524/dsh-stg/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/wildcat430524/dsh-stg?style=flat-square&amp;label=release&amp;color=18766b"></a>
  <a href="https://github.com/wildcat430524/dsh-stg/actions/workflows/ci.yml"><img alt="Build and tests" src="https://img.shields.io/github/actions/workflow/status/wildcat430524/dsh-stg/ci.yml?branch=main&amp;style=flat-square&amp;label=CI"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-475569?style=flat-square"></a>
</p>

<p>
  <strong><a href="https://github.com/wildcat430524/dsh-stg/releases/download/v0.5.32/dsh-stg-0.5.32.tgz">Download dsh-stg 0.5.32 (.tgz)</a></strong> ·
  <a href="#install-or-update">Install</a> ·
  <a href="#try-a-lesson">Walkthrough</a> ·
  <a href="docs/releases/v0.5.32.md">Release notes</a> ·
  <a href="README.md" lang="zh-CN">简体中文</a>
</p>

</div>

![A Python lesson in DSH with a quoted passage and its source in the tutor panel](docs/screenshots/0.5.28/ask-en.png)

**Why does `fruits[1:3]` return only two items?** Select the sentence that puzzles you and choose **Ask tutor** in the selection toolbar. The DSH chat beside the lesson opens a draft with the passage, file and round. Add your own guess and send it when you’re ready.

**v0.5.32** Follow water from a snowy ridge to the sea, compare the Moon’s sunlit half with the phase seen from Earth, or change the capacity of a knapsack and watch the choice of items update.

## Install or update

1. Download [dsh-stg-0.5.32.tgz](https://github.com/wildcat430524/dsh-stg/releases/download/v0.5.32/dsh-stg-0.5.32.tgz) and leave it compressed. You can verify it against [SHA256SUMS.txt](https://github.com/wildcat430524/dsh-stg/releases/download/v0.5.32/SHA256SUMS.txt).
2. In DSH, open **Plugins**, install from a local file and enable the plugin. It includes the Steps2Great tutoring Skill. Set up a model in DSH to chat with the tutor.
3. Open **Learn** in the sidebar and pick your starting point.

| I want to… | What to do |
| --- | --- |
| Start with a question | Choose **New learning space**, name it and pick a location. Enter your question, choose **Teach this topic** or **Help me set a goal**, then **Talk to tutor**. Review and send the draft. The lesson opens when your tutor writes it. |
| Continue a course | Choose **Import existing** and open the project folder **containing** `我的学习/00-学习档案.md`. Next time, choose **Resume**. With several spaces, you can search by name or path. |
| Update an older version | Save open documents and answers before installing the new package. If DSH requests a restart, save your other work first. You can keep using the same learning folder. |

**In-app updates**　Install v0.5.32 once as described above if you use v0.5.28 or earlier. Use the download icon beside the language menu in Learning spaces or a course. The workbench checks GitHub for stable releases and shows the release notes. Choose **Download update** to download in the background. After SHA-256 verification, save your work and choose **Install plugin**. The current DSH host installs the package and tells you if a restart is needed. If direct installation is unavailable, download the `.tgz` from the release page and follow the steps above. No study content goes to GitHub.

**Host compatibility** · This version adds DSH `0.3.0-rc.5` and `0.4.0-alpha.1`. It also supports `rc.1` through `rc.5` of both `0.2.1` and `0.2.2`, and `0.3.0-rc.1` through `rc.4`. If Learning is missing from the sidebar, check that the plugin is enabled and [verify the full version number](src/compat.js).

<details>
<summary>Install into the desktop profile from the command line</summary>

Replace the example path with the absolute path to your download.

```sh
dsh plugin --profile desktop add /absolute/path/dsh-stg-0.5.32.tgz
```

</details>

## Try a lesson

Look at the list above. Would `fruits[0:2]` return the same two fruits?

1. **Read and ask.** Use **Jump to section** to find the example. Select a passage to ask about it. To follow a tangent, choose **Explore branch** and use the **Inquiry map** to get back to your main thread.
2. **Try an answer.** Choose **Open questions** at the end of the lesson. Jump by number or choose **First blank**. In an answer field, <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>Enter</kbd> moves forward. On the last question, it focuses the save controls and waits for your choice.
3. **Choose when to ask for feedback.** **Save answers** writes to Markdown. Revising and saving adds an attempt and preserves earlier answers and feedback. **Save and request review** also prepares a draft. If you’ve already saved, choose **Ask tutor to review**. Check it and press send yourself.
4. **Explain it from memory.** Compare your answer with recorded feedback in **Review**. Select **Practice recall** to hide the lesson and explain where the slice stops. You can close the dialog and keep writing in the same round. Review the draft before sending.

**Try a practical task.** For example, “I’m presenting in English next week. Help me respond to questions from the audience.” The tutor can play an audience member and wait for each reply. Choose **What can I share?** for ways to record an exchange, a draft or a practical result. The answer field saves text. A filename does not attach audio, so pronunciation and tone remain unverified without a recording.

| [Start a lesson](docs/screenshots/0.5.28/start-en.png) | [Find the first blank](docs/screenshots/0.5.28/answers-en.png) | [Practice recall](docs/screenshots/0.5.28/recall-en.png) |
| --- | --- | --- |
| ![Choose a topic and how you want help](docs/screenshots/0.5.28/start-en.png) | ![One question filled in and one left to try](docs/screenshots/0.5.28/answers-en.png) | ![Explain a Python slice with the lesson hidden](docs/screenshots/0.5.28/recall-en.png) |

<sub>Captured in an isolated DSH 0.3.0-rc.4 profile with a sample course. Select a heading to view the full screenshot. All messages stayed in drafts.</sub>

Use the top tabs for reading, answers, review, progress and mental models. With a tab focused, press the left or right arrow to switch views. Earlier rounds are read-only. Return to the current round to edit. **Filled in** counts answers. Mastery comes from the assessment in your learning record.

## Save and switch tools

To review offline in [STG Desk](https://github.com/wildcat430524/STG-Desk/releases/latest), save your work first. In **Learning spaces**, choose **Continue elsewhere** → **Copy path** and open that folder in Desk. **Copy prompt** gives you a message for another AI client without including the local path, answers or chat history.

| What | Where it lives |
| --- | --- |
| Lessons, answers, recorded feedback and progress | Markdown files in the folder you chose. The workbench checks file versions before writing. |
| Course and session links, saved mental models, backups | The folder’s `.stg-desk/` directory. Preview a backup in document history before confirming a restore. |
| Unsaved edits, answer drafts and reading position | Local storage on this device. Recall drafts stay in the open workbench, separated by space, course, round and document. Copy anything you want to keep before leaving. |
| Chat history, models and account settings | DSH manages these. Chat history and unsaved drafts stay in the original client when you switch tools. |

<details>
<summary>Language, appearance and file formats</summary>

The workbench follows DSH by default. Use the globe to switch between English and Simplified Chinese. Choose the DSH, warm paper or classic palette next to it. Switching language preserves drafts and leaves lesson text and filenames intact. The layout adapts to narrow windows and respects reduced motion.

Open UTF-8 Markdown or TXT files up to 8 MiB each. Lessons can include formulas, code, tables, interactive diagrams and local images. Convert PDF or Word documents to Markdown before importing them.

</details>

## Related tools and documentation

- [StepsToGreat](https://github.com/wildcat430524/StepsToGreat) provides a full learning project for an AI client that can read and write local files.
- [Steps2Great-skill](https://github.com/wildcat430524/Steps2Great-skill) brings the tutor to other clients that support Agent Skills. This plugin bundles version 1.3.2.
- [STG Desk](https://github.com/wildcat430524/STG-Desk) opens the same lessons and answers in a standalone Windows app.

[Learning spaces](docs/LEARNING-SPACES.md) · [Native sessions](docs/NATIVE.md) · [Bundled Skill](docs/ECOSYSTEM.md) · [File API](docs/HOST.md) · [Verification](VERIFICATION.md)

<details>
<summary>Development and testing</summary>

With Node.js 24 or later, run these commands in the repository root.

```sh
npm ci
npm run typecheck
npm run build
npm test
npm pack
```

Set `STG_ELECTRON_PATH` to your local Electron executable to run `npm run test:browser` and `npm run test:native`. When [reporting an issue](https://github.com/wildcat430524/dsh-stg/issues/new), include the plugin version, full DSH version and steps to reproduce with personal information removed.

</details>

Plugin code is released under the [MIT license](LICENSE). See [third-party notices](THIRD-PARTY-NOTICES.md) for the licenses of teaching materials and bundled dependencies.
