// @ts-nocheck
/* Copy used inside the canvas drawings (phone screens, deal panel, notifications, dealership sign, intro headline).
   The original page let you edit this text in the browser and patched CanvasRenderingContext2D.fillText to apply the
   edits; none of that ships. The strings now come from data/canvasText.ts via ctx.content. */

export function setupText(ctx) {
  const TX = { ...ctx.content.canvasText };
  /** Callbacks that redraw canvases when text/fonts change (kept for the drawings that register one). */
  const textListeners = [];

  // the current heading / body font stacks (also used by everything drawn into canvases)
  const HF = () => getComputedStyle(ctx.root).getPropertyValue('--font-head').trim() || 'Lexend, sans-serif';
  const BF = () => getComputedStyle(ctx.root).getPropertyValue('--font-body').trim() || 'Barlow, sans-serif';
  const cssVal = v => { const m = /^var\((--[\w-]+)\)$/.exec((v || '').trim()); return m ? getComputedStyle(ctx.root).getPropertyValue(m[1]).trim() : v; };
  const stackOf = n => `"${n}", system-ui, sans-serif`;

  // strips markup down to <br> and styled <span>s (used when the typed-in headline settles back to plain text)
  function cleanHTML(html) {
    const t = document.createElement('template'); t.innerHTML = String(html);
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) return;
      if (n.nodeType !== 1) { n.remove(); return; }
      walk(n);
      const tag = n.tagName;
      if (tag === 'BR') { [...n.attributes].forEach(a => n.removeAttribute(a.name)); return; }
      if (tag === 'SPAN') {
        const keep = { fontSize: n.style.fontSize, fontWeight: n.style.fontWeight, fontFamily: n.style.fontFamily, letterSpacing: n.style.letterSpacing, color: n.style.color, fontStyle: n.style.fontStyle };
        [...n.attributes].forEach(a => n.removeAttribute(a.name));
        Object.entries(keep).forEach(([k, v]) => { if (v) n.style[k] = v; });
        if (!n.getAttribute('style')) n.replaceWith(...n.childNodes);
        return;
      }
      if (tag === 'DIV' || tag === 'P') n.before(document.createElement('br'));
      n.replaceWith(...n.childNodes);
    });
    walk(t.content);
    const d = document.createElement('div'); d.append(t.content); return d.innerHTML;
  }

  Object.assign(ctx, { TX, textListeners, HF, BF, cssVal, stackOf, cleanHTML });
}
