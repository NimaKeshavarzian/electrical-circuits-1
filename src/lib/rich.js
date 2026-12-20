// Rich text for lesson strings: paragraphs (blank line), "- " bullet lists, "1. " numbered lists,
// **bold**, `code`, inline math $...$ and display math $$...$$ rendered with KaTeX (bundled `katex` package).
import katex from 'katex';

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export function math(tex, display = false) {
  try {
    return katex.renderToString(tex, { throwOnError: false, displayMode: display, strict: false });
  } catch {
    return esc(tex);
  }
}

/** Inline formatting only (no paragraph wrapper) */
export function ri(src) {
  const parts = [];
  const keep = (html) => `\u0000${parts.push(html) - 1}\u0000`;
  let s = String(src)
    .replace(/\$\$([\s\S]+?)\$\$/g, (m, x) => keep(`<span class="dm">${math(x, true)}</span>`))
    .replace(/\$([^$]+?)\$/g, (m, x) => keep(math(x, false)));
  s = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => parts[i]);
}

export function rich(src) {
  return String(src)
    .trim()
    .split(/\n\s*\n/)
    .map((b) => {
      const lines = b.split('\n');
      if (lines.every((l) => /^\s*- /.test(l))) return `<ul>${lines.map((l) => `<li>${ri(l.replace(/^\s*- /, ''))}</li>`).join('')}</ul>`;
      if (lines.every((l) => /^\s*\d+\. /.test(l))) return `<ol>${lines.map((l) => `<li>${ri(l.replace(/^\s*\d+\. /, ''))}</li>`).join('')}</ol>`;
      if (/^\$\$[\s\S]+\$\$$/.test(b.trim())) return `<div class="dm">${math(b.trim().slice(2, -2), true)}</div>`;
      return `<p>${ri(b)}</p>`;
    })
    .join('');
}
