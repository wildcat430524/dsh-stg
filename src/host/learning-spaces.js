import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateLearningName } from '../learning-name.js';
import { isDshProjectFile, LEARNING_README, ENGLISH_LEARNING_README } from './learning-scaffold.js';
import { bytesAt, ensureDirectory, fail, filesystemError, hash, relativePath, textAt } from './files.js';

const SKILL = fileURLToPath(new URL('../../skills/stg-mentor/', import.meta.url));
const PROFILE = '我的学习/00-学习档案.md';
const canonicalKey = value => process.platform === 'win32' ? value.toLowerCase() : value;

// Never scan siblings or try to register a parent without an explicit selection.
async function inspectFolder(directory) {
  let reason = 'unavailable';
  try {
    const root = await fs.realpath(directory);
    if (!(await fs.stat(root)).isDirectory()) return { reason };
    try { await fs.lstat(path.join(root, '.stg-initializing')); return { reason: 'incomplete' }; }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    try { await textAt(root, PROFILE); }
    catch (error) {
      if (error.code !== 'ENOENT') return { reason: 'unreadableProfile' };
      return { reason: path.basename(root) === '我的学习' ? 'innerFolder' : 'missingProfile' };
    }
    reason = 'missingFramework';
    try {
      const marker = await textAt(root, '.steps2great.json', { internal: true, limit: 1024 * 1024 });
      const anchor = JSON.parse(marker.content.replace(/^\uFEFF/, ''));
      if (anchor?.version === 1 && anchor.skill === 'steps2great') {
        return { space: { path: root, mode: anchor.workspaceMode === 'standalone' ? 'standalone' : 'skill' } };
      } else reason = 'invalidMarker';
    } catch (error) {
      if (error.code !== 'ENOENT') reason = 'invalidMarker';
    }
    const agents = await textAt(root, 'AGENTS.md');
    if (!/Steps(?:To|2)Great/i.test(agents.content)) return { reason };
    await textAt(root, '协议/00_导师协议.md');
    return { space: { path: root, mode: 'standalone' } };
  } catch { return { reason }; }
}

/** Recognition reads only a few known files; never crawl unrelated DSH roots. */
export async function inspectLearningSpace(directory) {
  return (await inspectFolder(directory)).space || null;
}

const importHints = {
  unavailable: '无法读取所选目录。请检查文件夹是否仍在原处，以及是否有读取权限。',
  incomplete: '这个文件夹仍有 .stg-initializing 标记。请等待初始化完成。若上次创建中断，请保留原目录并检查文件是否齐全。',
  innerFolder: '你选中了「我的学习」。请返回上一级，选择包含它的学习文件夹。',
  missingProfile: '请选择 StepsToGreat 根目录。所选文件夹中没有「我的学习/00-学习档案.md」。如果刚下载了 ZIP，请先解压并打开里面的项目文件夹。',
  unreadableProfile: '无法安全读取「我的学习/00-学习档案.md」。请检查文件权限、链接目标和 UTF-8 编码。',
  missingFramework: '找到了学习档案。请检查独立项目的 AGENTS.md 和「协议/00_导师协议.md」，或确认轻量目录带有 .steps2great.json。',
  invalidMarker: '找到了学习档案，但无法识别 .steps2great.json。请从原学习文件夹恢复标记，或导入带有完整导师协议的独立项目。',
};

function validateInput(input, creating) {
  if (!input || typeof input !== 'object' || Array.isArray(input)
    || (input.language !== undefined && input.language !== 'en' && input.language !== 'zh')
    || Object.keys(input).some(key => !['operationId', ...(creating ? ['name', 'language'] : [])].includes(key))) {
    fail('INVALID_LEARNING_REQUEST', 400, '请使用学习入口选择文件夹，不能直接提交任意工作区路径。');
  }
  if (typeof input.operationId !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,159}$/.test(input.operationId)) fail('INVALID_OPERATION', 400, '请为本次操作提供唯一标识。');
  if (creating) {
    const name = input.name;
    const problem = validateLearningName(name);
    if (problem) fail('INVALID_LEARNING_NAME', 400, problem);
    try { relativePath(name); } catch { fail('INVALID_LEARNING_NAME', 400, '学习名称不能包含特殊路径字符或 Windows 保留名称。'); }
  }
}

async function resourcesAt(skill, language) {
  const root = await fs.realpath(path.join(skill, 'assets/project'));
  const manifest = JSON.parse((await textAt(root, 'manifest.json')).content);
  if (manifest.version !== 1 || !manifest.files || typeof manifest.files !== 'object') fail('INVALID_SCAFFOLD', 500, '内置学习框架清单无效，请重新安装插件。');
  const resources = [];
  for (const [file, expected] of Object.entries(manifest.files)) {
    relativePath(file, { internal: true });
    const source = await bytesAt(root, file, { internal: true });
    if (hash(source.bytes) !== expected) fail('INVALID_SCAFFOLD', 500, '内置学习框架指纹不符，未创建学习文件夹。');
    resources.push({ file, bytes: source.bytes });
  }
  if (!manifest.files['AGENTS.md'] || !manifest.files['协议/00_导师协议.md'] || !manifest.files['模板/学习档案模板.md']) fail('INVALID_SCAFFOLD', 500, '内置框架缺少入口、协议或学习档案模板。');
  if (manifest.files[PROFILE] || manifest.files['.steps2great.json'] || manifest.files['.stg-initializing']) fail('INVALID_SCAFFOLD', 500, '内置框架不能包含真实学生档案或初始化记录。');
  const profile = resources.find(item => item.file === '模板/学习档案模板.md').bytes;
  const version = JSON.parse(await fs.readFile(path.join(skill, 'package.json'), 'utf8')).version;
  const readme = language === 'en' ? ENGLISH_LEARNING_README : LEARNING_README;
  const selected = resources.filter(item => isDshProjectFile(item.file)).map(item => item.file === 'README.md' ? { ...item, bytes: Buffer.from(readme) } : item);
  const projectFiles = Object.fromEntries(selected.map(item => [item.file, hash(item.bytes)]));
  return { resources: selected, profile, projectFiles, version };
}

// DSH 0.4 workspaces may include extra directories. Only the default
// environment's main directory belongs to the learning session.
export function workspaceDirectory(registry, item) {
  if (item?.defaultEnvironmentId != null) {
    return registry.environments?.mainDirectory?.(item.defaultEnvironmentId);
  }
  return item?.path;
}

export function createLearningSpacesService({ registry, pickDirectory, skill = SKILL } = {}) {
  if (typeof registry?.get !== 'function') throw Error('Learning spaces require the official workspace registry.');
  const operations = new Map();
  let pickerBusy = false;
  const registered = () => typeof registry.list === 'function' ? registry.list() : [];
  const view = (item, inspected) => ({ workspaceId: item.id, title: item.title || path.basename(inspected.path), ...inspected });
  async function library() {
    const items = [], seen = new Set();
    for (const item of registered()) {
      const directory = workspaceDirectory(registry, item);
      if (!item?.id || !directory) continue;
      const inspected = await inspectLearningSpace(directory);
      if (!inspected || seen.has(canonicalKey(inspected.path))) continue;
      seen.add(canonicalKey(inspected.path)); items.push(view(item, inspected));
    }
    return { items };
  }
  async function resolveWorkspace(workspaceId) {
    const item = typeof workspaceId === 'string' && workspaceId.length <= 256 ? registry.get(workspaceId) : null;
    const directory = workspaceDirectory(registry, item);
    if (!directory) fail('WORKSPACE_NOT_FOUND', 404, '该学习空间已移除，请重新导入。');
    const inspected = await inspectLearningSpace(directory);
    if (!inspected) fail('NOT_STG_WORKSPACE', 409, '这不是有效的 StepsToGreat 学习文件夹，请返回学习空间创建或导入。');
    return view({ ...item, id: workspaceId }, inspected);
  }
  async function register(directory) {
    const { space: inspected, reason } = await inspectFolder(directory);
    if (!inspected) fail('NOT_STG_WORKSPACE', 400, importHints[reason] + ' 未修改或登记该文件夹。', { reason });
    for (const item of registered()) {
      const root = workspaceDirectory(registry, item);
      if (!root) continue;
      const existing = await fs.realpath(root).catch(() => null);
      if (existing && canonicalKey(existing) === canonicalKey(inspected.path)) return view(item, inspected);
    }
    const item = await registry.create(inspected.path, path.basename(inspected.path));
    return view(item, inspected);
  }
  async function choose(signal) {
    signal?.throwIfAborted();
    if (typeof pickDirectory !== 'function') fail('PICKER_UNAVAILABLE', 503, '当前宿主没有文件夹选择器，请在 DSH 桌面版打开学习入口。');
    let directory;
    try { directory = await pickDirectory(signal || new AbortController().signal); }
    catch (error) {
      if (signal?.aborted) throw error;
      // A structured picker error already explains the real cause (no picker,
      // denied permission, cancelled dialog); do not replace it with a
      // generic message that hides which condition applies.
      if (typeof error?.code === 'string' && Number.isInteger(error.status)) throw error;
      fail('PICKER_UNAVAILABLE', 503, '无法打开系统文件夹选择器，请在 DSH 桌面版重试。');
    }
    signal?.throwIfAborted();
    return directory;
  }
  function operate(kind, input, options, action) {
    validateInput(input, kind === 'create');
    const fingerprint = hash(JSON.stringify({ kind, name: input.name, language: input.language || 'zh' }));
    const previous = operations.get(input.operationId);
    if (previous) {
      if (previous.fingerprint !== fingerprint) fail('OPERATION_CONFLICT', 409, '该操作标识已用于另一项学习操作。');
      return previous.task;
    }
    if (pickerBusy) fail('PICKER_BUSY', 409, '已有学习文件夹选择窗口，请先完成或取消该窗口。');
    pickerBusy = true;
    const task = Promise.resolve().then(() => action(options?.signal)).finally(() => { pickerBusy = false; });
    operations.set(input.operationId, { fingerprint, task });
    // Keep bounded idempotent responses, including cancelled/failed requests.
    if (operations.size > 128) operations.delete(operations.keys().next().value);
    return task;
  }
  return {
    library, resolveWorkspace,
    importLearning(input, options) {
      return operate('import', input, options, async signal => {
        const directory = await choose(signal);
        if (!directory) return { cancelled: true };
        return { cancelled: false, workspace: await register(directory), imported: true };
      });
    },
    createLearning(input, options) {
      return operate('create', input, options, async signal => {
        const resources = await resourcesAt(skill, input.language); // Verify everything before creating any user file.
        const directory = await choose(signal);
        if (!directory) return { cancelled: true };
        const parent = await fs.realpath(directory);
        if (!(await fs.stat(parent)).isDirectory()) fail('INVALID_PATH', 400, '请选择一个父文件夹。');
        const destination = path.join(parent, input.name);
        signal?.throwIfAborted();
        try { await fs.mkdir(destination); }
        catch (error) {
          if (error.code === 'EEXIST') fail('LEARNING_FOLDER_EXISTS', 409, '同名文件夹已经存在。请换一个学习名称；导入已有学习请使用“导入已有”入口。原文件夹未修改。');
          throw filesystemError(error);
        }
        // Once writes begin, finish the initialization even if the client disconnects.
        // A marker prevents a partial folder from being mistaken for an importable project.
        try {
          const root = await fs.realpath(destination);
          const entry = await fs.lstat(destination);
          if (!entry.isDirectory() || entry.isSymbolicLink() || canonicalKey(root) !== canonicalKey(destination)) fail('INVALID_PATH', 400, '新建目录在初始化前发生变化，已停止写入。');
          await fs.writeFile(path.join(root, '.stg-initializing'), input.operationId, { flag: 'wx' });
          const write = async (file, bytes) => {
            const entry = await fs.lstat(destination);
            if (!entry.isDirectory() || entry.isSymbolicLink() || canonicalKey(await fs.realpath(destination)) !== canonicalKey(root)) fail('INVALID_PATH', 400, '学习目录在初始化期间发生变化，已停止写入。');
            const dirname = path.posix.dirname(file);
            const folder = dirname === '.' ? root : await ensureDirectory(root, dirname);
            await fs.writeFile(path.join(folder, path.posix.basename(file)), bytes, { flag: 'wx' });
          };
          for (const { file, bytes } of resources.resources) await write(file, bytes);
          await write(PROFILE, resources.profile);
          await ensureDirectory(root, '我的学习/学科');
          await write('.steps2great.json', JSON.stringify({ version: 1, skill: 'steps2great', skillVersion: resources.version, workspaceMode: 'standalone', scaffold: 'dsh', initializedAt: new Date().toISOString(), projectFiles: resources.projectFiles }, null, 2) + '\n');
          await fs.unlink(path.join(root, '.stg-initializing'));
          const workspace = await register(root);
          return { cancelled: false, workspace, initialized: true };
        } catch (error) {
          fail('LEARNING_SETUP_INCOMPLETE', 500, '学习文件夹已保留，但初始化或登记未完成。请检查磁盘权限与空间；不要覆盖原文件夹。若初始化已完整完成，可使用“导入已有”重新登记。', { createdPath: destination, reason: error.code || 'UNKNOWN' });
        }
      });
    },
  };
}
