import { tr, isEnglish } from '../i18n.js';
// Both the editor's non-React node view and the conversation use these controls.
// Keep the buttons mounted while the learner moves between steps.
export function createStepGuide(doc, steps, select, { walkthrough = true } = {}) {
  const make = (tag, cls, text = '') => {
    const el = doc.createElement(tag);
    el.className = cls;
    if (tag === 'button') el.type = 'button';
    if (text) el.textContent = text;
    return el;
  };
  const root = make('div', 'stgv-guide');
  const nav = make('nav', 'stgv-stepper');
  nav.setAttribute('aria-label', tr('图解步骤', "Diagram steps"));
  const prev = make('button', 'stgv-step-btn stgv-step-prev', tr('上一步', "Previous"));
  const next = make('button', 'stgv-step-btn stgv-step-next');
  const track = make('div', 'stgv-dots');
  const caption = make('div', 'stgv-walk-caption');
  const title = make('strong', 'stgv-walk-label');
  const body = make('span', 'stgv-walk-body');
  const extra = make('span', 'stgv-walk-extra');
  caption.setAttribute('aria-live', 'polite');
  caption.setAttribute('aria-atomic', 'true');
  caption.append(title, body, extra);
  const count = steps.length;
  const labels = walkthrough && count <= 4 && steps.every(s => s.label && [...s.label].length <= 12);
  if (labels) root.classList.add('stgv-guide-labeled');
  if (count > 6) root.classList.add('stgv-guide-many');
  let current = 0;
  const buttons = steps.map((s, i) => {
    const btn = make('button', 'stgv-dot');
    const name = s.label || s.say || s.detail;
    btn.title = name || (isEnglish() ? `Step ${i + 1}` : `第 ${i + 1} 步`);
    btn.setAttribute('aria-label', (isEnglish() ? `Step ${i + 1}${name ? '，' + name : ''}` : `第 ${i + 1} 步${name ? '，' + name : ''}`));
    btn.append(make('span', 'stgv-dot-index', String(i + 1)));
    if (labels) btn.append(make('span', 'stgv-dot-label', s.label));
    btn.addEventListener('click', () => select(i));
    track.append(btn);
    return btn;
  });
  prev.addEventListener('click', () => select(Math.max(0, current - 1)));
  next.addEventListener('click', () => select((current + 1) % count));
  track.addEventListener('keydown', e => {
    const index = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: count - 1 }[e.key];
    if (!Number.isInteger(index)) return;
    e.preventDefault();
    e.stopPropagation();
    const target = Math.max(0, Math.min(count - 1, index));
    select(target);
    buttons[target].focus({ preventScroll: true });
  });
  nav.append(prev, track, next);
  if (walkthrough) root.append(caption);
  root.append(nav);

  function update(index, embeddedText = '') {
    current = index;
    const step = steps[index];
    if (walkthrough) {
      // data-say may contain just a short diagram annotation. A different
      // explanation or a separate "why" from the tutor should still be readable.
      const compact = text => String(text || '').replace(/^[①-⑳]\s*/, '').replace(/\s+/g, '');
      const inGraph = compact(embeddedText);
      const seen = new Set([compact(step.label), inGraph, '']);
      const lines = [];
      for (const line of [step.say, step.detail]) {
        const key = compact(line);
        if (seen.has(key)) continue;
        seen.add(key);
        lines.push(line);
      }
      title.textContent = step.label || '';
      body.textContent = lines[0] || '';
      extra.textContent = lines[1] || '';
      caption.hidden = !step.label && !lines.length;
      caption.classList.toggle('stgv-label-only', !lines.length);
    }
    prev.disabled = index === 0;
    const last = index === count - 1;
    next.className = 'stgv-step-btn ' + (last ? 'stgv-step-replay' : 'stgv-step-next');
    next.textContent = last ? tr('重看', "Replay") : tr('下一步', "Next");
    buttons.forEach((btn, i) => {
      btn.setAttribute('aria-current', i === index ? 'step' : 'false');
      btn.classList.toggle('stgv-past', i < index);
      btn.tabIndex = i === index ? 0 : -1;
    });
  }
  return { root, update };
}

// Use one common scale, including when all values are fractional or zero.
export function barSeries(items) {
  const max = Math.max(...items.map(item => item.value));
  return items.map(item => max > 0 ? 100 * (item.value / max) : 0);
}

export function relativeValue(value, base) {
  if (!(base > 0)) return '';
  const ratio = value / base;
  if (!Number.isFinite(ratio)) return '';
  if (!value) return tr('0 倍', "0×");
  if (ratio < 0.001) return tr('< 0.001 倍', "< 0.001×");
  const rounded = Number(ratio.toPrecision(3));
  return (isEnglish() ? `${rounded === ratio ? '' : '≈ '}${rounded}×` : `${rounded === ratio ? '' : '≈ '}${rounded} 倍`);
}
