import { tr } from './i18n.js';
/** Shared by the form and host. The host still validates the final path. */
export function validateLearningName(name) {
  if (typeof name !== 'string' || !name.trim()) return tr('请填写学习空间名称。', "Name your learning space.");
  if (name !== name.trim()) return tr('学习空间名称不能以空格开头或结尾。', "Remove spaces at the beginning or end of the name.");
  if (name.length > 80) return tr('学习空间名称最多 80 个字符。', "Use at most 80 characters.");
  if (name.isWellFormed && !name.isWellFormed()) return tr('名称包含无效字符，请重新输入。', "Invalid characters in the name. Please try again.");
  if (name.startsWith('.')) return tr('学习空间名称不能以句点（.）开头。', "The name cannot begin with a period.");
  if (/[\\/]/.test(name)) return tr('学习空间名称不能包含斜杠（/）或反斜杠（\\）。', "Remove slashes and backslashes from the name.");
  if (/[<>:"|?*\u0000-\u001f]/.test(name)) return tr('学习空间名称不能包含 < > : " | ? * 或控制字符。', "Remove reserved punctuation and control characters from the name.");
  if (name.endsWith('.')) return tr('学习空间名称不能以句点（.）结尾。', "The name cannot end with a period.");
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)) return tr('这是 Windows 保留名称，请换一个名称。', "Windows reserves this name. Choose another.");
  if (/^(node_modules|vendor|release)$/i.test(name)) return tr('这个名称用于内部文件，请换一个学习名称。', "This name is reserved for internal files. Choose another.");
  return '';
}
