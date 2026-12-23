// Démonstration : un curseur animé exécute la liste « joue » d'une étape sous les yeux de l'élève.
const pause = ms => new Promise(f => setTimeout(f, ms));
const visible = x => x.getClientRects().length > 0;

// Sélecteurs CSS, plus :has-text("…") pour viser un élément par son texte
export function viser(app, s) {
  const m = s.match(/^(.*?):has-text\("([^"]+)"\)(.*)$/);
  if (!m) return [...app.querySelectorAll(s)].find(visible);
  for (const x of app.querySelectorAll(m[1] || '*')) if (visible(x) && x.textContent.toLowerCase().includes(m[2].toLowerCase())) { const y = m[3].trim() ? [...x.querySelectorAll(m[3].trim())].find(visible) : x; if (y) return y; }
}
const centre = x => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const souris = (x, t, [clientX, clientY], plus = {}) => x.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, composed: true, clientX, clientY, button: 0, buttons: /down|move/.test(t) ? 1 : 0, pointerId: 1, isPrimary: true, view: window, ...plus }));
const fixer = (x, v) => { const p = x instanceof HTMLTextAreaElement ? HTMLTextAreaElement : x instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement; Object.getOwnPropertyDescriptor(p.prototype, 'value').set.call(x, v); };
const saisie = x => x.matches?.('input,textarea');

function cliquer(x, plus = {}, fois = 1) {
  const c = centre(x);
  for (const t of ['pointerdown', 'mousedown']) souris(x, t, c, plus);
  const f = x.closest('input,textarea,select,button,a,[tabindex],[contenteditable]'); f?.focus({ preventScroll: true });
  for (const t of ['pointerup', 'mouseup']) souris(x, t, c, plus);
  if (plus.button === 2) return souris(x, 'contextmenu', c, plus);
  for (let i = 1; i <= fois; i++) if (x.isConnected) souris(x, 'click', c, { ...plus, detail: i });
  if (fois === 2 && x.isConnected) souris(x, 'dblclick', c, { ...plus, detail: 2 });
}
// Une touche ou une combinaison : 'Enter', 'Control+c', 'a'
function touche(app, k) {
  const l = k.length > 1 ? k.split('+') : [k], key = l.pop() || '+', x = app.activeElement || app.querySelector('[tabindex]') || app.host;
  const o = { key, bubbles: true, cancelable: true, composed: true, ctrlKey: l.includes('Control'), shiftKey: l.includes('Shift'), altKey: l.includes('Alt'), metaKey: l.includes('Meta') };
  if (x.dispatchEvent(new KeyboardEvent('keydown', o))) {
    const y = app.activeElement || x;
    if (key.length === 1 && !o.ctrlKey && !o.metaKey) {
      if (saisie(y)) { const a = y.selectionStart ?? y.value.length, b = y.selectionEnd ?? a; fixer(y, y.value.slice(0, a) + key + y.value.slice(b)); try { y.setSelectionRange(a + 1, a + 1); } catch { /* champ sans curseur */ } y.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, data: key, inputType: 'insertText' })); }
      else if (y.isContentEditable) document.execCommand('insertText', false, key);
    } else if (key === 'Enter') { if (y.form && !y.matches('textarea')) y.form.requestSubmit(); else if (y.matches('button,a')) y.click(); }
    else if (key === 'Tab') { const l = [...app.querySelectorAll('input,select,textarea,button,[tabindex="0"]')].filter(z => visible(z) && !z.disabled); l[l.indexOf(y) + (o.shiftKey ? -1 : 1)]?.focus(); }
  }
  (app.activeElement || x).dispatchEvent(new KeyboardEvent('keyup', o));
}

// montrer(x) déplace le curseur sur un élément ; dire(t) affiche ce qui se passe à côté du curseur ; vif() indique si la démonstration continue
export async function demontrer(app, joue, { montrer, clic, dire, vif }) {
  const attendre = async s => { for (let i = 0; i < 20; i++) { const x = viser(app, s); if (x) return x; await pause(80); } throw new Error('introuvable : ' + s); };
  for (const [a, s, v] of joue) {
    if (!vif()) return;
    if (a === 'attendre') { await pause(s); continue; }
    if (a === 'touche') { dire(`Touche ${({ Enter: 'Entrée', Escape: 'Échap', Tab: 'Tabulation', Delete: 'Suppr', ArrowDown: 'Bas', ArrowUp: 'Haut', ArrowLeft: 'Gauche', ArrowRight: 'Droite' })[s] || s.replace('Control', 'Ctrl')}`); await pause(500); touche(app, s); await pause(300); dire(''); continue; }
    if (a === 'texte') { dire('Je tape'); for (const c of s) { if (!vif()) return; touche(app, c); await pause(Math.min(55, 1400 / s.length)); } dire(''); await pause(250); continue; }
    let x = await attendre(s); x.scrollIntoView({ block: 'nearest', inline: 'nearest' }); await montrer(centre(x)); if (!vif()) return;
    x = viser(app, s) || x;
    if (a === 'survoler') { souris(x, 'pointerover', centre(x)); souris(x, 'mouseover', centre(x)); }
    else if (a === 'glisser' || a === 'etendre') {
      const de = centre(x), y = await attendre(v), vers = centre(y); dire('Je garde le bouton appuyé'); clic(true);
      souris(x, 'pointerdown', de); souris(x, 'mousedown', de);
      const trajet = montrer(vers, 900), sous = p => app.elementFromPoint(...p) || x;
      for (let i = 1; i <= 14; i++) { const p = [de[0] + (vers[0] - de[0]) * i / 14, de[1] + (vers[1] - de[1]) * i / 14], z = sous(p); for (const t of ['pointermove', 'mousemove', 'mouseover']) souris(z, t, p); await pause(55); }
      await trajet; const z = sous(vers); souris(z, 'pointerup', vers); souris(z, 'mouseup', vers); clic(false); dire('');
    } else {
      clic(true); await pause(130); clic(false);
      if (a === 'clic') cliquer(x); else if (a === 'double') cliquer(x, {}, 2); else if (a === 'droit') cliquer(x, { button: 2 });
      else if (a === 'cocher') { if (!x.checked) cliquer(x); }
      else if (a === 'choisir') { x.focus(); fixer(x, v); x.dispatchEvent(new Event('input', { bubbles: true, composed: true })); x.dispatchEvent(new Event('change', { bubbles: true, composed: true })); }
      else if (a === 'remplir') { x.focus(); fixer(x, v); x.dispatchEvent(new Event('input', { bubbles: true, composed: true })); x.dispatchEvent(new Event('change', { bubbles: true, composed: true })); }
      else if (a === 'taper' || a === 'ajouter') {
        cliquer(x); x = app.activeElement || x; dire('Je tape');
        if (a === 'taper' && saisie(x)) { x.select(); if (x.type === 'number') x.value = ''; } else if (a === 'taper' && x.isContentEditable) getSelection().selectAllChildren(x);
        for (const c of v) { if (!vif()) return; touche(app, c); await pause(Math.min(55, 1600 / v.length)); }
        const y = app.activeElement; if (y && saisie(y)) y.dispatchEvent(new Event('change', { bubbles: true, composed: true })); dire('');
      }
    }
    await pause(380);
  }
}
