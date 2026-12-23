// Aides communes aux logiciels simulés. Chaque outil vit dans un shadow DOM : ses styles ne touchent pas le site, et inversement.
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const copie = x => structuredClone(x);
export const sansAccent = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
export const euros = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

// Icône au trait : ico('M4 12h16') ; plusieurs chemins possibles
export const ico = (d, t = 18) => `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${[].concat(d).map(x => `<path d="${x}"/>`).join('')}</svg>`;

// Prépare la racine isolée et attend la feuille de style de l'outil (css/atelier/<nom>.css)
export async function racine(el, nom) {
  const r = el.shadowRoot || el.attachShadow({ mode: 'open' });
  r.innerHTML = `<link rel="stylesheet" href="${new URL(`../../css/atelier/${nom}.css`, import.meta.url)}"><div class="app"></div>`;
  const l = r.firstChild;
  await new Promise(f => { l.onload = l.onerror = f; });
  return r.querySelector('.app');
}

// Glisser-déposer à la souris, au doigt ou au stylet. debut(ev) renvoie l'objet déplacé ou null ; survol et fin reçoivent l'élément sous le pointeur.
export function glisser(app, { debut, survol = () => { }, fin }) {
  app.addEventListener('pointerdown', ev => {
    if (ev.button) return;
    const quoi = debut(ev); if (!quoi) return;
    const x0 = ev.clientX, y0 = ev.clientY; let fantome = null;
    const sous = e => { if (fantome) fantome.style.display = 'none'; const z = app.getRootNode().elementFromPoint(e.clientX, e.clientY); if (fantome) fantome.style.display = ''; return z; };
    const bouger = e => {
      if (!fantome) {
        if (Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
        const b = quoi.el.getBoundingClientRect();
        fantome = quoi.el.cloneNode(true); fantome.classList.add('fantome');
        fantome.style.cssText += `;position:fixed;z-index:99;pointer-events:none;width:${b.width}px;left:${b.left}px;top:${b.top}px`;
        app.append(fantome); quoi.el.classList.add('prise');
      }
      e.preventDefault();
      fantome.style.transform = `translate(${e.clientX - x0}px,${e.clientY - y0}px) rotate(2deg)`;
      survol(quoi, sous(e), e);
    };
    const lacher = e => {
      removeEventListener('pointermove', bouger); removeEventListener('pointerup', lacher); removeEventListener('pointercancel', lacher);
      if (!fantome) return;
      const z = sous(e); fantome.remove(); quoi.el.classList.remove('prise');
      // Le clic qui suit un déplacement ne doit pas ouvrir l'élément
      const bloquer = c => { c.stopPropagation(); c.preventDefault(); };
      app.addEventListener('click', bloquer, true); setTimeout(() => app.removeEventListener('click', bloquer, true), 0);
      if (e.type === 'pointerup') fin(quoi, z, e);
    };
    addEventListener('pointermove', bouger); addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
  });
}
