/* Builds SVG markup as a string, for drawings that are generated from data. */
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export function s(tag, attrs, ...kids) {
  let a = '';
  for (const k in attrs || {}) { const v = attrs[k]; if (v === false || v == null) continue; a += ` ${k}="${esc(v)}"`; }
  return `<${tag}${a}>${kids.flat(Infinity).filter((c) => c != null && c !== false).join('')}</${tag}>`;
}
