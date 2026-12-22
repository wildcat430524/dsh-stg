import React, { useEffect, useId, useRef, useState } from 'react';
import { tr } from '../i18n.js';
import { Icon } from './Navigation.jsx';

/** Read the live headings only when requested. Keep the editor and selection intact. */
export function SectionPicker({ reader, scroll, path }) {
  const id = useId(), button = useRef(null), popup = useRef(null);
  const [headings, setHeadings] = useState([]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const menu = popup.current, trigger = button.current;
    trigger.setAttribute('popovertarget', id);
    function place() {
      if (!menu.matches(':popover-open')) return;
      const anchor = trigger.getBoundingClientRect();
      const below = innerHeight - anchor.bottom - 18, above = anchor.top - 18;
      menu.style.maxHeight = Math.max(80, Math.min(420, Math.max(below, above))) + 'px';
      menu.style.left = Math.max(10, Math.min(anchor.right - menu.offsetWidth, innerWidth - menu.offsetWidth - 10)) + 'px';
      menu.style.top = (below >= menu.offsetHeight || below >= above ? anchor.bottom + 6 : anchor.top - 6 - menu.offsetHeight) + 'px';
    }
    function toggle(event) {
      const visible = event.newState === 'open';
      setOpen(visible);
      if (!visible) { setHeadings([]); return; }
      const body = reader.current?.querySelector('.visual-document, :scope > .stgw-markdown');
      const rows = [...(body?.querySelectorAll('h1,h2,h3,h4') || [])].filter(el => el.textContent.trim() && !el.closest('[contenteditable=false]'));
      setHeadings(rows);
      place();
      menu.querySelector('button')?.focus({ preventScroll: true });
    }
    const observer = new ResizeObserver(place);
    observer.observe(menu);
    menu.addEventListener('toggle', toggle);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      menu.removeEventListener('toggle', toggle);
      window.removeEventListener('resize', place);
      if (menu.matches(':popover-open')) menu.hidePopover();
    };
  }, [id, reader, path]);
  function closeMenu() {
    popup.current.hidePopover();
    button.current.focus({ preventScroll: true });
  }
  function go(heading) {
    const viewport = scroll.current;
    closeMenu();
    if (!viewport) return;
    if (!heading) viewport.scrollTop = 0;
    else if (reader.current?.contains(heading)) {
      viewport.scrollTop += heading.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 18;
    }
  }
  return <>
    <button ref={button} className="stgw-icon stgw-section-trigger" type="button" aria-controls={id} aria-expanded={open}
      aria-label={tr('跳到小节', 'Jump to section')} title={tr('跳到小节', 'Jump to section')}><Icon name="list"/></button>
    <nav ref={popup} popover="auto" id={id} className="stgw-section-list" aria-label={tr('本页小节', 'Page sections')}
      onKeyDown={event => {
        const items = [...event.currentTarget.querySelectorAll('button')], n = items.indexOf(event.target);
        const next = { ArrowDown: (n + 1) % items.length, ArrowUp: (n + items.length - 1) % items.length, Home: 0, End: items.length - 1 }[event.key];
        if (next != null) { event.preventDefault(); items[next].focus(); }
        if (event.key === 'Escape') { event.stopPropagation(); event.preventDefault(); closeMenu(); }
      }}>
      <button type="button" onClick={() => go(null)}>{tr('回到页首', 'Top of page')}</button>
      {headings.map((el, index) => <button type="button" key={index} data-level={el.tagName} onClick={() => go(el)}>{el.textContent.trim()}</button>)}
      {!headings.length && <small>{tr('本页没有小节标题', 'No section headings on this page')}</small>}
    </nav>
  </>;
}

/** Course files number questions across rounds, so use the number in the title when it has one. */
export function questionNumber(title, index) {
  return String(title || '').match(/^\s*(?:问题|题目?|第|Question|Q)\s*(\d{1,3})(?!\d)/i)?.[1] || String(index + 1);
}

export function AnswerGuide({ round, questions, answers, onJump }) {
  const filled = questions.map(q => !!(answers[q.id] ?? q.answer.value).trim());
  const next = filled.indexOf(false);
  const count = filled.filter(Boolean).length;
  return <div className="stgw-answer-guide">
    <div>
      {round && <small className="stgw-answer-round">{round}</small>}
      <strong>{tr('本轮作答', 'This round')}</strong>
      <span role="status">{tr('已填写 ', 'Filled in ')}{count} / {questions.length}</span>
      <p>{tr('保存会追加新作答，之前的回答和点评都会保留。', 'Saving adds an attempt and keeps earlier answers and feedback.')}</p>
    </div>
    <div role="group" aria-label={tr('跳到题目', 'Jump to question')}>
      {questions.map((q, index) => <button type="button" key={q.id} onClick={() => onJump(index)}
        data-filled={filled[index]} title={q.title} aria-label={q.title + (filled[index] ? tr('，已填写', ', filled in') : tr('，未填写', ', blank'))}>
        {filled[index] && <Icon name="check" size={13}/>}{questionNumber(q.title, index)}
      </button>)}
      <button type="button" onClick={() => onJump(next < 0 ? questions.length : next)}>
        {next < 0 ? tr('查看保存选项', 'Save options') : tr('去未答题', 'First blank')}<Icon name="arrow" size={12}/>
      </button>
    </div>
  </div>;
}
