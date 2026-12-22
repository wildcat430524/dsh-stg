import { tr, isEnglish } from '../i18n.js';
import { progressLabel, roundLabel } from './learning-labels.js';
import React, { useEffect, useId, useRef, useState } from 'react';
import { SlidingIndicator } from './Motion.jsx';
import { CoursePicker } from './CoursePicker.jsx';
import { Icon } from './Navigation.jsx';
import { Markdown } from './Markdown.jsx';
import { teachingChoices, progressExcerpt } from './lesson-navigation.js';
import { roundToken } from '../round.js';

export function LessonAccessBar({ view, progressPage, modelCount = 0, onView, onProgress }) {
  const active = progressPage || view;
  const tabs = [
    ['read', 'book', tr('阅读', 'Read'), tr('阅读教学引导', 'Read study guide')],
    ['answer', 'edit', tr('作答', 'Answers'), tr('学生回答', 'Answer questions')],
    ['review', 'history', tr('复习', 'Review'), tr('复习作答与反馈', 'Review answers and feedback')],
    ['chapter', 'chapter', tr('当前章节进度', 'Chapter progress'), null, tr('章节', 'Chapter')],
    ['overall', 'progress', tr('总体进度', 'Overall progress'), null, tr('总览', 'Overall')],
    ['models', 'bookmark', tr('思维模型', 'Mental models'), null, tr('模型', 'Models')],
  ];
  function activate(id) {
    if (['read', 'answer', 'review'].includes(id)) onView(id);
    else if (id !== active) onProgress(id);
  }
  function handleKey(event, index) {
    const last = tabs.length - 1;
    const next = { Home: 0, End: last, ArrowLeft: index ? index - 1 : last, ArrowRight: index === last ? 0 : index + 1 }[event.key];
    if (next == null || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    event.currentTarget.parentElement.querySelectorAll('[role=tab]')[next].focus();
    activate(tabs[next][0]);
  }
  return <nav className="stgw-document-access" aria-label={tr("课程导航", "Lesson navigation")}>
    <div className="stgw-page-tabs" role="tablist" aria-label={tr("学习视图", "Study views")}>
      {tabs.map(([id, icon, label, hint, short], index) =>
        <button key={id} type="button" role="tab" id={`stgw-view-${id}`} aria-controls="stgw-view-panel"
          data-short={short} tabIndex={active === id ? 0 : -1} aria-selected={active === id} aria-label={label} title={hint || label}
          onClick={() => activate(id)} onKeyDown={event => handleKey(event, index)}>
          <Icon name={icon} size={16}/><span className="stgw-tab-label">{label}</span>
          {id === 'models' && modelCount > 0 && <span className="stgw-tab-count" aria-hidden="true">{modelCount}</span>}
        </button>)}
      <SlidingIndicator value={active} selector="[role=tab][aria-selected=true]"/>
    </div>
  </nav>;
}

export function LessonLocation({ courses, course, currentCourseId, path, roundId, onCourse, onRound }) {
  return <div className="stgw-lesson-location">
    {courses.length > 1 ? <CoursePicker courses={courses} course={course} currentCourseId={currentCourseId} onSelect={onCourse}/>
      : course ? <span className="stgw-course-name" title={course.title}>{course.title}</span>
      : <span className="stgw-empty-course-tag">{tr("待生成课程", "Waiting for a course")}</span>}
    {course && <TeachingRoundPicker key={course.id} course={course} path={path} roundId={roundId} onSelect={onRound}/>}
  </div>;
}

export function TeachingRoundPicker({ course, path, roundId, onSelect }) {
  const menuId = useId();
  const menu = useRef(null), trigger = useRef(null), initialEdge = useRef(null);
  const [open, setOpen] = useState(false);
  const choices = teachingChoices(course);
  const choiceIdentity = choices.map(item => `${item.id}:${item.path}`).join('\n');
  const selected = choices.find(item => item.id === roundId);
  const close = (restoreFocus = false) => {
    menu.current?.hidePopover();
    setOpen(false);
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
  };
  const placeAndFocus = (edge) => {
    const popup = menu.current, button = trigger.current;
    if (!popup || !button) return;
    const anchor = button.getBoundingClientRect();
    // Keep the round choices inside the visible host window.
    popup.style.maxHeight = `${Math.max(80, Math.max(innerHeight - anchor.bottom - 20, anchor.top - 20))}px`;
    const bounds = popup.getBoundingClientRect();
    popup.style.left = `${Math.max(12, Math.min(anchor.left, innerWidth - bounds.width - 12))}px`;
    popup.style.top = `${Math.max(12, anchor.bottom + bounds.height + 8 > innerHeight - 12 ? anchor.top - bounds.height - 8 : anchor.bottom + 8)}px`;
    setOpen(true);
    const items = [...popup.querySelectorAll('[role=menuitemradio]')];
    const target = edge === 'last' ? items.at(-1) : edge === 'first' ? items[0] : items.find(item => item.getAttribute('aria-checked') === 'true') || items[0];
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
  };
  const show = edge => {
    initialEdge.current = edge;
    if (menu.current?.matches(':popover-open')) placeAndFocus(edge);
    else trigger.current?.click(); // Native invoker association also preserves pointer toggle after keyboard opening.
  };
  useEffect(() => { close(); }, [path, roundId, choiceIdentity]);
  useEffect(() => {
    const popup = menu.current, button = trigger.current;
    if (!popup || !button) return;
    // The host supplies React 18, which does not dispatch React's onToggle for
    // popovers. Use DOM events and the native invoker attribute in both runtimes.
    button.setAttribute('popovertarget', menuId);
    const toggle = event => {
      setOpen(event.newState === 'open');
      if (event.newState === 'open') placeAndFocus(initialEdge.current);
      initialEdge.current = null;
    };
    popup.addEventListener('toggle', toggle);
    const resize = () => close();
    // Close on real scrolling intent only. A programmatic scroll (restoring the
    // reading position or landing on the recorded round heading) also fires
    // `scroll`; treating that as a close request would dismiss a menu the reader
    // just opened. Wheel and touch are unambiguous user gestures.
    const scroll = event => { if (!menu.current?.contains(event.target)) close(); };
    window.addEventListener('resize', resize);
    document.addEventListener('wheel', scroll, { capture: true, passive: true });
    document.addEventListener('touchmove', scroll, { capture: true, passive: true });
    return () => { popup.removeEventListener('toggle', toggle); window.removeEventListener('resize', resize); document.removeEventListener('wheel', scroll, true); document.removeEventListener('touchmove', scroll, true); };
  }, [!!choices.length, menuId]);
  if (!choices.length) return null;
  const overview = tr('教学总入口', 'Course overview');
  const items = [{ id: '', title: overview }, ...choices];
  const selectedTitle = roundLabel(selected?.title) || overview;
  return <>
    <button ref={trigger} type="button" className="stgw-round-trigger" aria-label={tr("切换本课教学轮次", "Switch round")} aria-haspopup="menu" aria-controls={menuId} aria-expanded={open}
      title={selectedTitle} aria-description={selectedTitle}
      onKeyDown={event => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); show(event.key === 'ArrowUp' ? 'last' : 'first'); } }}>
      <span>{selected ? roundLabel(roundToken(selected.title)) || selectedTitle : tr('总览', 'Overview')}</span><svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    <div ref={menu} id={menuId} popover="auto" role="menu" aria-label={tr("本课教学轮次", "Rounds in this course")} className="stgw-round-menu"
      onKeyDown={event => {
        if (event.isComposing) return;
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); return; }
        if (event.key === 'Tab') { close(); return; }
        const buttons = [...menu.current.querySelectorAll('[role=menuitemradio]')];
        const index = buttons.indexOf(document.activeElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : event.key === 'ArrowDown' ? (index + 1) % buttons.length : event.key === 'ArrowUp' ? (index - 1 + buttons.length) % buttons.length : null;
        if (next !== null) { event.preventDefault(); buttons[next]?.focus(); }
      }}>
      <div className="stgw-round-menu-heading" role="presentation"><span>{tr("教学轮次", "Rounds")}</span><small>{course.title}</small></div>
      {items.map((item, index) => {
        const checked = (selected?.id || '') === item.id;
        return <React.Fragment key={item.id}>{index === 1 && <div role="separator" className="stgw-round-divider"/>}<button type="button" role="menuitemradio" aria-checked={checked} tabIndex={-1} onClick={() => { close(true); onSelect(item.id ? item : null); }}>
          <span className="stgw-round-mark" aria-hidden="true"><Icon name={index ? "file" : "book"} size={13}/></span><span className="stgw-round-label">{roundLabel(item.title)}</span><span className="stgw-round-check" aria-hidden="true">{checked && <Icon name="check" size={14}/>}</span>
        </button></React.Fragment>;
      })}
    </div>
  </>;
}

const MASTERY_PATTERN = /^([^\r\n]+) · (\d+) \/ (\d+) ([^（\s]+)已掌握(?:（(\d+) ([^（\s）]+)待记录）)?$/;

function parseMasteryCount(status) {
  const match = String(status || '').trim().match(MASTERY_PATTERN);
  if (!match) return null;
  const complete = Number(match[2]), total = Number(match[3]);
  if (!Number.isSafeInteger(complete) || !Number.isSafeInteger(total) || total < 1 || complete > total) return null;
  const percent = Math.round((complete / total) * 1000) / 10;
  return {
    complete,
    total,
    unit: match[4],
    pending: match[5] == null ? null : Number(match[5]),
    pendingUnit: match[6] || match[4],
    percent,
    percentLabel: Number.isInteger(percent) ? `${percent}%` : `${percent.toFixed(1)}%`,
  };
}

/** More steps than this read as noise, so longer courses keep the plain bar. */
const MAX_STEPS = 24;

export function LearningProgressPage({ kind, data, course, workspaceId, onOpenProfile, onNavigate }) {
  const title = kind === 'chapter' ? tr('当前章节进度', "Chapter progress") : tr('总体进度', "Overall progress");
  const otherCourse = kind === 'chapter' && Boolean(course) && data?.current?.courseId !== course.id;
  const excerpt = otherCourse ? '' : progressExcerpt(data?.profile?.content, kind);
  const status = data?.progress?.[kind] || '尚未记录';
  const count = otherCourse ? null : parseMasteryCount(status);
  const statusText = otherCourse ? tr('非当前课程，具体记录请查看该课的教学与回答。', 'This course is not active. Open its guide and answers to see earlier work.') : progressLabel(status, count);
  return <section className="stgw-progress-page" aria-label={title}>
    <h1>{title}</h1>
    <section className="stgw-progress-card" data-progress-state={count ? 'counted' : 'unrecorded'} role="group" aria-label={title}>
      <div className="stgw-progress-card-head">
        <span className="stgw-progress-card-label">{kind === 'chapter' ? (course?.title || tr('当前章节', "Current chapter")) : tr('已记录的学习进度', "Recorded progress")}</span>
        <p className="stgw-progress-summary stgw-progress-card-status">{statusText}</p>
      </div>
      {count ? <>
        {/* The records say how many are mastered, not which, so the steps carry no names. */}
        <div className="stgw-progress-track" data-steps={count.total <= MAX_STEPS ? count.total : undefined} style={{ '--steps': count.total }} role="progressbar" aria-valuemin={0} aria-valuemax={count.total} aria-valuenow={count.complete} aria-valuetext={statusText}>
          {count.total <= MAX_STEPS
            ? Array.from({ length: count.total }, (_, n) => <i key={n} data-step={n < count.complete ? 'done' : n === count.complete ? 'next' : 'ahead'} style={{ '--n': n }}/>)
            : <span className="stgw-progress-bar" style={{ width: `${count.percent}%` }}/>}
        </div>
        <div className="stgw-progress-meta">
          <span className="stgw-progress-chip">{count.percentLabel}</span>
          {count.pending != null && <span className="stgw-progress-pending">{count.pending} {tr(count.pendingUnit + '待记录', 'pending')}</span>}
        </div>
      </> : <p className="stgw-progress-card-note">{kind === 'chapter' ? tr('学习档案中的当前轮次与状态。', "Current round and status from your learning profile.") : tr('导师更新学习档案后，这里会同步最新掌握记录。', "Mastery records will appear when your tutor updates your learning profile.")}</p>}
    </section>
    {excerpt ? <Markdown content={excerpt} path={data.profile.path} workspaceId={workspaceId} onOpenDocument={onNavigate}/> : <p className="stgw-muted">{tr("暂无更多进度记录，导师更新文件后会自动刷新。", "No more records yet. This view refreshes when your tutor updates the files.")}</p>}
    {data?.profile?.path && <button className="stgw-outline-button" onClick={onOpenProfile}>{tr("打开完整学习档案", "Open full profile")}</button>}
  </section>;
}

export const lessonNavigationCSS = `
.stgw-document-access{flex-shrink:0;min-width:0}.stgw-tab-count{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;margin-left:5px;padding:0 5px;border-radius:999px;background:var(--stgw-soft);color:var(--stgw-muted);font-size:10px;font-weight:500;vertical-align:middle}.stgw-course-picker{max-width:220px;min-width:0;background:var(--stgw-bg);color:var(--stgw-muted);border:1px solid var(--stgw-line);border-radius:7px;padding:6px 9px;font:12px system-ui;overflow:hidden;text-overflow:ellipsis}.stgw-lesson-heading{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.stgw-lesson-heading .stgw-lesson-title{margin:5px 0!important}.stgw-progress-page{max-width:960px;margin:auto;padding:35px 40px 60px}.stgw-progress-page>small{color:var(--stgw-faint)}.stgw-progress-page>h1{font-size:25px;font-weight:550;margin:10px 0 20px}.stgw-progress-summary{padding:14px 17px;border:1px solid var(--stgw-line);border-radius:8px;color:var(--stgw-muted);font-size:13px}.stgw-progress-page .stgw-markdown{margin:24px 0}.stgw-root select:focus-visible{outline:2px solid var(--stgw-accent);outline-offset:2px}@media(max-width:700px){.stgw-progress-page{padding:25px 22px 45px}}

.stgw-root .stgw-lesson-location .stgw-round-trigger{display:flex;align-self:center;align-items:center;gap:6px;min-height:28px;max-width:40%;padding:4px 8px;border:1px solid var(--stgw-line);border-radius:6px;background:var(--stgw-paper);font-size:11px;color:var(--stgw-muted)}
.stgw-round-trigger span{min-width:0;overflow:hidden;text-overflow:ellipsis}.stgw-round-trigger svg{flex-shrink:0}
.stgw-root .stgw-round-trigger:hover,.stgw-root .stgw-lesson-location .stgw-round-trigger[aria-expanded=true]{background:var(--stgw-bg);color:var(--stgw-ink);border-color:var(--stgw-line)}
.stgw-round-trigger svg{transition:transform .15s}.stgw-round-trigger[aria-expanded=true] svg{transform:rotate(180deg)}
.stgw-root .stgw-round-menu{position:fixed;inset:auto;margin:0;padding:6px;width:min(320px,calc(100vw - 24px));box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--stgw-line);border-radius:13px;background:var(--stgw-bg);color:var(--stgw-ink);box-shadow:0 10px 40px #00000018,0 2px 8px #0000000a;font-family:inherit;scrollbar-width:thin}
.stgw-round-menu::backdrop{background:transparent}
.stgw-round-menu-heading{display:flex;flex-direction:column;gap:4px;padding:9px 10px 13px;font-size:12px;font-weight:600;letter-spacing:.02em}
.stgw-round-menu-heading small{font-size:11px;font-weight:400;color:var(--stgw-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:0}
.stgw-root .stgw-round-menu button{display:flex;align-items:center;gap:10px;width:100%;min-height:40px;padding:9px 10px;text-align:left;white-space:normal;border:0;border-radius:7px;background:transparent;color:var(--stgw-muted);font:12px/1.5 system-ui}
.stgw-root .stgw-round-menu button:hover,.stgw-root .stgw-round-menu button:focus-visible{background:var(--stgw-soft);color:var(--stgw-ink);outline:0;box-shadow:inset 0 0 0 1px var(--stgw-line)}
.stgw-root .stgw-round-menu button[aria-checked=true]{background:var(--stgw-active);color:var(--stgw-accent)}
.stgw-round-mark{flex-shrink:0;width:24px;font-size:10px;font-variant-numeric:tabular-nums;opacity:.7;text-align:center}
.stgw-round-label{flex:1;min-width:0;overflow-wrap:anywhere}.stgw-round-check{width:14px;font-size:13px;flex-shrink:0}.stgw-round-divider{height:1px;background:var(--stgw-line);margin:5px 10px}
@media(prefers-reduced-motion:reduce){.stgw-round-trigger svg{transition:none}}
`;
