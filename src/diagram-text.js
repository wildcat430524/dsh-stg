export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Estimate rendered pixel width of mixed CJK + ASCII string at `fontSize`. */
export function measureTextWidth(text, fontSize = 13) {
  let units = 0;
  for (const ch of String(text ?? '')) {
    const code = ch.codePointAt(0) || 0;
    if (code >= 0x2e80 || (code >= 0xff00 && code <= 0xffef)) units += 1.04;
    else if (ch === ' ') units += 0.34;
    else if (/[MWmw@#%&]/.test(ch)) units += 0.9;
    else if (/[A-Z]/.test(ch)) units += 0.68;
    else if (/[il1.,:;!|'`()[\]]/.test(ch)) units += 0.36;
    else units += 0.56;
  }
  return Math.ceil(units * fontSize);
}

/** Wrap mixed CJK/Latin text cleanly into at most `maxLines` lines within `maxWidth`. */
// Greedy line breaking: ASCII words/numbers stay together, CJK breaks per char.
function greedyLines(raw, maxWidth, fontSize) {
  const lines = [];
  let line = '';
  const tokens = raw.match(/[A-Za-z0-9_./:+-]+|\s+|./gu) || [];
  for (const tok of tokens) {
    const candidate = line ? line + tok : tok.trimStart();
    if (!candidate) continue;
    if (measureTextWidth(candidate, fontSize) <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line.trim()) lines.push(line.trim());
    line = tok.trimStart();
    // Long identifiers also occur *after* a short introductory word.
    if (measureTextWidth(line, fontSize) > maxWidth) {
      let chunk = '';
      for (const ch of line) {
        if (chunk && measureTextWidth(chunk + ch, fontSize) > maxWidth) {
          lines.push(chunk);
          chunk = '';
        }
        chunk += ch;
      }
      line = chunk;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

// Even out wrapped lines (like CSS text-wrap: balance): the narrowest width
// that needs no extra line, so a label never ends on a lone character.
function balanceLines(raw, lines, maxWidth, fontSize) {
  let lo = measureTextWidth(raw, fontSize) / lines.length;
  let hi = maxWidth;
  let best = lines;
  for (let i = 0; i < 8 && hi - lo > 1; i++) {
    const mid = (lo + hi) / 2;
    const trial = greedyLines(raw, mid, fontSize);
    if (trial.length <= lines.length) {
      best = trial;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return best;
}

export function wrapText(text, maxWidth, fontSize = 12, maxLines = 3) {
  const raw = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (!raw) return [];
  if (measureTextWidth(raw, fontSize) <= maxWidth) return [raw];
  const lines = greedyLines(raw, maxWidth, fontSize);
  if (lines.length <= maxLines) return lines.length > 1 ? balanceLines(raw, lines, maxWidth, fontSize) : lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 1 && measureTextWidth(`${last}…`, fontSize) > maxWidth) {
    last = Array.from(last).slice(0, -1).join('');
  }
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

export function renderMultilineText(lines, x, centerY, { fontSize = 12.5, lineHeight = 16.5, fill = 'var(--ink)', weight = '', anchor = 'middle', struck = false } = {}) {
  if (!lines.length) return '';
  const totalH = (lines.length - 1) * lineHeight;
  const firstY = Math.round((centerY - totalH / 2) * 10) / 10;
  const attrs = [
    `x="${x}"`,
    `y="${firstY}"`,
    `font-size="${fontSize}"`,
    weight ? `font-weight="${weight}"` : '',
    `fill="${fill}"`,
    `text-anchor="${anchor}"`,
    'dominant-baseline="central"',
    struck ? 'text-decoration="line-through"' : '',
  ].filter(Boolean).join(' ');
  if (lines.length === 1) return `<text ${attrs}>${esc(lines[0])}</text>`;
  const tspans = lines.map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : lineHeight}">${esc(l)}</tspan>`).join('');
  return `<text ${attrs}>${tspans}</text>`;
}
