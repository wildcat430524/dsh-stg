import { tr } from '../i18n.js';
// Use the compiler's local indices, never selectors made from model-supplied IDs.
// Only actual arrows take part (unlabelled concept spokes aren't directional).
export function attachRelations(stage, svg) {
  const nodes = new Map();
  for (const el of svg.querySelectorAll('g[data-vn]')) {
    const key = el.dataset.vn;
    if (!/^\d{1,2}$/.test(key)) continue;
    const text = [...el.querySelectorAll('text')].map(t => t.textContent.trim()).filter(Boolean);
    if (text.length) nodes.set(key, { el, name: text[0], label: text.join(' · ') });
  }
  if (nodes.size < 2) return;
  const edges = [];
  for (const el of svg.querySelectorAll('g[data-ve]')) {
    const [from, to] = el.dataset.ve.split('-');
    if (nodes.has(from) && nodes.has(to)) edges.push({ el, from, to, line: Boolean(el.querySelector('path')) });
  }
  if (!edges.some(e => e.line)) return;

  const doc = stage.ownerDocument;
  const legend = doc.createElement('div');
  legend.className = 'stgv-relations';
  const status = doc.createElement('span');
  status.setAttribute('role', 'status');
  const reset = doc.createElement('button');
  reset.type = 'button';
  reset.textContent = tr('显示全部', "Show all");
  legend.append(status, reset);
  stage.append(legend);
  stage.setAttribute('role', 'group');
  // A step can hide nodes and edges. Rebuild adjacency from visible marks only
  // so tracing a relationship never reveals a later answer.
  let active = null;
  function focus(key) {
    active = key;
    const valid = edges.filter(e => !e.el.closest('.stgv-off') &&
      !nodes.get(e.from).el.closest('.stgv-off') && !nodes.get(e.to).el.closest('.stgv-off'));
    const links = valid.filter(e => e.line);
    const adjacent = new Set();
    const incoming = new Set(), outgoing = new Set();
    for (const e of links) {
      if (e.from === active) { adjacent.add(e.to); outgoing.add(e.to); }
      if (e.to === active) { adjacent.add(e.from); incoming.add(e.from); }
    }
    for (const { el, from, to } of edges) {
      const linked = active !== null && (from === active || to === active);
      el.classList.toggle('stgv-faint', active !== null && !linked);
      el.classList.toggle('stgv-linked', linked);
    }
    for (const [id, { el }] of nodes) {
      const enabled = links.some(e => e.from === id || e.to === id);
      el.classList.toggle('stgv-faint', active !== null && id !== active && !adjacent.has(id));
      if (enabled) {
        el.setAttribute('role', 'button');
        el.setAttribute('aria-pressed', String(id === active));
        el.setAttribute('tabindex', '0');
      } else {
        el.removeAttribute('role');
        el.removeAttribute('aria-pressed');
        el.removeAttribute('tabindex');
      }
    }
    legend.hidden = !links.length;
    reset.hidden = active === null;
    if (active === null) {
      status.textContent = tr('点选节点，查看直接相连的路径', "Select a node to see its connections");
    } else {
      const names = group => [...group].map(id => nodes.get(id).name).join('、');
      const current = doc.createElement('b');
      current.textContent = nodes.get(active).name;
      status.replaceChildren(incoming.size ? names(incoming) + ' → ' : '', current, outgoing.size ? ' → ' + names(outgoing) : '');
    }
  }
  for (const [id, { el, label }] of nodes) {
    el.setAttribute('aria-label', label);
    const toggle = event => {
      if (!el.hasAttribute('tabindex')) return;
      event.preventDefault();
      event.stopPropagation();
      focus(active === id ? null : id);
    };
    el.addEventListener('click', toggle);
    el.addEventListener('dblclick', e => e.stopPropagation());
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') toggle(e);
    });
  }
  function clear() { focus(null); }
  reset.addEventListener('click', () => {
    nodes.get(active)?.el.focus({ preventScroll: true });
    clear();
  });
  stage.addEventListener('stgv-step', clear);
  clear();
  return () => {
    stage.removeEventListener('stgv-step', clear);
    legend.remove();
  };
}

// Reflow the right margin of a sequence diagram underneath its timeline.
// The original SVG remains intact for zoom, bookmarks and wider containers.
export function attachSequenceNotes(stage, svg) {
  const notes = [...svg.querySelectorAll('g[data-vr]')];
  if (!notes.length || !svg.hasAttribute('data-vw')) return;
  const list = stage.ownerDocument.createElement('div');
  list.className = 'stgv-sequence-notes';
  const lines = notes.map(note => {
    const line = stage.ownerDocument.createElement('div');
    const number = stage.ownerDocument.createElement('b');
    number.textContent = note.dataset.vr;
    line.append(number, stage.ownerDocument.createTextNode(note.textContent));
    list.append(line);
    return line;
  });
  function sync() {
    notes.forEach((note, i) => {
      lines[i].hidden = !!note.closest('.stgv-off,.stgv-said-hide');
      lines[i].classList.toggle('stgv-current-note', note.classList.contains('stgv-now'));
    });
  }
  stage.append(list);
  stage.addEventListener('stgv-step', sync);
  sync();
  return () => {
    stage.removeEventListener('stgv-step', sync);
    list.remove();
  };
}
