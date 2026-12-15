import { isEnglish } from '../i18n.js';
import { roundKey } from '../round.js';

// Only label protocol-owned values. Titles, file paths and Markdown stay
// verbatim, and all comparisons and writes still use the original tokens.
export function roundLabel(value) {
  if (!isEnglish() || !value) return value;
  if (!/^(?:第[一二三四五六七八九十\d]+轮|费曼(?:诊断)?轮|摸底轮)(?:教学(?:引导)?)?$/.test(value)) return value;
  const key = roundKey(value);
  if (key === '摸底轮') return 'Placement';
  if (key.startsWith('费曼')) return 'Feynman check';
  const number = key.match(/^第(\d+)轮$/)?.[1];
  return number ? `Round ${number}` : value;
}

const statuses = new Map(Object.entries({
  尚未记录: 'No record yet', 待记录: 'Pending', 待作答: 'Awaiting answers',
  待评估: 'Awaiting review', 待复评: 'Awaiting another review', 进行中: 'In progress',
  已掌握: 'Mastered', 部分掌握: 'Partly mastered', 未掌握: 'Not yet mastered',
  已完成: 'Completed', 未开始: 'Not started', 暂停: 'Paused', 已暂停: 'Paused',
  未评估: 'Not yet reviewed', 全部通过: 'All passed', 未通过: 'Not passed',
  等待学生作答: 'Awaiting answers', 等待导师评估: 'Awaiting tutor review',
}));

export function progressLabel(value, count) {
  if (!isEnglish()) return value;
  if (count) {
    const scope = value.split(' · ')[0];
    const label = scope === '学习档案' ? 'Learning profile' : scope === '课程路线' ? 'Course plan' : scope;
    return `${label} · ${count.complete} of ${count.total} mastered${count.pending ? ` (${count.pending} pending)` : ''}`;
  }
  return value.split(' · ').map(part => statuses.get(part) || roundLabel(part)).join(' · ');
}

export function workspaceNotice(value) {
  if (!isEnglish() || !value) return value;
  if (value.startsWith('学习档案尚未开始')) return 'The learning profile is still blank.';
  if (value.startsWith('学习档案里没有找到')) return 'The learning profile has no current handoff section.';
  if (value.startsWith('未找到标准的')) return 'Using an alternate profile location. ' + value.split('改用 ').at(-1).replace(/。$/, '');
  if (value.startsWith('未找到学习档案')) return 'No learning profile found. Check the location of 00-学习档案.md.';
  if (value.startsWith('教学文档与回答文档')) return 'The guide and answers refer to different courses. Check the current handoff.';
  if (value.startsWith('学习档案轮次')) return 'The round in the learning profile was not found in this course. Check the current handoff.';
  if (value.startsWith('目录层级过深')) return 'Some folders were too deeply nested to display.';
  if (value.startsWith('工作台偏好')) return 'Couldn’t read your preferences. The original file is intact.';
  const path = value.split('：').slice(1).join('：');
  if (value.startsWith('跳过不安全路径')) return 'Skipped unsafe path: ' + path;
  if (value.startsWith('无法读取：')) return 'Couldn’t read: ' + path;
  if (/^(?:教学文档|回答文档)/.test(value)) {
    const field = value.startsWith('教学') ? 'Study guide' : 'Answer sheet';
    return field + ' link missing or unavailable in the profile.' + (path ? ' ' + path : '');
  }
  if (value.startsWith('学习档案无法读取') || value.startsWith('读取学习档案')) return 'Couldn’t read the learning profile.';
  if (value.startsWith('读取工作区目录')) return 'Couldn’t open the workspace folder.';
  const document = value.match(/^无法(?:解析(?:课程|回答)文档|读取回答文档轮次) (.*?)：/);
  return document ? 'Couldn’t read lesson data from ' + document[1] : value;
}
