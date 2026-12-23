import { memo, useId, useRef, useState } from 'react';
import type { Question as WorksheetQuestion } from '../../vendor/stg/learning-core.cjs';
import { changedAnswer } from '../../vendor/stg/learning-core.cjs';
import { tr } from '../i18n.js';
import { Markdown } from './Markdown.jsx';

interface QuestionProps {
  question: Pick<WorksheetQuestion, 'id' | 'prompt' | 'title' | 'answer'>;
  index: number;
  total: number;
  onJump: (index: number) => void;
  text: string;
  path: string;
  workspaceId: string;
  onNavigate: (path: string) => void;
  onAnswer: (id: string, text: string) => void;
}

// Preserve the mounted field while editing a sibling. A language change also
// replaces the localized question list, so translated labels are refreshed.
export const Question = memo(function Question({ question, index, total, onJump, text, onAnswer, path, workspaceId, onNavigate }: QuestionProps) {
  const onChange = (next: string) => onAnswer(question.id, next);
  const id = 'stgw-answer-' + useId();
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const [showPracticeHelp, setShowPracticeHelp] = useState(false);
  // The field starts from the latest saved answer; editing it prepares a new
  // attempt and the document keeps every earlier one.
  const saved = question.answer.value || '';
  const cleared = !!saved && !text.trim();
  // "问题 3：省略边界" already carries its number: show it as a label above the
  // topic, and keep the full title in the text. Only unnumbered titles get one.
  const numbered = question.title.match(/^\s*((?:问题|题目?|Question|Q)\s*\d{1,3}(?!\d)|第\s*\d{1,3}\s*题)(\s*[:：.、·-]?\s*)(.*)$/i);
  const changed = !!saved && changedAnswer(text, saved);
  function insertCodeFence() {
    const el = fieldRef.current;
    if (!el) { onChange(`${text}${text ? '\n' : ''}\`\`\`\n\n\`\`\``); return; }
    const start = el.selectionStart ?? text.length, end = el.selectionEnd ?? text.length;
    const selected = text.slice(start, end);
    const next = `${text.slice(0, start)}\n\`\`\`\n${selected}\n\`\`\`\n${text.slice(end)}`;
    onChange(next);
    requestAnimationFrame(() => {
      if (!fieldRef.current) return;
      const caret = start + 5 + selected.length;
      fieldRef.current.focus();
      fieldRef.current.setSelectionRange(caret, caret);
    });
  }
  return <section className="stgw-question" aria-label={question.title}>
    <div className="stgw-question-heading">
      {!numbered && <span className="stgw-question-number">{index + 1}</span>}
      <h2>{numbered?.[3] ? <><span className="stgw-question-label">{numbered[1]}<span className="stgw-sr">{numbered[2]}</span></span>{numbered[3]}</> : question.title}</h2>
    </div>
    <div className="stgw-question-prompt-box">
      <Markdown content={question.prompt} path={path} workspaceId={workspaceId} onOpenDocument={onNavigate}/>
    </div>
    <div className="stgw-answer-label-row">
      <label className="stgw-answer-label" htmlFor={id}>{tr("你的回答", "Your answer")}</label>
      {saved && <span className="stgw-answer-saved" data-changed={changed || cleared} id={`${id}-state`}>{cleared ? tr('已清空 · 已保存的回答不会被删除', "Cleared · Saved answers stay intact") : changed ? tr('已修改 · 保存后追加为新的一次作答，原答保留', "Edited · Saving adds an attempt and keeps your original") : question.answer.kind === 'saved' ? tr('已保存 · 可直接修改', "Saved · Edit anytime") : tr('文档中已有回答 · 可直接修改', "Answer on file · Edit anytime")}</span>}
      <button type="button" className="stgw-practice-toggle" aria-controls={`${id}-help`} aria-expanded={showPracticeHelp}
        onClick={() => setShowPracticeHelp(open => !open)}>
        {tr('练习怎么记？', 'What can I share?')}
      </button>
    </div>
    <div id={`${id}-help`} className="stgw-practice-help" hidden={!showPracticeHelp}>
      <ul>
        <li>{tr('写作、设计或编程时，摘出你改过的部分，说说想达到什么效果。', 'For writing, design or code, share the part you changed and the effect you wanted.')}</li>
        <li>{tr('做实验或练操作时，写下起始条件、关键步骤和实际结果。', 'For experiments or procedures, record the starting conditions, key steps and actual result.')}</li>
        <li>{tr('练对话时，写下当时的场景、对方的话和你的原话。', 'For conversation, describe the situation and quote both sides of the exchange.')}</li>
        <li>{tr('练乐器或动作时，记下从哪一拍、哪一秒开始不稳，再试一次有什么变化。', 'For music or movement, note when you lost the beat or balance and what changed on your next try.')}</li>
      </ul>
      {tr('这里只保存文字。写下文件名不会自动附上图片或录音。', 'This field saves text. Naming a file does not attach the image or recording.')}
    </div>
    <div className="stgw-answer-well">
      <textarea ref={fieldRef} id={id} value={text} aria-describedby={saved ? `${id}-state` : undefined} placeholder={tr("写下答案，贴一段作品或代码，也可以记录你试了什么、结果怎样…", "Write your answer, paste a work sample or code, or describe what you tried and what happened…")} onChange={event => onChange(event.target.value)} spellCheck={false}
        onKeyDown={event => {
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing) {
            event.preventDefault(); event.stopPropagation(); onJump(index + 1);
          }
        }}/>
      <div className="stgw-answer-well-chin">
        <button type="button" onClick={insertCodeFence}>{tr("插入代码块", "Insert code block")}</button>
        {(changed || cleared) && <button type="button" onClick={() => onChange(saved)}>{tr("撤回修改", "Undo changes")}</button>}
        <span>{text.length ? `${text.length} ${tr('字', text.length === 1 ? 'character' : 'characters')}` : tr('支持代码与 Markdown', "Code and Markdown supported")}</span>
        <button className="stgw-next-question" type="button" title="Ctrl + Enter" onClick={() => onJump(index + 1)}>
          {index + 1 < total ? tr('下一题', 'Next question') : tr('查看保存选项', 'Save options')}
        </button>
      </div>
    </div>
  </section>;
});
